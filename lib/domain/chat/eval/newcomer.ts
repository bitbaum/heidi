/**
 * The newcomer evaluation: the questions somebody new types into the chat in
 * their first week («how do I say…», «what does … mean», a message from the
 * landlord), each answer scored on seven properties kept apart.
 *
 *   answered  an answer came back at all
 *   checked   nothing in the variety is shown that the gates did not pass:
 *             no refused line, no line named as doubtful, no second unchecked
 *             version of the line in the explanation, no gloss of a word the
 *             shown lines do not hold
 *   house     every line shown in the variety is in the house spelling
 *             (`variety/purity.ts`, against the course's own lines)
 *   preferred the forms the course writes for this (`prefer`) are there, and
 *             the forms it refuses (`avoid`) are not
 *   meaning   the line says what was asked (`meaning` on the line, `textHas`
 *             on the explanation of a received phrase)
 *   standard  the written-standard line says it as the standard says it
 *   label     the explanation is in the language the footer names, and in
 *             the reader's own language where the profile asks for that
 *
 * One score would hide which one broke; the live failure this was written
 * for (2026-12-17) failed four of them at once and passed the gate.
 *
 * The questions are course data (`variety/packs/*-chat-eval.ts`). The
 * owner's script (`scripts/chat-quality-eval.ts`) runs them against a real
 * chain; nothing runs them on a timer or in CI, because every run spends
 * model calls. Pure.
 */
import { isLocale, type Locale } from "../../../i18n/locales.ts";
import type { Hears } from "../../profile/profile.ts";
import type { VarietyPack } from "../../../variety/pack.ts";
import { purityProblems } from "../../../variety/purity.ts";
import { readDialect } from "../../../variety/detect.ts";
import { readLanguage } from "../reply-language.ts";
import type { Answer, Mode } from "../types.ts";
import { restatesLine } from "../shown-lines.ts";

export type NewcomerExpect = {
  mode?: Mode;
  /** Each must match the line to send: what it has to say. */
  meaning?: RegExp[];
  /** Each must match the explanation (a received phrase, a drafted reply). */
  textHas?: RegExp[];
  /** Forms the course writes for this; each must match a line shown in the variety. */
  prefer?: RegExp[];
  /** Forms that must appear in no line shown in the variety. */
  avoid?: RegExp[];
  /** Each must match the written-standard line. Absent: none is required. */
  standard?: RegExp[];
  /** None may match the written-standard line. */
  standardAvoid?: RegExp[];
  /** The language the explanation must be in (a site language code). */
  explainIn?: string;
};

export type NewcomerCase = {
  id: string;
  about: string;
  ask: string;
  locale: Locale;
  /** What the learner's profile says they follow, sent as the client sends it. Absent: signed out, no profile. */
  hears?: Hears;
  expect: NewcomerExpect;
};

export type Verdict = "pass" | "fail" | "n/a";
export const PROPERTIES = ["answered", "checked", "house", "preferred", "meaning", "standard", "label"] as const;
export type Property = (typeof PROPERTIES)[number];
export type CaseScore = Record<Property, Verdict> & { notes: string[] };


/** Every string the reader is shown as the variety, with where it stands. */
export function varietyLines(answer: Answer, pack: VarietyPack): { where: string; text: string }[] {
  const taught = pack.tag.split("-")[0];
  const out: { where: string; text: string }[] = [];
  if (answer.dialect) out.push({ where: "line", text: answer.dialect });
  if (answer.explainedIn === taught && answer.text) out.push({ where: "explanation", text: answer.text });
  for (const s of answer.suggestions) if (s.variety !== "bridge") out.push({ where: `suggestion ${s.label}`, text: s.text });
  for (const g of answer.glosses) out.push({ where: "gloss", text: g.form });
  for (const r of answer.replies ?? []) out.push({ where: "reply", text: r });
  return out;
}

function standardLine(answer: Answer): string {
  const bridge = answer.suggestions.find((s) => s.variety === "bridge");
  if (bridge) return bridge.text;
  // A written draft is the whole answer, in `text` (`everyday.ts`).
  return answer.task === "draft" || answer.task === "reply" ? answer.text : "";
}

const missing = (patterns: readonly RegExp[], text: string) => patterns.filter((p) => !p.test(text)).map(String);

