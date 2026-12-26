import { priceList } from "../../../../../lib/pay/orangecat-plans.ts";
import { payEnv } from "../../../../../lib/pay/settings.ts";

export const dynamic = "force-dynamic";

/** GET — what Plus and Max cost, as /plans says it. OrangeCat reads this before it shows a price, so the two cannot differ. */
export async function GET() {
  return Response.json({ plans: priceList(await payEnv()) }, { headers: { "cache-control": "no-store" } });
}
