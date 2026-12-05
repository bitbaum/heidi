import type { ArticleItem, FormItem } from "./types.ts";

/** A typed answer, compared the forgiving way: case, spacing and trailing punctuation do not count. */
export function normalised(text: string, locale: string): string {
  return text.normalize("NFC").toLocaleLowerCase(locale).replace(/\s+/g, " ").trim().replace(/[.!?,;:]+$/u, "").trim();
}

/**
 * Whether a typed answer is the form asked for.
 *
 * THE FORM, OR THE PRONOUN AND THE FORM («gaasch», «du gaasch»), or any
 * spelling the pack lists for that cell (`Paradigm.also`: «gahsch» for
 * «gaasch»). A pronoun may also be written in a variant the pack lists
 * (`VarietyPack.subjectVariants`: the unstressed first person). Nothing is accepted that the pack does not list: a typed
 * form is checked against a closed table, not against a guess about spelling.
 */
export function acceptsForm(item: FormItem, typed: string, locale: string): boolean {
  if (!item.drill) return false;
  const given = normalised(typed, locale);
  if (!given) return false;
  const pronouns = [item.subject, ...(item.drill.subjectAlso ?? [])].filter((p): p is string => Boolean(p));
  return item.drill.accepted.some((form) => {
    const f = normalised(form, locale);
    return given === f || pronouns.some((p) => given === `${normalised(p, locale)} ${f}`);
  });
}

/** The tiles for the Tap way: the pronoun and the form, among the verb's other forms and two other pronouns. */
export function tapTiles(item: FormItem): { words: string[]; extra: string[] } {
  const form = item.options[item.answer]!;
  const subject = item.subject ?? "";
  const otherForms = item.options.filter((_, i) => i !== item.answer);
  const otherPronouns = (item.drill?.pronouns ?? []).filter((p) => p !== subject).slice(0, 2);
  return { words: subject ? [subject, form] : [form], extra: [...otherForms, ...otherPronouns] };
}

/**
 * Whether a typed «s Velo» is the article and noun asked for: case, spacing
 * and a trailing full stop do not count, and the article must be there — «Velo»
 * alone is the very mistake the drill is for. Swiss keyboards write «ä ö ü»
 * directly, so nothing is folded.
 */
export function acceptsArticle(item: Pick<ArticleItem, "noun" | "options" | "answer">, typed: string, locale: string): boolean {
  const article = item.options[item.answer];
  if (!article) return false;
  return normalised(typed, locale) === normalised(`${article} ${item.noun}`, locale);
}
