// Soak the chat the way the page does, turn after turn, and report what a reader would have seen.
//
//   BASE=http://localhost:3000 node scripts/ui-turns-soak.mjs               # signed out: the page's own path, POST /api/chat (stream)
//   BASE=… COOKIE='better-auth.session_token=…' node scripts/ui-turns-soak.mjs  # signed in: create a conversation, POST /messages
//
// Per turn: the client's window (WINDOW_MS, 75 s since DHE-19; 45 s before), ONE «Try again» on a failure exactly as the
// page does it (same message, retry flag on the saved path only when RETRY_FLAG=1), and the milliseconds the reader waited
// (the first attempt plus the Try again, if one was needed). A LOST turn is one with no reply after its one Try again.
// Prints a table, p50 and p90, and writes the numbers to OUT (JSON) when set. Signed in, the test conversation is deleted at the end.
// 24 turns of EN / DE / short / follow-up by default; TURNS=n for fewer. PAUSE_MS between turns (default 2500, a person's pace).
import { refuseProduction } from "./lib/production-guard.mjs";
const BASE = (process.env.BASE ?? "http://localhost:3000").replace(/\/$/, "");
const refused = refuseProduction(BASE);
if (refused) {
  console.error(refused);
  process.exit(2);
}
const COOKIE = process.env.COOKIE ?? "";
const WINDOW_MS = Number(process.env.WINDOW_MS ?? 75_000);
const PAUSE_MS = Number(process.env.PAUSE_MS ?? 2_500);
const RETRY_FLAG = process.env.RETRY_FLAG === "1";
const LOCALE = process.env.LOCALE_PATH ?? "en";

const PROMPTS = [
  "How do I greet a group in Zurich?", "Und wie antworte ich darauf?", "And how do I say goodbye?", "Danke", "What does «Pire» mean?",
  "Wie sagt man «Entschuldigung, wo ist der Bahnhof?» auf Züridütsch?", "ok", "How do I ask for the bill politely?",
  "Was heisst «es isch mer glich»?", "and the informal version?", "Hoi", "How do I say I don't understand?",
  "Kannst du das bitte langsamer sagen?", "What is «Znüni»?", "thanks!", "Wie sagt man «Ich hätte gern einen Kaffee»?",
  "How do I order a coffee in Zurich German?", "Und «bitte»?", "What is the difference between «grüezi» and «hoi»?", "Merci vilmal",
  "How do I say good morning to a neighbour?", "Was bedeutet «Chasch mer hälfe?»", "short one: «tschüss»?", "And how would a child say it?",
];
const TURNS = Math.min(Number(process.env.TURNS ?? PROMPTS.length), PROMPTS.length);

const headers = { "content-type": "application/json", ...(COOKIE ? { cookie: COOKIE } : {}) };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** One attempt, as the page's transport: resolves { ok, ms, why } and never throws. */
async function attempt(send) {
  const c = new AbortController();
  const timer = setTimeout(() => c.abort(), WINDOW_MS);
  const t0 = Date.now();
  try {
    const out = await send(c.signal);
    return { ...out, ms: Date.now() - t0 };
  } catch (e) {
    return { ok: false, why: c.signal.aborted ? `window ${WINDOW_MS} ms` : String(e?.message ?? e), ms: Date.now() - t0 };
  } finally {
    clearTimeout(timer);
  }
}

async function draftTurn(text, history, signal) {
  const res = await fetch(`${BASE}/api/chat`, { method: "POST", headers, signal, body: JSON.stringify({ input: text, history, locale: LOCALE, stream: true }) });
  if (!res.ok) return { ok: false, why: `HTTP ${res.status}` };
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let end = null;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n\n")) >= 0) {
      const frame = buf.slice(0, i);
      buf = buf.slice(i + 2);
      const line = frame.split("\n").find((l) => l.startsWith("data:"));
      if (!line) continue;
      const ev = JSON.parse(line.slice(5));
      if (ev.type === "answer") end = { ok: true, reply: ev.answer?.text ?? "" };
      else if (ev.type === "error") end = { ok: false, why: `stream error ${ev.kind}` };
      else if (ev.type === "silent") end = { ok: false, why: "silent" };
    }
  }
  return end ?? { ok: false, why: "stream ended without an answer" };
}

