import type { Run } from "../../db/run.ts";
import { cleanName } from "../profile/profile.ts";
import * as stammtisch from "../stammtisch/store.ts";
import { REPORT_LINES, REPORT_REASONS, type ReportReason } from "../stammtisch/service.ts";
import { adultGate, isAdult } from "./age.ts";
import { flagsOf, kindsOf, scanContact, type ContactKind } from "./contact.ts";
import { avatarOf, cleanCity, parseLearned, parseSpoken, type Avatar, type Learned, type Spoken } from "./languages.ts";
import { partnersFor, type Partner } from "./match.ts";
import { logModeration } from "./moderation.ts";
import * as store from "./store.ts";
import { tutorMayContact } from "./tutors.ts";

/**
 * Language exchange, as the routes call it: each function is one request's
 * work. `store.ts` holds the statements (and the one rule of who may be
 * reached), `age.ts`, `contact.ts` and `match.ts` the other rules.
 *
 * THE SAFETY MINIMUM, where each line of it is kept:
 *
 *   18+ only            `optIn` (date of birth + statement), and REACHABLE in
 *                       the store on every list, conversation and message
 *   opt-in, off         no row until `optIn`; `setVisible(false)` and `remove`
 *                       take a profile out of every list at once
 *   report / block      `report`: hides for the reporter, queues for the owner
 *                       (`stammtisch_reports`), blocks if asked; three distinct
 *                       open reports hold a profile (`store.AUTO_HIDE`)
 *   on-platform         `send`: the contact filter; MAX_NEW_PER_DAY in `start`
 *   no AI               nothing here calls a model: help writing is
 *                       `assist.ts`, and only when the author taps
 */

/** New conversations a person may start in 24 hours. */
export const MAX_NEW_PER_DAY = 10;
export const DAY_MS = 24 * 60 * 60_000;

/** A conversation's first messages: contact details are refused here, and flagged after. */
export const EARLY_MESSAGES = 20;

/** The longest private message. A chat line, not a letter. */
export const MAX_PRIVATE = 600;

const INVISIBLE = /[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯﻿]/g;

/** A message as it is stored: one line, no invisible characters. Null: nothing left. */
export function cleanPrivate(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.replace(INVISIBLE, " ").replace(/\s+/g, " ").trim();
  return text || null;
}

const suspended = async (run: Run, actorId: string, now: number) => ((await stammtisch.person(run, actorId)).suspendedUntil ?? 0) > now;

// ---------------------------------------------------------------- profile

export type OwnProfile = { publicId: string; handle: string; avatar: Avatar; city: string | null; speaks: Spoken[]; learns: Learned[]; visible: boolean };

const own = (p: store.Profile): OwnProfile => ({ publicId: p.publicId, handle: p.handle, avatar: p.avatar, city: p.city, speaks: p.speaks, learns: p.learns, visible: p.visible });

export type OptInResult = { ok: true; profile: OwnProfile } | { ok: false; error: "dob" | "minor" | "statement" | "handle" | "city" | "languages" | "suspended" };

/**
 * Opt in, or change the profile. The adult rule first (`age.ts`): a date of
 * birth that is 18 or older today AND the statement. The same statement opens
 * the Stammtisch (`stammtisch_people.adult_at`): one adult gate, not two.
 */
export async function optIn(run: Run, actorId: string, given: Record<string, unknown>, now: number): Promise<OptInResult> {
  const gate = adultGate(given, now);
  if (!gate.ok) return gate;
  const handle = cleanName(given.handle);
  if (!handle || scanContact(handle).length > 0) return { ok: false, error: "handle" };
  const city = given.city === null || given.city === undefined || given.city === "" ? null : cleanCity(given.city);
  if (city === null && given.city) return { ok: false, error: "city" };
  const speaks = parseSpoken(given.speaks);
  const learns = parseLearned(given.learns);
  if (speaks.length === 0 || learns.length === 0) return { ok: false, error: "languages" };
  if (await suspended(run, actorId, now)) return { ok: false, error: "suspended" };
  const saved = await store.saveProfile(run, actorId, { handle, avatar: avatarOf(given.avatar), city, born: gate.born, speaks, learns }, now);
  await stammtisch.confirmAdult(run, actorId, now);
  return { ok: true, profile: own(saved) };
}

export async function setVisible(run: Run, actorId: string, visible: boolean, now: number): Promise<boolean> {
  const done = await store.setVisible(run, actorId, visible, now);
  if (done) await logModeration(run, { action: visible ? "profile_shown" : "profile_hidden", actorId }, now);
  return done;
}

export async function remove(run: Run, actorId: string, now: number = Date.now()): Promise<void> {
  await store.deleteProfile(run, actorId);
  await logModeration(run, { action: "profile_deleted", actorId }, now);
}

// ------------------------------------------------------------------- home

