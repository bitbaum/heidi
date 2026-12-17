import type { Run } from "../../db/run.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { afterFlag, afterMiss, decide, hasFilteredReaders, lineFor, plan, STRIKE_WINDOW_MS, type Situation, type Treatment } from "./decide.ts";
import { MAX_MESSAGE, type Ask, type Mediation } from "./mediate.ts";
import { note, sweepEvents } from "./metrics.ts";
import { readMessage } from "./reading.ts";
import type { Rulebook } from "./rulebook.ts";
import * as store from "./store.ts";
import { AWAY_MS, HEIDI, heidiSitsDown, here, idleMs, SEEN_EVERY_MS, seatsFor, tableId, type Kind } from "./table.ts";
import { ticketFor, ticketValid } from "./ticket.ts";
import { NO_SUGGESTIONS, shareOf, suggestionsFor, type Share, type Suggestions } from "./match.ts";
import { heardLine, parseTopic, randomTopic, replacement, starters, storedTopic, type Topic, type TopicScene } from "./topics.ts";
import { dayOf, messagesFor, messagesLeft, unlocked, type Unlocked } from "./unlock.ts";

/**
 * The Stammtisch, as the routes call it: each function is one request's
 * work. `store.ts` holds the statements, `decide.ts` and its neighbours hold
 * the rules, this does what they say, in order.
 *
 * EVERYTHING THAT COULD BE SWAPPED ARRIVES IN `Deps`: the database, the
 * course's pack and situations, the two model calls, who is a paying
 * customer. A test hands in an in-process Postgres and two functions that
 * answer at once; a different screener or a different way to seat people is
 * another function here, not an edit to a route.
 */
export type Deps = {
  run: Run;
  course: string;
  pack: VarietyPack;
  /** The situations of this build, in its order, with their lines. */
  scenes: readonly TopicScene[];
  /** The situation whose lines an own topic borrows (to tap, and for a flagged message's place). */
  fallbackScene: string;
  /** Signs a suggestion (`ticket.ts`). */
  secret: string;
  /** Heidi reads one message (`mediate.ts`). Null: she could not. */
  mediate: (text: string, ask: Ask) => Promise<Mediation | null>;
  /** Heidi answers somebody sitting alone. Null: no line met the gate. */
  heidi: (topic: string, lines: readonly { heidi: boolean; text: string }[]) => Promise<string | null>;
  /** Whether this person holds Plus or Max. */
  paid: (actorId: string) => Promise<boolean>;
  /** A whole number for a draw: the tests fix it. */
  seed: () => number;
};

export type Who = { actorId: string; name: string };

const sceneIds = (deps: Deps) => deps.scenes.map((s) => s.id);

/** A number from a table's id, so a draw at a table is the same on every request. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h | 0;
}

// ---------------------------------------------------------------------- lobby

export type Lobby = {
  adult: boolean;
  suspendedMs: number;
  unlocked: Unlocked;
  /** Messages left today. */
  left: number;
  /** Open tables with somebody waiting right now. */
  waiting: number;
  /** A table this person is still sitting at. */
  current: string | null;
  totals: { tables: number; goals: number; own: number; helped: number };
};

export async function lobby(deps: Deps, rules: Rulebook, actorId: string, learned: readonly unknown[], now: number): Promise<Lobby> {
  const [p, paid, waiting, current] = await Promise.all([
    store.person(deps.run, actorId),
    deps.paid(actorId),
    store.waiting(deps.run, deps.course, now, AWAY_MS),
    store.currentTable(deps.run, actorId, now, idleMs(rules)),
  ]);
  const u = unlocked(rules, sceneIds(deps), learned, paid);
  return {
    adult: store.adultNow(p, now),
    suspendedMs: Math.max(0, (p.suspendedUntil ?? 0) - now),
    unlocked: u,
    left: messagesLeft(u.messagesPerDay, p, now),
    waiting,
    current,
    totals: { tables: p.tables, goals: p.goals, own: p.own, helped: p.helped },
  };
}

// ---------------------------------------------------------------- suggestions

