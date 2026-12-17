/**
 * Two different questions, kept apart on purpose.
 *
 * `replyLanguage`: the default for practice and casual language coaching,
 * always the taught variety. Everyday tasks choose their output separately
 * in `respond.ts`: received messages/explanations use the learner's language;
 * written drafts normally use the written standard, unless requested otherwise.
 * This extends the earlier dialect-only policy for practical communication.
 *
 * `learnerLanguage`: which language is the learner's OWN. It reads their
 * instructions and history, then the interface language. Callers exclude
 * received correspondence: the sender's words are not the learner's language.
 * A short word, a name or a line in the variety cannot decide it alone.
 *
 * Deterministic on purpose: stopword and script counts, no model call and no
 * dependency. A wrong guess is cheap (the next message wins).
 */
import { EXPLANATION_LANGUAGE, LOCALES, type Locale } from "../../i18n/locales.ts";
import { STOP, GERMAN_ASKING } from "../../config/reply-language-words.ts";
import { packInScope } from "../../variety/scope.ts";
import { readDialect } from "../../variety/detect.ts";

export type ReplyLanguage = {
  /** a site language (`en`, `fr`, `ru`...) or another ISO-ish code. */
  code: string;
  /** The name the model is told ("English", "Zurich German (Züridütsch)", "Spanish"). */
  name: string;
  /** Where it came from: the latest message, an earlier one, or the interface. */
  why: "typed" | "history" | "locale";
};

type Reading = { code: string | null; asking: boolean };

const GLYPH_SCRIPTS: Array<[RegExp, string, string]> = [
  [/[Ѐ-ӿ]/g, "ru", "Russian"],
  [/[؀-ۿ]/g, "ar", "Arabic"],
  [/[֐-׿]/g, "he", "Hebrew"],
  [/[Ͱ-Ͽ]/g, "el", "Greek"],
  [/[ऀ-ॿ]/g, "hi", "Hindi"],
  [/[฀-๿]/g, "th", "Thai"],
  [/[぀-ヿ]/g, "ja", "Japanese"],
  [/[가-힯]/g, "ko", "Korean"],
  [/[一-鿿]/g, "zh", "Chinese"],
];

const NAMES: Record<string, string> = {
  es: "Spanish",
  pt: "Portuguese",
  nl: "Dutch",
  ar: "Arabic",
  he: "Hebrew",
  el: "Greek",
  hi: "Hindi",
  th: "Thai",
  ja: "Japanese",
  ko: "Korean",
  zh: "Chinese",
};

const SITE: Record<string, Locale> = Object.fromEntries(LOCALES.filter((l) => l !== "rm").map((l) => [l, l]));
/** The site language that IS the taught variety, from the pack's own tag. */
const varietyCode = () => packInScope().tag.split("-")[0]!;

/** What the learner wrote in their own words: no quoted text, no links, no addresses. */
function ownWords(text: string): string {
  return text
    .replace(/«[^»]*»|“[^”]*”|„[^“”]*[“”]|"[^"]*"|‹[^›]*›/g, " ")
    .replace(/https?:\/\/\S+|\S+@\S+\.\S+/g, " ")
    .replace(/\d+/g, " ");
}

function words(text: string): string[] {
  return (ownWords(text).toLowerCase().match(/[\p{L}][\p{L}'’]*/gu) ?? []).map((w) => w.replace(/’/g, "'"));
}

/**
 * The language of one message, or null when it cannot say. Two stopword hits
 * are the least that count: one word, a name, «ok» or «Le Bilan» are not enough
 * to move a conversation out of the language it is in.
 */
export function readLanguage(text: string): Reading {
  const own = ownWords(text);
  for (const [re, code] of GLYPH_SCRIPTS) {
    const hits = own.match(re)?.length ?? 0;
    const letters = own.match(/\p{L}/gu)?.length ?? 0;
    if (hits >= 2 && letters > 0 && hits / letters >= 0.4) return { code, asking: true };
  }
  const ws = words(text);
  if (ws.length === 0) return { code: null, asking: false };
  const score: Record<string, number> = {};
  for (const [code, set] of Object.entries(STOP)) score[code] = ws.filter((w) => set.has(w)).length;
  // The taught variety shares many words with German; the pack's own forms decide, not a list here.
  const verdict = readDialect(own, packInScope()).verdict;
  if (verdict === "consistent" || verdict === "area") return { code: varietyCode(), asking: false };
  const ranked = Object.entries(score).sort((a, b) => b[1] - a[1]);
  const [top, topScore] = ranked[0]!;
  const second = ranked[1]?.[1] ?? 0;
  if (topScore < 2 || topScore === second) return { code: null, asking: false };
  if (top === "de") return { code: "de", asking: GERMAN_ASKING.test(own) };
  return { code: top, asking: true };
}

function named(code: string): string {
  const site = SITE[code];
  return site ? EXPLANATION_LANGUAGE[site] : (NAMES[code] ?? code);
}

/**
 * What the learner's message says about the language of the ANSWER.
 * A message in the variety, or in Standard German pasted at Heidi, is
 * something to explain, not a request in that language: it says nothing here.
 */
function requested(text: string, locale: Locale, translating: boolean): string | null {
  const r = readLanguage(text);
  if (!r.code) return null;
  if (r.code === varietyCode()) return locale === varietyCode() ? varietyCode() : null;
  // On Translate the message IS the text to carry over: a question in the
  // bridge («Guten Morgen, wie geht es dir?») is the source, not a request to
  // be answered in it. Live on 9f8de40 (2026-12-05) it turned an English and a
  // Russian learner's explanation and footer into the written standard.
  if (r.code === "de") return (r.asking && !translating) || locale === "de" ? "de" : null;
  return r.code;
}

/** What Heidi writes in: the taught variety, from the pack's own tag and names. */
export function replyLanguage(): ReplyLanguage {
  return { code: varietyCode(), name: `${packInScope().name} (${packInScope().endonym})`, why: "locale" };
}

/**
 * The learner's own language, for the on-demand paths. `learnerMessages` is
 * every message the learner wrote, oldest first, the latest last. Heidi's own
 * turns are never passed: what she wrote says nothing about what the learner reads.
 */
export function learnerLanguage(args: {
  learnerMessages: readonly string[];
  locale: Locale;
  /** Translate: the messages are texts to carry over, so the bridge in them says nothing about the reader. */
  translating?: boolean;
}): ReplyLanguage {
  const { learnerMessages, locale, translating = false } = args;
  const latest = learnerMessages[learnerMessages.length - 1] ?? "";
  const now = requested(latest, locale, translating);
  if (now) return { code: now, name: named(now), why: "typed" };
  for (let i = learnerMessages.length - 2; i >= 0; i--) {
    const before = requested(learnerMessages[i]!, locale, translating);
    if (before) return { code: before, name: named(before), why: "history" };
  }
  return { code: locale === "rm" ? "de" : locale, name: EXPLANATION_LANGUAGE[locale], why: "locale" };
}

/** The site language whose dictionary words a refusal or a hint, or the interface's own when the language is not one of them. */
export function siteLocaleOf(language: ReplyLanguage, fallback: Locale): Locale {
  return SITE[language.code] ?? fallback;
}
