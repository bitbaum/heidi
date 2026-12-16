import type { Run } from "../../db/run.ts";
import { getDictionary } from "../../i18n/index.ts";
import { DEFAULT_LOCALE, isLocale } from "../../i18n/locales.ts";
import { fill } from "../../i18n/fill.ts";
import { href } from "../../i18n/routes.ts";
import type { PushPayload, Subscription } from "../../channels/sweep.ts";
import * as store from "./store.ts";
import type { Played } from "./service.ts";

/**
 * «Somebody played your challenge», to the maker's phone (owner,
 * 2026-12-16: «when they completed the challenge, am I notified?»).
 *
 * Only for a maker who was signed in when they made it (an anonymous maker
 * has no browser we could address; their own browser counts new players
 * instead, `play/device.ts`), and only to the browsers that already asked
 * to be told things (`push_subscriptions`). No email.
 *
 * A player who kept their go private (G03) is told about without their name
 * or score: the maker learns that somebody played, nothing more.
 *
 * NEVER IN THE WAY. The route calls this after the answer has been sent, and
 * every failure here ends here: a push service that is down costs the
 * player nothing.
 */
export type Send = (subscription: Subscription, payload: PushPayload) => Promise<{ ok: boolean; dead: boolean }>;

/** The notification's words, in the language the maker's browser was in. */
export function playedPush(rawLocale: string, played: Played, mine: number | null): PushPayload {
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const t = getDictionary(locale).play.loop.push;
  const total = String(played.total);
  const url = href(locale, `play/c/${played.challenge}`);
  const tag = `heidi-challenge-${played.challenge}`;
  if (!played.ranked) return { title: t.someone, body: t.someoneBody, url, tag };
  const body =
    mine === null
      ? fill(t.score, { right: String(played.right), total })
      : fill(t.scoreVs, { right: String(played.right), total, mine: String(mine) });
  return { title: fill(t.title, { name: played.nickname }), body, url, tag };
}

/** Tell the maker. Answers with how many browsers were reached; never throws. */
export async function tellCreator(run: Run, played: Played, send: Send, now: number): Promise<number> {
  if (played.creator) return 0;
  try {
    const challenge = await store.readChallenge(run, played.challenge, now);
    if (!challenge?.creatorActor) return 0;
    const subscriptions = await store.pushSubscriptionsOf(run, challenge.creatorActor);
    if (subscriptions.length === 0) return 0;
    const own = await store.creatorEntry(run, played.challenge);
    const dead: string[] = [];
    let reached = 0;
    for (const subscription of subscriptions) {
      const sent = await send(subscription, playedPush(subscription.locale, played, own ? own.right : null)).catch(() => ({ ok: false, dead: false }));
      if (sent.ok) reached++;
      if (sent.dead) dead.push(subscription.endpoint);
    }
    await store.dropPushSubscriptions(run, dead);
    return reached;
  } catch (error) {
    console.error("[play/notify] the maker could not be told", error instanceof Error ? error.name : "unknown");
    return 0;
  }
}
