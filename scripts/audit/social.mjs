/**
 * Two people, signed in, through every social place: the Stammtisch, the
 * language exchange, tutors, study groups and playing together. Each place:
 * join, exchange something, leave, come back (PRD T01).
 *
 * WHY. Every social route has unit tests with a mocked caller; none of them
 * proves that two real browsers with two real sessions see each other, that
 * leaving actually locks the door, and that the way back opens it again.
 *
 * LOCAL ONLY. It creates two accounts and writes rows, so it refuses any BASE
 * that is not this machine. Start the app with the social flags on:
 *
 *   HEIDI_EXCHANGE_ENABLED=1 HEIDI_TUTORS_ENABLED=1 pnpm run dev   # another terminal
 *   BASE=http://localhost:3000 node scripts/audit/social.mjs
 *
 * Sign-up is better-auth's own email + password route, which needs no mail.
 * A line the tone gate cannot read without a model key comes back «held»;
 * that step is reported as SKIP, not as a failure of the exchange.
 */
import { chromium } from "playwright";

const BASE = (process.env.BASE ?? "http://localhost:3000").replace(/\/$/, "");
const LOCALE = process.env.LOCALE ?? "en";
const COURSE = process.env.COURSE ?? "gsw-zh";

if (!/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(BASE)) {
  console.error(`social.mjs writes accounts and rows: it runs against this machine only, not ${BASE}.`);
  process.exit(2);
}

const browser = await chromium.launch();
const results = [];
const stamp = Date.now().toString(36);

function record(place, step, outcome, detail = "") {
  results.push({ place, step, outcome, detail });
  console.log(`${outcome.padEnd(4)} ${place.padEnd(10)} ${step}${detail ? ` :: ${detail}` : ""}`);
}

async function check(place, step, fn) {
  try {
    const out = await fn();
    if (out === "skip") record(place, step, "SKIP");
    else record(place, step, "PASS", typeof out === "string" ? out : "");
  } catch (error) {
    record(place, step, "FAIL", String(error?.message ?? error).split("\n")[0]);
  }
}

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

/** One person: their own browser context, so their own session cookie. */
async function person(name) {
  const context = await browser.newContext({ baseURL: BASE });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const api = async (method, path, body) => {
    const response = await context.request.fetch(`${BASE}${path}`, {
      method,
      headers: { "content-type": "application/json", origin: BASE },
      data: body === undefined ? undefined : JSON.stringify(body),
    });
    let json = null;
    try {
      json = await response.json();
    } catch {}
    return { status: response.status(), json };
  };
  const email = `social-${name.toLowerCase()}-${stamp}@example.com`;
  const up = await api("POST", "/api/auth/sign-up/email", { email, password: `audit ${stamp} ${name} grüezi`, name });
  expect(up.status === 200, `${name} could not sign up (${up.status})`);
  return { name, context, page, api, errors };
}

const ann = await person("Ann");
const ben = await person("Ben");

// ---------------------------------------------------------------- Stammtisch
await check("stammtisch", "both open the lobby", async () => {
  for (const p of [ann, ben]) {
    const response = await p.page.goto(`${BASE}/${LOCALE}/stammtisch`, { waitUntil: "networkidle" });
    expect(response?.status() === 200, `${p.name}: ${response?.status()}`);
  }
});

// ------------------------------------------------------------ Language exchange
const profileOf = (handle, speaks, learns) => ({ born: "1990-04-01", adult: true, handle, avatar: "🦉", speaks: [{ lang: speaks, level: "native" }], learns: [{ lang: learns, level: 2 }] });
let conversation = null;
let benPublic = null;
await check("exchange", "both join", async () => {
  const a = await ann.api("POST", "/api/stammtisch/exchange/profile", profileOf(`Ann${stamp}`, "en", COURSE));
  const b = await ben.api("POST", "/api/stammtisch/exchange/profile", profileOf(`Ben${stamp}`, COURSE, "en"));
  expect(a.status === 200 && b.status === 200, `profiles ${a.status}/${b.status} ${JSON.stringify(a.json ?? b.json)}`);
  benPublic = b.json.profile.publicId;
});
await check("exchange", "Ann finds Ben and opens a conversation", async () => {
  const view = await ann.api("GET", "/api/stammtisch/exchange");
  expect(view.json?.partners?.some((p) => p.publicId === benPublic), "Ben is not among Ann's partners");
  const opened = await ann.api("POST", "/api/stammtisch/exchange/conversations", { to: benPublic });
  expect(opened.status === 200, `open ${opened.status}`);
  conversation = opened.json.id;
});
await check("exchange", "a line from Ann reaches Ben", async () => {
  expect(conversation, "no conversation");
  const sent = await ann.api("POST", `/api/stammtisch/exchange/conversations/${conversation}`, { text: "Grüezi Ben, wie gaht s?" });
  if (sent.status === 503 || sent.status === 409) return "skip";
  expect(sent.status === 200 && sent.json?.status === "sent", `send ${sent.status} ${JSON.stringify(sent.json)}`);
  const read = await ben.api("GET", `/api/stammtisch/exchange/conversations/${conversation}`);
  expect(JSON.stringify(read.json).includes("Grüezi Ben"), "Ben does not see the line");
  await ben.page.goto(`${BASE}/${LOCALE}/stammtisch/exchange/${conversation}`, { waitUntil: "networkidle" });
  await ben.page.getByText("Grüezi Ben").first().waitFor({ timeout: 10_000 });
});
await check("exchange", "Ben leaves: the conversation is gone for Ann", async () => {
  const left = await ben.api("DELETE", "/api/stammtisch/exchange/profile");
  expect(left.status === 200, `delete ${left.status}`);
  const read = await ann.api("GET", `/api/stammtisch/exchange/conversations/${conversation}`);
  expect(read.status === 404, `Ann still reads it (${read.status})`);
});
await check("exchange", "Ben comes back and can be reached again", async () => {
  const back = await ben.api("POST", "/api/stammtisch/exchange/profile", profileOf(`Ben${stamp}`, COURSE, "en"));
  expect(back.status === 200, `rejoin ${back.status}`);
  benPublic = back.json.profile.publicId;
  const opened = await ann.api("POST", "/api/stammtisch/exchange/conversations", { to: benPublic });
  expect(opened.status === 200, `reopen ${opened.status}`);
});

