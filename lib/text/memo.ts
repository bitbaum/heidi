/**
 * A pure function of one string that remembers its answers, up to a limit.
 *
 * Building a course's questions asks the same few thousand words the same
 * thing hundreds of times («how does this fold?», «is this word in the
 * line?»). Measured 2026-12-24: half of the 18 seconds the first visitor
 * after a release waited for.
 *
 * BOUNDED, because the same functions also read what learners type: a long
 * text is computed and not kept, and a full memory is emptied and starts
 * again. Only for functions whose answer nobody changes afterwards.
 */
export function remembered<V>(compute: (text: string) => V, { most = 20_000, longest = 80 }: { most?: number; longest?: number } = {}): (text: string) => V {
  const kept = new Map<string, V>();
  return (text) => {
    if (text.length > longest) return compute(text);
    const hit = kept.get(text);
    if (hit !== undefined || kept.has(text)) return hit as V;
    const value = compute(text);
    if (kept.size >= most) kept.clear();
    kept.set(text, value);
    return value;
  };
}
