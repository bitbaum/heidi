import type { SeenError } from "../domain/errors/sink.ts";

/**
 * A mail to the owner when the app meets a KIND of error it has not met
 * before (`lib/domain/errors/sink.ts` keeps one row per kind).
 *
 * Until 2026-12-16 the error list was something to remember to open
 * (`/manage/health`, `/api/owner/numbers`), so an error was known only to
 * whoever looked. This rides on the hourly cron call
 * (`app/api/cron/channels/route.ts`) like the reminders and the weekly digest,
 * so the box needs no new timer.
 *
 * ONLY NEW KINDS, never counts: a kind that keeps happening was already
 * mailed once and is in the list with its count, and a mail every hour about
 * the same thing is a mail that gets filtered. What is sent is what the sink
 * keeps — a route pattern, an error name and a scrubbed message — so the mail
 * carries nobody's words, address or id.
 */

/** Kinds first seen in the hour before `now`: what this call has to report. */
export function newKinds(errors: SeenError[], now: Date, windowMs = 60 * 60_000): SeenError[] {
  const from = now.getTime() - windowMs;
  return errors.filter((e) => {
    const first = Date.parse(e.firstSeen);
    return Number.isFinite(first) && first > from && first <= now.getTime();
  });
}

/** Comma-separated owner addresses, deliverable-looking ones only. */
export function ownerAddresses(env: Record<string, string | undefined> = process.env): string[] {
  return (env.OWNER_EMAILS ?? "")
    .split(",")
    .map((a) => a.trim())
    .filter((a) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a) && !/\.invalid$/i.test(a));
}

/** The mail: plain, in English (it is for the operator), one line per kind. */
export function renderErrorAlert(kinds: SeenError[], siteUrl: string): { subject: string; text: string; html: string } {
  const subject = `Heidi: ${kinds.length} new kind${kinds.length === 1 ? "" : "s"} of error`;
  const lines = kinds.map((k) => `- ${k.route} · ${k.name} · ${k.message || "(no message)"} (${k.count}×)`);
  const where = `${siteUrl}/en/manage/health`;
  const text = [`New since the last hour:`, "", ...lines, "", `All errors, with counts: ${where}`].join("\n");
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<p>New since the last hour:</p><ul>${lines.map((l) => `<li>${esc(l.slice(2))}</li>`).join("")}</ul><p><a href="${esc(where)}">All errors, with counts</a></p>`;
  return { subject, text, html };
}

export type ErrorAlertReport = { mail: "configured" | "unconfigured"; newKinds: number; sent: number; failed: number };

/** One call: read the list, and mail the owner if anything in it is new. Never throws. */
export async function sweepErrorAlert(now = new Date()): Promise<ErrorAlertReport> {
  const report: ErrorAlertReport = { mail: "configured", newKinds: 0, sent: 0, failed: 0 };
  try {
    const { isMailConfigured, sendMail } = await import("@bitbaum/mail-kit");
    if (!isMailConfigured()) return { ...report, mail: "unconfigured" };
    const to = ownerAddresses();
    if (to.length === 0) return report;
    const { run } = await import("../db/run.ts");
    const { recentErrors, MAX_KINDS } = await import("../domain/errors/sink.ts");
    const kinds = newKinds(await recentErrors(run, MAX_KINDS), now);
    report.newKinds = kinds.length;
    if (kinds.length === 0) return report;
    const [{ SITE_URL }, { mailEnv }, { sender }] = await Promise.all([
      import("../config/site.ts"),
      import("../auth/mail.ts"),
      import("../auth/sender.ts"),
    ]);
    await sender.resolve();
    const mail = renderErrorAlert(kinds, SITE_URL);
    const hour = now.toISOString().slice(0, 13);
    for (const address of to) {
      const result = await sendMail(
        { to: address, subject: mail.subject, html: mail.html, text: mail.text },
        { idempotencyKey: `error-alert:${address.toLowerCase()}:${hour}`, env: mailEnv(process.env) },
      );
      if (result.sent) report.sent++;
      else report.failed++;
    }
  } catch (error) {
    report.failed++;
    console.warn("[cron] error alert failed", error instanceof Error ? error.name : "unknown");
  }
  return report;
}