/** The switch and what goes with it, as the profile sends them: on with interests, level and handle, or off and emptied. */
export async function share(deps: Deps, actorId: string, from: Record<string, unknown>, now: number): Promise<Share> {
  const next = shareOf(from.meet === true, from);
  await store.setShare(deps.run, actorId, next, now);
  return next;
}

/** Tables and people to suggest to this person (`match.ts`); nothing while their own switch is off. */
export async function suggest(deps: Deps, actorId: string, now: number): Promise<Suggestions> {
  const me = await store.shareOfPerson(deps.run, actorId);
  if (!me.meet) return NO_SUGGESTIONS;
  return suggestionsFor(me, await store.meetPeople(deps.run, { actorId, course: deps.course, now, awayMs: AWAY_MS }));
}

// ---------------------------------------------------------------------- enter

export type EnterAsk = { kind: Kind; topic: unknown; private: boolean; learned: readonly unknown[] };

export type EnterResult =
  | { ok: true; id: string; with: "people" | "nobody" }
  | { ok: false; error: "adult" | "suspended" | "locked" | "topic" | "unchecked" };

/**
 * Somebody asks for a table.
 *
 * A WAITING TABLE IS THE QUEUE. There is no separate list of people waiting:
 * whoever finds no table to join opens one and is the next person's match.
 * So the first of two people waits at a table (with Heidi, after a moment),
 * and the second sits straight down with them.
 *
 * Somebody who named their OWN topic always opens a table about it; anybody
 * else is seated wherever a person is waiting (a table about the situation
 * they named first), because a person to talk to is worth more than the
 * exact subject.
 */
export async function enter(deps: Deps, rules: Rulebook, who: Who, ask: EnterAsk, now: number): Promise<EnterResult> {
  const { run } = deps;
  const p = await store.person(run, who.actorId);
  if (!store.adultNow(p, now)) return { ok: false, error: "adult" };
  if ((p.suspendedUntil ?? 0) > now) return { ok: false, error: "suspended" };

  const u = unlocked(rules, sceneIds(deps), ask.learned, await deps.paid(who.actorId));
  if (ask.kind === "group" && !u.groups) return { ok: false, error: "locked" };
  let topic: Topic | null = null;
  if (ask.topic !== null && ask.topic !== undefined) {
    topic = parseTopic(ask.topic, deps.scenes);
    if (!topic) return { ok: false, error: "topic" };
    if (topic.kind === "scene" ? !u.topics.includes(topic.id) : !u.ownTopic) return { ok: false, error: "locked" };
    // A topic of somebody's own goes on a card strangers read, so Heidi reads it first.
    if (topic.kind === "own" && !ask.private) {
      const read = await deps.mediate(topic.text, { screen: true, render: false });
      if (!read) return { ok: false, error: "unchecked" };
      if (read.flag !== "ok") return { ok: false, error: "topic" };
    }
  }

  await store.sweep(run, now, idleMs(rules));
  await sweepEvents(run, now).catch(() => undefined);
  await store.purgeTableReports(run, now).catch(() => undefined);
  const before = await store.setLearned(run, who.actorId, u.learned, now);
  if (u.learned > before) await note(run, { name: "learned_more", actorId: who.actorId, n: u.learned - before }, now);
  const sitting = await store.currentTable(run, who.actorId, now, idleMs(rules));
  if (sitting) await leaveTable(deps, sitting, who.actorId, now);
  await note(run, { name: "enter", actorId: who.actorId, detail: ask.kind }, now);

  if (!ask.private && topic?.kind !== "own") {
    const candidates = await store.openTables(run, {
      course: deps.course,
      kind: ask.kind,
      actorId: who.actorId,
      scene: topic?.kind === "scene" ? topic.id : null,
      now,
      awayMs: AWAY_MS,
      idleMs: idleMs(rules),
    });
    for (const id of candidates) {
      const waitingThere = (await store.seatsOf(run, id)).filter((s) => here(s, now));
      const sat = await store.sit(run, id, who.actorId, who.name, now);
      if (!sat.ok) continue;
      await seated(deps, who.actorId, id, "people", u.learned, now);
      await note(run, { name: "matched", actorId: who.actorId, tableId: id, n: 0 }, now);
      // Whoever was waiting alone has been matched too, after however long they waited.
      if (waitingThere.length === 1) {
        const first = waitingThere[0]!;
        await note(run, { name: "matched", actorId: first.actorId, tableId: id, n: Math.round((now - first.joinedAt) / 1000) }, now);
      }
      return { ok: true, id, with: "people" };
    }
  }

  const drawn = topic ?? randomTopic(u.topics, deps.seed());
  if (!drawn) return { ok: false, error: "topic" };
  const id = tableId();
  await store.createTable(run, { id, course: deps.course, kind: ask.kind, seats: seatsFor(rules, ask.kind), open: !ask.private, topic: drawn }, now);
  await store.sit(run, id, who.actorId, who.name, now);
  await seated(deps, who.actorId, id, "nobody", u.learned, now);
  return { ok: true, id, with: "nobody" };
}

