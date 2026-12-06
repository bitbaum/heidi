import { eq, inArray, or } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import {
  exchangeBans,
  exchangeConversations,
  exchangeHides,
  exchangeMessages,
  exchangeModerationLog,
  exchangeProfiles,
  exchangeStarts,
  tutorProfiles,
  tutorReviews,
  tutorSeats,
  tutorTables,
} from "../../db/schema.ts";

/**
 * What deleting an account takes from language exchange and the tutors
 * (`account/erase.ts` runs this inside its transaction; its own file so a
 * test can run it on its own, like `stammtisch/erase.ts`). Everything:
 *
 *   the profile, with the date of birth, handle and city · every conversation
 *   they are in, with ALL its messages, the other person's too (a private
 *   conversation does not outlive one of its two people) · any line of theirs
 *   left anywhere · who they hid and who hid them · the day's count of new
 *   conversations · a removal · the tutor profile, their tables with the
 *   seats at them, their own seats at other tables, reviews by and about them
 *   · every moderation-log row that names them, as actor or as target.
 *
 * Reports they made or that are about them go with the Stammtisch's
 * (`stammtisch_reports`).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the app's transaction and a test database differ only in their schema type
export async function eraseExchange(tx: PgDatabase<PgQueryResultHKT, any>, actorId: string): Promise<void> {
  // Messages first by hand as well as by cascade: a line of theirs must not survive a conversation row that is somehow gone.
  await tx.delete(exchangeConversations).where(or(eq(exchangeConversations.a, actorId), eq(exchangeConversations.b, actorId)));
  await tx.delete(exchangeMessages).where(eq(exchangeMessages.authorId, actorId));
  await tx.delete(exchangeHides).where(or(eq(exchangeHides.actorId, actorId), eq(exchangeHides.hiddenId, actorId)));
  await tx.delete(exchangeStarts).where(eq(exchangeStarts.actorId, actorId));
  await tx.delete(exchangeBans).where(eq(exchangeBans.actorId, actorId));
  await tx.delete(exchangeModerationLog).where(or(eq(exchangeModerationLog.actorId, actorId), eq(exchangeModerationLog.targetId, actorId)));

  const hosted = await tx.select({ id: tutorTables.id }).from(tutorTables).where(eq(tutorTables.tutorId, actorId));
  if (hosted.length) await tx.delete(tutorSeats).where(inArray(tutorSeats.tableId, hosted.map((t) => t.id)));
  await tx.delete(tutorTables).where(eq(tutorTables.tutorId, actorId));
  await tx.delete(tutorSeats).where(eq(tutorSeats.learnerId, actorId));
  await tx.delete(tutorReviews).where(or(eq(tutorReviews.tutorId, actorId), eq(tutorReviews.reviewerId, actorId)));
  await tx.delete(tutorProfiles).where(eq(tutorProfiles.actorId, actorId));
  await tx.delete(exchangeProfiles).where(eq(exchangeProfiles.actorId, actorId));
}
