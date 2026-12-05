import { test } from "node:test";
import assert from "node:assert/strict";
import { PACK_ITEMS } from "./published.ts";
import { verifyItems } from "./kinds/build.ts";
import { SITUATIONS as SITUATION_PACKS } from "../../situations/active.ts";
import { modeMatters } from "./habit.ts";
import { sittingPool } from "./pool.ts";

// The audit's own list (kept in the test: the leak check keeps Standard German words out of the app code).
/**
 * The German function words a true/false claim must not hinge on.
 *
 * «Am Sunntig wird nöd gwäsche.» as «Am Sonntag wird gewaschen.»: «Stimmt?»
 * turns on one little word, and the owner's verdict was "this question is
 * useless" (2026-12-05). Negation, the modals, here/there, the question words
 * and the like are taught by producing them (build the sentence, fill the
 * gap), and a claim that differs from the line in nothing else tests whether
 * the reader noticed one word, not whether they understood the line.
 * Content words — a day, a number, a colour, a person — are what a heard
 * line is for, and stay.
 */
const FUNCTION_WORDS: ReadonlySet<string> = new Set([
  "nicht", "nichts", "kein", "keine", "keinen", "keinem", "keiner", "nie", "niemand", "nein", "ja", "doch",
  "noch", "schon", "mehr", "immer", "etwas", "hier", "dort", "da", "wann", "wo", "wer", "was", "wie", "wohin", "woher",
  "kann", "kannst", "können", "könnt", "könnte", "könntest", "könnten", "muss", "musst", "müssen", "müsst", "müsste", "müssten",
  "darf", "darfst", "dürfen", "dürft", "dürfte", "soll", "sollst", "sollen", "sollte", "will", "willst", "wollen", "wollt", "wollte",
  "und", "oder", "aber", "auch", "nur", "gar", "sehr", "zu", "ob", "dass", "wenn", "weil",
]);

/** The words in which two German sentences differ, each side (case-folded). */
function differingWords(a: string, b: string): { left: string[]; right: string[] } {
  const words = (text: string): string[] => text.toLocaleLowerCase("de").match(/[\p{L}]+/gu) ?? [];
  const [x, y] = [words(a), words(b)];
  return { left: x.filter((w) => !y.includes(w)), right: y.filter((w) => !x.includes(w)) };
}

/** Whether a claim and its sentence differ ONLY in function words (`FUNCTION_WORDS`). */
function hingesOnFunctionWord(truth: string, miss: string): boolean {
  const { left, right } = differingWords(truth, miss);
  const all = [...left, ...right];
  return all.length > 0 && all.every((w) => FUNCTION_WORDS.has(w));
}

/**
 * DHE-21 addendum 1: no true/false item hinges on one function word.
 *
 * The audit of the whole bank, by kind: `verify` is the only true/false kind
 * (`spot` finds a Standard German word in a line and `pair` picks the Zurich
 * form; both are identification with four-plus candidates or a real
 * contrast, kept on purpose). Every remaining `verify` states its reason: the
 * word it turns on is a content word.
 */
// «Stimmt das?» stays in the bank as a heard line's ledger item; what is ASKED as a claim is `askedAlone`.
const verify = sittingPool({ kind: "all" }).filter((i) => i.kind === "verify");
const allVerify = PACK_ITEMS.filter((i) => i.kind === "verify");

test("no true/false item is asked on its own: none hinges on one function word, because none is asked", () => {
  assert.equal(verify.length, 0, `${verify.length} standalone true/false items are still asked`);
  assert.ok(allVerify.length > 500, "the heard lines keep their ledger items");
  // The reason, measured: what the cut removed.
  const falseOnes = allVerify.filter((i) => i.kind === "verify" && !i.correct);
  const functionWord = falseOnes.filter((i) => i.kind === "verify" && hingesOnFunctionWord(i.truth, i.meaning));
  console.log(`DHE-21 true/false audit: ${allVerify.length} claims, ${falseOnes.length} false of which ${functionWord.length} turn on a function word (e.g. «${functionWord[0] && functionWord[0].kind === "verify" ? functionWord[0].said : ""}»)`);
  assert.ok(functionWord.length > 100);
});

test("every heard line no longer asked true/false is practised by producing it: fill the gap, write it or build it", () => {
  const kept = new Set(verify.map((i) => i.id.replace("verify:", "")));
  const produced = new Set(
    PACK_ITEMS.filter((i) => ["cloze", "translate", "build"].includes(i.kind) && i.source.kind === "situation" && i.source.line !== undefined).map((i) => {
      const s = i.source as { scene: string; line: number };
      return `${s.scene}:${s.line}`;
    }),
  );
  assert.equal(verifyItems(SITUATION_PACKS, "de").length, allVerify.length, "the ledger items (a heard line's progress) all remain");
  let cut = 0;
  const unconverted: string[] = [];
  for (const pack of SITUATION_PACKS) for (const scene of pack.situations) scene.phrases.forEach((phrase, index) => {
    const key = `${scene.id}:${index}`;
    if (phrase.direction !== "hear" || kept.has(key)) return;
    cut += 1;
    if (!produced.has(key)) unconverted.push(key);
  });
  console.log(`DHE-21 true/false audit: ${verify.length} kept, ${cut} heard lines cut from true/false, ${cut - unconverted.length} of them converted (asked as fill-the-gap, write or build), ${unconverted.length} cut`);
  assert.ok(cut > 500);
  assert.deepEqual(unconverted, [], "a cut line with no production item is lost to the learner");
});

test("the answer switcher is drawn only where the way of answering changes the task", () => {
  for (const kind of ["verify", "spot", "pair", "reply", "gist", "clock", "match", "auxiliary", "gaptext", "build", "card", "pick", "transform", "form"] as const) {
    const sample = PACK_ITEMS.find((i) => i.kind === kind);
    assert.ok(sample, kind);
    assert.equal(modeMatters(sample), false, `${kind} must not show Wählen/Zusammensetzen/Schreiben`);
  }
  for (const kind of ["translate", "cloze", "article"] as const) assert.equal(modeMatters(PACK_ITEMS.find((i) => i.kind === kind)!), true, kind);
  assert.equal(modeMatters({ id: "meaning:velo", kind: "meaning" }), true);
});