async function seated(deps: Deps, actorId: string, id: string, withWhom: "people" | "nobody", learned: number, now: number): Promise<void> {
  await store.addTotals(deps.run, actorId, { tables: 1 }, now);
  await note(deps.run, { name: "seated", actorId, tableId: id, detail: withWhom, n: learned }, now);
}

/** Sit down at a table somebody shared by link. */
/**
 * A table of the request's course, or null. Tables are kept per course, and a
 * message is read, mediated and answered in the table's course's pack
 * (`deps.pack`): a request in another course (a link opened while the reader
 * learns another course) finds it gone rather than mediated in the wrong
 * language (A06).
 */
async function tableOf(deps: Deps, rules: Rulebook, id: string, now: number): Promise<store.StoredTable | null> {
  const table = await store.readTable(deps.run, id, now, idleMs(rules));
  return table && table.course === deps.course ? table : null;
}

export async function joinByLink(deps: Deps, rules: Rulebook, who: Who, id: string, now: number): Promise<EnterResult | { ok: false; error: "gone" | "full" }> {
  const { run } = deps;
  const p = await store.person(run, who.actorId);
  if (!store.adultNow(p, now)) return { ok: false, error: "adult" };
  if ((p.suspendedUntil ?? 0) > now) return { ok: false, error: "suspended" };
  const table = await tableOf(deps, rules, id, now);
  if (!table) return { ok: false, error: "gone" };
  // A link does not undo a block: nobody is sat down with somebody they blocked, or who blocked them.
  // (Looks like the table is full, so the blocked person learns nothing.)
  if (await store.blockedAtTable(run, id, who.actorId)) return { ok: false, error: "full" };
  const sat = await store.sit(run, id, who.actorId, who.name, now);
  if (!sat.ok) return { ok: false, error: sat.reason };
  if (!sat.back) await seated(deps, who.actorId, id, "people", p.learned, now);
  return { ok: true, id, with: "people" };
}

// ----------------------------------------------------------------------- view

export type LineOut = {
  seq: number;
  /** The seat that said it, or `heidi`. */
  from: number | "heidi";
  mine: boolean;
  /** Null: Heidi filtered it and put nothing in its place. */
  text: string | null;
  /** For my own `auto` line: how it reached the others. */
  sentAs?: string;
  mark: Treatment;
  at: number;
};

export type TableView = {
  v: number;
  id: string;
  kind: Kind;
  seats: number;
  open: boolean;
  topic: Topic | null;
  heidi: boolean;
  meter: number;
  goal: number;
  people: { n: number; name: string; here: boolean; me: boolean }[];
  me: { n: number; mouth: boolean; ears: boolean; mutedMs: number; own: number; helped: number; points: number; left: number };
  /** Whether the rulebook lets a filter be switched off at all. */
  unfiltered: boolean;
  /** Lines of the topic to tap. */
  starters: string[];
  /** The lines after the one the phone last had. */
  lines: LineOut[];
  last: number;
};

