import type { RenderedAuthMail } from "@bitbaum/accountkit/auth/mail";
import type { AuthMailExtra, AuthMailKind } from "@bitbaum/accountkit/auth/server";
import { spacedCode } from "@bitbaum/accountkit/auth/mail";
import { getDictionary, type Dictionary } from "../i18n/index.ts";
import { DEFAULT_LOCALE, type Locale } from "../i18n/locales.ts";
import { renderMail, type MailBrand } from "@bitbaum/mail-kit";
import { ASSISTANT_NAME, SITE_URL } from "../config/site.ts";
import { localeIn } from "./paths.ts";

/**
 * Account mail in the language the person was reading.
 *
 * The shared template is English only, so someone who signed up on
 * `/de/sign-up` got "Confirm your email for Heidi" — the one message that
 * decides whether an account is finished arrived in a language the page had
 * never used. accountkit's `render` slot exists for exactly this ("the
 * product's own template (its languages …)"); the transport, the origin check
 * and the undeliverable-address rule stay the package's.
 *
 * WHICH LANGUAGE. The mailer is not told one, but every link it is handed
 * carries the page the person will land on — `callbackURL=/fr/settings` — and
 * that page's locale is the language they were reading. Nothing is stored and
 * nothing is guessed from the address.
 *
 * Swiss German mail is written in Standard German, like the account screens
 * (`auth-labels.ts`): a form is where a learner expects the written standard.
 */
type Copy = Dictionary["mail"]["auth"];

/**
 * The language a locale's mail is WRITTEN in.
 *
 * The words live in the dictionaries (`mail`), like every other sentence the
 * product says. A locale whose dictionary hands back the default locale's
 * mail (Swiss German does, on purpose) is mailed in the default language, and
 * the mail's `lang` has to say so: derived from the dictionaries themselves,
 * so there is no second list of which locale borrows.
 */
export function mailLanguage(locale: Locale): Locale {
  return getDictionary(locale).mail === getDictionary(DEFAULT_LOCALE).mail ? DEFAULT_LOCALE : locale;
}

/** The language of the page the link lands on, as its mail is written; else the default. */
export function mailLocale(url: string): Locale {
  let callback: string | null = null;
  try {
    callback = new URL(url).searchParams.get("callbackURL");
  } catch {
    // not a URL: fall through to the default
  }
  return mailLanguage(callback ? localeIn(callback) : DEFAULT_LOCALE);
}

/** Heidi's own look: the site's red, the cow mark as a PNG (SVG does not render in Gmail or Outlook). */
export const MAIL_BRAND: MailBrand = {
  name: ASSISTANT_NAME,
  url: SITE_URL,
  accent: "#d8232a",
  onAccent: "#ffffff",
  accentDark: "#ff5a5f",
  logoUrl: `${SITE_URL}/app-icons/icon-192.png`,
};

export function renderAuthMail(kind: AuthMailKind, url: string, extra: AuthMailExtra): RenderedAuthMail {
  const locale = mailLocale(url);
  const copy: Copy = getDictionary(locale).mail.auth;
  const notes: string[] = [];
  if (kind === "magicLink" && extra.code) notes.push(copy.code.replace("{code}", spacedCode(extra.code)));
  // Only the sign-in link is known to expire in ten minutes; the others keep
  // better-auth's own lifetimes, so the mail does not promise a number for them.
  if (kind === "magicLink") notes.push(copy.expires);
  const lines = [copy.lead[kind], "", url, "", ...notes, ...(notes.length ? [""] : []), copy.ignore];
  const named = (text: string) => text.replaceAll("{site}", ASSISTANT_NAME);

  // The same words, laid out: a heading, one button, the code to type on
  // another device, and a footer that says why this arrived. `lead` ends in a
  // colon because the link follows it in the text version.
  const lead = copy.lead[kind].replace(/\s*:$/, ".");
  const { html } = renderMail(MAIL_BRAND, {
    lang: locale,
    preheader: named(copy.reason[kind]),
    heading: named(copy.heading[kind]),
    blocks: [
      { type: "paragraph", text: named(lead) },
      { type: "button", label: named(copy.button[kind]), url },
      ...(kind === "magicLink" && extra.code
        ? [{ type: "code" as const, label: copy.code.split("{code}")[0]?.trim(), code: spacedCode(extra.code) }]
        : []),
      ...(kind === "magicLink" ? [{ type: "note" as const, text: copy.expires }] : []),
      { type: "note", text: copy.ignore },
    ],
    // Mail the person asked for this minute: there is nothing to unsubscribe from.
    footer: { reason: named(copy.reason[kind]), unsubscribe: null },
  });
  return { subject: named(copy.subject[kind]), text: named(lines.join("\n")), html };
}
