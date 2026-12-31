import { createHash } from "node:crypto";
import type { Run } from "../../db/run.ts";
import type { GrowthEvent, Post } from "@bitbaum/adminkit/growth";
import { placeById, POSTS_FOR } from "../../config/promote/index.ts";
import { POST_LOCALES } from "../../config/post-words.ts";
import { postsOf } from "../../config/posts.ts";
import type { AdminLang } from "../../i18n/admin-lang.ts";
import type { Done, Place, Step } from "../../kits/promote/model.ts";
import { nextStep } from "../../kits/promote/steps.ts";
import { eventsBySubject, record } from "../growth/store.ts";

/**
 * WHO DID WHICH STEP (`/manage/promote`), kept in the growth log beside the
 * posts and mails: `post:do:<place>:<step>:<who>`. `who` is a hash, so the
 * subject names nobody; the name shown to the team stands in the event. The
 * place somebody works in is in the log too (`post:do:place:<id>:<who>`), so
 * it is the same on their phone and their computer without another cookie.
 */
const whoKey = (actorId: string) => createHash("sha256").update(actorId).digest("hex").slice(0, 10);

export type Logged = Done & { who: string };
export type PromoteLog = { events: Map<string, GrowthEvent[]>; mine: (place: string) => Logged[]; all: (place: string) => Logged[]; place: Place<AdminLang> | null };

export async function promoteLog(run: Run, actorId: string): Promise<PromoteLog> {
  const events = await eventsBySubject(run);
  const me = whoKey(actorId);
  const rows: (Logged & { place: string })[] = [];
  let chosen: { id: string; at: string } | null = null;
  for (const [subject, list] of events) {
    const [, kind, place, step, who] = subject.split(":");
    if (kind !== "do" || !place || !step || !who) continue;
    for (const e of list) {
      if (place === "place") {
        if (who === me && (!chosen || e.at > chosen.at)) chosen = { id: step, at: e.at };
        continue;
      }
      const by = typeof e.data?.by === "string" ? e.data.by : undefined;
      const note = typeof e.data?.note === "string" ? e.data.note : undefined;
      rows.push({ place, step, who, at: e.at, ...(by ? { by } : {}), ...(note ? { note } : {}) });
    }
  }
  rows.sort((a, b) => b.at.localeCompare(a.at));
  return {
    events,
    all: (place) => rows.filter((r) => r.place === place),
    mine: (place) => rows.filter((r) => r.place === place && r.who === me),
    place: placeById(chosen?.id) ?? null,
  };
}

/** What waits for this person: their place's next step, or null (no place chosen yet, or nothing due). */
export async function waiting(run: Run, actorId: string, now: Date): Promise<{ place: Place<AdminLang> | null; step: Step<AdminLang> | null }> {
  const log = await promoteLog(run, actorId);
  return { place: log.place, step: log.place ? nextStep(log.place.steps, log.mine(log.place.id), now) : null };
}

type Who = { actorId: string; name: string | null };

export async function choosePlace(run: Run, id: string, who: Who, now = new Date()): Promise<boolean> {
  if (!placeById(id)) return false;
  await record(run, { subject: `post:do:place:${id}:${whoKey(who.actorId)}`, kind: "posted", at: now.toISOString(), data: { channel: "promote" } }, who.actorId);
  return true;
}

export async function stepDone(run: Run, input: { place: string; step: string; note?: string; post?: string }, who: Who, now = new Date()): Promise<boolean> {
  const place = placeById(input.place);
  if (!place?.steps.some((s) => s.id === input.step)) return false;
  const at = now.toISOString();
  const note = input.note?.trim().slice(0, 2000);
  await record(run, { subject: `post:do:${place.id}:${input.step}:${whoKey(who.actorId)}`, kind: "posted", at, data: { channel: "promote", ...(who.name ? { by: who.name } : {}), ...(note ? { note } : {}) } }, who.actorId);
  if (input.post && (await readyPosts(place.id)).some((p) => p.id === input.post)) await record(run, { subject: `post:${input.post}`, kind: "posted", at, data: { channel: "promote" } }, who.actorId);
  return true;
}

async function readyPosts(place: string): Promise<Post[]> {
  const pick = POSTS_FOR[place];
  if (!pick) return [];
  return (await postsOf("conversations", pick.locale)).filter((p) => p.id.startsWith(`talk:${pick.course}:`));
}

/** The next ready post nobody has used, its link saying it came from here, and what it means to a reader of `lang`. */
export async function postFor(place: string, events: PromoteLog["events"], lang: AdminLang, skip = 0): Promise<{ id: string; text: string; link: string; in: string; means: string | null; more: boolean } | null> {
  const pick = POSTS_FOR[place]!;
  const open = (await readyPosts(place)).filter((p) => !events.get(`post:${p.id}`)?.some((e) => e.kind === "posted"));
  if (open.length === 0) return null;
  const post = open[skip % open.length]!;
  const at = new URL(post.link);
  at.searchParams.set("utm_source", `promote-${place}`);
  const link = at.toString();
  const same = lang !== pick.locale && (POST_LOCALES as readonly string[]).includes(lang) ? (await postsOf("conversations", lang)).find((p) => p.id === post.id.replace(`:${pick.locale}:`, `:${lang}:`)) : undefined;
  return { id: post.id, text: post.body.replace(post.link, link), link, in: pick.locale, means: same ? same.body.replace(same.link, "…") : null, more: open.length > 1 };
}