/** Whether a reader gets a stored line at all: its audience, and where they stood when it was said. */
function reaches(message: store.StoredMessage, reader: store.Seat, author: store.Seat | undefined): boolean {
  if (message.audience !== "all") return message.audience === reader.actorId;
  if (message.authorId === reader.actorId) return true;
  // Somebody moved away from the others reads nothing said after that, and nothing of theirs after it reaches anybody.
  if (reader.shadowSeq !== null && message.seq > reader.shadowSeq) return false;
  if (author && author.shadowSeq !== null && message.seq > author.shadowSeq) return false;
  return true;
}

function linesFor(messages: readonly store.StoredMessage[], seats: readonly store.Seat[], me: store.Seat, rules: Rulebook): LineOut[] {
  const bySeat = new Map(seats.map((s) => [s.actorId, s]));
  return messages.flatMap((m) => {
    const author = bySeat.get(m.authorId);
    if (!reaches(m, me, author)) return [];
    const seen = lineFor(m, { actorId: me.actorId, ears: me.ears }, rules);
    return [
      {
        seq: m.seq,
        from: m.authorId === HEIDI ? ("heidi" as const) : (author?.n ?? 0),
        mine: m.authorId === me.actorId,
        text: seen.text,
        ...(seen.sentAs ? { sentAs: seen.sentAs } : {}),
        mark: seen.mark,
        at: m.createdAt,
      },
    ];
  });
}

async function viewOf(deps: Deps, rules: Rulebook, table: store.StoredTable, seats: readonly store.Seat[], me: store.Seat, after: number, now: number): Promise<TableView> {
  const [messages, p, paid] = await Promise.all([store.messagesAfter(deps.run, table.id, after), store.person(deps.run, me.actorId), deps.paid(me.actorId)]);
  const topic = storedTopic(table.topic, deps.scenes);
  const perDay = messagesFor(rules, p.learned, paid);
  // Somebody moved away still sees the table as it was; the others see them gone.
  const visible = seats.filter((s) => s.leftAt === null && (s.shadowSeq === null || s.actorId === me.actorId));
  return {
    v: table.version,
    id: table.id,
    kind: table.kind,
    seats: table.seats,
    open: table.open,
    topic,
    heidi: table.heidi,
    meter: table.meter,
    goal: rules.game.goal,
    people: visible.map((s) => ({ n: s.n, name: s.name, here: me.shadowSeq !== null || here(s, now), me: s.actorId === me.actorId })),
    me: {
      n: me.n,
      mouth: me.mouth,
      ears: me.ears,
      mutedMs: Math.max(0, (me.mutedUntil ?? 0) - now),
      own: me.own,
      helped: me.helped,
      points: me.points,
      left: messagesLeft(perDay, p, now),
    },
    unfiltered: rules.safety.allowUnfiltered,
    starters: topic ? starters(topic, deps.scenes, deps.fallbackScene, hash(table.id)) : [],
    lines: linesFor(messages, seats, me, rules),
    last: table.lastSeq,
  };
}

export type PollOutcome = { kind: "gone" } | { kind: "same" } | { kind: "view"; view: TableView };

/**
 * A phone asks what changed since version `v` and line `after`.
 *
 * THE CHEAP PATH is one row read and one statement that usually writes
 * nothing: a phone that is up to date, and was written down as seen in the
 * last ten seconds, is answered `same`. Every ten seconds the phone's poll
 * does the table's upkeep instead (Heidi sits down when somebody has waited
 * long enough) and gets a whole view, so who is here stays true on a screen
 * where nothing is being said.
 */
