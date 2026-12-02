import { dbConfigured } from "../../../../lib/db/index.ts";
import { run } from "../../../../lib/db/run.ts";
import { allow, passNotify as notifyLimit, tooMany } from "../../../../lib/domain/limits.ts";
import { keepNotify, readNotify } from "../../../../lib/pay/pass-notify.ts";
import { reportServerError } from "../../../../lib/domain/errors/report.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ email, locale }`: tell me when passes are on sale.
 *
 * Open to anyone, so it is rate-limited by the caller and takes a small body.
 * The answer is `{ ok: true }` whether or not the address was already kept.
 */
export async function POST(request: Request) {
  const allowed = await allow(notifyLimit, request, "pass-notify");
  if (!allowed.allowed) return tooMany(allowed);

  const text = await request.text().catch(() => "");
  if (text.length > 1_000) return Response.json({ error: "too-large" }, { status: 413 });
  let body: unknown = null;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const read = readNotify(body);
  if (!read.ok) return Response.json({ error: "email" }, { status: 400 });
  // Without a database there is nowhere to keep it, and "done" would be a lie.
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  try {
    await keepNotify(run, read.value);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[heidi/plans] could not keep an address", error instanceof Error ? error.message : String(error));
    void reportServerError("/api/plans/notify", error);
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
