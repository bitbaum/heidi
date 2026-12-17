/**
 * `pnpm run chat:quality -- [--only id,id] [--model <id>] [--gap 30] [--out file.json]
 *                           [--price-in <usd per million>] [--price-out <usd per million>]`
 * `pnpm run chat:quality -- --rescore file.json [--out file.json]`
 *
 * The newcomer questions (`lib/domain/chat/eval/newcomer.ts`, the course's
 * own in `variety/packs/*-chat-eval.ts`) through the WHOLE chat turn
 * (`respondInThread`: prompt, gate, repair, second look), scored on seven
 * properties kept apart, with every answer written to `--out` as a transcript.
 *
 * ON DEMAND ONLY, run by a person, never on a timer and never in CI: every
 * question is one chat turn on the chain this environment is configured with
 * (one model call, a second or third only when a gate refuses the first).
 * `--model` keeps the chain to that one model of the configured vendors, so
 * two models can be compared on the same questions. `--gap` waits between
 * questions so a per-minute token window is not the thing measured.
 * The prices are the vendor's list price for the model, given by whoever runs
 * it; with them the run prints its spend and the cost of 1,000 answers.
 *
 * `--rescore` reads the answers of an earlier run and scores them again, with
 * no model call: a change to the scoring is then compared on the same answers.
 *
 * Keys come from the environment exactly as the app reads them. Behind an
 * HTTPS proxy, run with NODE_USE_ENV_PROXY=1 (Node's fetch ignores it otherwise).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { freeChain } from "@bitbaum/ai-kit";
import { NEWCOMER_CASES } from "../lib/variety/packs/gsw-zh-chat-eval.ts";
import { PROPERTIES, scoreCase, tally, type CaseScore, type NewcomerCase } from "../lib/domain/chat/eval/newcomer.ts";
import { respondInThread } from "../lib/domain/chat/respond.ts";
import { soloThread } from "../lib/domain/chat/thread.ts";
import { countingTokens } from "../lib/domain/chat/guest.ts";
import { LEARNER_ID, type Answer } from "../lib/domain/chat/types.ts";
import { VARIETY } from "../lib/variety/active.ts";
import { SCENES } from "../lib/situations/display.ts";
import { explainFor } from "../lib/domain/chat/explain.ts";

const args = process.argv.slice(2);
const opt = (name: string) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : undefined);
const only = opt("only")?.split(",");
const model = opt("model");
const gapMs = Number(opt("gap") ?? 30) * 1000;
const out = opt("out");
const priceIn = Number(opt("price-in") ?? 0);
const priceOut = Number(opt("price-out") ?? 0);
const rescore = opt("rescore");

// One model: the vendor that lists it asks only it; every other vendor is left without its key.
if (model) {
  for (const provider of freeChain("HEIDI")) {
    if (provider.models.includes(model)) process.env[provider.modelsEnv ?? ""] = model;
    else delete process.env[provider.keyEnv];
  }
}

const cases = NEWCOMER_CASES.filter((c) => !only || only.includes(c.id));
if (cases.length === 0) throw new Error(`no case ${only?.join(",")}: ${NEWCOMER_CASES.map((c) => c.id).join(", ")}`);
const published = SCENES.flatMap((scene) => scene.phrases.map((p) => p.target));

type Row = { id: string; ask: string; answer: Answer | null; error?: string; score: CaseScore; tokens: { calls: number; input: number; output: number }; ms: number };

function report(c: { id: string }, score: CaseScore): void {
  const marks = PROPERTIES.map((p) => `${p} ${score[p]}`).join(", ");
  console.log(`${c.id}: ${marks}${score.notes.length ? `\n    ${score.notes.join("\n    ")}` : ""}`);
}

/** One question through the whole chat turn, counted. */
async function ask(c: NewcomerCase): Promise<Row> {
  const started = Date.now();
  let answer: Answer | null = null;
  let error: string | undefined;
  let tokens = { calls: 0, input: 0, output: 0 };
  try {
    const explain = explainFor({ hears: c.hears }, c.locale, VARIETY.tag.split("-")[0]);
    const run = await countingTokens(() =>
      respondInThread({
        thread: soloThread(),
        messages: [{ id: "now", authorId: LEARNER_ID, body: c.ask, createdAt: new Date().toISOString() }],
        locale: c.locale,
        ...(explain ? { explain } : {}),
      }),
    );
    tokens = run.tokens;
    answer = run.result.status === "answered" ? run.result.answer : null;
    if (!answer) error = run.result.status;
  } catch (e) {
    error = e instanceof Error ? e.message.slice(0, 300) : String(e);
  }
  return { id: c.id, ask: c.ask, answer, ...(error ? { error } : {}), score: scoreCase(c, answer, VARIETY, published), tokens, ms: Date.now() - started };
}

const earlier: Row[] | null = rescore ? (JSON.parse(readFileSync(rescore, "utf8")) as Row[]) : null;
const rows: Row[] = [];
for (const [i, c] of cases.entries()) {
  const before = earlier?.find((row) => row.id === c.id);
  if (earlier && !before) continue;
  if (!earlier && i > 0) await new Promise((r) => setTimeout(r, gapMs));
  const row = before ? { ...before, score: scoreCase(c, before.answer, VARIETY, published) } : await ask(c);
  rows.push(row);
  report(c, row.score);
  if (out) writeFileSync(out, JSON.stringify(rows, null, 1));
}

const total = tally(rows.map((r) => r.score));
console.log(`\n${PROPERTIES.map((p) => `${p} ${total[p].pass}/${total[p].of}`).join(" · ")}`);
const input = rows.reduce((n, r) => n + r.tokens.input, 0);
const output = rows.reduce((n, r) => n + r.tokens.output, 0);
const calls = rows.reduce((n, r) => n + r.tokens.calls, 0);
const usd = (input * priceIn + output * priceOut) / 1e6;
console.log(`calls ${calls}, tokens in ${input}, out ${output}${priceIn || priceOut ? `, spend USD ${usd.toFixed(4)}, per 1,000 answers USD ${((usd / Math.max(1, rows.length)) * 1000).toFixed(2)}` : ""}`);