export async function poll(deps: Deps, rules: Rulebook, id: string, actorId: string, ask: { v: number | null; after: number }, now: number): Promise<PollOutcome> {
  const { run } = deps;
  let table = await tableOf(deps, rules, id, now);
  if (!table) return { kind: "gone" };
  const upkeep = await store.seen(run, id, actorId, now, SEEN_EVERY_MS);
  if (!upkeep && ask.v === table.version) return { kind: "same" };

  let seats = await store.seatsOf(run, id);
  const me = seats.find((s) => s.actorId === actorId && s.leftAt === null);
  if (!me) return { kind: "gone" };
  const humans = seats.filter((s) => here(s, now) && s.shadowSeq === null).length;
  if (table.open && heidiSitsDown(rules, table, humans, now) && (await store.seatHeidi(run, id, now))) {
    await note(run, { name: "heidi", tableId: id }, now);
    const topic = storedTopic(table.topic, deps.scenes);
    const hello = topic ? heardLine(topic, deps.scenes, deps.fallbackScene, hash(id)) : null;
    if (hello) await store.append(run, id, { authorId: HEIDI, body: hello, shown: null, treatment: "own", flag: "ok", unhelped: false, audience: "all" }, 0, now);
    table = (await store.readTable(run, id, now, idleMs(rules))) ?? table;
    seats = await store.seatsOf(run, id);
  }
  return { kind: "view", view: await viewOf(deps, rules, table, seats, me, ask.after, now) };
}

// ------------------------------------------------------------------------ say

/** C0/C1 controls and the zero-width and bidirectional formatting characters (`play/nickname.ts`). */
const INVISIBLE = /[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯﻿]/g;
const CONTACT = /\b(?:https?:\/\/|www\.)\S+|\b[\w.+-]+@[\w-]+\.[\w.-]+\b|(?:\+|00)?\d[\d\s().-]{7,}\d/giu;

/** A message as it is stored: one line, no invisible characters, and (by the rulebook) no links, addresses or phone numbers. */
export function cleanMessage(raw: unknown, rules: Rulebook): string | null {
  if (typeof raw !== "string") return null;
  let text = raw.replace(INVISIBLE, " ");
  if (rules.safety.contacts === "strip") text = text.replace(CONTACT, "…");
  text = text.replace(/\s+/g, " ").trim();
  return text || null;
}

export type SayResult =
  | { ok: true; kind: "sent"; nudge: boolean; goal: boolean }
  | { ok: true; kind: "suggest"; zh: string; ticket: string }
  | { ok: false; error: "gone" | "empty" | "too-long" | "spent" | "retry" }
  | { ok: false; error: "muted" | "refused"; mutedMs: number };

/**
 * Somebody says something at a table: the pipeline (`decide.ts`), end to end.
 */
