import { dbConfigured } from "../../../../lib/db/index.ts";
import { notFound, ownerActor } from "../../../../lib/domain/owner/session.ts";
import { saveSettings, settingsView, storedSettings } from "../../../../lib/pay/settings.ts";

export const dynamic = "force-dynamic";

const PRIVATE = { "cache-control": "no-store" };

/**
 * The owner's payment settings («Zahlungen», `lib/pay/settings.ts`).
 *
 *   GET   what is set and where from; a secret only as set/not set, its last
 *         four characters and test/live, NEVER its value
 *   POST  `{ values: { NAME: "value" | "" }, clear?: ["STRIPE_SECRET_KEY"] }`:
 *         store them (a secret sealed). An empty price or switch clears the
 *         stored one, so the environment is in charge again; an empty secret
 *         keeps the one set. Answers the new view, or 400 with what is wrong.
 *
 * Owner only; anybody else gets 404. JSON only, so another site cannot make
 * the owner's browser send it with a plain form.
 */
export async function GET() {
  if (!(await ownerActor())) return notFound();
  try {
    return Response.json(settingsView(await storedSettings()), { headers: PRIVATE });
  } catch (error) {
    console.error("[owner] the payment settings could not be read", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: PRIVATE });
  }
}

export async function POST(request: Request) {
  if (!(await ownerActor())) return notFound();
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return Response.json({ error: "bad-request" }, { status: 415, headers: PRIVATE });
  }
  if (!dbConfigured()) return Response.json({ error: "no-database" }, { status: 503, headers: PRIVATE });
  const body = (await request.json().catch(() => null)) as { values?: unknown; clear?: unknown } | null;
  const values = body?.values && typeof body.values === "object" && !Array.isArray(body.values) ? (body.values as Record<string, unknown>) : null;
  if (!values) return Response.json({ error: "bad-request" }, { status: 400, headers: PRIVATE });
  const input = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, typeof v === "string" ? v : null]));
  const clear = Array.isArray(body?.clear) ? body.clear.filter((n): n is string => typeof n === "string") : [];

  try {
    const result = await saveSettings(input, { clear });
    if (!result.ok) return Response.json({ error: "invalid", fields: result.errors }, { status: 400, headers: PRIVATE });
    return Response.json({ saved: result.saved, cleared: result.cleared, view: settingsView(await storedSettings()) }, { headers: PRIVATE });
  } catch (error) {
    console.error("[owner] the payment settings could not be saved", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: PRIVATE });
  }
}
