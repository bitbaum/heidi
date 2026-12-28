import { isMailConfigured, renderMail, sendMail } from "@bitbaum/mail-kit";
import { mailEnv } from "../auth/mail.ts";
import { MAIL_BRAND, mailLanguage } from "../auth/mail-copy.ts";
import { sender } from "../auth/sender.ts";
import { PILOT_WORDS } from "../config/pilot-words.ts";
import { sectorLocale } from "../config/sectors.ts";
import { CONTACT_EMAIL, SITE_URL } from "../config/site.ts";
import type { LeadMail } from "../domain/orgs/mail-kinds.ts";
import type { OrgCheck } from "../domain/orgs/store.ts";
import { operatorWords } from "../i18n/dictionaries/operator.ts";
import { orgWords } from "../i18n/dictionaries/org-course.ts";
import { fill } from "../i18n/fill.ts";
import { DEFAULT_LOCALE, LOCALE_TAGS, type Locale } from "../i18n/locales.ts";
import { href } from "../i18n/routes.ts";

/**
 * The mails of a pilot somebody asked for: one the moment they ask, one if the
 * link in it was never used, and the few while it runs
 * (`domain/orgs/lead-mails.ts`). Plain, one button,
 * no pixel. Answers go to the owner's address.
 */
export type Mail = { subject: string; html: string; text: string };

function mail(input: { locale: Locale; subject: string; heading: string; lead: string; more?: readonly string[]; button: string; url: string; notes: readonly string[]; reason: string }): Mail {
  const more = input.more ?? [];
  const { html } = renderMail(MAIL_BRAND, {
    lang: mailLanguage(input.locale),
    preheader: input.lead,
    heading: input.heading,
    blocks: [{ type: "paragraph", text: input.lead }, ...more.map((text) => ({ type: "paragraph" as const, text })), { type: "button", label: input.button, url: input.url }, ...input.notes.map((text) => ({ type: "note" as const, text }))],
    footer: { reason: input.reason, unsubscribe: null },
  });
  const text = [input.heading, "", input.lead, "", ...more.flatMap((m) => [m, ""]), `${input.button}: ${input.url}`, "", ...input.notes.flatMap((n) => [n, ""]), input.reason].join("\n");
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

/** The link was never opened: once, with a new one (`orgs.unstarted`). */
export function remindMail(input: { locale: Locale; organisation: string; startToken: string }): Mail {
  const m = PILOT_WORDS[sectorLocale(input.locale)].remindMail;
  return mail({ ...m, locale: input.locale, lead: m.lead(input.organisation), url: `${SITE_URL}${href(input.locale, `org/start/${input.startToken}`)}`, notes: [m.ignore] });
}

/** What the lead forwards to the team, with the link that takes a seat: the same words as on their page. */
export const teamMessage = (locale: Locale, joinToken: string): string => fill(orgWords(locale).lead.inviteText, { link: `${SITE_URL}/${locale}/org/join/${joinToken}` });

export function leadMail(kind: LeadMail, input: { locale: Locale; name: string; organisation: string; orgId: string; joinToken: string; figures?: OrgCheck | null }): Mail {
  const w = PILOT_WORDS[sectorLocale(input.locale)].lead;
  const number = (x: number) => new Intl.NumberFormat(LOCALE_TAGS[input.locale], { maximumFractionDigits: 1 }).format(x);
  const { before, after } = input.figures ?? {};
  const more =
    kind === "welcome"
      ? [teamMessage(input.locale, input.joinToken)]
      : kind === "start"
        ? before ? [w.start.figure(number(before.mean), before.n)] : []
        : kind === "result"
          ? [...(before && after ? [w.result.figure(number(before.mean), number(after.mean))] : []), w.result.goOn]
          : [];
  return mail({ locale: input.locale, subject: w[kind].subject, heading: w.greeting(input.name), lead: w[kind].body(input.organisation), more, button: w.button, url: pageOf(input.locale, input.orgId), notes: [], reason: w.reason });
}

/** The owner's answer from the back office: their words, and the page the conversation is on. */
export function answerMail(input: { locale: Locale; organisation: string; orgId: string; body: string }): Mail {
  const w = PILOT_WORDS[sectorLocale(input.locale)].lead;
  const [first = "", ...more] = input.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const subject = w.answer.subject(input.organisation);
  return mail({ locale: input.locale, subject, heading: subject, lead: first, more, button: w.button, url: pageOf(input.locale, input.orgId), notes: [], reason: w.answer.reason });
}

const pageOf = (locale: Locale, orgId: string) => `${SITE_URL}${href(locale, `org/${orgId}`)}`;

/** To the owner, at once: the pilot was started, or its lead wrote. Never throws: what happened stands either way. */
export async function tellOwner(what: "started" | "question" | "go-on", org: { id: string; name: string }, said = "", key: string = org.id): Promise<void> {
  try {
    const w = operatorWords(DEFAULT_LOCALE);
    const m = w.orgs.tell[what](org.name);
    const message = mail({ locale: DEFAULT_LOCALE, subject: m.subject, heading: m.subject, lead: m.body, more: said ? [said] : [], button: w.orgs.open, url: `${SITE_URL}/${DEFAULT_LOCALE}/manage/orgs/${org.id}`, notes: [], reason: w.orgs.tell.reason });
    await sendPilotMail(CONTACT_EMAIL, message, `pilot-${what}:${key}`);
  } catch (error) {
    console.warn("[orgs] the owner was not told", what, error instanceof Error ? error.name : "unknown");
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
