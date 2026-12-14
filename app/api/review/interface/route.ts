import { dbConfigured } from "../../../../lib/db/index.ts";
import { run } from "../../../../lib/db/run.ts";
import { allow, lineReview } from "../../../../lib/domain/limits.ts";
import { readReader } from "../../../../lib/domain/review/lines.ts";
import { readUiReview, saveUiReview } from "../../../../lib/domain/review/interface.ts";

export const dynamic = "force-dynamic";

const json = (body: unknown, status: number) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/**
 * POST /api/review/interface: what a speaker of an interface language says
 * about one of Heidi's own sentences in it (`ui_reviews`). Same contract as
 * `/api/review`: only a sentence that exists can be judged, and the wording
 * stored is the server's own.
 */
export async function POST(request: Request) {
  if (!dbConfigured()) return json({ error: "unavailable" }, 503);
  if (!(await allow(lineReview, request, "ui-review")).allowed) return json({ error: "slow-down" }, 429);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid" }, 400);
  }
  const reader = readReader((body as { reader?: unknown } | null)?.reader);
  const review = readUiReview(body);
  if (!reader || !review) return json({ error: "invalid" }, 400);
  try {
    await saveUiReview(run, reader, review, new Date());
  } catch (error) {
    console.error("[review/interface] a verdict could not be written", error instanceof Error ? error.name : "unknown");
    return json({ error: "unavailable" }, 503);
  }
  return json({ ok: true }, 200);
}
