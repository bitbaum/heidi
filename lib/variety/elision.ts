/**
 * ELIDED ARTICLES: «l'» before a vowel, the full article before anything else.
 *
 * WHY. French, Italian and Romansh write one article without its vowel
 * before a word that begins with one: «l'œuf», «l'ura», never «le œuf» or
 * «la ura». So the article in front of such a noun says nothing about its
 * gender, and an article question that offers «il / la / l'» for «ura» is
 * answered by the first letter, while the same three for «chasa» offer one
 * option nobody would write. A noun's possible articles are the ones its
 * first letter allows, and only a choice between two of those tests gender.
 *
 * WHICH ARTICLE IS ELIDED is written in the pack: an article that ends in an
 * apostrophe. Which letters are vowels is the pack's too (`speech.vowels`).
 * A word that begins with «h» is left out of both sides: French writes
 * «l'heure» and «le haricot», and only a dictionary knows which.
 *
 * Pure. Nothing here names a language.
 */

const APOSTROPHE = /['’]$/u;

/** Whether an article is the elided form, written with its apostrophe («l'»). */
export function elided(article: string): boolean {
  return APOSTROPHE.test(article);
}

/** A noun after its article, the way it is written: «l'ura», «la chasa». */
export function withItsArticle(article: string, noun: string): string {
  return `${articleBefore(article)}${noun}`;
}

/**
 * An article as it stands in front of its noun, for a screen that sets the
 * article apart (muted, in its own span): «la » with its space, «l'» without
 * one, so the noun after it reads «l'œuf», never «l' œuf».
 */
export function articleBefore(article: string): string {
  return elided(article) ? article : `${article} `;
}

/**
 * The articles that can stand in front of this noun: the elided ones before a
 * vowel, the others before a consonant, all of them before «h». A pack with
 * no elided article gets all of its articles back, whatever the noun.
 */
export function articlesBefore(articles: readonly string[], noun: string, vowels: string | undefined): readonly string[] {
  if (!vowels || !articles.some(elided)) return articles;
  const first = noun.trim().charAt(0).toLocaleLowerCase();
  if (first === "h") return articles;
  const vowel = vowels.includes(first);
  return articles.filter((article) => elided(article) === vowel);
}
