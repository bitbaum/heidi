import type { Answer } from "../chat/types.ts";

/**
 * SHAREABLE ANSWERS (PRD §11, SH01–SH08): a phrase Heidi gave, published as a
 * public page under our address, so a link to it unfurls as a card.
 *
 * WHAT MAY BECOME A PAGE. Only a PHRASE or an EXPLANATION: the learner said
 * what they meant (`produce`) or asked about the language (`answer`), and
 * Heidi gave one sendable line the gate passed. Never an answer about a
 * message somebody RECEIVED (`understand`, or the `received` task), never a
 * reply or a draft of correspondence, never a role-play or a review of the
 * learner's own text (C07: the original stays private unless they publish it
 * on purpose, and a page is not where that happens).
 *
 * WHAT A PAGE HOLDS. The phrase, one line of meaning in the page's language,
 * and the language of that line. Nothing about the person who shared it, the
 * conversation, or when (SH06). A share is refused, never edited, when the
 * phrase or its meaning looks like it carries somebody's detail (an address,
 * a number, a link) or is rude (SH07): we cannot strip a name we cannot
 * recognise, so we do not publish what might be one.
 *
 * Pure, so the browser can decide whether to OFFER Share and the server can
 * decide again, from scratch, whether to PUBLISH: the client is never trusted
 * with the second question.
 */

/** Longest phrase a page shows: a greeting or a sentence, not a paragraph. */
export const MAX_PHRASE = 120;
/** Longest meaning: one or two sentences. */
export const MAX_MEANING = 280;

/** Tasks whose answer is about correspondence or the learner's own private text. */
const PRIVATE_TASKS = new Set(["received", "reply", "draft", "clarify-reply", "roleplay", "review", "live", "practise"]);

export type Refusal = "kind" | "unchecked" | "long" | "personal" | "rude" | "empty";
export type Shareable = { ok: true; phrase: string; meaning: string } | { ok: false; reason: Refusal };

/** Something that reads as a person's detail: an address, a handle, a link, a number long enough to be a phone or an account. */
const PERSONAL = /[@#]|https?:\/\/|www\.|\b[\w-]+\.(?:ch|com|de|org|net|li|at|fr|it)\b|\d[\d\s/.-]{4,}\d/iu;

/** Is this answer a phrase or an explanation at all? Decides only whether Share is OFFERED. */
export function shareableKind(answer: Pick<Answer, "mode" | "task" | "dialect" | "dialectClean">): boolean {
  if (answer.mode === "understand") return false;
  if (answer.task && PRIVATE_TASKS.has(answer.task)) return false;
  return Boolean(answer.dialect?.trim()) && answer.dialectClean !== false;
}

/**
 * The page a share would publish, or why not. `asked` is the learner's own
 * line: a long or multi-line one is a pasted message, whatever the model
 * thought it was answering, and is refused here too.
 *
 * `rude` is passed in (the exchange's word list on the server, nothing in a
 * test) so this file stays free of the moderation module's imports.
 */
export function shareable(
  answer: Pick<Answer, "mode" | "task" | "dialect" | "dialectClean" | "local" | "text">,
  asked: string,
  rude: (text: string) => boolean = () => false,
): Shareable {
  if (!shareableKind(answer)) return { ok: false, reason: answer.dialectClean === false ? "unchecked" : "kind" };
  const phrase = clean(answer.dialect ?? "");
  // The quiet line in the learner's language when there is one, else the
  // explanation's first sentence: a meaning, not Heidi's whole answer.
  const meaning = clean(answer.local?.trim() ? answer.local : firstSentence(clean(answer.text)));
  if (!phrase || !meaning) return { ok: false, reason: "empty" };
  if (phrase.length > MAX_PHRASE || meaning.length > MAX_MEANING) return { ok: false, reason: "long" };
  if (asked.length > 200 || /\n\s*\n|\n.*\n/.test(asked)) return { ok: false, reason: "kind" };
  if (PERSONAL.test(phrase) || PERSONAL.test(meaning)) return { ok: false, reason: "personal" };
  if (rude(phrase) || rude(meaning)) return { ok: false, reason: "rude" };
  return { ok: true, phrase, meaning };
}

function firstSentence(text: string): string {
  const match = text.match(/^.+?[.!?](?=\s|$)/u);
  return match ? match[0] : text;
}

/** One line, no markup, no doubled spaces. */
function clean(text: string): string {
  return text
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * The phrase as a key: one canonical page per phrase however it was typed
 * (SH03). Case, punctuation and spacing do not make a second page.
 */
export function phraseKey(phrase: string): string {
  return phrase
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** A readable address for a phrase: «Guete Morge!» → `guete-morge`. Umlauts as their letter pairs. */
export function slugOf(phrase: string): string {
  const base = phraseKey(phrase)
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return base || "phrase";
}

/** A slug in an address: lower-case letters, digits and single hyphens, no longer than a slug can be. */
export function isSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 64;
}

/** Share pages are off until the owner turns them on (`HEIDI_SHARE_PAGES=1`): a public page under our address is a decision. */
export function sharePagesOn(env: Record<string, string | undefined> = process.env): boolean {
  return env.HEIDI_SHARE_PAGES === "1";
}
