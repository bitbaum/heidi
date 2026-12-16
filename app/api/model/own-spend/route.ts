import { readByok } from "../../../../lib/domain/model/byok.ts";
import { dbConfigured } from "../../../../lib/db/index.ts";
import { spendMeter } from "../../../../lib/domain/spend/meter.ts";
import { MICRO_PER_DOLLAR, ownCapMicro, ownKeyId } from "../../../../lib/domain/spend/own-key.ts";
import { allow, ownSpend, tooMany } from "../../../../lib/domain/limits.ts";

export const dynamic = "force-dynamic";

/**
 * POST { byok }: what Heidi has spent on this key in the last thirty days,
 * against the reader's own limit (`spend/own-key.ts`), in dollars. The key
 * arrives as it does with every chat message and is used only to find its
 * one-way name in the ledger; it is not stored or logged.
 */
export async function POST(request: Request) {
  const allowed = await allow(ownSpend, request, "own-spend");
  if (!allowed.allowed) return tooMany(allowed);
  const body = (await request.json().catch(() => null)) as { byok?: unknown } | null;
  const own = readByok(body?.byok);
  if (!own.ok) return Response.json({ error: "No key." }, { status: 400 });
  const capUsd = ownCapMicro(own.config) / MICRO_PER_DOLLAR;
  if (!dbConfigured()) return Response.json({ spentUsd: null, capUsd, resetsAt: null });
  const state = await spendMeter.state(ownKeyId(own.config.key), new Date(), "own-key").catch(() => null);
  return Response.json({ spentUsd: state ? state.spent / MICRO_PER_DOLLAR : null, capUsd, resetsAt: state?.resetsAt?.toISOString() ?? null });
}
