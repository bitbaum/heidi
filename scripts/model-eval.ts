/**
 * `pnpm run model:eval -- [--n 40] [--vendor groq] [--models a,b] [--out file]`
 *
 * Asks each model the same course lines (`lib/domain/bench/models.ts`) and
 * prints one row per model. ON DEMAND ONLY: every run spends calls of the
 * vendor's allowance (two per line per model, short prompts, about 300 tokens
 * each), so it never runs on a timer.
 *
 * Vendors are ai-kit's BYOK list (OpenAI-compatible `/chat/completions`); the
 * key is read from `<VENDOR>_API_KEY` (GROQ_API_KEY, ANTHROPIC_API_KEY,
 * XAI_API_KEY, OPENROUTER_API_KEY …). Through a proxy that injects the key, any
 * non-empty value will do (and Node needs `NODE_USE_ENV_PROXY=1` to use it).
 */
import { writeFileSync } from "node:fs";
import { BYOK_VENDORS } from "@bitbaum/ai-kit/byok";
import { VARIETY } from "../lib/variety/active.ts";
import { SITUATIONS } from "../lib/situations/active.ts";
import { evaluate, samplePairs, summarize, type Ask, type Pair } from "../lib/domain/bench/models.ts";

const args = process.argv.slice(2);
const arg = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const n = Number(arg("n") ?? 40);
const vendorId = arg("vendor") ?? "groq";
const vendor = BYOK_VENDORS.find((v) => v.id === vendorId);
if (!vendor) throw new Error(`unknown vendor ${vendorId}: ${BYOK_VENDORS.map((v) => v.id).join(", ")}`);
const key = process.env[`${vendorId.toUpperCase()}_API_KEY`] ?? "";
const base = vendor.baseUrl.replace(/\/$/, "");

const pairs: Pair[] = [];
for (const pack of SITUATIONS) for (const s of pack.situations) s.phrases.forEach((p, i) => pairs.push({ id: `${s.id}.${i}`, target: p.target, bridge: p.bridge }));
const sample = samplePairs(pairs, n);
const bridgeName = "Swiss Standard German";

async function listModels(): Promise<string[]> {
  const res = await fetch(`${base}/models`, { headers: { authorization: `Bearer ${key}` } });
  const body = (await res.json()) as { data?: { id: string }[] };
  return (body.data ?? []).map((m) => m.id);
}

// The whole run has a budget, and every request a limit. Without them one
// model that never answers held all the others back until the job was cancelled
// at 45 minutes with nothing written (the run of 2026-12-26, all of Groq's
// models at once). Past the budget a line counts as unanswered and says why.
const BUDGET_MS = Number(arg("minutes") ?? 30) * 60_000;
const REQUEST_MS = 60_000;
const runStarted = Date.now();

function asker(model: string): Ask {
  return async (task, pair) => {
    const started = Date.now();
    if (started - runStarted > BUDGET_MS) return { ok: false, error: "out of time", ms: 0 };
    const [from, to, text] = task === "write" ? [bridgeName, VARIETY.name, pair.bridge] : [VARIETY.name, bridgeName, pair.target];
    try {
      for (let attempt = 0; attempt < 4; attempt++) {
        const res = await fetch(`${base}/chat/completions`, {
          method: "POST",
          headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
          signal: AbortSignal.timeout(REQUEST_MS),
          body: JSON.stringify({
            model,
            temperature: 0.2,
            max_tokens: 1200,
            messages: [
              { role: "system", content: `Translate the user's text from ${from} into ${to}. Reply with the translation only, on one line, nothing else.` },
              { role: "user", content: text },
            ],
          }),
        });
        if (res.status === 429) {
          if (Date.now() - runStarted > BUDGET_MS) return { ok: false, error: "out of time", ms: Date.now() - started };
          await new Promise((r) => setTimeout(r, 8000 * (attempt + 1)));
          continue;
        }
        const body = (await res.json()) as { choices?: { message?: { content?: string } }[]; error?: { message?: string } };
        if (!res.ok) return { ok: false, error: `${res.status} ${body.error?.message ?? ""}`.slice(0, 160), ms: Date.now() - started };
        return { ok: true, text: body.choices?.[0]?.message?.content ?? "", ms: Date.now() - started };
      }
      return { ok: false, error: "429 after retries", ms: Date.now() - started };
    } catch (error) {
      return { ok: false, error: String(error).slice(0, 160), ms: Date.now() - started };
    }
  };
}

const wanted = arg("models")?.split(",").filter(Boolean) ?? (await listModels()).filter((m) => !/whisper|guard|orpheus|tts|embed/i.test(m));
const report: Record<string, unknown> = { ranAt: new Date().toISOString(), course: VARIETY.name, vendor: vendorId, lines: sample.length, referencesReviewed: false, models: {} };
const out = arg("out");
const rows = await Promise.all(
  wanted.map(async (model) => {
    const scored = await evaluate(sample, asker(model), VARIETY);
    (report.models as Record<string, unknown>)[model] = scored;
    // After every model, so a run that is stopped still leaves what it measured.
    if (out) writeFileSync(out, JSON.stringify(report, null, 1));
    return summarize(model, scored);
  }),
);
const f = (x: number | null, d = 1) => (x === null ? "–" : x.toFixed(d));
console.log(`course ${VARIETY.name}, ${sample.length} lines, vendor ${vendorId}`);
console.log("model | answered | write chrF | write clean | understand chrF | median s");
for (const r of rows.sort((a, b) => (b.writeChrf ?? 0) - (a.writeChrf ?? 0)))
  console.log(`${r.model} | ${r.answered}/${r.asked} | ${f(r.writeChrf)} | ${r.writeClean === null ? "–" : Math.round(r.writeClean * 100) + "%"} | ${f(r.understandChrf)} | ${f(r.medianMs === null ? null : r.medianMs / 1000)}`);
report.summary = rows;
if (out) writeFileSync(out, JSON.stringify(report, null, 1));