export function scoreCase(c: NewcomerCase, answer: Answer | null, pack: VarietyPack, published: readonly string[]): CaseScore {
  const notes: string[] = [];
  const na: CaseScore = { answered: "fail", checked: "n/a", house: "n/a", preferred: "n/a", meaning: "n/a", standard: "n/a", label: "n/a", notes: ["no answer"] };
  if (!answer) return na;
  const e = c.expect;
  const lines = varietyLines(answer, pack);
  const line = answer.dialect ?? answer.suggestions.find((s) => s.variety !== "bridge")?.text ?? "";

  // checked
  const unchecked: string[] = [];
  if (answer.dialect && answer.dialectClean === false) unchecked.push(`refused line shown: ${answer.dialect}`);
  if (answer.unvouched?.length) unchecked.push(`doubtful words shown: ${answer.unvouched.join(", ")}`);
  for (const s of answer.suggestions) if (s.variety !== "bridge" && !s.clean) unchecked.push(`refused suggestion shown: ${s.text}`);
  if (answer.dialect && restatesLine(answer.text, answer.dialect)) unchecked.push(`second version of the line in the explanation: ${answer.text}`);
  const shownText = lines.filter((l) => l.where !== "gloss").map((l) => l.text.toLocaleLowerCase()).join(" ");
  for (const g of answer.glosses) if (!shownText.includes(g.form.toLocaleLowerCase())) unchecked.push(`gloss of a word no line holds: ${g.form}`);
  notes.push(...unchecked);

  // house
  const impure = lines.flatMap((l) => purityProblems(l.text, pack, published).map((p) => `${l.where}: «${p.form}»${p.suggest ? ` → «${p.suggest}»` : ""}`));
  notes.push(...impure.map((p) => `house ${p}`));

  // preferred
  const shownAll = lines.map((l) => l.text).join("\n");
  const avoided = (e.avoid ?? []).filter((p) => lines.some((l) => p.test(l.text))).map(String);
  const preferMissing = missing(e.prefer ?? [], shownAll);
  if (avoided.length) notes.push(`avoid matched: ${avoided.join(" ")}`);
  if (preferMissing.length) notes.push(`prefer missing: ${preferMissing.join(" ")}`);
  const preferred: Verdict = !e.prefer && !e.avoid ? "n/a" : avoided.length === 0 && preferMissing.length === 0 ? "pass" : "fail";

  // meaning
  const meaningMissing = [...missing(e.meaning ?? [], line), ...missing(e.textHas ?? [], answer.text)];
  if (meaningMissing.length) notes.push(`meaning missing: ${meaningMissing.join(" ")}`);
  const meaning: Verdict = !e.meaning && !e.textHas ? "n/a" : meaningMissing.length === 0 ? "pass" : "fail";

  // standard
  let standard: Verdict = "n/a";
  if (e.standard) {
    const std = standardLine(answer);
    const dialectal = std ? ["consistent", "area"].includes(readDialect(std, pack).verdict) : false;
    const wrong = (e.standardAvoid ?? []).filter((p) => p.test(std)).map(String);
    const lacking = missing(e.standard, std);
    if (!std) notes.push("no written-standard line");
    else {
      if (dialectal) notes.push(`standard line reads as the variety: ${std}`);
      if (wrong.length) notes.push(`standard avoid matched: ${wrong.join(" ")}`);
      if (lacking.length) notes.push(`standard missing: ${lacking.join(" ")}`);
    }
    standard = std && !dialectal && wrong.length === 0 && lacking.length === 0 ? "pass" : "fail";
  }

  // label: the explanation is in the language the footer names
  // Only a site language counts as a reading: the stopword detector calls a
  // short line of the variety Portuguese («e», «para»), which is no claim.
  const reading = readLanguage(answer.text).code;
  const read = reading !== null && isLocale(reading) ? reading : null;
  const labelWrong = (read !== null && read !== answer.explainedIn) || (e.explainIn !== undefined && answer.explainedIn !== e.explainIn);
  if (labelWrong) notes.push(`label says ${answer.explainedIn ?? "?"}, text reads ${read ?? "?"}${e.explainIn ? `, expected ${e.explainIn}` : ""}`);
  const label: Verdict = read === null && e.explainIn === undefined ? "n/a" : labelWrong ? "fail" : "pass";

  return {
    answered: "pass",
    checked: unchecked.length === 0 ? "pass" : "fail",
    house: lines.length === 0 ? "n/a" : impure.length === 0 ? "pass" : "fail",
    preferred,
    meaning,
    standard,
    label,
    notes,
  };
}

/** Per property: passes over the cases it applied to. */
export function tally(scores: readonly CaseScore[]): Record<Property, { pass: number; of: number }> {
  return Object.fromEntries(
    PROPERTIES.map((p) => {
      const applied = scores.filter((s) => s[p] !== "n/a");
      return [p, { pass: applied.filter((s) => s[p] === "pass").length, of: applied.length }];
    }),
  ) as Record<Property, { pass: number; of: number }>;
}
