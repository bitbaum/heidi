import { violationsOf } from "../../../lib/http/csp-report.ts";
import { reportServerError } from "../../../lib/domain/errors/report.ts";
import { allow, cspReport } from "../../../lib/domain/limits.ts";

// Relative `.ts` imports, not the `@/*` alias: node's test runner exercises
// this handler directly, and the alias only resolves inside Next's build.

export const dynamic = "force-dynamic";

/** Larger than any real report; a bigger body is not one. */
const MAX_BYTES = 16 * 1024;

/**
 * Where browsers send what the report-only Content-Security-Policy would have
 * blocked (`lib/http/security-headers.mjs`).
 *
 * Each violation is filed in the owner's error list as `CSPViolation` with
 * the rule and the source's HOST only (`lib/http/csp-report.ts`), so the
 * policy can be enforced once a week passes with nothing of Heidi's in it.
 * Anyone can post here, so it is rate-limited per address and the sink itself
 * is bounded (`lib/domain/errors/sink.ts`). Always 204: a browser does
 * nothing with the answer, and a stranger learns nothing from it.
 */
export async function POST(request: Request) {
  const allowed = await allow(cspReport, request, "csp-report");
  if (!allowed.allowed) return new Response(null, { status: 204 });

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BYTES) return new Response(null, { status: 204 });
  const text = (await request.text().catch(() => "")).slice(0, MAX_BYTES);

  for (const v of violationsOf(text)) {
    const error = new Error(`${v.directive} ${v.source}`);
    error.name = "CSPViolation";
    await reportServerError("/api/csp-report", error);
  }
  return new Response(null, { status: 204 });
}
