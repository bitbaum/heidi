import { eq } from "drizzle-orm";
import { requireActor } from "../../../lib/domain/actor.ts";
import { allow, passRedeem, tooMany } from "../../../lib/domain/limits.ts";
import { SITE_URL } from "../../../lib/config/site.ts";
import { db } from "../../../lib/db/index.ts";
import { user } from "../../../lib/db/schema.ts";
import { DEFAULT_LOCALE, isLocale } from "../../../lib/i18n/locales.ts";
import { invites, invitesEnabled, samePerson, INVITE_CAP_30, INVITE_CAP_LIFETIME, INVITE_DAYS } from "../../../lib/pay/invites.ts";

export const dynamic = "force-dynamic";

const FEATURE = { name: "Invitations", toDo: "to invite somebody" };
const PRIVATE = { "cache-control": "private, no-store" };

/**
 * The address of an account, for telling one person's two accounts apart.
 * Never returned to anybody. Read by user id, which is the `actorId` of
 * every account made here; for the few whose `actorId` is an older sign-in's
 * subject there is no row, the answer is null, and they are simply not known
 * to be the same person.
 */
async function emailOf(actorId: string): Promise<string | null> {
  const [row] = await db.select({ email: user.email }).from(user).where(eq(user.id, actorId));
  return row?.email ?? null;
}

/**
 * GET `?locale=`: the signed-in person's invite link and where it stands:
 * `{ on, url, pending, granted, left, days, caps }`. `on: false` while the
 * programme is paused (`HEIDI_INVITES_ENABLED`): no link is made then.
 *
 * POST `{ code }`: the signed-in person accepts an invitation
 * (`lib/pay/invites.ts`, `accept`). Always 200 with `{ outcome }`: `accepted`,
 * or the calm reason nothing is granted (`self`, `same-person`,
 * `already-invited`, `already-qualified`, `unknown`, `paused`). Accepting
 * grants nothing yet: both get their days when the friend finishes a first
 * real session (the progress sync calls `qualify`).
 */
export async function GET(request: Request) {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const caps = { in30: INVITE_CAP_30, lifetime: INVITE_CAP_LIFETIME };
  if (!invitesEnabled()) return Response.json({ on: false, days: INVITE_DAYS, caps }, { headers: PRIVATE });
  const asked = new URL(request.url).searchParams.get("locale");
  const locale = asked && isLocale(asked) ? asked : DEFAULT_LOCALE;
  try {
    const standing = await invites.standing(who.actorId);
    const mine = await invites.stateOf(who.actorId);
    return Response.json(
      { on: true, url: `${SITE_URL}/${locale}/invite/${standing.code}`, pending: standing.pending, granted: standing.granted, left: standing.left, days: INVITE_DAYS, caps, mine },
      { headers: PRIVATE },
    );
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  // The same ceiling as redeeming a code: ten tries in ten minutes.
  const allowed = await allow(passRedeem, request, "invite-accept", who.actorId);
  if (!allowed.allowed) return tooMany(allowed);
  if (!invitesEnabled()) return Response.json({ outcome: "paused" }, { headers: PRIVATE });
  const body = (await request.json().catch(() => null)) as { code?: unknown } | null;
  try {
    const outcome = await invites.accept(who.actorId, body?.code, {
      sameAsInviter: async (inviterId) => samePerson(await emailOf(inviterId), await emailOf(who.actorId)),
    });
    return Response.json({ outcome }, { headers: PRIVATE });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
