import { reviewEveryDays } from "../../../../lib/domain/coach/review.ts";
import { callerTier } from "../../../../lib/pay/service.ts";
import { salesEnabled } from "../../../../lib/config/sales.ts";

export const dynamic = "force-dynamic";

/**
 * GET: what whoever asks holds: `{ pass, tier, reviewEveryDays }`. The model
 * sheet reads `pass` to say "you hold a pass" instead of offering one; the
 * Rückblick reads its rhythm, which is the tier's (`REVIEW_EVERY_DAYS_BY_TIER`).
 * Nothing else: no dates, no account. Without a session cookie nothing is
 * read (`callerTier`), and the answer is free's.
 */
export async function GET(request: Request) {
  const tier = await callerTier(request).catch(() => "free" as const);
  return Response.json({ pass: tier !== "free", tier, sales: salesEnabled(), reviewEveryDays: reviewEveryDays(tier) }, { headers: { "cache-control": "private, no-store" } });
}