// --------------------------------------------------------------------- Tutors
await check("tutors", "both read the tutors (flag on)", async () => {
  for (const p of [ann, ben]) {
    const got = await p.api("GET", "/api/stammtisch/exchange/tutors");
    expect(got.status === 200, `${p.name}: ${got.status} (is HEIDI_TUTORS_ENABLED on?)`);
  }
  // Becoming a tutor needs a verified email, which a fresh audit account does not have: refused, by name.
  const become = await ann.api("POST", "/api/stammtisch/exchange/tutors", { adult: true, conduct: true });
  expect(become.status === 400, `become ${become.status} ${JSON.stringify(become.json)}`);
});

// --------------------------------------------------------------------- Groups
let group = null;
await check("groups", "Ann makes a group, Ben joins by the link", async () => {
  const made = await ann.api("POST", "/api/groups", { name: `Audit ${stamp}` });
  expect(made.status === 201, `create ${made.status}`);
  group = made.json.group;
  await ben.page.goto(`${BASE}/${LOCALE}/join/${group.inviteToken}`, { waitUntil: "networkidle" });
  await ben.page.locator("[data-group-join]").click();
  await ben.page.waitForURL(`**/groups/${group.id}`, { timeout: 15_000 });
});
await check("groups", "Ben writes, Ann reads", async () => {
  const posted = await ben.api("POST", `/api/groups/${group.id}/messages`, { text: `hoi from Ben ${stamp}`, locale: LOCALE });
  expect(posted.status === 201, `post ${posted.status}`);
  const read = await ann.api("GET", `/api/groups/${group.id}/messages`);
  expect(read.json?.messages?.some((m) => m.body === `hoi from Ben ${stamp}`), "Ann does not see it");
});
await check("groups", "Ben leaves with the button; the group is closed to him", async () => {
  await ben.page.goto(`${BASE}/${LOCALE}/groups/${group.id}`, { waitUntil: "networkidle" });
  ben.page.once("dialog", (d) => d.accept());
  await ben.page.locator("[data-group-leave]").click();
  await ben.page.waitForURL((url) => !url.pathname.includes(`/groups/${group.id}`), { timeout: 15_000 });
  const read = await ben.api("GET", `/api/groups/${group.id}/messages`);
  expect(read.status === 404, `still readable (${read.status})`);
});
await check("groups", "Ben comes back by the link and reads his own line again", async () => {
  await ben.page.goto(`${BASE}/${LOCALE}/join/${group.inviteToken}`, { waitUntil: "networkidle" });
  await ben.page.locator("[data-group-join]").click();
  await ben.page.waitForURL(`**/groups/${group.id}`, { timeout: 15_000 });
  const read = await ben.api("GET", `/api/groups/${group.id}/messages`);
  expect(read.status === 200 && read.json.messages.some((m) => m.body === `hoi from Ben ${stamp}`), `read ${read.status}`);
});

// ---------------------------------------------------------------------- Play
await check("play", "Ann makes a challenge, both play it, each sees the other", async () => {
  const made = await ann.api("POST", "/api/play/challenges", { subject: "all" });
  expect(made.status === 200, `create ${made.status}`);
  const id = made.json.id;
  const picks = Array.from({ length: 10 }, () => 0);
  for (const p of [ann, ben]) {
    const played = await p.api("POST", `/api/play/challenges/${id}`, { nickname: `${p.name}${stamp}`, picks, ms: 20_000 });
    expect(played.status === 200, `${p.name} play ${played.status}`);
  }
  const board = await ben.api("GET", `/api/play/challenges/${id}`);
  const names = JSON.stringify(board.json);
  expect(names.includes("Ann") && !/"picks"|"answers"/.test(names), "the board misses Ann, or carries answers");
  await ben.page.goto(`${BASE}/${LOCALE}/play/c/${id}`, { waitUntil: "networkidle" });
  expect((await ben.page.locator("[data-play-safety]").count()) >= 1, "no report/hide under the board");
});

for (const p of [ann, ben]) if (p.errors.length) record("page", `${p.name}: errors in the page`, "FAIL", p.errors.join(" | ").slice(0, 300));

await browser.close();
const failed = results.filter((r) => r.outcome === "FAIL").length;
console.log(`\n${results.length - failed} of ${results.length} steps passed or skipped${failed ? `, ${failed} FAILED` : ""}.`);
process.exit(failed ? 1 : 0);
