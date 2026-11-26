import type { VarietyPack } from "../../variety/pack.ts";

/**
 * What a tapped word means, where the course knows it.
 *
 * FROM THE VOCABULARY AND NOWHERE ELSE: a headword and every form of its
 * paradigm, each with the bridge form the course prints beside it. A word
 * that is not there has no entry, and the page says so («noch keine
 * Erklärung») — a guessed meaning shown to somebody who cannot check it is
 * the one thing this product must not do.
 *
 * The value is the BRIDGE form, the key the glossaries are looked up by
 * (`variety/gloss.ts`), so a reader whose German is not good gets the word in
 * their own language through the same rule as everywhere else.
 */
export function wordMeanings(pack: Pick<VarietyPack, "vocabulary">): ReadonlyMap<string, string> {
  const seen = new Map<string, Set<string>>();
  const add = (target: string, bridge: string) => {
    const key = target.trim().toLocaleLowerCase();
    if (!key || /\s/.test(key) || !bridge.trim()) return;
    seen.set(key, (seen.get(key) ?? new Set()).add(bridge.trim()));
  };
  for (const word of pack.vocabulary ?? []) {
    add(word.target, word.bridge);
    for (const form of word.forms ?? []) add(form.target, form.bridge);
  }
  // A form the vocabulary gives two meanings («si») has no entry here: out of
  // its sentence nothing says which one is meant, and a wrong one is worse
  // than none.
  return new Map([...seen].filter(([, bridges]) => bridges.size === 1).map(([key, bridges]) => [key, [...bridges][0]!]));
}

const WORD = /\p{L}+/gu;

/** The meanings of the words that occur in these sentences: only what a page needs travels to the browser. */
export function meaningsIn(sentences: readonly { target: string }[], all: ReadonlyMap<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const sentence of sentences) {
    for (const m of sentence.target.matchAll(WORD)) {
      const key = m[0].toLocaleLowerCase();
      const meaning = all.get(key);
      if (meaning) out[key] = meaning;
    }
  }
  return out;
}

/** A sentence as words and what stands between them, so each word can be pressed. */
export function pieces(sentence: string): { text: string; word: boolean }[] {
  const out: { text: string; word: boolean }[] = [];
  let at = 0;
  for (const m of sentence.matchAll(WORD)) {
    const start = m.index ?? 0;
    if (start > at) out.push({ text: sentence.slice(at, start), word: false });
    out.push({ text: m[0], word: true });
    at = start + m[0].length;
  }
  if (at < sentence.length) out.push({ text: sentence.slice(at), word: false });
  return out;
}
