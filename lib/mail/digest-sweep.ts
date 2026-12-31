import { isMailConfigured, listUnsubscribeHeaders, sendMail } from "@bitbaum/mail-kit";
import { isDeliverable } from "@bitbaum/accountkit/auth";
import { mailEnv } from "../auth/mail.ts";
import { sender } from "../auth/sender.ts";
import { SITE_URL } from "../config/site.ts";
import type { PreparedAction } from "../domain/admin/actions.ts";
import type { HeidiTrend } from "../domain/operator/trends.ts";
import { operatorWords, wordsLocale } from "../i18n/dictionaries/operator.ts";
import { DEFAULT_LOCALE, isLocale } from "../i18n/locales.ts";
import { href } from "../i18n/routes.ts";
import { renderDigest } from "./digest-mail.ts";
import { decideDigest, digestHour, isoWeek } from "./digest-policy.ts";
import { digestRecipients } from "./digest-store.ts";
import { DIGEST_LIST, oneClickUrl, unsubscribeToken } from "./unsubscribe.ts";

export type DigestReport = {
  mail: "configured" | "unconfigured";
  /** False in the 167 hours of the week nothing is read. */
  due: boolean;
  admins: number;
  sent: number;
  failed: number;
  skipped: Record<string, number>;
};

/**
 * Hourly, and almost always nothing: the weekly mail to admins goes out in one
 * hour of the week (`digest-policy.ts`). Outside it, or with no mail
 * configured, this returns before it reads anything.
 *
 * In that hour: one statement for the admins, and, only if somebody is to be
 * written to, the Overview's own reads (the prepared actions and the four
 * numbers), once per language however many admins there are. No model is
 * called anywhere in it.
 *
 * At most one mail per admin per week: the idempotency key is the person and
 * the ISO week, so a retried sweep, or two overlapping ones, cannot send
 * twice.
 */
export async function sweepDigest(now = new Date()): Promise<DigestReport> {
  const report: DigestReport = { mail: "configured", due: false, admins: 0, sent: 0, failed: 0, skipped: {} };
  if (!isMailConfigured()) return { ...report, mail: "unconfigured" };
  if (!digestHour(now)) return report;
  report.due = true;

  const { run } = await import("../db/run.ts");
  const admins = await digestRecipients(run);
  report.admins = admins.length;

  const readers = admins.filter((person) => {
    const verdict = decideDigest({
      now,
      role: person.role,
      emailVerified: person.emailVerified,
      deliverable: isDeliverable(person.email) && !/\.invalid$/i.test(person.email),
      digest: person.digest,
    });
    if (!verdict.send) report.skipped[verdict.why] = (report.skipped[verdict.why] ?? 0) + 1;
    return verdict.send;
  });
  // An admin who signs in through OrangeCat has no address here (theirs ends
  // in `.invalid`), and that is the usual case for the person who runs the
  // product. Their mail goes to the owner mailbox the server already names,
  // once per address, with that admin's own off switch.
  const viaOwner = admins.find((person) => person.digest !== false && /\.invalid$/i.test(person.email));
  if (viaOwner) {
    const known = new Set(readers.map((r) => r.email.toLowerCase()));
    for (const address of (process.env.OWNER_EMAILS ?? "").split(",").map((a) => a.trim()).filter(Boolean)) {
      if (known.has(address.toLowerCase()) || !isDeliverable(address)) continue;
      known.add(address.toLowerCase());
      readers.push({ ...viaOwner, email: address });
    }
  }
  if (readers.length === 0) return report;

  const { prepared } = await import("../domain/admin/actions.ts");
  const { heidiProviders } = await import("../domain/operator/provide.ts");
  const { weekTrends } = await import("../domain/operator/trends.ts");
  const trends: HeidiTrend[] = await weekTrends(run, now).catch(() => []);
  // The actions read the same for everybody but for their language.
  const byLanguage = new Map<string, Promise<PreparedAction[]>>();
  const actionsIn = (locale: string) => {
    const language = wordsLocale(locale);
    let found = byLanguage.get(language);
    if (!found) {
      // Only titles are mailed, so the reply's signature and the invitation's text are not needed; mail works, or this would not run.
      found = prepared(heidiProviders({ run, words: operatorWords(locale), locale: language, from: "Heidi", invitation: null, mailWorks: true }));
      byLanguage.set(language, found);
    }
    return found;
  };

  const week = isoWeek(now);
  for (const person of readers) {
    try {
      const locale = person.locale && isLocale(person.locale) ? person.locale : DEFAULT_LOCALE;
      const token = unsubscribeToken(person.userId, DIGEST_LIST);
      const mail = renderDigest({
        locale,
        actions: await actionsIn(locale),
        trends,
        manageUrl: `${SITE_URL}/${locale}/manage`,
        unsubscribeUrl: `${SITE_URL}${href(locale, "unsubscribe")}?t=${encodeURIComponent(token)}`,
      });
      await sender.resolve();
      const result = await sendMail(
        { to: person.email, subject: mail.subject, html: mail.html, text: mail.text, headers: listUnsubscribeHeaders(oneClickUrl(token)) },
        { idempotencyKey: `digest:${person.userId}:${person.email.toLowerCase()}:${week}`, env: mailEnv(process.env) },
      );
      if (result.sent) report.sent++;
      else {
        report.failed++;
        console.error("[heidi/digest] not sent", { userId: person.userId, error: result.error, retryable: result.retryable });
      }
    } catch (error) {
      report.failed++;
      console.error("[heidi/digest] person failed", { userId: person.userId, error: error instanceof Error ? error.message : String(error) });
    }
  }
  return report;
}
