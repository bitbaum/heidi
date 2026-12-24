import { cookies, headers } from "next/headers";
import { INVESTOR_COOKIE } from "@/lib/config/investor-gate";
import type { Interest } from "@/lib/config/investors";

/**
 * Who is reading the investor pages. A personal link's token, or `ROOM` for
 * the two who need none: the owner, and whoever typed the password. A real
 * token is 22 characters, so the two can never be confused.
 */
export const ROOM = "room";

export type Reader = { interest: Interest; label?: string };

/** The reader behind an address, or null when it opens nothing. `count` once per visit: on the first page only. */
export async function investorReader(token: string, count: boolean): Promise<Reader | null> {
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller().catch(() => null);
  if (token === ROOM) {
    if (who?.role === "admin") return { interest: "both" };
    return (await cookies()).get(INVESTOR_COOKIE)?.value === "1" ? { interest: "invest" } : null;
  }
  const { run } = await import("@/lib/db/run");
  const { isPreviewFetch, openInvestorLink } = await import("@/lib/domain/owner/investor-links");
  // An app building a preview, and the owner looking at their own link, are not readers.
  const reads = count && !who && !isPreviewFetch((await headers()).get("user-agent"));
  return openInvestorLink(run, token, reads).catch(() => null);
}
