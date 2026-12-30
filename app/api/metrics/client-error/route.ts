import { dbConfigured } from "../../../../lib/db/index.ts";
import { normalizeClientRoute } from "../../../../lib/domain/errors/client-route.ts";
import { reportServerError } from "../../../../lib/domain/errors/report.ts";
import { allow, cspReport as clientErrorLimit } from "../../../../lib/domain/limits.ts";

// Relative `.ts` imports so node's test runner can exercise this handler directly.

export const dynamic = "force-dynamic";

const MAX_BYTES = 4096;

/**
 * POST `{ route, name, message }`: files a browser-side crash or unhandled
 * failure into `error_events` (scrubbed of PII via `sink.ts`) so it shows up
 * on `/manage/health`. Always 204, rate-limited, bounded.
 */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  if (!dbConfigured()) return done;
  if (!(await allow(clientErrorLimit, request, "client-error")).allowed) return done;

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BYTES) return done;
  const raw = (await request.text().catch(() => "")).slice(0, MAX_BYTES);
  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {
    return done;
  }
  const record = body as { route?: unknown; name?: unknown; message?: unknown } | null;
  if (!record || typeof record !== "object") return done;
  const message = typeof record.message === "string" ? record.message.trim().slice(0, 300) : "";
  const name = typeof record.name === "string" ? record.name.trim().slice(0, 60) : "ClientError";
  if (!message && !name) return done;

  const route = normalizeClientRoute(record.route);
  const error = new Error(message || name);
  error.name = name || "ClientError";
  await reportServerError(route, error);
  return done;
}
