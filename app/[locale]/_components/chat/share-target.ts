import { SITE_URL } from "@/lib/config/site";

/**
 * The link Share hands the phone's share sheet when share pages are off
 * (`SharePhrase`): Heidi's front door, marked so an arrival from a share is
 * counted (`go:home:shared`). Nothing is stored; the phrase and its meaning
 * go from the person's own phone to whom they choose.
 *
 * Share is offered only on a phrase or an explanation, never on an answer
 * about a message somebody received (`lib/domain/share/phrase.ts`).
 */
export function shareTarget(locale: string): { title: string; url: string } {
  return { title: "Heidi", url: `${SITE_URL}/${locale}?via=share` };
}
