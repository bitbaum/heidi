import { REPORT_NOTE_MAX } from "./report-note.ts";
import type { Run } from "../../db/run.ts";
import { cleanName } from "../profile/profile.ts";
import * as stammtisch from "../stammtisch/store.ts";
import { REPORT_LINES, REPORT_REASONS, type ReportReason } from "../stammtisch/service.ts";
import { adultGate, isAdult } from "./age.ts";
import { flagsOf, kindsOf, scanContact, type ContactKind } from "./contact.ts";
import { avatarOf, cleanCity, parseLearned, parseSpoken, type Avatar, type Learned, type Spoken } from "./languages.ts";
import { impersonates } from "./handle.ts";
import { partnersFor, type Partner } from "./match.ts";
import { practiceLanguages } from "./activity.ts";
import { harmDetail } from "./harm.ts";
import { logModeration } from "./moderation.ts";
import * as store from "./store.ts";
import type { Rewriter, ToneOption, ToneVerdict } from "./tone.ts";
import { tutorMayContact } from "./tutors.ts";
import { VOICE_NOTE_RETENTION_MS, voiceOf } from "./voice-note.ts";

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
 *   report / block      `report`: cuts the two off from each other at once
 *                       (lists, the conversation, its messages), queues for
 *                       the owner (`stammtisch_reports`), blocks if asked;
 *                       three distinct open reports hold a person
 *                       (`store.AUTO_HIDE`): held, suspended or removed, they
 *                       neither write, read nor show up (`store.standing`)
 *   removal             `removeForGood`: the owner confirmed a report
 *   on-platform         `send`: the contact filter; MAX_NEW_PER_DAY in `start`
 *   AI                  nothing here calls a model. `send` is HANDED the tone
 *                       gate by its route (`tone.ts`: a rude line is never
 *                       stored as written); reading is never handed
 *                       one, and help writing is `assist.ts`, on a tap
 */

/** New conversations a person may start in 24 hours. */
export const MAX_NEW_PER_DAY = 10;
export const DAY_MS = 24 * 60 * 60_000;

/**
 * A conversation is EARLY for somebody until the OTHER person has written
 * this many lines: until then their phone number, address or link is refused,
 * and flagged after. Counted from the other side so that writing twenty lines
 * nobody answers unlocks nothing; kept short so two people who are actually
 * talking never notice it.
 */
export const EARLY_REPLIES = 3;

/**
 * HOW LONG A CONVERSATION IS KEPT: this many days after its last line. Older
 * ones are deleted with their messages by the next message anybody sends
 * (`send`), the way the moderation log is swept: no timer, no job.
 */
export const EXCHANGE_MESSAGE_RETENTION_DAYS = 365;
export const EXCHANGE_MESSAGE_RETENTION_MS = EXCHANGE_MESSAGE_RETENTION_DAYS * DAY_MS;

/** The longest private message. A chat line, not a letter. */
export const MAX_PRIVATE = 600;

const INVISIBLE = /[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯﻿]/g;