async function savedTurn(id, text, retry, signal) {
  const res = await fetch(`${BASE}/api/conversations/${id}/messages`, {
    method: "POST", headers, signal,
    body: JSON.stringify({ text, locale: LOCALE, ...(retry && RETRY_FLAG ? { retry: true } : {}) }),
  });
  if (!res.ok) return { ok: false, why: `HTTP ${res.status}` };
  const data = await res.json();
  if (data.answered === false) return { ok: false, why: "stored, no answer" };
  const reply = (data.messages ?? []).find((m) => m.authorId === "heidi" || m.authorId === "Heidi");
  return reply ? { ok: true, reply: reply.body ?? "" } : { ok: false, why: "no reply row" };
}

const pct = (xs, p) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.ceil((p / 100) * xs.length) - 1)] : null);

const mode = COOKIE ? "saved (conversations)" : "draft (/api/chat stream)";
let convId = null;
if (COOKIE) {
  const r = await fetch(`${BASE}/api/conversations`, { method: "POST", headers, body: JSON.stringify({ locale: LOCALE }) });
  if (r.status !== 201) { console.error(`could not create a conversation: HTTP ${r.status}`); process.exit(2); }
  convId = (await r.json()).conversation.id;
}

const history = [];
const rows = [];
for (let n = 0; n < TURNS; n++) {
  const text = PROMPTS[n];
  const go = (retry) => attempt((signal) => (COOKIE ? savedTurn(convId, text, retry, signal) : draftTurn(text, history.slice(-8), signal)));
  const first = await go(false);
  let total = first.ms;
  let again = null;
  let ok = first.ok;
  let reply = first.reply;
  if (!ok) {
    again = await go(true);
    total += again.ms;
    ok = again.ok;
    reply = again.reply;
  }
  history.push({ authorId: "me", body: text, createdAt: new Date().toISOString() });
  if (ok) history.push({ authorId: "heidi", body: reply ?? "", createdAt: new Date().toISOString() });
  rows.push({ n: n + 1, q: text.slice(0, 40), ms: total, firstMs: first.ms, again: !!again, lost: !ok, why: ok ? "" : (again ?? first).why });
  console.log(`${String(n + 1).padStart(2)}  ${String(total).padStart(6)} ms  ${again ? "AGAIN " : "      "}${ok ? "ok  " : "LOST"}  ${text.slice(0, 44)}${ok ? "" : `  — ${(again ?? first).why}`}`);
  await sleep(PAUSE_MS);
}

if (convId) await fetch(`${BASE}/api/conversations/${convId}`, { method: "DELETE", headers }).catch(() => {});

const answered = rows.filter((r) => !r.lost).map((r) => r.ms);
const summary = {
  base: BASE, mode, windowMs: WINDOW_MS, at: new Date().toISOString(), turns: rows.length,
  lost: rows.filter((r) => r.lost).length, needed_again: rows.filter((r) => r.again).length,
  p50: pct(rows.map((r) => r.ms), 50), p90: pct(rows.map((r) => r.ms), 90), max: Math.max(...rows.map((r) => r.ms)),
  p50_first_attempt: pct(rows.map((r) => r.firstMs), 50), p90_first_attempt: pct(rows.map((r) => r.firstMs), 90),
  answered_p50: pct(answered, 50), rows,
};
console.log(`\n${mode} @ ${BASE}: ${summary.turns} turns, lost ${summary.lost}, needed Again ${summary.needed_again}, p50 ${summary.p50} ms, p90 ${summary.p90} ms, max ${summary.max} ms`);
if (process.env.OUT) (await import("node:fs")).writeFileSync(process.env.OUT, JSON.stringify(summary, null, 2));
