import { SITE_URL } from "@/lib/config/site";

/**
 * What an answer's Share hands the phone's share sheet: the explanation (the
 * package's default text) and a link back to Heidi, marked so an arrival from
 * a share is counted (`go:home:shared`).
 *
 * NOTHING IS STORED. The obvious version — a public page per shared answer —
 * would publish whatever somebody pasted (a message from their child's
 * school, a doctor's letter) under Heidi's address, and give anybody a way to
 * put words on that address. The share sheet sends it from the person's own
 * phone to whom they choose, which is what sharing a message already is.
 */
export function shareTarget(locale: string): { title: string; url: string } {
  return { title: "Heidi", url: `${SITE_URL}/${locale}?via=share` };
}
