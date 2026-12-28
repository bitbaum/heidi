import { and, eq, inArray, like, ne, or, sql } from "drizzle-orm";
import { db } from "../../db/index.ts";
import {
  channelFollows,
  certificates,
  chatFeedback,
  conversations,
  entitlementGrants,
  entitlements,
  inviteAttributions,
  inviteLinks,
  groupChallenges,
  groupMembers,
  orgMembers,
  teamMatchPlays,
  orgMessages,
  organisations,
  groupMessages,
  languageInterest,
  orgRequests,
  passInterest,
  ownerLinks,
  adminEvents,
  checks,
  growthEvents,
  crmAccounts,
  crmContacts,
  costEntries,
  metricShares,
  portalDeadlines,
  portalSent,
  planLines,
  investorUpdates,
  foundationReports,
  revenueLedger,
  adminInvites,
  mailPreferences,
  passCodes,
  payCheckouts,
  paySubscriptions,
  preferences,
  progressDevices,
  pushSubscriptions,
  rateLimits,
  spendLedger,
  aiUsage,
  activityDays,
  usageMeter,
  roundAttendance,
  speakingTopics,
  studyGroups,
  topicInterest,
} from "../../db/schema.ts";
import { eraseExchange } from "../exchange/erase.ts";
import { eraseStammtisch } from "../stammtisch/erase.ts";

/**
 * WHAT DELETING AN ACCOUNT LEAVES BEHIND, and why this exists.
 *
 * accountkit deletes the login (the user, its accounts, its sessions). Every
 * table of Heidi's own is keyed by `actor_id` with no foreign key to it — the
 * person "lives" in the account service — so deleting an account used to leave
 * their synced progress, reminder setting, saved conversations, group
 * memberships, follows, push subscriptions and certificates behind, attached
 * to nobody. Found 2026-11-10 by deleting a test account and counting rows.
 *
 * `ERASED` is every table that holds a person, and says what happens to it.
 * `erase.test.ts` walks the schema and fails when a table with a person
 * column is missing here, so the next feature cannot forget.
 */