export type Home = {
  profile: OwnProfile | null;
  partners: Partner[];
  conversations: store.ConversationListItem[];
  /** New conversations left in the next 24 hours. */
  left: number;
  suspendedMs: number;
};

/** The exchange page's one read: my profile, my partners, my conversations. */
export async function home(run: Run, actorId: string, now: number): Promise<Home> {
  const [mine, standing] = await Promise.all([store.profileOf(run, actorId), stammtisch.person(run, actorId)]);
  const suspendedMs = Math.max(0, (standing.suspendedUntil ?? 0) - now);
  if (!mine) return { profile: null, partners: [], conversations: [], left: MAX_NEW_PER_DAY, suspendedMs };
  const usable = mine.visible && isAdult(mine.born, now) && suspendedMs === 0;
  const [cands, conversations, started] = await Promise.all([
    usable ? store.candidates(run, actorId, now) : Promise.resolve([]),
    store.conversationsFor(run, actorId),
    store.startedSince(run, actorId, now - DAY_MS),
  ]);
  return { profile: own(mine), partners: partnersFor(mine, cands), conversations, left: Math.max(0, MAX_NEW_PER_DAY - started), suspendedMs };
}

// -------------------------------------------------------------- conversations

export type StartResult = { ok: true; id: string } | { ok: false; error: "profile" | "suspended" | "gone" | "limit" | "tutor" };

/**
 * Write to somebody from the list. Both must have a usable profile and be
 * reachable to each other right now; at most MAX_NEW_PER_DAY new ones a day.
 * A conversation the two already have is opened again and costs nothing.
 */
export async function start(run: Run, actorId: string, toPublicId: unknown, now: number, opts: { tutorsOn: boolean } = { tutorsOn: false }): Promise<StartResult> {
  const mine = await store.profileOf(run, actorId);
  if (!mine || !mine.visible || !isAdult(mine.born, now)) return { ok: false, error: "profile" };
  if (await suspended(run, actorId, now)) return { ok: false, error: "suspended" };
  if (!store.isPublicId(toPublicId)) return { ok: false, error: "gone" };
  const target = await store.reachableProfile(run, actorId, toPublicId, now);
  // Reachable both ways: the target must also be able to reach the starter (a hide is one-way).
  if (!target || !(await store.reachable(run, target.actorId, actorId, now))) return { ok: false, error: "gone" };
  const existing = await store.conversationBetween(run, actorId, target.actorId);
  if (existing) return { ok: true, id: existing.id };
  if (opts.tutorsOn && !(await tutorMayContact(run, actorId, target.actorId))) return { ok: false, error: "tutor" };
  const opened = await store.openConversation(run, actorId, target.actorId, { now, since: now - DAY_MS, max: MAX_NEW_PER_DAY });
  return opened ? { ok: true, id: opened.id } : { ok: false, error: "limit" };
}

/** The other side of a conversation, if the asker is in it. */
async function sides(run: Run, id: unknown, actorId: string): Promise<{ c: store.Conversation; otherId: string } | null> {
  if (!store.isConversationId(id)) return null;
  const c = await store.conversationOf(run, id);
  if (!c || (c.a !== actorId && c.b !== actorId)) return null;
  return { c, otherId: c.a === actorId ? c.b : c.a };
}

export type SendResult =
  | { ok: true; seq: number; flags: ContactKind[] }
  | { ok: false; error: "gone" | "empty" | "too-long" | "suspended" | "payment" }
  | { ok: false; error: "contact"; kinds: ContactKind[] };

/**
 * Send a message. Asked every time, not once: the asker is in the
 * conversation, both are adults today, neither blocked the other, the
 * sender is not suspended, the reader's profile still exists.
 *
 * THE CONTACT FILTER (`contact.ts`): a payment request is always refused;
 * a phone number, address or link is refused in the first EARLY_MESSAGES
 * and sent with a flag after (the reader is shown a safety tip).
 */
export async function send(run: Run, actorId: string, id: unknown, raw: unknown, now: number): Promise<SendResult> {
  const s = await sides(run, id, actorId);
  if (!s) return { ok: false, error: "gone" };
  const text = cleanPrivate(raw);
  if (!text) return { ok: false, error: "empty" };
  if (Array.from(text).length > MAX_PRIVATE) return { ok: false, error: "too-long" };
  if (await suspended(run, actorId, now)) return { ok: false, error: "suspended" };
  const [mine, theirs, blocked] = await Promise.all([store.profileOf(run, actorId), store.profileOf(run, s.otherId), stammtisch.blockedBetween(run, actorId, s.otherId)]);
  if (!mine || !theirs || blocked || !isAdult(mine.born, now) || !isAdult(theirs.born, now)) return { ok: false, error: "gone" };
  const kinds = scanContact(text);
  if (kinds.includes("payment")) {
    await logModeration(run, { action: "payment_refused", actorId, targetId: s.otherId, detail: flagsOf(kinds) }, now);
    return { ok: false, error: "payment" };
  }
  if (kinds.length > 0 && s.c.lastSeq < EARLY_MESSAGES) {
    await logModeration(run, { action: "contact_refused", actorId, targetId: s.otherId, detail: flagsOf(kinds) }, now);
    return { ok: false, error: "contact", kinds };
  }
  if (kinds.length > 0) await logModeration(run, { action: "contact_flagged", actorId, targetId: s.otherId, detail: flagsOf(kinds) }, now);
  const seq = await store.append(run, s.c.id, actorId, text, flagsOf(kinds), now);
  return seq === null ? { ok: false, error: "gone" } : { ok: true, seq, flags: kinds };
}

