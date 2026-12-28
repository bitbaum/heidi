import { isMailConfigured, sendMail } from "@bitbaum/mail-kit";
import { mailEnv } from "../../../../lib/auth/mail.ts";
import { sender } from "../../../../lib/auth/sender.ts";
import { SECTORS } from "../../../../lib/config/sectors.ts";
import { CONTACT_EMAIL } from "../../../../lib/config/site.ts";
import { dbConfigured } from "../../../../lib/db/index.ts";
import { run } from "../../../../lib/db/run.ts";
import { allow, orgRequest, pilotMail } from "../../../../lib/domain/limits.ts";
import { ownerMail, readOrgRequest, saveOrgRequest, dropStartToken } from "../../../../lib/domain/orgs/request.ts";
import { isWorkAddress } from "../../../../lib/domain/orgs/self-start.ts";
import { newToken, tokenHash } from "../../../../lib/domain/orgs/store.ts";
import { LOCALES, type Locale } from "../../../../lib/i18n/locales.ts";
import { prospectAsked } from "../../../../lib/domain/operator/asked.ts";
import { requestMail, sendPilotMail } from "../../../../lib/mail/pilot-mail.ts";

export const dynamic = "force-dynamic";

const json = (body: unknown, status: number) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/**
 * POST /api/organisations/request: a pilot asked for on a sector page
 * (`lib/domain/orgs/request.ts`). Kept first, then mailed to the owner; a
 * mail that does not go is not a lost request, so the answer depends only
 * on the row.
 *
 * The person gets one mail too: a work address gets the link that opens the
 * pilot (`domain/orgs/self-start.ts`), any other that somebody will answer.
 * `mail` in the answer says which, so the page never promises a mail that
 * did not go.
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
  const startToken = isWorkAddress(read.email) ? newToken() : null;
  try {
    await saveOrgRequest(run, read, startToken ? tokenHash(startToken) : null);
  } catch (error) {
    console.error("[orgs] a request could not be kept", error instanceof Error ? error.name : "unknown");
    return json({ error: "unavailable" }, 503);
  }
  try {
    await prospectAsked(run, read);
  } catch (error) {
    console.warn("[orgs] request kept, its prospect was not marked", error instanceof Error ? error.name : "unknown");
  }
  let mail: "start" | "later" | "none" = "none";
  try {
    const address = tokenHash(read.email);
    if ((await allow(pilotMail, null, "pilot-mail", address)).allowed) {
      const message = requestMail({ locale: read.locale as Locale, organisation: read.organisation, startToken });
      if (await sendPilotMail(read.email, message, `pilot-request:${tokenHash(startToken ?? `${address}:${new Date().toISOString().slice(0, 10)}`)}`)) mail = startToken ? "start" : "later";
    }
  } catch (error) {
    console.warn("[orgs] request kept, confirmation failed", error instanceof Error ? error.name : "unknown");
  }
  // The link went nowhere, so nobody can press it: the request waits for the owner, and the inbox says so.
  if (startToken && mail !== "start") await dropStartToken(run, tokenHash(startToken)).catch(() => undefined);
  if (isMailConfigured(mailEnv(process.env))) {
    try {
      const sector = SECTORS.find((s) => s.id === read.sector)!;
      const note = ownerMail(read, sector.name.de, mail === "start");
      await sender.resolve();
      const result = await sendMail({ to: CONTACT_EMAIL, subject: note.subject, text: note.text, html: `<pre>${note.text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)}</pre>`, replyTo: read.email }, { env: mailEnv(process.env) });
      if (!result.sent) console.warn("[orgs] request kept, mail not sent", result.error);
    } catch (error) {
      console.warn("[orgs] request kept, mail failed", error instanceof Error ? error.name : "unknown");
    }
  }
  return json({ ok: true, mail }, 200);
}
