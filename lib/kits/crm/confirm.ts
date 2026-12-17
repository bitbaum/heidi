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
 *            that is not a generic word of the trade ("Alterszentrum") nor
 *            part of its town ("Embrachertal" in Embrach), every such
 *            word; and, when the page's host is given, one of them is in
 *            the host too. A postcode
 *            and a word on someone else's site prove little: a shop in the
 *            same village can name both.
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

/**
 * Web addresses an organisation's name suggests, most likely first: its
 * words joined ("alterszentrum-neuhof"), its distinctive words alone or with
 * the town ("grueneck-gossau"). Words under four letters (articles,
 * conjunctions, initials) are left out. Trying these costs a page fetch each
 * and no model; `confirms` still decides.
 */
export function guessDomains(name: string, town: string | undefined, tld: string, common: ReadonlySet<string> = new Set(), max = 8): string[] {
  const words = nameKey(name).split(" ").filter((w) => w.length >= 4);
  const distinct = distinctiveWords(name, common);
  const place = town ? nameKey(town).split(" ").find((w) => w.length >= 3) : undefined;
  const labels = [
    words.length >= 2 && words.length <= 4 ? words.join("-") : "",
    words.length >= 2 && words.length <= 3 ? words.join("") : "",
    distinct.length >= 2 ? distinct.join("-") : "",
    ...distinct,
    ...(place ? distinct.map((w) => `${w}-${place}`) : []),
    words.length >= 3 ? words.slice(-2).join("-") : "",
  ];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const label of labels) {
    if (!label || label.length > 63 || seen.has(label)) continue;
    seen.add(label);
    out.push(`${label}.${tld}`);
    if (out.length >= max) break;
  }
  return out;
}

const around = (text: string, at: number, length: number) => text.slice(Math.max(0, at - 40), at + length + 40).replace(/\s+/g, " ").trim();

/** Whether a host carries one of the words (dots and dashes ignored). */
export function hostCarries(host: string, words: readonly string[]): boolean {
  const flat = host.toLowerCase().replace(/[^a-z0-9]/g, "");
  return words.some((w) => flat.includes(w));
}

export function confirms(account: Pick<Account, "name" | "phone" | "place">, text: string, common: ReadonlySet<string> = new Set(), host?: string): Evidence | null {
  if (account.phone) {
    const hit = phoneMentions(text).find((m) => m.phone === account.phone);
    if (hit) return { kind: "phone", quote: hit.raw.trim() };
  }
  const postcode = account.place.postcode?.replace(/\s+/g, "");
  if (postcode && /^\d{4,5}$/.test(postcode)) {
    const at = text.search(new RegExp(`(^|\\D)${postcode}(\\D|$)`));
    if (at >= 0) {
      const folded = ` ${nameKey(text)} `;
      const town = account.place.town ? nameKey(account.place.town).split(" ").filter((w) => w.length >= 3) : [];
      const words = distinctiveWords(account.name, common).filter((w) => !town.some((t) => w.includes(t) || t.includes(w)));
      // Every distinctive word on the page ("Tertianum Neuhegi" needs both:
      // a centre in Neuhegi is not the home), and one of them in the host.
      const named = words.length > 0 && words.every((w) => folded.includes(` ${w} `));
      if (named && (host === undefined || hostCarries(host, words))) return { kind: "address", quote: around(text, at, postcode.length) };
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
