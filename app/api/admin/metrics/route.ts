import { accountUsage } from "@bitbaum/accountkit/auth/usage";
import { usageReport } from "@bitbaum/adminkit/numbers";
import { answerMetrics, productMetrics } from "@bitbaum/adminkit/products";
import { run } from "../../../../lib/db/run.ts";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/metrics: how many people use Heidi, for the owner's page of
 * all products (Loki, Business). Counts only: names and addresses are not even
 * read (`who: false`). Without the token, or while none is set, the answer is
 * "not found" and nothing is read. "Active" is who was signed in: most of what
 * a learner does stays on their device.
 */
export const GET = (request: Request) =>
  answerMetrics(request, process.env.ADMIN_METRICS_TOKEN, async () =>
    productMetrics({ app: "heidi", report: usageReport({ ...(await accountUsage(run, { who: false })), use: [] }, new Date()) }),
  );
