import { isMailConfigured, renderMail, sendMail } from "@bitbaum/mail-kit";
import { mailEnv } from "../auth/mail.ts";
import { MAIL_BRAND, mailLanguage } from "../auth/mail-copy.ts";
import { sender } from "../auth/sender.ts";
import { sessionSecret } from "../auth/secret.ts";
import { ASSISTANT_NAME, SITE_URL } from "../config/site.ts";
import { getDictionary } from "../i18n/index.ts";
import { formatDate } from "../i18n/dates.ts";
import type { Locale } from "../i18n/locales.ts";
import { formatCode } from "../pay/codes.ts";
import { giftCode, gifts } from "../pay/gifts.ts";

/** Where a gift code is redeemed: the plans page, with the code field open and filled. */
export function giftRedeemUrl(locale: Locale, code: string): string {
  return `${SITE_URL}/${locale}/plans?code=1&gift=${encodeURIComponent(code)}#code`;
}

/**
 * The one mail a gift sends: to the address the buyer gave, with the code and
 * the link that redeems it (`lib/pay/gifts.ts`). In the buyer's language,
 * since that is the only language known about the two of them.
 *
 * The recipient did not ask for it, so it says who it is from in general
 * terms (somebody entered the address), that nothing is charged, and that the
 * address is not written to again. It carries the buyer's line when there is
 * one, as a quotation.
 */
export function renderGiftMail(input: { locale: Locale; code: string; days: number; redeemBy: string | null; message: string | null }): { subject: string; html: string; text: string } {
  const copy = getDictionary(input.locale).mail.gift;
  const until = input.redeemBy ? formatDate(input.redeemBy, input.locale) : "";
  const filled = (text: string) => text.replaceAll("{site}", ASSISTANT_NAME).replaceAll("{days}", String(input.days)).replaceAll("{date}", until);
  const url = giftRedeemUrl(input.locale, input.code);
  const { html } = renderMail(MAIL_BRAND, {
    lang: mailLanguage(input.locale),
    preheader: filled(copy.lead),
    heading: filled(copy.heading),
    blocks: [
      { type: "paragraph", text: filled(copy.lead) },
      ...(input.message ? [{ type: "quote" as const, text: input.message }] : []),
      { type: "code", code: input.code },
      { type: "button", label: filled(copy.button), url },
      { type: "note", text: filled(copy.note) },
    ],
    footer: { reason: filled(copy.reason), unsubscribe: null },
  });
  const text = [filled(copy.lead), "", ...(input.message ? [`«${input.message}»`, ""] : []), input.code, "", url, "", filled(copy.note), "", filled(copy.reason)].join("\n");
  return { subject: filled(copy.subject), html, text };
}

/**
 * Send the gifts of this checkout that are owed a mail, once each. Called
 * when the buyer comes back to the paid checkout. A gift with a later day
 * (`deliver_at`) is left alone: nothing sends on a schedule yet, and the
 * buyer has the code and the link on the page either way. Never throws.
 */
export async function deliverGift(checkoutId: string, locale: Locale): Promise<void> {
  try {
    if (!isMailConfigured(mailEnv(process.env))) return;
    for (const row of await gifts.due()) {
      if (row.checkoutId !== checkoutId || !row.recipientEmail) continue;
      const message = renderGiftMail({
        locale,
        code: formatCode(giftCode(checkoutId, sessionSecret())),
        days: row.days,
        redeemBy: row.redeemBy ? row.redeemBy.toISOString() : null,
        message: row.message ?? null,
      });
      await sender.resolve();
      const result = await sendMail({ to: row.recipientEmail, ...message }, { idempotencyKey: `gift:${row.id.slice(0, 32)}`, env: mailEnv(process.env) });
      if (result.sent) await gifts.markDelivered(checkoutId);
      else console.error("[heidi/gift] the gift mail was not sent", { error: result.error, retryable: result.retryable });
    }
  } catch (error) {
    console.error("[heidi/gift] could not send a gift mail", error instanceof Error ? error.message : String(error));
  }
}
