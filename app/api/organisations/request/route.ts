import { isMailConfigured, sendMail } from "@bitbaum/mail-kit";
import { mailEnv } from "../../../../lib/auth/mail.ts";
import { sender } from "../../../../lib/auth/sender.ts";
import { SECTORS } from "../../../../lib/config/sectors.ts";
import { CONTACT_EMAIL } from "../../../../lib/config/site.ts";
import { dbConfigured } from "../../../../lib/db/index.ts";
import { run } from "../../../../lib/db/run.ts";
import { allow, orgRequest } from "../../../../lib/domain/limits.ts";
import { ownerMail, readOrgRequest, saveOrgRequest } from "../../../../lib/domain/orgs/request.ts";
import { LOCALES } from "../../../../lib/i18n/locales.ts";

export const dynamic = "force-dynamic";

const json = (body: unknown, status: number) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/**
 * POST /api/organisations/request: a pilot asked for on a sector page
 * (`lib/domain/orgs/request.ts`). Kept first, then mailed to the owner; a
 * mail that does not go is not a lost request, so the answer depends only
 * on the row.
 */
export async function POST(request: Request) {
  if (!dbConfigured()) return json({ error: "unavailable" }, 503);
  if (!(await allow(orgRequest, request, "org-request")).allowed) return json({ error: "slow-down" }, 429);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid" }, 400);
  }
  const read = readOrgRequest(body, SECTORS.map((s) => s.id), LOCALES);
  if (!read) return json({ error: "invalid" }, 400);
  try {
    await saveOrgRequest(run, read);
  } catch (error) {
    console.error("[orgs] a request could not be kept", error instanceof Error ? error.name : "unknown");
    return json({ error: "unavailable" }, 503);
  }
  if (isMailConfigured(mailEnv(process.env))) {
    try {
      const sector = SECTORS.find((s) => s.id === read.sector)!;
      const mail = ownerMail(read, sector.name.de);
      await sender.resolve();
      const result = await sendMail({ to: CONTACT_EMAIL, subject: mail.subject, text: mail.text, html: `<pre>${mail.text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)}</pre>`, replyTo: read.email }, { env: mailEnv(process.env) });
      if (!result.sent) console.warn("[orgs] request kept, mail not sent", result.error);
    } catch (error) {
      console.warn("[orgs] request kept, mail failed", error instanceof Error ? error.name : "unknown");
    }
  }
  return json({ ok: true }, 200);
}
