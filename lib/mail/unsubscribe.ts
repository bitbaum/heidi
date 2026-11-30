import { signUnsubscribe, verifyUnsubscribe } from "@bitbaum/mail-kit";
import { SITE_URL } from "../config/site.ts";
import { sessionSecret } from "../auth/secret.ts";

/**
 * The reminder list's unsubscribe token. Signed with the session secret under
 * its own label, so a token cannot be replayed as anything else and nothing
 * else's token can unsubscribe anybody. It does not expire: a link in a
 * six-month-old mail must still work.
 */
export const REMINDER_LIST = "reminders";
/** The weekly mail to admins (`digest-sweep.ts`): its own list, so its link stops that mail and nothing else. */
export const DIGEST_LIST = "digest";
export const MAIL_LISTS = [REMINDER_LIST, DIGEST_LIST] as const;
export type MailList = (typeof MAIL_LISTS)[number];

function secret(): string {
  const base = sessionSecret();
  return base ? `${base}:mail-unsubscribe` : "";
}

export function unsubscribeToken(actorId: string, list = REMINDER_LIST): string {
  return signUnsubscribe(secret(), { user: actorId, list });
}

/** The person the token names, only for the reminder list, only if it is genuine. */
export function actorOfToken(token: string | null | undefined): string | null {
  if (!token) return null;
  const subject = verifyUnsubscribe(secret(), token);
  return subject && subject.list === REMINDER_LIST ? subject.user : null;
}

/** The person and the list a genuine token names; a list this product does not send is nobody's. */
export function subjectOfToken(token: string | null | undefined): { user: string; list: MailList } | null {
  if (!token) return null;
  const subject = verifyUnsubscribe(secret(), token);
  return subject && subject.user && (MAIL_LISTS as readonly string[]).includes(subject.list) ? { user: subject.user, list: subject.list as MailList } : null;
}

/** The URL the mail client's own Unsubscribe button POSTs to. */
export const oneClickUrl = (token: string) => `${SITE_URL}/api/mail/unsubscribe?t=${encodeURIComponent(token)}`;
