/**
 * How deep each grammar topic's practice is: questions per topic and per
 * level (Easy / Medium / Hard, `lib/domain/mastery/difficulty.ts`).
 *
 *   node --no-warnings --experimental-strip-types scripts/audit/grammar-depth.ts
 *
 * Counted over what a sitting on the topic can ask (`sittingPool`), by the
 * hardest level each question can be asked at, with the topic's own authored
 * drills (`GrammarTopic.drills`) beside it. `lib/variety/drills.test.ts` holds
 * the minimums; this prints the table.
 */
import { topTierOf, TIERS } from "../../lib/domain/mastery/difficulty.ts";
import { sittingPool } from "../../lib/domain/practice/pool.ts";
import { fromDrillSet } from "../../lib/domain/practice/kinds/drill.ts";
import { VARIETY } from "../../lib/variety/active.ts";

const rows: string[] = ["| topic | easy | medium | hard | all | of which drills |", "|---|---|---|---|---|---|"];
let total = 0;
for (const topic of VARIETY.grammar ?? []) {
  const pool = sittingPool({ kind: "topic", id: topic.id });
  const by = Object.fromEntries(TIERS.map((tier) => [tier, pool.filter((item) => topTierOf(item) === tier).length]));
  const drills = pool.filter((item) => fromDrillSet(item)).length;
  total += pool.length;
  rows.push(`| ${topic.id} | ${by.easy} | ${by.medium} | ${by.hard} | ${pool.length} | ${drills} |`);
}
console.log(rows.join("\n"));
console.log(`\n${(VARIETY.grammar ?? []).length} topics, ${total} questions`);