/** A message as it is stored: one line, no invisible characters. Null: nothing left. */
export function cleanPrivate(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  // A message may have several lines (the box grows): single line breaks stay, empty lines and runs of spaces go.
  const text = raw
    .split(/\r\n?|\n/)
    .map((line) => line.replace(INVISIBLE, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
  return text || null;
}

const suspended = async (run: Run, actorId: string, now: number) => ((await stammtisch.person(run, actorId)).suspendedUntil ?? 0) > now;

// ---------------------------------------------------------------- profile

export type OwnProfile = { publicId: string; handle: string; avatar: Avatar; city: string | null; speaks: Spoken[]; learns: Learned[]; visible: boolean };

const own = (p: store.Profile): OwnProfile => ({ publicId: p.publicId, handle: p.handle, avatar: p.avatar, city: p.city, speaks: p.speaks, learns: p.learns, visible: p.visible });

export type OptInResult = { ok: true; profile: OwnProfile } | { ok: false; error: "dob" | "minor" | "statement" | "handle" | "city" | "languages" | "suspended" };

/** Heidi's own marker on a stored line: she rewrote it (`tone.ts`). Lives in `flags` beside the contact kinds. */
export const TONE_FLAG = "tone";

/**
 * Opt in, or change the profile. The adult rule first (`age.ts`): a date of
 * birth that is 18 or older today AND the statement. The same statement opens
 * the Stammtisch (`stammtisch_people.adult_at`): one adult gate, not two.
 */
export async function optIn(run: Run, actorId: string, given: Record<string, unknown>, now: number): Promise<OptInResult> {
  const gate = adultGate(given, now);
  if (!gate.ok) return gate;
  const handle = cleanName(given.handle);
  // «Heidi», «Support», «Admin» and their lookalikes are nobody's name here (`handle.ts`).
  if (!handle || scanContact(handle).length > 0 || impersonates(handle)) return { ok: false, error: "handle" };
  const city = given.city === null || given.city === undefined || given.city === "" ? null : cleanCity(given.city);
  if (city === null && given.city) return { ok: false, error: "city" };
  const speaks = parseSpoken(given.speaks);
  // «I learn» is the curated list; a language the profile already holds stays until its owner removes it.
  const before = await store.profileOf(run, actorId);
  const learns = parseLearned(given.learns, before?.learns.map((l) => l.lang) ?? []);
  if (speaks.length === 0 || learns.length === 0) return { ok: false, error: "languages" };
  // Removed for good by the owner: there is no way back in (`removeForGood`).
  if ((await suspended(run, actorId, now)) || (await store.isBanned(run, actorId))) return { ok: false, error: "suspended" };
  const saved = await store.saveProfile(run, actorId, { handle, avatar: avatarOf(given.avatar), city, born: gate.born, speaks, learns }, now);
  await stammtisch.confirmAdult(run, actorId, gate.born, now);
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
  /** Whom I reported or blocked, to show again or unblock (`store.offList`). */
  off: store.OffListed[];
};

/** The exchange page's one read: my profile, my partners, my conversations. */
export async function home(run: Run, actorId: string, now: number): Promise<Home> {
  const [mine, person, standing, started] = await Promise.all([
    store.profileOf(run, actorId),
    stammtisch.person(run, actorId),
    store.standing(run, actorId, now),
    store.startedSince(run, actorId, now - DAY_MS),
  ]);
  const suspendedMs = Math.max(0, (person.suspendedUntil ?? 0) - now);
  const left = Math.max(0, MAX_NEW_PER_DAY - started);
  if (!mine) return { profile: null, partners: [], conversations: [], left, suspendedMs, off: [] };
  // Held, suspended or removed: nobody to find and nothing to read until that is over.
  const good = store.inGoodStanding(standing);
  const [cands, conversations, off] = await Promise.all([
    good && mine.visible ? store.candidates(run, actorId, now) : Promise.resolve([]),
    good ? store.conversationsFor(run, actorId, now) : Promise.resolve([]),
    store.offList(run, actorId),
  ]);
  return { profile: own(mine), partners: partnersFor(mine, cands), conversations, left, suspendedMs, off };
}

// -------------------------------------------------------------- conversations

export type StartResult = { ok: true; id: string } | { ok: false; error: "profile" | "suspended" | "gone" | "limit" | "tutor" };

/**
 * Write to somebody from the list. Both must have a usable profile and be
 * reachable to each other right now; at most MAX_NEW_PER_DAY new ones a day.
 * A conversation the two already have is opened again and costs nothing.
 */
export async function start(run: Run, actorId: string, toPublicId: unknown, now: number): Promise<StartResult> {
  const [mine, standing] = await Promise.all([store.profileOf(run, actorId), store.standing(run, actorId, now)]);
  if (!mine || !mine.visible || !isAdult(mine.born, now)) return { ok: false, error: "profile" };
  if (!store.inGoodStanding(standing)) return { ok: false, error: "suspended" };
  if (!store.isPublicId(toPublicId)) return { ok: false, error: "gone" };
  const target = await store.reachableProfile(run, actorId, toPublicId, now);
  // Reachable both ways: the target must also be able to reach the starter (a hide is one-way).
  if (!target || !(await store.reachable(run, target.actorId, actorId, now))) return { ok: false, error: "gone" };
  const existing = await store.conversationBetween(run, actorId, target.actorId);
  if (existing) return { ok: true, id: existing.id };
  // A tutor never writes first to somebody who did not ask for a seat: whatever the tutors' switch says today.
  if (!(await tutorMayContact(run, actorId, target.actorId))) return { ok: false, error: "tutor" };
  const opened = await store.openConversation(run, actorId, target.actorId, { now, since: now - DAY_MS, max: MAX_NEW_PER_DAY });
  return opened ? { ok: true, id: opened.id } : { ok: false, error: "limit" };
}

/** The other side of a conversation, if the asker is in it. */
export async function sides(run: Run, id: unknown, actorId: string): Promise<{ c: store.Conversation; otherId: string } | null> {
  if (!store.isConversationId(id)) return null;
  const c = await store.conversationOf(run, id);
  if (!c || (c.a !== actorId && c.b !== actorId)) return null;
  return { c, otherId: c.a === actorId ? c.b : c.a };
}

export type SendResult =
  | { ok: true; seq: number; flags: ContactKind[]; nicer: boolean; /** The stored line, as its writer reads it. */ line: PrivateLine }
  | { ok: false; error: "gone" | "empty" | "too-long" | "suspended" | "payment" }
  | { ok: false; error: "contact"; kinds: ContactKind[] }
  /** Rude as written: nothing was stored. The writer's own line, and the kind versions to pick from. */
  | { ok: false; error: "nicer"; original: string; options: ToneOption[] }
  /** Nothing was stored: a meter is spent (`cap`), or the line could not be read (`unchecked`). */
  | { ok: false; error: "held"; code: "cap" | "unchecked" };

/** The two people of a conversation as they stand now: whether each may take part, and whether they are cut off. */
export async function both(run: Run, actorId: string, otherId: string, now: number) {
  const [mine, theirs, apart] = await Promise.all([store.standing(run, actorId, now), store.standing(run, otherId, now), store.cut(run, actorId, otherId)]);
  return { mine, theirs, apart };
}

/**
 * Send a message. Asked every time, not once: the asker is in the
 * conversation, both are adults today and in good standing (not removed, not
 * suspended, not held by open reports), and neither blocked or reported the
 * other.
 *
 * TONE (`tone.ts`), A GATE: when the route hands in `rewrite`, every line is
 * read before it is stored. A rude line is NOT stored: the answer is `nicer`,
 * with the writer's own line and the kind versions to pick from (each signed;
 * one that would add a contact detail the author did not write is thrown
 * away). The picked version comes back through here with its ticket and is
 * stored with the tag. When the line cannot be read (no model, an error, a
 * spent meter, no usable version) the answer is `held` and nothing is stored
 * or delivered: there is no path on which a line goes on unread. The original
 * is not stored, logged or kept; it is only echoed to its own author.
 *
 * THE CONTACT FILTER (`contact.ts`), on the line that is about to be stored:
 * a payment request is always refused; a phone number, address or link is
 * refused until the other person has written EARLY_REPLIES lines, and sent
 * with a flag after (the reader is shown a safety tip).
 */
export async function send(run: Run, actorId: string, id: unknown, raw: unknown, now: number, opts: { rewrite?: Rewriter; pick?: unknown; edited?: boolean; clientId?: unknown; replyTo?: unknown } = {}): Promise<SendResult> {
  const s = await sides(run, id, actorId);
  if (!s) return { ok: false, error: "gone" };
  // The same message again (a retry after a lost answer): the stored one, and nothing is read or stored twice.
  const clientId = isClientId(opts.clientId) ? opts.clientId : null;
  const already = clientId ? await store.byClientId(run, s.c.id, clientId) : null;
  if (already) return already.authorId === actorId ? stored(already, actorId, await quotes(run, s.c.id, [already], actorId)) : { ok: false, error: "gone" };
  const written = cleanPrivate(raw);
  if (!written) return { ok: false, error: "empty" };
  if (Array.from(written).length > MAX_PRIVATE) return { ok: false, error: "too-long" };
  const { mine, theirs, apart } = await both(run, actorId, s.otherId, now);
  if (!mine || !mine.adult) return { ok: false, error: "gone" };
  if (!store.inGoodStanding(mine)) return { ok: false, error: "suspended" };
  if (!store.inGoodStanding(theirs) || apart) return { ok: false, error: "gone" };

  const text = written;
  let nicer = false;
  if (opts.rewrite) {
    // A gate that throws has not read the line: held, like any other failure.
    const verdict = await opts.rewrite(run, actorId, written, now, { conversation: s.c.id, pick: opts.pick }).catch((): ToneVerdict => ({ status: "held", code: "unchecked" }));
    if (verdict.status === "held") return { ok: false, error: "held", code: verdict.code };
    if (verdict.status === "nicer") {
      const before = scanContact(written);
      // A kind version is one clean line (the prompt asks for one), even now that a message may have several.
      const options = verdict.options.filter((o) => cleanPrivate(o.text) === o.text && !o.text.includes("\n") && Array.from(o.text).length <= MAX_PRIVATE && scanContact(o.text).every((k) => before.includes(k)));
      if (options.length === 0) return { ok: false, error: "held", code: "unchecked" };
      // A code, never the line. When what was softened was a threat or told the reader to hurt themselves,
      // the detail says which (`harm.ts`): a code too.
      await logModeration(run, { action: "tone_rewritten", actorId, targetId: s.otherId, detail: harmDetail(written) }, now);
      return { ok: false, error: "nicer", original: written, options };
    }
    nicer = verdict.status === "picked";
  }

  const kinds = scanContact(text);
  if (kinds.includes("payment")) {
    await logModeration(run, { action: "payment_refused", actorId, targetId: s.otherId, detail: flagsOf(kinds) }, now);
    return { ok: false, error: "payment" };
  }
  if (kinds.length > 0 && (await store.linesBy(run, s.c.id, s.otherId, EARLY_REPLIES)) < EARLY_REPLIES) {
    await logModeration(run, { action: "contact_refused", actorId, targetId: s.otherId, detail: flagsOf(kinds) }, now);
    return { ok: false, error: "contact", kinds };
  }
  if (kinds.length > 0) await logModeration(run, { action: "contact_flagged", actorId, targetId: s.otherId, detail: flagsOf(kinds) }, now);
  await store.purgeIdle(run, now - EXCHANGE_MESSAGE_RETENTION_MS);
  await store.purgeVoice(run, now - VOICE_NOTE_RETENTION_MS);
  // A reply names the line it answers by number; only a line of this conversation, and none the writer cleared away.
  const answered = Number.isInteger(opts.replyTo) && (opts.replyTo as number) > 0 ? await store.messageAt(run, s.c.id, opts.replyTo as number) : null;
  const flags = [...kinds, ...(nicer ? [TONE_FLAG] : []), ...(answered ? [`${REPLY_FLAG}${answered.seq}`] : [])].join(",");
  const seq = await store.append(run, s.c.id, actorId, text, flags, now, clientId);
  if (seq === null) {
    // Lost a race with the same message sent twice: the first one is the message.
    const first = clientId ? await store.byClientId(run, s.c.id, clientId) : null;
    return first && first.authorId === actorId ? stored(first, actorId, await quotes(run, s.c.id, [first], actorId)) : { ok: false, error: "gone" };
  }
  // Codes only: which of the two ways out of the options the writer took.
  if (nicer) await logModeration(run, { action: "tone_picked", actorId, targetId: s.otherId }, now);
  else if (opts.rewrite && opts.edited === true) await logModeration(run, { action: "tone_edited", actorId, targetId: s.otherId }, now);
  // Writing is reading: whoever answers has seen what they answer.
  await store.markRead(run, s.c.id, actorId, seq, now);
  const message: store.Message = { seq, authorId: actorId, body: text, flags, createdAt: now, clientId };
  return stored(message, actorId, await quotes(run, s.c.id, [message], actorId));
}

/** A reply is marked in `flags` as `re:<seq>`: the line it answers, by number (no column, on purpose). */
export const REPLY_FLAG = "re:";
/** What a browser may name a message before it is stored: the messenger's own ids, and nothing longer. */
export const isClientId = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(value);

const replyOf = (flags: string): number | null => {
  const mark = flags.split(",").find((f) => f.startsWith(REPLY_FLAG));
  const seq = mark ? Number(mark.slice(REPLY_FLAG.length)) : NaN;
  return Number.isInteger(seq) && seq > 0 ? seq : null;
};

export type Quote = { seq: number; mine: boolean; text: string };
export type PrivateLine = {
  seq: number;
  mine: boolean;
  text: string;
  flags: ContactKind[];
  /** Heidi made it friendlier before it was sent. */
  nicer: boolean;
  at: number;
  /** The line this one answers, when it is a reply and the reader can still see that line. */
  replyTo: Quote | null;
  /** The id the writer's browser gave it; only on the writer's own lines. */
  clientId: string | null;
  /** A voice note (`voice-note.ts`): how long, and its audio's type while it is kept (null once it expired). Null for a line of words. */
  voice: { ms: number; mime: string | null } | null;
};

/** The lines that `messages` answer, by number. */
async function quotes(run: Run, id: string, messages: store.Message[], actorId: string, unseen: (seq: number) => boolean = () => false): Promise<Map<number, Quote>> {
  const wanted = [...new Set(messages.map((m) => replyOf(m.flags)).filter((n): n is number => n !== null && !unseen(n)))];
  const found = await store.messagesAt(run, id, wanted);
  return new Map(found.map((m) => [m.seq, { seq: m.seq, mine: m.authorId === actorId, text: m.body }]));
}

export const lineOf = (m: store.Message, actorId: string, quoted: Map<number, Quote>, kept: ReadonlyMap<number, string> = new Map()): PrivateLine => ({
  seq: m.seq,
  mine: m.authorId === actorId,
  text: m.body,
  flags: kindsOf(m.flags),
  nicer: m.flags.split(",").includes(TONE_FLAG),
  at: m.createdAt,
  replyTo: quoted.get(replyOf(m.flags) ?? -1) ?? null,
  clientId: m.authorId === actorId ? m.clientId : null,
  voice: voiceOf(m.flags) === null ? null : { ms: voiceOf(m.flags)!, mime: kept.get(m.seq) ?? null },
});

const stored = (m: store.Message, actorId: string, quoted: Map<number, Quote>): SendResult => {
  const line = lineOf(m, actorId, quoted);
  return { ok: true, seq: m.seq, flags: line.flags, nicer: line.nicer, line };
};

export type ConversationView = {
  id: string;
  other: { publicId: string; handle: string; avatar: Avatar; city: string | null };
  lines: PrivateLine[];
  last: number;
  /** Still early for the reader: their contact details are refused (`EARLY_REPLIES`). */
  early: boolean;
  /** How far the reader and the other person have read, and what the reader set for this conversation. */
  read: number;
  otherRead: number;
  /** When the line each has read up to was written; null before a first read. */
  readAt: number | null;
  otherReadAt: number | null;
  pinned: boolean;
  muted: boolean;
  createdAt: number;
  /** With `before`: the number to ask below for the page before this one; null when this is the start. */
  older: number | null;
  /** The languages the two exchange, the reader's own target first: what a pair activity offers (`activity.ts`). */
  practice: string[];
};

/** Lines on one page of a conversation (`read` with `before`). */
export const PAGE = 40;

/**
 * Read a conversation after line `after`. Gone for somebody not in it; for a
 * reader or a partner who is not an adult in good standing today; and for
 * both once either blocked or reported the other, so what somebody reported
 * is off their screen from that moment.
 */
export async function read(run: Run, actorId: string, id: unknown, after: number, now: number, page?: { before: number | null }): Promise<ConversationView | null> {
  const s = await sides(run, id, actorId);
  if (!s) return null;
  const { mine, theirs, apart } = await both(run, actorId, s.otherId, now);
  if (!store.inGoodStanding(mine) || !store.inGoodStanding(theirs) || apart) return null;
  const marks = await store.readState(run, s.c.id, actorId);
  // What the reader cleared or took off their own screen is not read back to them.
  const floor = Math.max(0, after, marks.clearedSeq);
  const [partner, self, raw, replies, theirMarks] = await Promise.all([
    store.profileOf(run, s.otherId),
    store.profileOf(run, actorId),
    page ? store.messagesBefore(run, s.c.id, page.before ?? s.c.lastSeq + 1, floor, PAGE + 1) : store.messagesAfter(run, s.c.id, floor),
    store.linesBy(run, s.c.id, s.otherId, EARLY_REPLIES),
    store.readState(run, s.c.id, s.otherId),
  ]);
  if (!partner || !self) return null;
  const more = page !== undefined && raw.length > PAGE;
  const shown = more ? raw.slice(1) : raw;
  const unseen = (seq: number) => seq <= marks.clearedSeq || marks.hidden.includes(seq);
  const messages = shown.filter((m) => !unseen(m.seq));
  const quoted = await quotes(run, s.c.id, messages, actorId, unseen);
  const kept = await store.voiceKept(run, s.c.id, messages.filter((m) => voiceOf(m.flags) !== null).map((m) => m.seq));
  const [readLine, otherReadLine] = await Promise.all([
    marks.readSeq > 0 ? store.messageAt(run, s.c.id, marks.readSeq) : null,
    theirMarks.readSeq > 0 ? store.messageAt(run, s.c.id, theirMarks.readSeq) : null,
  ]);
  return {
    id: s.c.id,
    other: { publicId: partner.publicId, handle: partner.handle, avatar: partner.avatar, city: partner.city },
    lines: messages.map((m) => lineOf(m, actorId, quoted, kept)),
    last: s.c.lastSeq,
    early: replies < EARLY_REPLIES,
    read: marks.readSeq,
    otherRead: theirMarks.readSeq,
    readAt: readLine?.createdAt ?? null,
    otherReadAt: otherReadLine?.createdAt ?? null,
    pinned: marks.pinned,
    muted: marks.muted,
    createdAt: s.c.createdAt,
    older: more ? shown[0]!.seq : null,
    practice: practiceLanguages(self, partner),
  };
}

/** The reader's conversations for the messenger's list: the same people `home` lists, with the last line and what is unread. */
export async function list(run: Run, actorId: string, now: number): Promise<store.ConversationListItem[]> {
  const [mine, isSuspended] = await Promise.all([store.standing(run, actorId, now), suspended(run, actorId, now)]);
  return store.inGoodStanding(mine) && !isSuspended ? store.conversationsFor(run, actorId, now) : [];
}

export type Mark = { read?: unknown; readAt?: unknown; pinned?: unknown; muted?: unknown; hide?: unknown; clear?: unknown };

/**
 * What one reader does with a conversation they are in: read it up to a line
 * (or up to a moment), pin it, mute it, take one line off their own screen,
 * or clear it. None of it changes what the other person sees, and none of it
 * removes a line from a report. False for somebody not in the conversation.
 */
export async function mark(run: Run, actorId: string, id: unknown, given: Mark, now: number): Promise<boolean> {
  const s = await sides(run, id, actorId);
  if (!s) return false;
  const seq = (value: unknown) => (Number.isInteger(value) && (value as number) > 0 && (value as number) <= s.c.lastSeq ? (value as number) : null);
  let did = false;
  const read = seq(given.read);
  if (read !== null) {
    await store.markRead(run, s.c.id, actorId, read, now);
    did = true;
  } else if (typeof given.readAt === "number" && Number.isFinite(given.readAt)) {
    const upTo = await store.seqAt(run, s.c.id, Math.min(given.readAt, now));
    if (upTo > 0) await store.markRead(run, s.c.id, actorId, upTo, now);
    did = true;
  }
  if (typeof given.pinned === "boolean") {
    await store.setPinned(run, s.c.id, actorId, given.pinned, now);
    did = true;
  }
  if (typeof given.muted === "boolean") {
    await store.setMuted(run, s.c.id, actorId, given.muted, now);
    did = true;
  }
  const hidden = seq(given.hide);
  if (hidden !== null) {
    await store.hideLine(run, s.c.id, actorId, hidden, now);
    did = true;
  }
  if (given.clear === true) {
    await store.clearFor(run, s.c.id, actorId, now);
    did = true;
  }
  return did;
}

/** The last lines of a conversation for «suggest a reply», labelled by side. Null when the asker may not read it. */
export async function contextFor(run: Run, actorId: string, id: unknown, now: number, limit = 6): Promise<{ mine: boolean; text: string }[] | null> {
  const view = await read(run, actorId, id, 0, now);
  if (!view) return null;
  return view.lines.slice(-limit).map((l) => ({ mine: l.mine, text: l.text }));
}

// ------------------------------------------------------------ report, block

export type ReportResult = { ok: true; reported: boolean; blocked: boolean } | { ok: false; error: "bad" | "gone" };

export { REPORT_NOTE_MAX };
/** How the reporter's own words are marked in a report's excerpt: an entry beside the lines, never a column. */
export const REPORT_NOTE_FLAG = "note";

/**
 * Report a profile (and, from a conversation, its messages), block it, or
 * both: two separate choices, and each does only what it says.
 *
 * A REPORT goes to the owner's queue (`stammtisch_reports`, the same queue as
 * the Stammtisch's) with the reported person's last lines and, if the
 * reporter wrote one, a short note in their own words (an entry of the
 * excerpt marked `note`; contact details in it are marked like in any line).
 * It takes the reported person off the REPORTER's screen at once
 * (`exchange_hides`): lists, the conversation, its messages. It does not
 * block: the reported person's side is unchanged until the team decides. It
 * counts toward AUTO_HIDE.
 *
 * A BLOCK is instant and both ways: lists, conversations, messages and
 * profile reads. It happens only when the reporter asked for it.
 */
export async function report(run: Run, actorId: string, given: { profile?: unknown; conversation?: unknown; reason?: unknown; block?: unknown; note?: unknown }, now: number): Promise<ReportResult> {
  if (!store.isPublicId(given.profile)) return { ok: false, error: "bad" };
  const target = await store.profileByPublicId(run, given.profile);
  if (!target || target.actorId === actorId) return { ok: false, error: "gone" };
  const reason = (REPORT_REASONS as readonly unknown[]).includes(given.reason) ? (given.reason as ReportReason) : null;
  if (!reason && given.block !== true) return { ok: false, error: "bad" };
  if (reason) {
    const s = given.conversation === undefined ? null : await sides(run, given.conversation, actorId);
    const lines = s && s.otherId === target.actorId ? await store.lastMessages(run, s.c.id, REPORT_LINES, target.actorId) : [];
    const written = cleanPrivate(given.note);
    const note = written ? Array.from(written).slice(0, REPORT_NOTE_MAX).join("") : null;
    const noteKinds = note ? scanContact(note) : [];
    const at = new Date(now).toISOString();
    const excerpt = [
      { body: `[profile] ${target.handle}${target.city ? ` · ${target.city}` : ""}`, flag: "ok", at },
      ...lines.map((m) => ({ body: m.body, flag: kindsOf(m.flags).length > 0 ? `contact:${flagsOf(kindsOf(m.flags))}` : "ok", at: new Date(m.createdAt).toISOString() })),
      ...(note ? [{ body: note, flag: noteKinds.length > 0 ? `${REPORT_NOTE_FLAG}:contact:${flagsOf(noteKinds)}` : REPORT_NOTE_FLAG, at }] : []),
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
  return { ok: true, reported: reason !== null, blocked: given.block === true };
}

/**
 * Take a block back. Only the asker's own block: the other person's stands,
 * and so does a report, which keeps the person off the asker's lists as it
 * did before the block, until they show them again (`showAgain`). False for a
 * profile that does not exist.
 */
export async function unblock(run: Run, actorId: string, profile: unknown, now: number): Promise<boolean> {
  const target = store.isPublicId(profile) ? await store.profileByPublicId(run, profile) : null;
  if (!target) return false;
  if (await stammtisch.unblock(run, actorId, target.actorId)) await logModeration(run, { action: "unblock", actorId, targetId: target.actorId }, now);
  return true;
}

/**
 * Show a person I reported again: ends MY hiding (`exchange_hides`) and
 * nothing else. The report stays in the owner's queue and still counts
 * toward AUTO_HIDE; a block, mine or theirs, stands. False for a profile that
 * does not exist.
 */
export async function showAgain(run: Run, actorId: string, profile: unknown, now: number): Promise<boolean> {
  const target = store.isPublicId(profile) ? await store.profileByPublicId(run, profile) : null;
  if (!target) return false;
  if (await store.unhide(run, actorId, target.actorId)) await logModeration(run, { action: "shown_again", actorId, targetId: target.actorId }, now);
  return true;
}

// ------------------------------------------------------------------ the owner

/**
 * A CONFIRMED REPORT REMOVES FOR GOOD. The owner's answer to a report from
 * the exchange: the reported person's profile, conversations, messages and
 * tutor rows are deleted, they can never opt in again (`exchange_bans`, asked
 * in `optIn` and in every standing check), and every open report about them
 * is closed as `removed`. Not the Stammtisch's suspension, which ends by
 * itself. Returns false when there is no open exchange report with that id.
 */
export async function removeForGood(run: Run, reportId: string, ownerId: string, now: number): Promise<boolean> {
  const report = await store.openExchangeReport(run, reportId);
  if (!report) return false;
  await store.ban(run, report.reportedId, now);
  await store.deleteProfile(run, report.reportedId);
  await store.resolveReportsAbout(run, report.reportedId, now);
  await logModeration(run, { action: "removed", actorId: ownerId, targetId: report.reportedId }, now);
  return true;
}
