"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isUuid } from "@/lib/http/ids";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";

/**
 * «Start a team game», from a member's course page, the lead's page and the
 * end of a game: anybody in the team may, the lead included. Leads to the
 * game's page, where the messages to pass on are.
 */
export async function startTeamMatchAction(orgId: string, locale: string): Promise<void> {
  const lang = isLocale(locale) ? locale : DEFAULT_LOCALE;
  const session = await auth();
  if (!session?.actorId || !isUuid(orgId)) return;
  const { orgs } = await import("@/lib/domain/orgs/store");
  const org = (await orgs.asMember(orgId, session.actorId)) ?? (await orgs.asAdmin(orgId, session.actorId));
  if (!org) return;
  const { startTeamMatch } = await import("@/lib/domain/orgs/team-match-start");
  const match = await startTeamMatch(org);
  redirect(match ? href(lang, `play/team/${match.challengeId}`) : href(lang, "play"));
}
