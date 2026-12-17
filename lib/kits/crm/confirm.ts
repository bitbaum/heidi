import { nameKey, type Account } from "./model.ts";
import { phoneMentions, type PageLink } from "./quick.ts";

/**
 * IS THIS PAGE THEIRS? A search engine (or a model with one) proposes a
 * website; this decides, from the page itself, whether it belongs to the
 * account, and with what evidence. Nothing is taken on the search's word.
 *
 *   phone    the page shows the account's own number (from its list):
 *            strong, numbers are not shared between organisations.
 *   address  the page shows the account's postcode AND a word of its name
 *            that is not a generic word of the trade ("Alterszentrum").
 *
 * Neither: not theirs, as far as anyone can tell. The evidence is kept with
 * the website as its quote, so the person can see why it was believed.
 */

export type Evidence = { kind: "phone" | "address"; quote: string };

/**
 * The words of a name that can tell it apart: five letters or more, and not
 * one of `common`, the words of the trade and the places that many names in
 * the app's market share ("Alterszentrum", the canton). The app passes them:
 * they are its market's, not the kit's.
 */
export function distinctiveWords(name: string, common: ReadonlySet<string> = new Set()): string[] {
  return nameKey(name)
    .split(" ")
    .filter((w) => w.length >= 5 && !common.has(w));
}

const around = (text: string, at: number, length: number) => text.slice(Math.max(0, at - 40), at + length + 40).replace(/\s+/g, " ").trim();

export function confirms(account: Pick<Account, "name" | "phone" | "place">, text: string, common: ReadonlySet<string> = new Set()): Evidence | null {
  if (account.phone) {
    const hit = phoneMentions(text).find((m) => m.phone === account.phone);
    if (hit) return { kind: "phone", quote: hit.raw.trim() };
  }
  const postcode = account.place.postcode?.replace(/\s+/g, "");
  if (postcode && /^\d{4,5}$/.test(postcode)) {
    const at = text.search(new RegExp(`(^|\\D)${postcode}(\\D|$)`));
    if (at >= 0) {
      const folded = ` ${nameKey(text)} `;
      const word = distinctiveWords(account.name, common).find((w) => folded.includes(` ${w} `));
      if (word) return { kind: "address", quote: around(text, at, postcode.length) };
    }
  }
  return null;
}

/**
 * Which of a site's own pages to read for the people who work there, best
 * first: a team or management page, then contact, then "about", then the
 * imprint (which names who is responsible). At most `max`.
 */
const PAGE_KINDS: readonly RegExp[] = [
  /team|leitung|geschaeftsleitung|geschäftsleitung|direktion|vorstand|kader|ansprech|personen|management|unser-team|mitarbeitende/i,
  /kontakt|contact/i,
  /ueber-uns|über uns|über-uns|uber-uns|about|portrait|organisation|wir-ueber-uns/i,
  /impressum|imprint/i,
];

export function peoplePages(links: readonly PageLink[], max = 4): string[] {
  const scored = links
    .map((l) => ({ url: l.url, rank: PAGE_KINDS.findIndex((re) => re.test(`${l.text} ${decodeURIComponent(new URL(l.url).pathname)}`)) }))
    .filter((l) => l.rank >= 0 && !/\.(pdf|jpe?g|png|docx?)$/i.test(l.url))
    .sort((a, b) => a.rank - b.rank);
  return [...new Set(scored.map((l) => l.url))].slice(0, max);
}
