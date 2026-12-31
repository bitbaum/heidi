/**
 * EVERY WORD A COURSE TEACHES, AGAINST THE SPELLING DICTIONARY OF ITS LANGUAGE.
 *
 * For a language nobody here speaks. A model writes a plausible word that does
 * not exist, or an idiom's form where the written standard has another, and no
 * test in this repository can see it: the tests know our lines, not the
 * language. The dictionary's own makers do.
 *
 *   node --experimental-strip-types scripts/audit/spelling.ts <course> <folder with .aff and .dic>
 *
 * Runs on GitHub (`.github/workflows/spelling.yml`), which fetches the
 * dictionary for the run; it is not kept in this repository. Needs `hunspell`.
 * It finds a word that does not exist. It cannot see a right word in the wrong
 * place: that is a speaker's to read.
 *
 * `spelling/<course>.txt`: names and words the dictionary lacks, one per line
 * with the reason after `#`. The interface in that language is reported as
 * well and fails nothing yet: it quotes German forms on every other page.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { courseById } from "../../lib/course/registry.ts";
import { getDictionary } from "../../lib/i18n/index.ts";
import { isLocale } from "../../lib/i18n/locales.ts";
import { situationsFor } from "../../lib/situations/active.ts";
import { packOf } from "../../lib/variety/active.ts";

const [courseId, folder] = process.argv.slice(2);
const course = courseId ? courseById(courseId) : undefined;
if (!course || !folder) throw new Error("spelling.ts <course> <folder with .aff and .dic>");
const pack = packOf(course);

const filesIn = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? filesIn(join(dir, f)) : [join(dir, f)]));
const aff = filesIn(folder).filter((f) => f.endsWith(".aff") && !/hyph/i.test(f));
if (aff.length !== 1) throw new Error(`expected one .aff in ${folder}, found: ${aff.join(", ") || "none"}`);
const dictionary = aff[0]!.replace(/\.aff$/, "");

/** Words of a text; an elided one («l’», «d’») is no word of its own. */
const wordsOf = (text: string): string[] => text.normalize("NFC").replace(/\p{L}+['’]/gu, " ").match(/\p{L}{2,}/gu) ?? [];
const collect = (texts: Iterable<string>) => {
  const where = new Map<string, string>();
  for (const text of texts) for (const word of wordsOf(text)) if (!where.has(word)) where.set(word, text);
  return where;
};
const unknown = (where: ReadonlyMap<string, string>): string[] => {
  const run = spawnSync("hunspell", ["-i", "UTF-8", "-d", dictionary, "-l"], { input: [...where.keys()].join("\n"), encoding: "utf8", maxBuffer: 1 << 26 });
  if (run.status !== 0) throw new Error(run.stderr || String(run.error));
  return [...new Set(run.stdout.split("\n").filter(Boolean))];
};
/** What the dictionary would write instead, for a person to choose from. */
const instead = (words: readonly string[]): ReadonlyMap<string, string> => {
  const run = spawnSync("hunspell", ["-i", "UTF-8", "-d", dictionary, "-a"], { input: words.map((w) => `^${w}`).join("\n"), encoding: "utf8", maxBuffer: 1 << 26 });
  return new Map([...run.stdout.matchAll(/^& (\S+) [^:]*: (.+)$/gm)].map((m) => [m[1]!, m[2]!]));
};
const strings = function* (value: unknown): Generator<string> {
  if (typeof value === "string") yield value;
  else if (value && typeof value === "object") for (const v of Object.values(value)) yield* strings(v);
};

const allowed = new Set(
  readFileSync(new URL(`./spelling/${course.id}.txt`, import.meta.url), "utf8").split("\n").map((line) => line.split("#")[0]!.trim()).filter(Boolean),
);
const taught = collect([
  ...situationsFor(pack).flatMap((d) => d.situations.flatMap((s) => s.phrases.map((p) => p.target))),
  ...(pack.vocabulary ?? []).map((v) => v.target),
  ...(pack.grammar ?? []).flatMap((t) => t.examples.map((e) => e.target)),
]);
const wrong = unknown(taught).filter((word) => !allowed.has(word));
const stale = [...allowed].filter((word) => !taught.has(word));

console.log(`${course.id}: ${taught.size} different words taught, ${wrong.length} the dictionary does not know.`);
const offers = instead(wrong);
for (const word of wrong) console.log(`  ${word}\t(${offers.get(word) ?? "no suggestion"})\t«${taught.get(word)}»`);
if (stale.length) console.log(`No longer taught, take out of spelling/${course.id}.txt: ${stale.join(", ")}`);

// TRY=«word word …»: which of these does the dictionary know? For choosing between forms.
const tried = (process.env.TRY ?? "").split(/\s+/).filter(Boolean);
if (tried.length) {
  const no = new Set(unknown(new Map(tried.map((word) => [word, word]))));
  console.log(`\nKnown: ${tried.filter((word) => !no.has(word)).join(" ")}\nUnknown: ${[...no].join(" ")}`);
}

if (isLocale(course.id)) {
  const shown = collect(strings(getDictionary(course.id)));
  const odd = unknown(shown);
  console.log(`\nThe interface: ${shown.size} different words, ${odd.length} unknown (for reading, fails nothing).`);
  const better = instead(odd);
  for (const word of odd) console.log(`  ${word}\t(${better.get(word) ?? "no suggestion"})\t«${shown.get(word)!.replace(/\s+/g, " ").slice(0, 90)}»`);
}
process.exit(wrong.length || stale.length ? 1 : 0);
