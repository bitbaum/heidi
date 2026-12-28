import { dbConfigured } from "../../../../lib/db/index.ts";
import { after } from "next/server";
import { sweepAll } from "../../../../lib/channels/service.ts";
import { sweepDigest } from "../../../../lib/mail/digest-sweep.ts";
import { sweepPilots } from "../../../../lib/mail/pilot-sweep.ts";
import { sweepReminders } from "../../../../lib/mail/reminder-sweep.ts";
import { sweepErrorAlert } from "../../../../lib/mail/error-alert.ts";
import { authorised } from "../../../../lib/domain/cron/authorised.ts";

export const dynamic = "force-dynamic";

/**
 * POST — read every followed channel's feed and wake the people who asked.
 *
 * Called hourly by the box's app-cron timer (loki
 * `scripts/hetzner/install-app-crons.sh`, which sends the app's own
 * `CRON_SECRET` as a bearer token). Without that secret in the environment
 * the route refuses everything, and the channels page refreshes a person's
 * own channels inline instead — slower to notice a video, never wrong.
 *
 * Nothing here calls a model. See `lib/channels/sweep.ts`.
 */
export { authorised };

export async function POST(request: Request) {
  if (!authorised(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!dbConfigured()) return Response.json({ error: "No database" }, { status: 503 });
  const report = await sweepAll();
  // THE ONE HOURLY CALL THE BOX MAKES. The box's timer list (loki
  // `scripts/hetzner/install-app-crons.sh`) has a single row for heidi, this
  // route at :19. `/api/cron/reminders` was never in it, so the reminder mails
  // never went out and the nightly benchmark, which rode on that route, never
  // ran. Reminders now ride on this call, after the answer.
  //
  // THE BENCHMARK DOES NOT. The fleet's rule, written beside this very timer
  // list on 2026-09-25: no background job may spend the shared free AI pool.
  // A nightly benchmark is about thirteen model calls from the allowance the
  // learners' chat lives on, so it runs only when the owner asks
  // (`POST /api/owner/bench`, a button on /owner).
  after(async () => {
    try {
      await sweepReminders();
    } catch (error) {
      console.warn("[cron] reminders failed", error instanceof Error ? error.name : "unknown");
    }
    // The few mails of a running pilot (`lib/mail/pilot-sweep.ts`): working hours only, no model.
    try {
      const { orgs } = await import("../../../../lib/domain/orgs/store.ts");
      await sweepPilots(orgs);
    } catch (error) {
      console.warn("[cron] pilot mails failed", error instanceof Error ? error.name : "unknown");
    }
    // The weekly mail to admins rides here too. In every hour but Monday's
    // 06:00 UTC it returns before reading anything (`lib/mail/digest-policy.ts`),
    // and it calls no model.
    try {
      await sweepDigest();
    } catch (error) {
      console.warn("[cron] digest failed", error instanceof Error ? error.name : "unknown");
    }
    // A new KIND of error since the last hour, mailed to the owner
    // (`lib/mail/error-alert.ts`): one read of the error list, no model.
    await sweepErrorAlert();
  });
  return Response.json({ ok: true, ...report });
}
