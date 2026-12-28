import { isMailConfigured, renderMail, sendMail } from "@bitbaum/mail-kit";
import { mailEnv } from "../auth/mail.ts";
import { MAIL_BRAND, mailLanguage } from "../auth/mail-copy.ts";
import { sender } from "../auth/sender.ts";
import { PILOT_WORDS } from "../config/pilot-words.ts";
import { sectorLocale } from "../config/sectors.ts";
import { CONTACT_EMAIL, SITE_URL } from "../config/site.ts";
import type { LeadMail } from "../domain/orgs/lead-mails.ts";
import { operatorWords } from "../i18n/dictionaries/operator.ts";
import { DEFAULT_LOCALE, type Locale } from "../i18n/locales.ts";
import { href } from "../i18n/routes.ts";

/**
 * The mails of a pilot somebody asked for: one the moment they ask, and at
 * most three while it runs (`domain/orgs/lead-mails.ts`). Plain, one button,
 * no pixel. Answers go to the owner's address.
 */
export type Mail = { subject: string; html: string; text: string };

function mail(input: { locale: Locale; subject: string; heading: string; lead: string; button: string; url: string; notes: readonly string[]; reason: string }): Mail {
  const { html } = renderMail(MAIL_BRAND, {
    lang: mailLanguage(input.locale),
    preheader: input.lead,
    heading: input.heading,
    blocks: [{ type: "paragraph", text: input.lead }, { type: "button", label: input.button, url: input.url }, ...input.notes.map((text) => ({ type: "note" as const, text }))],
    footer: { reason: input.reason, unsubscribe: null },
  });
  const text = [input.heading, "", input.lead, "", `${input.button}: ${input.url}`, "", ...input.notes.flatMap((n) => [n, ""]), input.reason].join("\n");
  return { subject: input.subject, html, text };
}

/** Straight after the form: with the link that opens the pilot, or that somebody will answer. */
export function requestMail(input: { locale: Locale; organisation: string; startToken: string | null }): Mail {
  const w = PILOT_WORDS[sectorLocale(input.locale)];
  if (input.startToken) {
    const m = w.startMail;
    return mail({ ...m, locale: input.locale, lead: m.lead(input.organisation), url: `${SITE_URL}${href(input.locale, `org/start/${input.startToken}`)}`, notes: [m.facts, m.ignore] });
  }
  const m = w.laterMail;
  return mail({ ...m, locale: input.locale, lead: m.lead(input.organisation), url: `${SITE_URL}${href(input.locale, "organisations/demo")}`, notes: [m.ignore] });
}

export function leadMail(kind: LeadMail, input: { locale: Locale; name: string; organisation: string; orgId: string }): Mail {
  const w = PILOT_WORDS[sectorLocale(input.locale)].lead;
  return mail({ locale: input.locale, subject: w[kind].subject, heading: w.greeting(input.name), lead: w[kind].body(input.organisation), button: w.button, url: `${SITE_URL}${href(input.locale, `org/${input.orgId}`)}`, notes: [], reason: w.reason });
}

/** To the owner: a pilot opened by itself. Never throws: the pilot is open either way. */
export async function tellOwner(organisation: string, orgId: string): Promise<void> {
  try {
    const w = operatorWords(DEFAULT_LOCALE);
    const m = w.orgs.opened(organisation);
    const message = mail({ locale: DEFAULT_LOCALE, subject: m.subject, heading: m.subject, lead: m.body, button: w.orgs.open, url: `${SITE_URL}/${DEFAULT_LOCALE}/manage/orgs`, notes: [], reason: m.reason });
    await sendPilotMail(CONTACT_EMAIL, message, `pilot-opened:${orgId}`);
  } catch (error) {
    console.warn("[orgs] the owner was not told of a new pilot", error instanceof Error ? error.name : "unknown");
  }
}

/** Sends one of them. False when mail is not set up or was refused: the caller says so, or tries again. */
export async function sendPilotMail(to: string, message: Mail, idempotencyKey: string): Promise<boolean> {
  const env = mailEnv(process.env);
  if (!isMailConfigured(env)) return false;
  await sender.resolve();
  const result = await sendMail({ to, ...message, replyTo: CONTACT_EMAIL }, { env, idempotencyKey });
  if (!result.sent) console.warn("[orgs] a pilot mail was not sent", { error: result.error, retryable: result.retryable });
  return result.sent;
}
