import { renderMail } from "@bitbaum/mail-kit";
import { MAIL_BRAND, mailLanguage } from "../auth/mail-copy.ts";
import { ASSISTANT_NAME } from "../config/site.ts";
import type { PlannedLanguageId } from "../config/languages.ts";
import { getDictionary } from "../i18n/index.ts";
import type { Locale } from "../i18n/locales.ts";

/**
 * The one confirmation mail of a language wish (`domain/languages/
 * interest.ts`, "double opt-in"), in the language the form was filled in.
 *
 * Mail the person asked for a moment ago, like the account mail: one button,
 * how long the link works, and what happens if it was not them (nothing, and
 * no second mail). There is nothing to unsubscribe from, so the footer has
 * no such link. The words are the dictionaries' (`mail.interest`).
 */
export function renderInterestMail(input: { locale: Locale; language: PlannedLanguageId; confirmUrl: string }): { subject: string; html: string; text: string } {
  const dictionary = getDictionary(input.locale);
  const copy = dictionary.mail.interest;
  const name = dictionary.languages.items[input.language].name;
  const filled = (text: string) => text.replaceAll("{site}", ASSISTANT_NAME).replaceAll("{language}", name);
  const lead = filled(copy.lead);
  const { html } = renderMail(MAIL_BRAND, {
    lang: mailLanguage(input.locale),
    preheader: filled(copy.reason),
    heading: filled(copy.heading),
    blocks: [
      // `lead` ends in a colon because the link follows it in the text version.
      { type: "paragraph", text: lead.replace(/\s*:$/, ".") },
      { type: "button", label: filled(copy.button), url: input.confirmUrl },
      { type: "note", text: copy.expires },
      { type: "note", text: copy.ignore },
    ],
    footer: { reason: filled(copy.reason), unsubscribe: null },
  });
  const text = [lead, "", input.confirmUrl, "", copy.expires, "", copy.ignore].join("\n");
  return { subject: filled(copy.subject), html, text };
}
