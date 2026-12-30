import { createHash } from "node:crypto";
import { isMailConfigured, sendMail } from "@bitbaum/mail-kit";
import { SITE_URL } from "../config/site.ts";
import { mailEnv } from "../auth/mail.ts";
import { sender } from "../auth/sender.ts";
import { ownerAddresses } from "./error-alert.ts";

/** Tell operators about a new account without including the learner's details. */
export async function notifyNewRegistration(userId: string): Promise<void> {
  try {
    if (!isMailConfigured()) return;
    const owners = ownerAddresses();
    if (owners.length === 0) return;
    await sender.resolve();
    const key = createHash("sha256").update(userId).digest("hex").slice(0, 24);
    const link = `${SITE_URL}/en/manage/money/funnel`;
    for (const to of owners) {
      const recipient = createHash("sha256").update(to.toLowerCase()).digest("hex").slice(0, 16);
      const result = await sendMail(
        { to, subject: "A new account joined", text: `A learner created an account. View the dashboard: ${link}`, html: `<p>A learner created an account.</p><p><a href="${link}">View the dashboard</a></p>` },
        { idempotencyKey: `signup:${key}:${recipient}`, env: mailEnv(process.env) },
      );
      if (!result.sent) console.warn("[auth] registration alert could not be sent");
    }
  } catch (error) {
    console.warn("[auth] registration alert failed", error instanceof Error ? error.name : "unknown");
  }
}