export const ERASED = {
  progress_devices: "deleted",
  mail_preferences: "deleted",
  preferences: "deleted",
  entitlements: "deleted: a pass ends with the account",
  usage_meter: "deleted: what they had used of a pass period goes with the pass",
  spend_ledger: "deleted: what their plan's model calls cost, an amount and a time, goes with the pass",
  ai_usage: "deleted: what their use of each AI feature cost, a day at a time (the totals lose it)",
  activity_days: "deleted: which days they used Heidi and where (the active-people counts lose them)",
  cost_entries: "kept: the company's costs and cash stay in its books, no longer attributed to whoever entered them",
  metric_shares: "kept: the keys outside readers hold keep working until revoked, no longer attributed to whoever made them",
  investor_links: "kept: a link already sent to an investor keeps working until revoked, no longer attributed to whoever made it",
  portal_deadlines: "kept: the company's deadlines stay, no longer attributed to whoever entered them",
  portal_sent: "kept: what the company sent and when stays in its log, no longer attributed to whoever recorded it",
  plan_lines: "kept: the company's plan stays, no longer attributed to whoever entered it",
  investor_updates: "kept: what the company told its investors stays, no longer attributed to whoever wrote it",
  foundation_reports: "kept: the company's reports to its funders stay, no longer attributed to whoever wrote them",
  revenue_ledger: "kept: what was paid stays in the business's revenue, no longer attributed to anybody (the payment provider's invoice ids stay, as the provider keeps the invoice itself)",
  pay_checkouts: "deleted; the payment itself is OrangeCat's record, which holds no Heidi account",
  pay_subscriptions: "cancelled at Stripe first, so nothing is charged again, then deleted",
  pass_codes: "kept, so a redeemed code stays used; no longer attributed to whoever redeemed, issued or bought it; a gift's recipient address and message are removed",
  entitlement_grants: "deleted: the record of days they were given goes with the pass",
  invite_links: "deleted: their invite link stops working",
  invite_attributions: "deleted, as the friend and as the inviter: a pending invitation of theirs earns nobody anything",
  certificates: "deleted",
  channel_follows: "deleted",
  push_subscriptions: "deleted",
  topic_interest: "deleted",
  round_attendance: "deleted",
  group_members: "deleted: they leave every group",
  group_challenges: "kept for the group's board, no longer attributed to whoever posted the challenge",
  conversations: "deleted with their messages (cascade) and their message feedback",
  conversation_messages: "deleted with their conversation (cascade)",
  group_messages: "kept for the others in the group, no longer attributed to anybody",
  study_groups: "a group they made passes to its longest-standing member, or is deleted when nobody is left",
  speaking_topics: "kept, no longer attributed to anybody",
  language_interest: "deleted where the address is the account's: the wishes to be told about a language",
  pass_interest: "deleted where the address is the account's: the wish to be told when passes are on sale",
  org_requests: "deleted where the address is the account's: a pilot asked for on a sector page",
  owner_links: "deleted: the account is no longer an owner",
  admin_invites: "deleted where they sent or used it",
  admin_events: "kept: the history of who could manage stays whole, no longer attributed to them",
  checks: "deleted: a learner's before-and-after scores",
  org_members: "deleted: they leave every organisation, and a seat they held is free again; what they wrote to us as the lead of a pilot goes too",
  team_match_plays: "deleted: their go leaves the team's average",
  organisations: "kept for the organisation's people, no longer attributed to whoever set it up",
  growth_events: "kept: the outreach log is the product's sales record, no longer attributed to whoever clicked",
  crm_contacts: "deleted where the address is the account's: a person the owner found at an organisation, if it is them",
  crm_accounts: "kept: an organisation the product sells to, with its address taken off where it is the account's",
  stammtisch_messages: "deleted: what they said at a table goes with them",
  stammtisch_seats: "deleted: they leave every table",
  stammtisch_people: "deleted: the adult confirmation, the counts and any suspension",
  stammtisch_blocks: "deleted, both ways: whom they blocked and who blocked them",
  stammtisch_events: "kept as counts with no text, no longer attributed to anybody",
  exchange_profiles: "deleted: the handle, the city and the date of birth",
  exchange_conversations: "deleted: every private conversation they are in",
  exchange_messages: "deleted: every line of a conversation they are in (cascade), the other person's too, and any line of theirs",
  exchange_calls: "deleted: every call they were in (cascade with their conversations, and by caller and callee); never any audio (exchange/erase.ts)",
  exchange_call_signals: "deleted: what the two browsers of their calls told each other, with the call (cascade) and anything they sent",
  exchange_voice_notes: "deleted: every voice note of a conversation they are in (cascade), the other person's too, and any of theirs (exchange/erase.ts)",
  exchange_reads: "deleted: how far they read, what they pinned, muted and hid, and the same marks of the other person in their conversations (cascade)",
  exchange_hides: "deleted, both ways: whom they reported and who reported them",
  exchange_starts: "deleted: the day's count of new conversations",
  exchange_bans: "deleted: a removal from the exchange goes with the account",
  exchange_moderation_log: "deleted where it names them, as the one who acted or the one acted on",
  tutor_profiles: "deleted",
  tutor_tables: "deleted: the tables they hosted, with the seats at them (cascade)",
  tutor_seats: "deleted: their seats at other tutors' tables, and every seat at theirs",
  tutor_reviews: "deleted: the reviews they wrote and the reviews about them",
} as const;

/** What a deleted person's rows are attributed to afterwards: nobody. */
export const NOBODY = "deleted-account";

/**
 * `email` is the account's address, read from the session BEFORE the account
 * is deleted: `language_interest` is keyed by address, not by actor, because
 * its form works signed out.
 */
