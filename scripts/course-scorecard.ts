/**
 * `pnpm run course:scorecard`: how far each course is, counted from the repo.
 * Prints Markdown, so a run can be pasted into docs/product. No network, no model call.
 */
import { scorecard, type Score } from "../lib/course/scorecard.ts";

const rows = scorecard();
const gate = (s: Score) => `${s.gatesPassed} of ${s.gatesKnown}`;

console.log(`Counted ${new Date().toISOString().slice(0, 10)}.\n`);
console.log("| Subject | Course content (Zurich = 100 %) | Evidence gates passed | Groundwork that exists |");
console.log("|---|---|---|---|");
for (const s of rows) console.log(`| ${s.subject.name} | ${s.parity} % | ${gate(s)} | ${s.groundwork.join("; ") || "nothing yet"} |`);

const zurich = rows[0]!;
console.log("\nParts counted (Zurich's count is the reference):\n");
console.log("| Part | Zurich |");
console.log("|---|---|");
for (const p of zurich.parts) console.log(`| ${p.label} | ${p.of} |`);

console.log("\nEvidence gates for Zurich:\n");
for (const g of zurich.gates) console.log(`- ${g.passed === null ? "?" : g.passed ? "yes" : "no"} — ${g.label}${g.note ? ` (${g.note})` : ""}`);
