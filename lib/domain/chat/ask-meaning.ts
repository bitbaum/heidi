/**
 * «Was heisst Chunnsch au no verbi?» — a question about what a phrase MEANS.
 *
 * WHY IT IS NOT LEFT TO TALK. Asked in Talk, the model reads the whole message
 * as a text in standard German and answers about that: «It means “What does
 * Chunnsch au no verbi mean?”», «The sender is asking what the phrase means in
 * Swiss Standard German» (live, 2026-12-02, two of nine tries each). The ground
 * already HAS the meaning of such a phrase (`variety/ground.ts`), so when the
 * phrase asked about is known whole the turn is a translation of the phrase —
 * the compact prompt, the established meaning, no question left to answer.
 *
 * Deterministic, no model. The phrase is whatever stands where the question
 * leaves a gap, in the seven languages of the site; anything that is not a
 * plain «what does X mean» is not touched.
 */

const QUOTES = /^[\s"'«»‹›“”„‚‘’]+|[\s"'«»‹›“”„‚‘’?!.…]+$/g;

/** «what does X mean» and its kin, by language. The gap is the first group. */
const PATTERNS: readonly RegExp[] = [
  // de, gsw: Was heisst / heißt / bedeutet / bedüütet / meint X?
  /^\s*was\s+(?:heisst|heißt|bedeutet|bedüütet|bedütet|meint|heisst\s+das)\s+(.+)$/iu,
  // en
  /^\s*what\s+(?:does|do|did)\s+(.+?)\s+mean\s*[?!.]*\s*$/iu,
  /^\s*what\s+(?:is|'s)\s+the\s+meaning\s+of\s+(.+)$/iu,
  /^\s*what\s+does\s+it\s+mean\s*[,:]?\s+(.+)$/iu,
  // fr
  /^\s*(?:que|qu['’]est-ce\s+que)\s+(?:veut\s+dire|signifie)\s+(.+)$/iu,
  /^\s*qu['’]est-ce\s+que\s+(.+?)\s+(?:veut\s+dire|signifie)\s*[?!.]*\s*$/iu,
  // it
  /^\s*(?:che\s+cosa|cosa|che)\s+(?:significa|vuol\s+dire|vuole\s+dire)\s+(.+)$/iu,
  // rm
  /^\s*(?:tgei|tge)\s+(?:vul|vuol)\s+dir\s+(.+)$/iu,
  // ru
  /^\s*что\s+(?:значит|означает)\s+(.+)$/iu,
];

/** The phrase a message asks the meaning of, or null when it asks something else. */
export function askedPhrase(message: string): string | null {
  // One line, one question: a pasted text with a question in it is a text.
  const body = message.trim();
  if (!body || body.includes("\n")) return null;
  for (const pattern of PATTERNS) {
    const hit = pattern.exec(body);
    if (!hit?.[1]) continue;
    const phrase = hit[1].replace(QUOTES, "");
    const words = phrase.split(/\s+/).filter(Boolean);
    // A phrase, not a paragraph: more than a dozen words is a text.
    if (words.length > 0 && words.length <= 12) return phrase;
  }
  return null;
}

const WRAPPER = "(?:what does|was heisst|was heißt|was bedeutet|que veut dire|cosa significa|что значит)";
/** A leading sentence that is about the QUESTION rather than the phrase. */
const ECHOES: readonly RegExp[] = [
  // It means 'What does … mean?'
  new RegExp(`^\\s*(?:it|this|that|es|das)\\s+(?:means|bedeutet|heisst|heißt)\\s*[:,]?\\s*["'«“‘„][^"'»”’“]*?${WRAPPER}[^"'»”’“]*["'»”’“]\\.?\\s*`, "iu"),
  // The sender is asking what the phrase means in Swiss Standard German.
  /^\s*(?:the\s+)?(?:sender|user|reader|person|learner)\s+(?:is\s+)?ask(?:s|ing)\b[^.?!\n]*[.:]\s*/iu,
];

/**
 * The answer to a phrase asked about, without an opening line that echoes the
 * wrapper («It means “What does … mean?”») — the live reply of a small model,
 * 2026-12-02, before the real translation. Only leading sentences of that
 * shape go; if nothing would be left the answer is returned untouched.
 */
export function withoutWrapperEcho<T extends { text: string }>(answer: T): T {
  let text = answer.text;
  for (let again = true; again; ) {
    again = false;
    for (const echo of ECHOES) {
      const rest = text.replace(echo, "");
      if (rest !== text && rest.trim()) {
        text = rest.trimStart();
        again = true;
      }
    }
  }
  return text === answer.text ? answer : { ...answer, text };
}
