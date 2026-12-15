import { eq, inArray, or, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import {
  exchangeBans,
  exchangeCalls,
  exchangeCallSignals,
  exchangeConversations,
  exchangeHides,
  exchangeMessages,
  exchangeModerationLog,
  exchangeProfiles,
  exchangeReads,
  exchangeStarts,
  exchangeVoiceNotes,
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
 *   conversations · a removal · every voice note they sent (`voice-note.ts`) · every call they were in, with what its browsers told each other (`call.ts`) · the tutor profile, their tables with the
 *   seats at them, their own seats at other tables, reviews by and about them
 *   · every moderation-log row that names them, as actor or as target.
 *
 * Reports they made or that are about them go with the Stammtisch's
 * (`stammtisch_reports`).
 *
 * BEFORE THE MIGRATION: this runs for every deleted account, whether or not
 * the exchange is switched on. Where its tables do not exist yet there is
 * nothing of anybody's to erase, and a statement against a missing table
 * would abort the whole account deletion; so it asks first and does nothing.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the app's transaction and a test database differ only in their schema type
export async function eraseExchange(tx: PgDatabase<PgQueryResultHKT, any>, actorId: string): Promise<void> {
  const asked = (await tx.execute(sql`SELECT to_regclass('public.exchange_profiles') IS NOT NULL AS there`)) as unknown;
  const [row] = (Array.isArray(asked) ? asked : ((asked as { rows?: unknown[] }).rows ?? [])) as { there?: unknown }[];
  if (row?.there !== true) return;
  // Messages first by hand as well as by cascade: a line of theirs must not survive a conversation row that is somehow gone.
  await tx.delete(exchangeConversations).where(or(eq(exchangeConversations.a, actorId), eq(exchangeConversations.b, actorId)));
  await tx.delete(exchangeMessages).where(eq(exchangeMessages.authorId, actorId));
  // Their voice notes: gone with their lines (cascade), and by hand for the same reason. The table came later (0057).
  if (await there(tx, "exchange_voice_notes")) await tx.delete(exchangeVoiceNotes).where(eq(exchangeVoiceNotes.authorId, actorId));
  // Their calls: gone with their conversations (cascade), and by hand, with every signal either side sent.
  if (await there(tx, "exchange_calls")) {
    await tx.delete(exchangeCallSignals).where(eq(exchangeCallSignals.fromId, actorId));
    await tx.delete(exchangeCalls).where(or(eq(exchangeCalls.callerId, actorId), eq(exchangeCalls.calleeId, actorId)));
  }
  // Their read marks, pins and hidden lines: gone with their conversations (cascade), and by hand for the same reason.
  // The table came later (0042); a database that does not have it yet has nothing of theirs in it.
  const marks = (await tx.execute(sql`SELECT to_regclass('public.exchange_reads') IS NOT NULL AS there`)) as unknown;
  const [has] = (Array.isArray(marks) ? marks : ((marks as { rows?: unknown[] }).rows ?? [])) as { there?: unknown }[];
  if (has?.there === true) await tx.delete(exchangeReads).where(eq(exchangeReads.actorId, actorId));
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- as above
async function there(tx: PgDatabase<PgQueryResultHKT, any>, table: string): Promise<boolean> {
  const asked = (await tx.execute(sql`SELECT to_regclass(${`public.${table}`}) IS NOT NULL AS there`)) as unknown;
  const [row] = (Array.isArray(asked) ? asked : ((asked as { rows?: unknown[] }).rows ?? [])) as { there?: unknown }[];
  return row?.there === true;
}
