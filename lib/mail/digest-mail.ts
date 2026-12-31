import { renderMail, type MailBlock } from "@bitbaum/mail-kit";
import { MAIL_BRAND } from "../auth/mail-copy.ts";
import { SHOWN, type PreparedAction } from "../domain/admin/actions.ts";
import type { HeidiTrend } from "../domain/operator/trends.ts";
import { digestCopy } from "../i18n/dictionaries/digest.ts";
import { fill } from "../i18n/fill.ts";

/**
 * The weekly mail to an admin: what is prepared for them and how the week
 * went, the same two things the back office's Overview opens with, and one
 * button that goes there. Nothing is written by a model: the titles are the
 * prepared actions' own (`operator/provide.ts`), the numbers are four counts
 * (`operator/trends.ts`).
 *
 * Titles only. A prepared reply holds what an organisation wrote; that stays
 * behind the sign-in and is not mailed.
 */
export type DigestInput = {
  /** The reader's language; which words that gives is the back office's (`lib/i18n/admin-lang.ts`). */
  locale: string;
  /** Every prepared action, in the Overview's order; the first few are shown. */
  actions: readonly Pick<PreparedAction, "title">[];
  /** The four numbers; none when they could not be read. */
  trends: readonly HeidiTrend[];
  manageUrl: string;
  /** The page a person lands on to stop this mail (needs one tap). */
  unsubscribeUrl: string;
};

export function renderDigest(input: DigestInput): { subject: string; html: string; text: string } {
  const { lang, words: d, operator: w } = digestCopy(input.locale);
  const shown = input.actions.slice(0, SHOWN);
  const rest = input.actions.length - shown.length;

  // Two numbers to a row, so four of them still fit a phone.
  const tiles = input.trends.map((t) => ({ value: String(t.now), label: `${w.trends[t.key]} (${fill(w.before, { n: String(t.before) })})` }));
  const blocks: MailBlock[] = [
    { type: "paragraph", text: `**${w.prepared}**` },
    // One paragraph a title: each is a whole sentence of its own.
    ...(shown.length > 0 ? shown.map((a) => ({ type: "paragraph" as const, text: a.title })) : [{ type: "paragraph" as const, text: w.nothing }]),
    ...(rest > 0 ? [{ type: "note" as const, text: d.more(rest) }] : []),
    ...(tiles.length > 0 ? [{ type: "paragraph" as const, text: `**${w.sevenDays}**` }] : []),
    ...[tiles.slice(0, 2), tiles.slice(2)].filter((row) => row.length > 0).map((items) => ({ type: "stats" as const, items })),
    { type: "button", label: d.button, url: input.manageUrl },
  ];

  const mail = renderMail(MAIL_BRAND, {
    lang,
    preheader: d.preheader(input.actions.length),
    heading: d.heading,
    blocks,
    footer: { reason: d.reason, unsubscribe: { label: d.unsubscribe, url: input.unsubscribeUrl } },
  });
  return { subject: d.subject, ...mail };
}
