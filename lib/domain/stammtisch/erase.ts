import { eq, or } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { stammtischBlocks, stammtischEvents, stammtischMessages, stammtischPeople, stammtischReports, stammtischSeats } from "../../db/schema.ts";

/**
 * What deleting an account takes from the Stammtisch (`account/erase.ts` runs
 * this inside its transaction; its own file so a test can run it on its own).
 *
 *   lines they said, and Heidi's lines that were only for them (the answers
 *   while they were moved away name them as the audience) · their seats ·
 *   their confirmation, counts and any suspension · blocks both ways · reports
 *   they made or that are about them · the event log keeps counts with no one's name.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the app's transaction and a test database differ only in their schema type
export async function eraseStammtisch(tx: PgDatabase<PgQueryResultHKT, any>, actorId: string): Promise<void> {
  await tx.delete(stammtischMessages).where(or(eq(stammtischMessages.authorId, actorId), eq(stammtischMessages.audience, actorId)));
  await tx.delete(stammtischSeats).where(eq(stammtischSeats.actorId, actorId));
  await tx.delete(stammtischPeople).where(eq(stammtischPeople.actorId, actorId));
  await tx.delete(stammtischBlocks).where(or(eq(stammtischBlocks.actorId, actorId), eq(stammtischBlocks.blockedId, actorId)));
  await tx.delete(stammtischReports).where(or(eq(stammtischReports.reporterId, actorId), eq(stammtischReports.reportedId, actorId)));
  await tx.update(stammtischEvents).set({ actorId: null }).where(eq(stammtischEvents.actorId, actorId));
}
