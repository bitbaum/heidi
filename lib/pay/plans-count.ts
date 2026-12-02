import { run } from "../db/run.ts";
import { countUsage } from "../domain/usage/count.ts";

/**
 * The two counts on the plans page's path that only the server can see: a
 * checkout was started and a pass was paid. The other two (the page was shown,
 * a sign-up was started from it) come from the browser through `/api/usage`.
 *
 * A total in `usage_counts`, no account and no address. A count that could
 * not be written is one short and must never fail a payment.
 */
export async function countPlans(step: "checkout" | "paid", write: (key: string, now: Date) => Promise<void> = (key, now) => countUsage(run, key, now)): Promise<void> {
  try {
    await write(`go:plans:${step}`, new Date());
  } catch {
    // one short
  }
}