export async function say(deps: Deps, rules: Rulebook, id: string, actorId: string, given: { text: unknown; ticket?: unknown; asIs?: unknown }, now: number): Promise<SayResult> {
  const { run } = deps;
  const table = await tableOf(deps, rules, id, now);
  if (!table) return { ok: false, error: "gone" };
  const seats = await store.seatsOf(run, id);
  const me = seats.find((s) => s.actorId === actorId && s.leftAt === null);
  if (!me) return { ok: false, error: "gone" };
  const text = cleanMessage(given.text, rules);
  if (!text) return { ok: false, error: "empty" };
  if (Array.from(text).length > MAX_MESSAGE) return { ok: false, error: "too-long" };
  if ((me.mutedUntil ?? 0) > now) return { ok: false, error: "muted", mutedMs: me.mutedUntil! - now };
  // Kept out of the Stammtisch: not at a table they were already sitting at either.
  const standing = await store.person(run, actorId);
  if ((standing.suspendedUntil ?? 0) > now) return { ok: false, error: "muted", mutedMs: standing.suspendedUntil! - now };

  const topic = storedTopic(table.topic, deps.scenes);
  const seed = hash(id) + table.lastSeq + 1;
  const line = (authorId: string, body: string, over: Partial<store.NewMessage> = {}): store.NewMessage => ({
    authorId,
    body,
    shown: null,
    treatment: "plain",
    flag: "ok",
    unhelped: false,
    audience: "all",
    ...over,
  });

  // Moved away from the others: their words reach nobody, and a line of the topic answers them. No model, no cost.
  if (me.shadowSeq !== null) {
    await store.append(run, id, line(actorId, text, { audience: actorId }), 0, now);
    const reply = topic ? heardLine(topic, deps.scenes, deps.fallbackScene, seed) : null;
    if (reply) await store.append(run, id, line(HEIDI, reply, { audience: actorId, treatment: "own" }), 0, now);
    return { ok: true, kind: "sent", nudge: false, goal: false };
  }

  const others = seats.filter((s) => s.actorId !== actorId && s.leftAt === null && s.shadowSeq === null);
  const situation: Situation = {
    rules,
    reading: readMessage(text, deps.pack),
    mouth: me.mouth,
    alone: others.length === 0,
    filteredReaders: hasFilteredReaders(rules, me.mouth, others),
    accepted: ticketValid(deps.secret, id, actorId, text, given.ticket, now),
    // Only an answer to a suggestion: under any other rule there was none to decline.
    asWritten: given.asIs === true && rules.dialect.whenNot === "suggest",
  };
  const planned = plan(situation);
  if (planned.kind === "refuse") {
    const miss = afterMiss(rules, me.misses);
    await store.updateSeat(run, id, actorId, { misses: miss.misses, ...(miss.muteMs ? { mutedUntil: now + miss.muteMs } : {}) });
    await note(run, { name: miss.muteMs ? "muted" : "refused", actorId, tableId: id }, now);
    return { ok: false, error: "refused", mutedMs: miss.muteMs };
  }

  // What costs a model call counts against the day: Heidi reading the line, or Heidi answering it.
  const heidiAnswers = table.heidi && others.length === 0;
  if (planned.kind === "ask" || heidiAnswers) {
    const p = await store.person(run, actorId);
    const perDay = messagesFor(rules, p.learned, await deps.paid(actorId));
    if (!(await store.useMessage(run, actorId, dayOf(now), perDay, now))) return { ok: false, error: "spent" };
  }

  const asked = planned.kind === "ask" ? planned.ask : null;
  const mediation = asked ? await deps.mediate(text, asked) : null;
  const outcome = decide(situation, asked, mediation, topic ? replacement(topic, deps.scenes, deps.fallbackScene, seed) : null);
  if (outcome.kind === "retry") {
    // Nothing was sent and nothing was read: the day does not pay for it.
    if (planned.kind === "ask") await store.refundMessage(run, actorId, dayOf(now), now);
    await note(run, { name: "held", actorId, tableId: id }, now);
    return { ok: false, error: "retry" };
  }
  if (outcome.kind === "suggest") {
    await note(run, { name: "suggested", actorId, tableId: id }, now);
    return { ok: true, kind: "suggest", zh: outcome.zh, ticket: ticketFor(deps.secret, id, actorId, outcome.zh, now) };
  }

  const added = await store.append(
    run,
    id,
    line(actorId, text, { shown: outcome.shown, treatment: outcome.treatment, flag: outcome.flag, unhelped: !me.mouth }),
    outcome.meter,
    now,
  );
  if (!added) return { ok: false, error: "gone" };
  await note(run, { name: "said", actorId, tableId: id, detail: outcome.treatment }, now);

  const own = outcome.treatment === "own" ? 1 : 0;
  const helped = outcome.treatment === "suggested" ? 1 : 0;
  if (outcome.treatment === "filtered") {
    await note(run, { name: "flagged", actorId, tableId: id, detail: outcome.flag }, now);
    const strikes = await store.addStrike(run, actorId, now, STRIKE_WINDOW_MS);
    const after = afterFlag(rules, me.flagged + 1, strikes);
    await store.updateSeat(run, id, actorId, { flagged: 1, ...(after.split ? { shadowSeq: added.seq } : {}) });
    if (after.split) await note(run, { name: "split", actorId, tableId: id }, now);
    if (after.suspendMs) {
      await store.suspend(run, actorId, now + after.suspendMs, now);
      await note(run, { name: "suspended", actorId, tableId: id }, now);
    }
  } else {
    await store.updateSeat(run, id, actorId, { own, helped, points: outcome.points, ...(own ? { misses: 0 } : {}) });
    if (own || helped) await store.addTotals(run, actorId, { own, helped }, now);
  }

  // The table reached its goal with this line: everybody still sitting gets the bonus, once.
  const goal = outcome.meter > 0 && added.meter >= rules.game.goal && added.meter - outcome.meter < rules.game.goal;
  if (goal) {
    await store.bonus(run, id, rules.game.goalBonus);
    for (const seat of [me, ...others]) await store.addTotals(run, seat.actorId, { goals: 1 }, now);
    await note(run, { name: "goal", tableId: id }, now);
  }

  if (heidiAnswers && topic && outcome.treatment !== "filtered") {
    const recent = (await store.lastMessages(run, id, 6)).map((m) => ({ heidi: m.authorId === HEIDI, text: m.body }));
    const label = topic.kind === "scene" ? topic.id.replaceAll("-", " ") : topic.text;
    const reply = (await deps.heidi(label, recent)) ?? heardLine(topic, deps.scenes, deps.fallbackScene, seed);
    if (reply) await store.append(run, id, line(HEIDI, reply, { treatment: "own" }), 0, now);
  }
  return { ok: true, kind: "sent", nudge: outcome.nudge, goal };
}