export async function eraseActorData(actorId: string, email?: string | null): Promise<void> {
  if (!actorId) return;
  const address = email?.trim().toLowerCase();
  // Nobody goes on paying for an account that no longer exists: Heidi Plus is
  // stopped at Stripe before its row goes. Imported here, not at the top, so
  // erasing an account without Plus never loads the payment code.
  const { cancelForErasure } = await import("../../pay/plus.ts");
  if ((await cancelForErasure(actorId)) === "failed") console.error("[erase] the Stripe subscription could not be cancelled; it is still deleted here");
  await db.transaction(async (tx) => {
    if (address) await tx.delete(languageInterest).where(eq(languageInterest.email, address));
    // A pilot request is keyed by address too: its form works signed out.
    if (address) await tx.delete(orgRequests).where(eq(orgRequests.email, address));
    // So is the wish to be told when passes are on sale (/plans).
    if (address) await tx.delete(passInterest).where(eq(passInterest.email, address));
    // The market (`kits/crm`) names people by the address the owner found:
    // somebody found at an organisation who deletes their account here is
    // taken out of it too, and an organisation keeps no address of theirs.
    if (address) await tx.delete(crmContacts).where(eq(crmContacts.email, address));
    if (address) await tx.update(crmAccounts).set({ email: null }).where(eq(crmAccounts.email, address));
    await tx.delete(ownerLinks).where(eq(ownerLinks.actorId, actorId));
    await tx.delete(adminInvites).where(or(eq(adminInvites.invitedBy, actorId), eq(adminInvites.usedBy, actorId)));
    // The access history keeps its rows (that somebody was let in, and when,
    // is the product's record), with nobody's id on them.
    await tx.update(adminEvents).set({ actor: NOBODY }).where(eq(adminEvents.actor, actorId));
    await tx.update(adminEvents).set({ target: NOBODY }).where(eq(adminEvents.target, actorId));
    await tx.delete(checks).where(eq(checks.actorId, actorId));
    // What they wrote to us as the lead of a pilot, before the row that says they were the lead goes.
    await tx.delete(orgMessages).where(and(eq(orgMessages.side, "lead"), inArray(orgMessages.orgId, tx.select({ id: orgMembers.orgId }).from(orgMembers).where(and(eq(orgMembers.actorId, actorId), eq(orgMembers.role, "admin"))))));
    // Their go in a team game: the team's average is made without it from then on.
    await tx.delete(teamMatchPlays).where(eq(teamMatchPlays.actorId, actorId));
    await tx.delete(orgMembers).where(eq(orgMembers.actorId, actorId));
    await tx.update(groupChallenges).set({ createdBy: NOBODY }).where(eq(groupChallenges.createdBy, actorId));
    await tx.update(organisations).set({ createdBy: NOBODY }).where(eq(organisations.createdBy, actorId));
    // The outreach log likewise: what was sent and when stays, not who pressed send.
    await tx.update(growthEvents).set({ actorId: null }).where(eq(growthEvents.actorId, actorId));
    await tx.update(costEntries).set({ createdBy: NOBODY }).where(eq(costEntries.createdBy, actorId));
    await tx.update(metricShares).set({ createdBy: NOBODY }).where(eq(metricShares.createdBy, actorId));
    await tx.update(portalDeadlines).set({ createdBy: NOBODY }).where(eq(portalDeadlines.createdBy, actorId));
    await tx.update(portalSent).set({ createdBy: NOBODY }).where(eq(portalSent.createdBy, actorId));
    await tx.update(planLines).set({ createdBy: NOBODY }).where(eq(planLines.createdBy, actorId));
    await tx.update(investorUpdates).set({ createdBy: NOBODY }).where(eq(investorUpdates.createdBy, actorId));
    await tx.update(foundationReports).set({ createdBy: NOBODY }).where(eq(foundationReports.createdBy, actorId));
    // Revenue is the business's record of what came in: the amount stays, the person goes.
    await tx.update(revenueLedger).set({ actorId: null }).where(eq(revenueLedger.actorId, actorId));

    // Their conversations take their messages with them (ON DELETE CASCADE);
    // thumbs on those messages are keyed by id with no foreign key, so by hand.
    const owned = await tx.select({ id: conversations.id }).from(conversations).where(eq(conversations.actorId, actorId));
    if (owned.length) {
      await tx.delete(chatFeedback).where(inArray(chatFeedback.conversationId, owned.map((c) => c.id)));
      await tx.delete(conversations).where(eq(conversations.actorId, actorId));
    }

    // Groups they made: hand over to whoever has been in longest, else delete.
    const made = await tx.select({ id: studyGroups.id }).from(studyGroups).where(eq(studyGroups.createdBy, actorId));
    for (const group of made) {
      const [next] = await tx
        .select({ actorId: groupMembers.actorId })
        .from(groupMembers)
        .where(and(eq(groupMembers.groupId, group.id), ne(groupMembers.actorId, actorId)))
        .orderBy(sql`${groupMembers.joinedAt} asc`)
        .limit(1);
      if (next) await tx.update(studyGroups).set({ createdBy: next.actorId }).where(eq(studyGroups.id, group.id));
      else await tx.delete(studyGroups).where(eq(studyGroups.id, group.id));
    }

    await tx.update(groupMessages).set({ authorId: NOBODY }).where(eq(groupMessages.authorId, actorId));
    await tx.update(speakingTopics).set({ proposedBy: NOBODY, proposerName: "—" }).where(eq(speakingTopics.proposedBy, actorId));

    await tx.delete(groupMembers).where(eq(groupMembers.actorId, actorId));
    await tx.delete(topicInterest).where(eq(topicInterest.actorId, actorId));
    await tx.delete(roundAttendance).where(eq(roundAttendance.actorId, actorId));
    await tx.delete(progressDevices).where(eq(progressDevices.actorId, actorId));
    await tx.delete(certificates).where(eq(certificates.actorId, actorId));
    await tx.delete(channelFollows).where(eq(channelFollows.actorId, actorId));
    await tx.delete(pushSubscriptions).where(eq(pushSubscriptions.actorId, actorId));
    await tx.delete(mailPreferences).where(eq(mailPreferences.actorId, actorId));
    await tx.delete(entitlements).where(eq(entitlements.actorId, actorId));
    await tx.delete(usageMeter).where(eq(usageMeter.actorId, actorId));
    await tx.delete(spendLedger).where(eq(spendLedger.actorId, actorId));
    await tx.delete(aiUsage).where(eq(aiUsage.actorId, actorId));
    await tx.delete(activityDays).where(eq(activityDays.actorId, actorId));
    await tx.delete(payCheckouts).where(eq(payCheckouts.actorId, actorId));
    await tx.delete(paySubscriptions).where(eq(paySubscriptions.actorId, actorId));
    // A redeemed code stays redeemed (deleting the row would make it look
    // never issued), with nobody's name on it.
    await tx.update(passCodes).set({ redeemedBy: NOBODY }).where(eq(passCodes.redeemedBy, actorId));
    await tx.update(passCodes).set({ createdBy: NOBODY }).where(eq(passCodes.createdBy, actorId));
    // A gift they bought stays redeemable for whoever holds its code; what named a person on it goes.
    await tx.update(passCodes).set({ buyerId: NOBODY, recipientEmail: null, message: null }).where(eq(passCodes.buyerId, actorId));
    await tx.delete(entitlementGrants).where(eq(entitlementGrants.actorId, actorId));
    await tx.delete(inviteLinks).where(eq(inviteLinks.inviterId, actorId));
    // As a friend: a pending invitation goes with them, so the inviter is granted nothing for it. As an inviter: theirs go too.
    await tx.delete(inviteAttributions).where(or(eq(inviteAttributions.inviteeId, actorId), eq(inviteAttributions.inviterId, actorId)));
    // The Stammtisch (`stammtisch/erase.ts`).
    await eraseStammtisch(tx, actorId);
    // Language exchange and the tutors (`exchange/erase.ts`): every row, in this same transaction.
    await eraseExchange(tx, actorId);
    await tx.delete(preferences).where(eq(preferences.actorId, actorId));
    // Their request counters: the account is the last part of the key.
    await tx.delete(rateLimits).where(like(rateLimits.key, `%:${actorId.replace(/[\\%_]/g, "\\$&")}`));
  });
}
