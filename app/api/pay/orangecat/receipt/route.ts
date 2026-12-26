import { payee } from "../../../../../lib/config/payments.ts";
import { SITE_ORIGINS, SITE_URL } from "../../../../../lib/config/site.ts";
import { dbConfigured } from "../../../../../lib/db/index.ts";
import { settleReceipt } from "../../../../../lib/pay/orangecat-plans.ts";
import { orangeCatKeys, readReceipt, RECEIPT_ISSUER_PATH } from "../../../../../lib/pay/orangecat-receipt.ts";
import { payEnv } from "../../../../../lib/pay/settings.ts";

export const dynamic = "force-dynamic";

const BASE = payee().baseUrl;
const keys = orangeCatKeys(BASE);

/**
 * POST `{ receipt }` — OrangeCat's signed receipt: a plan was paid for.
 *
 * The signature is the whole check of who is calling (`readReceipt`), and the
 * sales switch is not asked: what was paid is owed, whatever is on sale now.
 * OrangeCat sends again until it is answered 200, so:
 *
 *   200  started now, or already started by an earlier delivery
 *   400  not a genuine receipt for this shop
 *   404  genuine, but its order is not one of ours: somebody has to look
 *   503  could not be checked or stored just now: send it again
 */
export async function POST(request: Request) {
  if (!dbConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  const body = (await request.json().catch(() => null)) as { receipt?: unknown } | null;
  try {
    const receipt = await readReceipt(body?.receipt, { issuer: `${BASE}${RECEIPT_ISSUER_PATH}`, audience: [SITE_URL, ...SITE_ORIGINS], keys });
    if (!receipt) return Response.json({ error: "bad-receipt" }, { status: 400 });
    const outcome = await settleReceipt(receipt, await payEnv());
    if (outcome === "unknown-order") {
      console.error(`[pay] a paid plan names no order of ours (payment ${receipt.paymentId})`);
      return Response.json({ error: outcome }, { status: 404 });
    }
    return Response.json({ received: true, outcome });
  } catch (error) {
    console.error(`[pay] a receipt could not be settled: ${error instanceof Error ? error.name : "unknown"}`);
    return Response.json({ error: "try-again" }, { status: 503 });
  }
}