export type PrivateLine = { seq: number; mine: boolean; text: string; flags: ContactKind[]; at: number };

export type ConversationView = {
  id: string;
  other: { publicId: string; handle: string; avatar: Avatar; city: string | null };
  lines: PrivateLine[];
  last: number;
  /** Still in the early messages: contact details are refused. */
  early: boolean;
};

/** Read a conversation after line `after`. Gone for somebody not in it, or once either blocked the other. */
export async function read(run: Run, actorId: string, id: unknown, after: number, now: number): Promise<ConversationView | null> {
  const s = await sides(run, id, actorId);
  if (!s) return null;
  const [theirs, blocked] = await Promise.all([store.profileOf(run, s.otherId), stammtisch.blockedBetween(run, actorId, s.otherId)]);
  if (!theirs || blocked || !isAdult(theirs.born, now)) return null;
  const messages = await store.messagesAfter(run, s.c.id, Math.max(0, after));
  return {
    id: s.c.id,
    other: { publicId: theirs.publicId, handle: theirs.handle, avatar: theirs.avatar, city: theirs.city },
    lines: messages.map((m) => ({ seq: m.seq, mine: m.authorId === actorId, text: m.body, flags: kindsOf(m.flags), at: m.createdAt })),
    last: s.c.lastSeq,
    early: s.c.lastSeq < EARLY_MESSAGES,
  };
}

/** The last lines of a conversation for «suggest a reply», labelled by side. Null when the asker may not read it. */
export async function contextFor(run: Run, actorId: string, id: unknown, now: number, limit = 6): Promise<{ mine: boolean; text: string }[] | null> {
  const view = await read(run, actorId, id, 0, now);
  if (!view) return null;
  return view.lines.slice(-limit).map((l) => ({ mine: l.mine, text: l.text }));
}

// ------------------------------------------------------------ report, block

export type ReportResult = { ok: true } | { ok: false; error: "bad" | "gone" };

/**
 * Report a profile (and, from a conversation, its messages), block it, or
 * both. A report hides the profile from the reporter at once, keeps the
 * reported person's last lines for the owner (`stammtisch_reports`, the
 * same queue as the Stammtisch's), and counts toward AUTO_HIDE. A block is
 * instant and both ways: lists, conversations, messages and profile reads.
 */
export async function report(run: Run, actorId: string, given: { profile?: unknown; conversation?: unknown; reason?: unknown; block?: unknown }, now: number): Promise<ReportResult> {
  if (!store.isPublicId(given.profile)) return { ok: false, error: "bad" };
  const target = await store.profileByPublicId(run, given.profile);
  if (!target || target.actorId === actorId) return { ok: false, error: "gone" };
  const reason = (REPORT_REASONS as readonly unknown[]).includes(given.reason) ? (given.reason as ReportReason) : null;
  if (!reason && given.block !== true) return { ok: false, error: "bad" };
  if (reason) {
    const s = given.conversation === undefined ? null : await sides(run, given.conversation, actorId);
    const lines = s && s.otherId === target.actorId ? await store.lastMessages(run, s.c.id, REPORT_LINES, target.actorId) : [];
    const excerpt = [
      { body: `[profile] ${target.handle}${target.city ? ` · ${target.city}` : ""}`, flag: "ok", at: new Date(now).toISOString() },
      ...lines.map((m) => ({ body: m.body, flag: m.flags ? `contact:${m.flags}` : "ok", at: new Date(m.createdAt).toISOString() })),
    ];
    await stammtisch.addReport(run, { tableId: s ? `exchange:${s.c.id}` : "exchange", reporterId: actorId, reportedId: target.actorId, reportedName: target.handle, reason, excerpt }, now);
    await store.hide(run, actorId, target.actorId, now);
    await logModeration(run, { action: "report", actorId, targetId: target.actorId, detail: reason }, now);
    const reporters = await store.openReporters(run, target.actorId);
    if (reporters === store.AUTO_HIDE) await logModeration(run, { action: "auto_hide", actorId, targetId: target.actorId, detail: String(reporters) }, now);
  }
  if (given.block === true) {
    await stammtisch.block(run, actorId, target.actorId, now);
    await logModeration(run, { action: "block", actorId, targetId: target.actorId }, now);
  }
  return { ok: true };
}