// -------------------------------------------------- filters, leaving, reports

export async function setFilters(
  deps: Deps,
  rules: Rulebook,
  id: string,
  actorId: string,
  to: { mouth?: unknown; ears?: unknown },
  now: number,
): Promise<{ ok: true } | { ok: false; error: "locked" | "bad" }> {
  const mouth = typeof to.mouth === "boolean" ? to.mouth : undefined;
  const ears = typeof to.ears === "boolean" ? to.ears : undefined;
  if (mouth === undefined && ears === undefined) return { ok: false, error: "bad" };
  // The ears are screening, so the rulebook may forbid switching them off; the mouth is help, and always the person's own.
  if (ears === false && !rules.safety.allowUnfiltered) return { ok: false, error: "locked" };
  await store.setFilters(deps.run, id, actorId, { mouth, ears }, now);
  return { ok: true };
}

export async function leaveTable(deps: Deps, id: string, actorId: string, now: number): Promise<void> {
  const seat = (await store.seatsOf(deps.run, id)).find((s) => s.actorId === actorId);
  if (await store.leave(deps.run, id, actorId, now)) {
    await note(deps.run, { name: "left", actorId, tableId: id, n: (seat?.own ?? 0) + (seat?.helped ?? 0) }, now);
  }
}

export const REPORT_REASONS = ["insult", "sexual", "threat", "hate", "other"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

/** How many of the reported person's lines a report keeps. */
export const REPORT_LINES = 10;

/**
 * Somebody reports the person on seat `n`, blocks them, or both. A block
 * keeps the two apart at every future table; a report keeps that person's
 * last lines for whoever runs the product to read.
 */
export async function reportSeat(
  deps: Deps,
  id: string,
  actorId: string,
  given: { seat: unknown; reason?: unknown; block?: unknown },
  now: number,
): Promise<{ ok: true } | { ok: false; error: "gone" | "bad" }> {
  const { run } = deps;
  const seats = await store.seatsOf(run, id);
  if (!seats.some((s) => s.actorId === actorId)) return { ok: false, error: "gone" };
  const target = seats.find((s) => s.n === given.seat && s.actorId !== actorId);
  if (!target) return { ok: false, error: "bad" };
  const reason = (REPORT_REASONS as readonly unknown[]).includes(given.reason) ? (given.reason as ReportReason) : null;
  if (!reason && given.block !== true) return { ok: false, error: "bad" };
  if (reason) {
    const excerpt = (await store.lastMessages(run, id, REPORT_LINES, target.actorId)).map((m) => ({ body: m.body, flag: m.flag, at: new Date(m.createdAt).toISOString() }));
    await store.addReport(run, { tableId: id, reporterId: actorId, reportedId: target.actorId, reportedName: target.name, reason, excerpt }, now);
    await note(run, { name: "report", actorId, tableId: id, detail: reason }, now);
  }
  if (given.block === true) {
    await store.block(run, actorId, target.actorId, now);
    await note(run, { name: "block", actorId, tableId: id }, now);
  }
  return { ok: true };
}
