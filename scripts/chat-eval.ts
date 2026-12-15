/**
 * `pnpm run chat:eval -- [--fixture appointment-change]`
 *
 * The correspondence fixtures (`lib/domain/chat/eval/correspondence.ts`)
 * against the REAL chain this deployment is configured with, scored on four
 * dimensions kept apart: task, language, preservation, follow-up.
 *
 * ON DEMAND ONLY, run by the owner, never on a timer: each fixture turn is one
 * chat turn on the shared free allowance (one model call, a second only when a
 * guard refuses the first; the clarification and practice turns spend none).
 * The five fixtures are 11 turns, so a full run is about 9 to 18 calls.
 *
 * Keys come from the environment exactly as the app reads them (the HEIDI_*
 * chain variables and the vendors' keys); with none, every turn reports
 * «no answer».
 */
import { FIXTURES, runFixture, summarise, type TurnScore } from "../lib/domain/chat/eval/correspondence.ts";
import { respondInThread } from "../lib/domain/chat/respond.ts";
import { soloThread } from "../lib/domain/chat/thread.ts";

const args = process.argv.slice(2);
const only = args.includes("--fixture") ? args[args.indexOf("--fixture") + 1] : undefined;
const chosen = FIXTURES.filter((f) => !only || f.id === only);
if (chosen.length === 0) throw new Error(`no fixture ${only}: ${FIXTURES.map((f) => f.id).join(", ")}`);

const all: TurnScore[] = [];
for (const fixture of chosen) {
  const scores = await runFixture(fixture, async (messages, locale) => {
    const r = await respondInThread({ thread: soloThread(), messages, locale });
    return r.status === "answered" ? r.answer : null;
  });
  all.push(...scores);
  console.log(`\n${fixture.id} — ${fixture.about}`);
  scores.forEach((s, i) => console.log(`  turn ${i + 1}: task ${s.task}, language ${s.language}, preservation ${s.preservation}, follow-up ${s.followUp}${s.notes.length ? `  (${s.notes.join("; ")})` : ""}`));
}
const total = summarise(all);
console.log(`\nTask ${total.task} · Language ${total.language} · Preservation ${total.preservation} · Follow-up ${total.followUp}`);
