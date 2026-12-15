/**
 * What a correspondence has AGREED, kept by code through every revision (C02).
 *
 * «Make it shorter» is the request most likely to lose a fact: a shorter
 * draft is a draft with fewer things in it, and the model picks which. Live,
 * the time that had just been agreed went. So the facts are found here, from
 * the received text, the learner's own instructions and the previous draft,
 * and handed to the model as an anchor; after it answers, `missingFacts`
 * checks the draft still holds each one.
 *
 * Which facts. Only what can be compared without a model: clock times and
 * dates written with digits, links, email addresses, phone numbers, amounts,
 * and the two names a letter's greeting and signature give. A weekday is
 * named in the anchor but not checked: a French draft says «jeudi» for
 * «Donnerstag», and a check that cannot tell those apart would refuse a right
 * answer.
 *
 * AGREED means: in the learner's instructions (their decisions), or in the
 * previous draft AND in something the learner wrote. A detail only the model
 * or only the sender wrote is not an agreement and is not pinned: a proposed
 * time the reply declines must be free to go.
 *
 * Pure.
 */
import { letterParties } from "./everyday.ts";
import { timeExpressions } from "./schedule.ts";

const URL = /https?:\/\/[^\s<>"«»)]+[^\s<>"«».,;:!?)]/giu;
const EMAIL = /[\p{L}\d._%+-]+@[\p{L}\d.-]+\.\p{L}{2,}/giu;
const PHONE = /(?<![\d])(?:\+\d{2}[\s\d]{9,14}|0\d{2}[\s/]?\d{3}[\s]?\d{2}[\s]?\d{2})(?![\d])/g;
const AMOUNT = /(?:(?:CHF|Fr\.|EUR|€|\$)\s?\d[\d'’.,]*(?:\s?[-–]{1,2})?|\d[\d'’.,]*\s?(?:CHF|Franken|francs|franchi|Fr\.|EUR|€|франк\p{L}*))/giu;

