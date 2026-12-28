import { isMailConfigured } from "@bitbaum/mail-kit";
import { mailEnv } from "../auth/mail.ts";
import { leadMailDue, officeHours, pilotStanding } from "../domain/orgs/lead-mails.ts";
import { DEFAULT_LOCALE, isLocale } from "../i18n/locales.ts";
import { newToken, type orgsOn } from "../domain/orgs/store.ts";
import { leadMail, remindMail, sendPilotMail } from "./pilot-mail.ts";

/**
 * Hourly, in working hours: the one mail a pilot's lead is due, if any. Rides
 * on the channels call like the other mails. Marked only once it was
 * accepted, and the key is the pilot and the kind, so nothing goes twice.
 */
export async function sweepPilots(store: ReturnType<typeof orgsOn>, now = new Date(), send: typeof sendPilotMail = sendPilotMail): Promise<{ sent: number; failed: number }> {
  const report = { sent: 0, failed: 0 };
  if (!officeHours(now) || (send === sendPilotMail && !isMailConfigured(mailEnv(process.env)))) return report;
  for (const lead of await store.leads()) {
    try {
      const standing = pilotStanding(lead.org, await store.members(lead.org.id), await store.checks(lead.org), now);
      const kind = leadMailDue({ ...standing, claimedAt: lead.claimedAt, mailed: lead.mailed, started: Boolean(standing.figures?.before) }, now);
      if (!kind) continue;
      const message = leadMail(kind, { locale: isLocale(lead.locale) ? lead.locale : DEFAULT_LOCALE, name: lead.name, organisation: lead.org.name, orgId: lead.org.id, joinToken: lead.org.joinToken, figures: standing.figures });
      if (await send(lead.to, message, `pilot:${lead.org.id}:${kind}`)) {
        await store.markMailed(lead.org.id, kind);
        report.sent++;
      } else report.failed++;
    } catch (error) {
      report.failed++;
      console.error("[orgs] a pilot mail failed", { orgId: lead.org.id, error: error instanceof Error ? error.name : "unknown" });
    }
  }
  // Asked for a pilot and never opened it: one reminder, with a link that works.
  for (const asked of await store.unstarted(now)) {
    try {
      const token = newToken();
      const message = remindMail({ locale: isLocale(asked.locale) ? asked.locale : DEFAULT_LOCALE, organisation: asked.organisation, startToken: token });
      if (await send(asked.email, message, `pilot-remind:${asked.requestId}`)) {
        await store.remindStart(asked.requestId, token, now);
        report.sent++;
      } else report.failed++;
    } catch (error) {
      report.failed++;
      console.error("[orgs] a start reminder failed", { requestId: asked.requestId, error: error instanceof Error ? error.name : "unknown" });
    }
  }
  return report;
}
