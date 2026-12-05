import { AMENDMENT_WORD, CANTON_CONSENT, CANTON_WORD, CIVIC_FACTS, DATIVE_CUE, FIXED_TERMS, MAX_CIVIC_ENTRIES } from "../../config/civic-facts.ts";

/**
 * The checked civic facts a message touches, as a paragraph for the model; ""
 * when it touches none. Deterministic and cheap: a keyword table, no model.
 * Only the LATEST message decides, so an old question does not keep adding lines.
 */
export function civicNote(latest: string): string {
  const hits = civicHits(latest);
  if (hits.length === 0) return "";
  return [
    "CHECKED FACTS about what the message mentions. For you: answer from them, add nothing the message needs that is not here unless you are certain, and never contradict them. Do not name them as a source.",
    ...hits.flatMap((fact) => fact.lines.map((line) => `- ${line}`)),
  ].join("\n");
}

/** The entries a message touches, at most `MAX_CIVIC_ENTRIES`; `leaving` first when it is one of them. */
export function civicHits(latest: string) {
  const hits = CIVIC_FACTS.filter((fact) => fact.cues.test(latest));
  hits.sort((a, b) => Number(b.id === "leaving") - Number(a.id === "leaving"));
  return hits.slice(0, MAX_CIVIC_ENTRIES);
}

/**
 * The answer invents a cantonal consent or veto on leaving: a sentence that
 * names the cantons and a consent, approval or veto, in an answer that never
 * names the constitutional amendment. Seen live on 81f2671: «brucht
 * d'Zustimmig vo de betroffene Kantone». Deterministic, so it costs nothing
 * unless it fires.
 */
export function inventsCantonConsent(answer: string): boolean {
  if (AMENDMENT_WORD.test(answer)) return false;
  const sentences = answer.split(/(?<=[.!?])\s+/);
  return sentences.some((s) => CANTON_CONSENT.test(s) && CANTON_WORD.test(s));
}

/** The second look after an invented consent: the checked note, said again, last. */
export function civicCorrection(note: string): string {
  return [
    "YOUR PREVIOUS ANSWER WAS REFUSED: it said the cantons must consent to, approve or can block leaving. That rule does not exist.",
    "Answer again, same JSON, from these checked facts only:",
    note,
  ].join("\n");
}

const ARTICLE = /^(?:de|d|di|die|der|den|dem|em|s|das)\s+/i;

/**
 * A fixed civic term put back where the answer paraphrased it (`FIXED_TERMS`):
 * «mit Volksabstimmig und de Meischter vo de Kantone» → «… und em Ständemehr».
 * With an article, the case comes from the clause before it (a dative cue such
 * as «mit»); without one, the bare term. Deterministic, no model call.
 */
export function keepFixedTerms(text: string): string {
  let out = text;
  for (const fixed of FIXED_TERMS) {
    out = out.replace(fixed.paraphrase, (match: string, offset: number, whole: string) => {
      if (!ARTICLE.test(match)) return fixed.term;
      const clause = whole.slice(0, offset).split(/[.,;:!?]/).pop() ?? "";
      const form = DATIVE_CUE.test(clause) ? fixed.dative : fixed.nominative;
      return /^\p{Lu}/u.test(match) ? form[0]!.toUpperCase() + form.slice(1) : form;
    });
  }
  return out;
}