/** A form of the text in which «14.00», «14:00» and «14h00» are the same time, and spacing and case do not count. */
export function comparable(text: string): string {
  return text
    .toLocaleLowerCase()
    .replace(/(?<![\d])(\d{1,2})\s?[.:h]\s?(\d{2})(?![\d])/g, "$1:$2")
    .replace(/(\d{1,2}:\d{2})\s?(?:uhr|h|heures?|ore)(?![\p{L}\d])/gu, "$1")
    .replace(/(?<![\d:])(\d{1,2})\s?(?:uhr|h|heures?|ore)(?![\p{L}\d])/gu, "$1:00")
    .replace(/(?<![\d])0(\d):/g, "$1:")
    .replace(/[\s'’]+/g, " ")
    .trim();
}

/** Every fact in one text that code can check: times and dates with digits, links, addresses, phones, amounts. */
export function checkableFacts(text: string): string[] {
  const out = [
    ...timeExpressions(text).filter((t) => /\d/.test(t)),
    ...(text.match(URL) ?? []),
    ...(text.match(EMAIL) ?? []),
    ...(text.match(PHONE) ?? []).map((p) => p.trim()),
    ...(text.match(AMOUNT) ?? []).map((a) => a.trim()),
  ];
  // A time inside a link or an amount is the same fact twice.
  return [...new Set(out)].filter((f, _, all) => !all.some((g) => g !== f && g.includes(f) && g.length > f.length));
}

/** Whether `draft` still says `fact`, in a comparable form. */
export function keeps(draft: string, fact: string): boolean {
  return comparable(draft).includes(comparable(fact));
}

/** The agreed facts the draft no longer holds. */
export function missingFacts(draft: string, facts: readonly string[]): string[] {
  return facts.filter((f) => !keeps(draft, f));
}

/**
 * The facts a revision must keep: every checkable fact of the learner's own
 * instructions, every checkable fact of the previous draft that the source or
 * the learner also wrote, and the correspondents' names when the previous
 * draft used them.
 */
export function agreedFacts(args: { source?: string; instructions: readonly string[]; previousDraft?: string }): string[] {
  // Only what the LEARNER said makes a fact of the draft agreed: a time the
  // sender proposed and the draft declined («14 Uhr passt nicht») is not one.
  const said = args.instructions.join("\n");
  const fromInstructions = args.instructions.flatMap(checkableFacts);
  const draft = args.previousDraft ?? "";
  const fromDraft = checkableFacts(draft).filter((f) => keeps(said, f));
  const parties = args.source ? letterParties(args.source) : null;
  const names = parties ? [parties.sender, parties.recipient].filter((n) => n && draft.includes(n)) : [];
  // «14:30» and «14.30 Uhr» are one fact: kept once, as first written.
  const seen = new Set<string>();
  return [...fromInstructions, ...fromDraft, ...names].filter((f) => {
    const key = comparable(f);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** The anchor the model reads: what the draft must still say, named. Empty when there is nothing agreed. */
export function factsAnchor(facts: readonly string[]): string {
  if (facts.length === 0) return "";
  return [
    "AGREED FACTS — every revision keeps each of these exactly (shorter means fewer words, never fewer facts):",
    ...facts.map((f) => `- ${f}`),
  ].join("\n");
}

/** The second request when a revision dropped an agreed fact. */
export function factsCorrection(missing: readonly string[]): string {
  return [
    "YOUR PREVIOUS DRAFT WAS REFUSED: it dropped facts the conversation had agreed.",
    `Put each of these back, exactly: ${missing.join("; ")}. Keep everything else the user asked for.`,
    "Same JSON as before.",
  ].join("\n");
}

const CHOICE_CUE = /(?<![\p{L}])(?:oder|or|ou|o|oppure|или|u|entweder|either|soit|wähl\p{L}*|choose|choisi\p{L}*|scegli\p{L}*|выб\p{L}*|lieber|prefer\p{L}*|préfér\p{L}*|preferisc\p{L}*)(?![\p{L}])/iu;
const INVITE = /(?<![\p{L}])(?:einlad\p{L}*|eingeladen|lade[nt]?\s+\p{L}+\s+ein|invit\p{L}*|приглаш\p{L}*|anmeld\p{L}*|teilnehm\p{L}*|join\p{L}*|come|kommen|venir|venire|прийти|участ\p{L}*|zusag\p{L}*|rsvp)(?![\p{L}])/iu;
const DECIDED =
  /(?<![\p{L}])(?:ja|nein|jo|nei|yes|no|oui|non|sì|si|да|нет|gern\p{L}*|leider|unfortunately|malheureusement|purtroppo|к сожалению|zusag\p{L}*|absag\p{L}*|accept\p{L}*|decline\p{L}*|agree\p{L}*|annehm\p{L}*|ablehn\p{L}*|refus\p{L}*|accett\p{L}*|rifiut\p{L}*|соглас\p{L}*|отказ\p{L}*|komme|chume|chum|come|coming|can't|cannot|kann nicht|viens|viendrai|vengo|verrò|приду|не смогу|both|beide|first|second|erste|zweite|premier|primo|secondo|confirm\p{L}*|bestätig\p{L}*|conferm\p{L}*|подтверд\p{L}*)(?![\p{L}])/iu;

/**
 * The received text leaves the learner a decision, and the request does not
 * make it: «reply politely» to an invitation with two dates. Returns the
 * options when the text names two or more times (the commonest choice), an
 * empty list when the choice is plain but its options are not, and null when
 * no choice is missing. Asked once: after Heidi's question, whatever the
 * learner says IS the decision (`everydayTask`).
 */
export function missingChoice(source: string, request: string): string[] | null {
  if (request.trim().length > 160) return null;
  const sentences = source.split(/(?<=[.!?])\s+|\n+/).filter((s) => s.trim());
  const choice = sentences.find((s) => /\?/.test(s) && (CHOICE_CUE.test(s) || timeExpressions(s).length >= 2));
  const invited = sentences.some((s) => /\?/.test(s) && INVITE.test(s));
  if (!choice && !invited) return null;
  const options = choice ? timeExpressions(choice) : [];
  if (DECIDED.test(request) || timeExpressions(request).length > 0) return null;
  if (options.some((o) => request.toLocaleLowerCase().includes(o.toLocaleLowerCase()))) return null;
  return options.length >= 2 ? options : [];
}
