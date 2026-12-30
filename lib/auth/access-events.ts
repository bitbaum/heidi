import type { AuthEvent } from "@bitbaum/accountkit/auth/next";
import { countPasswordRegistrationAttempt } from "../domain/metrics/funnel.ts";
import { reportServerError } from "../domain/errors/report.ts";

/** Failed access attempts appear in health and the existing operator alert. */
export async function recordAccessEvent(event: AuthEvent, course: string): Promise<void> {
  if (event.action === "registration" && event.method === "password") await countPasswordRegistrationAttempt(course);
  if (event.outcome === "accepted") return;
  await reportServerError("/api/auth", new Error(`Access ${event.action} · ${event.method} · ${event.outcome} · HTTP ${event.status}`));
}
