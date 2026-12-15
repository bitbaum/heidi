/**
 * `pnpm run dialect:pipeline [area …]`: the stages a new dialect passes
 * through (`lib/lexicon/pipeline.ts`), Bern and Valais by default, counted
 * from the repository. Prints Markdown. No network, no model call.
 */
import { PIPELINE_AREAS, runPipeline } from "../lib/lexicon/pipeline.ts";

const areas = process.argv.slice(2).filter((a) => !a.startsWith("-"));
for (const area of areas.length > 0 ? areas : PIPELINE_AREAS) {
  const run = runPipeline(area);
  console.log(`\n## ${area}\n`);
  console.log("| Stage | Done | Measured |");
  console.log("|---|---|---|");
  for (const s of run.stages) console.log(`| ${s.id} | ${s.done ? "yes" : "no"} | ${s.detail} |`);
  console.log(`\nKnown course words: ${run.cells.filter((c) => c.status !== "unknown").map((c) => `${c.headword} → ${c.forms.map((f) => f.text).join(" / ")}`).join("; ") || "none"}`);
}
