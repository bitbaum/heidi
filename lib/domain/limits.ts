import { clientIp, slidingWindow, toHeaders, type Limiter, type LimitResult, type LimitRule } from "@bitbaum/limitkit";
import { ACTIVE_COURSE } from "../course/registry.ts";
import { dbConfigured } from "../db/index.ts";
import { run } from "../db/run.ts";
import { hit, sweep, sweepDue } from "./limit-counter.ts";
import { CAP_DEFAULTS, caps } from "../config/caps.ts";
import { PASS_CHAT_MULTIPLIER } from "../config/payments.ts";
import type { Tier } from "../pay/tier.ts";

/**
 * How much of Heidi one stranger may use.
 *
 * `limitkit` deliberately ships no limit values — how many a route allows is
 * app semantics. So the numbers live here, with the reason each one is what it
 * is, because a limit with no stated reason gets "temporarily" raised.
 *
 * Every public endpoint had NO limit until this file existed, which was a real
 * hole rather than an oversight of style: two of them spend money on every
 * call, and both are reachable by anyone with curl.
 */

/**
 * A limit: its rule, and the in-memory window that counts callers nobody
 * knows. Which store counts a given request is `allow`'s decision, below.
 */
export type Limit = { rule: LimitRule; memory: Limiter };

function limit(rule: LimitRule): Limit {
  return { rule, memory: slidingWindow(rule) };
}

/**
 * The assistant. Each call spends from a shared free-tier budget that is the
 * same pool every other visitor draws on — so the ceiling protects other
 * learners, not the server.
 *
 * Generous on purpose: a real conversation is a dozen turns, and someone
 * working through a long WhatsApp thread should never meet this.
 */
export const chat = limit({ limit: 30, windowMs: 5 * 60_000 });

/**
 * THE DAILY ALLOWANCE: how many questions a day one person may ask. The
 * five-minute window above stops a flood; this is the budget. Chat and the
 * speaking judgements (`/api/speaking/take`) draw on ONE count, per person,
 * because they are the same spend: a model call from the shared pool.
 *
 * 100 turns is a long evening of practice and then some, so a learner who is
 * learning should not meet it; somebody who does is told so in their own
 * language, with the way on (`kind: "limit"` in the chat). A pass holder has
 * their own number (`HEIDI_CAP_PASS_DAILY`, `lib/config/caps.ts`, which has
 * every name and default): a pass is on its own route, and its number is what
 * that route can carry. A brought key does not draw on it at all: those calls
 * are paid on the learner's own account.
 *
 * Counted in Postgres for a signed-in person (`allow`), so a restart does not
 * give anybody a fresh day.
 */
export const FREE_TURNS_PER_DAY_DEFAULT = CAP_DEFAULTS.freeDaily;
const DAY_MS = 24 * 60 * 60_000;

/** The free daily allowance. Reads the old name too (`HEIDI_FREE_TURNS_PER_DAY`). */
export function freeTurnsPerDay(env: Record<string, string | undefined> = process.env): number {
  return caps(env).freeDaily;
}

const configured = caps();
/** Null when the deployment switched the daily allowance off. */
export const chatDaily: Limit | null = configured.freeDaily > 0 ? limit({ limit: configured.freeDaily, windowMs: DAY_MS }) : null;
export const chatDailyWithPass: Limit | null = configured.passDaily > 0 ? limit({ limit: configured.passDaily, windowMs: DAY_MS }) : null;
/** Heidi Max's day (`HEIDI_CAP_MAX_DAILY`, by default three times Plus's). */
export const chatDailyWithMax: Limit | null = configured.maxDaily > 0 ? limit({ limit: configured.maxDaily, windowMs: DAY_MS }) : null;

/** The day's allowance for a tier (`lib/pay/tier.ts`), from the one table in `caps.ts`. */
export function chatDailyFor(tier: Tier): Limit | null {
  return tier === "max" ? chatDailyWithMax : tier === "plus" ? chatDailyWithPass : chatDaily;
}

/**
 * Dictation clips a day for somebody without a pass (the server leg only; the
 * browser's own recogniser is free and never comes here). Null when none are
 * allowed.
 */
export const dictationDaily: Limit | null =
  configured.freeDictationDaily > 0 ? limit({ limit: configured.freeDictationDaily, windowMs: DAY_MS }) : null;

/**
 * Is this turn within the day's allowance. Counted per person across both
 * chat routes (one purpose), and not at all for a turn on the learner's own
 * key, which spends nothing of ours.
 */
export async function allowToday(
  request: Request,
  opts: { tier: Tier; ownKey: boolean; actorId?: string | null },
): Promise<SpentToday | null> {
  const of = chatDailyFor(opts.tier);
  if (!of || opts.ownKey) return null;
  const result = await allow(of, request, "chat-day", opts.actorId);
  return result.allowed ? null : { ...result, tier: opts.tier };
}

/** A day's allowance that is used up, and whose it was: a payer is not offered what they already hold. */
export type SpentToday = LimitResult & { tier?: Tier };

/** The header value for a spent day: a free one (the way on is a pass) or a paid plan's (nothing to sell). */
export const DAILY_FREE = "daily";
export const DAILY_PLAN = "daily-plan";

/**
 * The refusal when the day's allowance is spent. Its own header, so a client
 * can tell "come back tomorrow, or get a pass" from "give it a moment".
 */
export function dailyLimitReached(result: SpentToday): Response {
  const headers = new Headers(toHeaders(result));
  // Somebody who pays was shown «get a pass» at their own plan's limit (found 2026-12-31): told apart here.
  const paid = result.tier === "plus" || result.tier === "max";
  const limit = paid ? DAILY_PLAN : DAILY_FREE;
  headers.set(DAILY_LIMIT_HEADER, limit);
  return Response.json({ error: paid ? "Today's questions on this plan are used up." : "Today's free questions are used up.", limit, operator: false }, { status: 429, headers });
}

export const DAILY_LIMIT_HEADER = "x-heidi-limit";

/**
 * The connection probe. Tighter, because it makes a real outbound call per
 * request and takes an arbitrary key — which makes it the one endpoint here
 * that could be pointed at a vendor to test stolen credentials in bulk.
 * Nobody legitimately needs more than a few attempts to paste a key correctly.
 */
export const modelCheck = limit({ limit: 6, windowMs: 5 * 60_000 });

/**
 * «Heidis Rückblick» (`app/api/coach/route.ts`): one model call a learner
 * asked for. Two a day per caller is the outer bound for somebody without an
 * account, whose week is held in their own browser; an account is counted
 * per week in Postgres on top.
 */
export const coachReview = limit({ limit: 2, windowMs: DAY_MS });

/** A learning path drafted from what a learner needs (`app/api/paths/draft/route.ts`): one short model call per press; past it the rules draft. */
export const pathDraft = limit({ limit: 10, windowMs: DAY_MS });

/**
 * Conversations written for one learner (`app/api/made/scene/route.ts`), per
 * person and day, whatever they pay: nobody goes through twenty new
 * conversations in a day, and a script that asks for more is what this
 * stops. How many a free account gets is `FREE_SCENES` (`config/ai-allowances.ts`).
 */
export const sceneWrite = limit({ limit: 20, windowMs: DAY_MS });

/** Building the exercises of a conversation somebody already has (`app/api/made/run/route.ts`): no model, some work for our server. */
export const sceneRun = limit({ limit: 60, windowMs: 5 * 60_000 });

/**
 * Public phrase pages made (`/api/share`, SH07): per person, or per address
 * without an account. A learner shares a phrase now and then; a script
 * filling our address with pages is what this stops.
 */
export const sharePublish = limit({ limit: 10, windowMs: DAY_MS });

/**
 * Dictation that falls back to the server.
 *
 * The browser's own recogniser is free and local; this path is neither. It
 * uploads audio and pays a vendor per second of it, so it needs a tighter
 * ceiling than the chat — and unlike the chat, one abusive caller here costs
 * bandwidth as well as budget. Enough for a long conversation dictated a
 * sentence at a time; nowhere near enough to transcribe a podcast.
 */
export const dictation = limit({ limit: 20, windowMs: 5 * 60_000 });

/**
 * Lines read aloud by the server voice (`/api/speak`), for a device with no
 * German voice of its own. Each is a paid call at Google once the free tier
 * is spent; a learner pressing "read aloud" on every answer of a long chat is
 * well inside this, a script is not. Repeats are served from a cache and
 * still count here, so the limit is about the caller, not the bill.
 */
/** Each one mints a real invoice through the payee's wallet. */
export const payCheckout = limit({ limit: 6, windowMs: 10 * 60_000 });

/**
 * Redeeming a pass code. A code is 80 random bits and cannot be guessed, so
 * this is not what protects it: it is what keeps a script from making the
 * database look up hashes without end. A person types one code, perhaps
 * twice.
 */
export const passRedeem = limit({ limit: 10, windowMs: 10 * 60_000 });

/**
 * The backstop behind the guest teaser (`chat/guest.ts`): guest answers one
 * address may take in a day, whatever cookies it sends. A guest has two; a
 * class or a care home behind one address is why this is not two.
 */
export const guestPerAddress = limit({ limit: 40, windowMs: DAY_MS });

/**
 * The chat allowance of somebody holding a pass (`PASS_CHAT_MULTIPLIER` times
 * the open one). The one thing a pass changes.
 */
export const chatWithPass = limit({ limit: 30 * PASS_CHAT_MULTIPLIER, windowMs: 5 * 60_000 });

export const speak = limit({ limit: 40, windowMs: 5 * 60_000 });

/**
 * Sentences generated for a word somebody just kept.
 *
 * Higher than the chat limit because it is a much smaller call — about 174
 * tokens against 2,234 — and because it fires as a side effect of pressing
 * save, which a learner working through a long message does several times in a
 * row. Rationing it at chat rates would punish exactly the behaviour the
 * feature exists to encourage.
 */
export const example = limit({ limit: 60, windowMs: 5 * 60_000 });

/**
 * Making and joining study groups.
 *
 * Tight, because both write rows nobody asked for: a script could otherwise
 * fill the table with groups, or walk invite tokens looking for one that
 * resolves. Guessing a 192-bit token is not a strategy anyway, but a ceiling
 * turns "not a strategy" into "not worth attempting".
 *
 * Nowhere near what a person does — you make a study group about once.
 */
export const groupWrite = limit({ limit: 20, windowMs: 10 * 60_000 });

/**
 * Posting into a group.
 *
 * Looser than making one and tighter than the solo chat: every message may
 * wake Heidi, which spends from the same shared budget, and a group has
 * several people drawing on it at once.
 */
export const groupMessage = limit({ limit: 40, windowMs: 5 * 60_000 });

/**
 * Private conversations: creating, renaming, deleting.
 *
 * Keyed by ACTOR rather than by IP where the caller is signed in — an office
 * or a university shares one address, and rate-limiting a signed-in person by
 * their neighbours' traffic is a limit on the wrong thing.
 */
export const conversationWrite = limit({ limit: 40, windowMs: 10 * 60_000 });

/**
 * Posting into a private conversation.
 *
 * The same ceiling as the solo chat, because it is the same act — the only
 * difference is that the server now remembers it.
 */
export const conversationMessage = limit({ limit: 30, windowMs: 5 * 60_000 });

/**
 * The same, for somebody holding a pass. A pass holder is signed in, so this
 * is the route most of their turns take; it used to count them at the open
 * rate, and only `/api/chat` gave them what the pass page promises.
 */
export const conversationMessageWithPass = limit({ limit: 30 * PASS_CHAT_MULTIPLIER, windowMs: 5 * 60_000 });

/**
 * Proposing topics, opening rounds, saying you will come.
 *
 * The same shape of hole as `groupWrite` and the same ceiling: every one of
 * these writes a row nobody asked for, and a proposals board is a thing people
 * see, so a script filling it with rounds is defacement rather than cost. You
 * propose a topic roughly never; twenty in ten minutes is already generous.
 */
export const speakingWrite = limit({ limit: 20, windowMs: 10 * 60_000 });

/**
 * One comment on one spoken take.
 *
 * Chat rates, because it is a chat call: the same shared free-tier budget,
 * spent by the same person, on a text they typed themselves. The recording
 * never reaches this — only the sentence the learner confirmed — so it costs
 * no more than any other turn.
 */
export const speakingTake = limit({ limit: 30, windowMs: 5 * 60_000 });

/**
 * The dialect checker. Pure, local, costs nothing but CPU — so this is only
 * about not letting one client monopolise the box.
 */
export const dialectCheck = limit({ limit: 120, windowMs: 60_000 });

/** The key of a signed-in caller: the limit's purpose, the course, the account. */
export function actorKey(actorId: string, prefix: string): string {
  return `${prefix}:${ACTIVE_COURSE.id}:${actorId}`;
}

/**
 * Identify the caller.
 *
 * Behind Caddy the socket address is the proxy's, so `clientIp()` reads the
 * forwarded headers — which is also why this is a rate limit and not a
 * security boundary: a header can be forged. It exists to stop accidental and
 * casual abuse from spending a budget shared with everybody else.
 *
 * The key of everybody who is not signed in: the purpose and the address.
 */
export function callerKey(request: Request, prefix: string): string {
  return `${prefix}:${clientIp(request.headers) ?? "unknown"}`;
}

/**
 * WHO COUNTS WHERE, and why it is two stores.
 *
 * A SIGNED-IN caller is counted in Postgres, by account and course
 * (`limit-counter.ts`). The allowance is theirs: it does not reset when the
 * app is deployed, it is the same on their phone and their laptop, and it is
 * not shared with the forty other people behind one care home's address.
 *
 * AN ANONYMOUS caller is counted in memory, by address, as before. That is a
 * decision and not a leftover. The keys of anonymous traffic are addresses,
 * which strangers can mint without end, and a database write per request
 * from an address nobody knows is a way to make a small shared Postgres do
 * work on a stranger's behalf. Counted in memory, the worst a flood does is
 * evict an old bucket (limitkit's store is bounded). The cost is the known
 * one: an anonymous allowance starts again after a deploy. It exists to blunt
 * scripts, and a script gains one window by it.
 *
 * THE COST: one statement per limited request for a signed-in caller, none
 * for anybody else. Knowing that a caller is signed in is the session read
 * the route makes anyway (`auth()` reads it once per request); it is skipped
 * entirely when the request carries no session cookie, and it is itself
 * rationed per address, so a made-up cookie cannot be used to make the
 * database look up sessions without limit.
 *
 * IF THE DATABASE CANNOT ANSWER the caller is counted in memory under the
 * same key. A limit that fails open would make an outage the moment every
 * ceiling disappears; one that fails shut would turn it into a lock-out.
 */
export async function allow(of: Limit, request: Request, purpose: string, actorId?: string | null): Promise<LimitResult>;
/** For code that already knows the account and holds no request. */
export async function allow(of: Limit, request: null, purpose: string, actorId: string): Promise<LimitResult>;
export async function allow(of: Limit, request: Request | null, purpose: string, actorId?: string | null): Promise<LimitResult> {
  const account = actorId ?? (request ? await signedIn(request) : null);
  if (!account) return of.memory.check(request ? callerKey(request, purpose) : `${purpose}:unknown`);
  const key = actorKey(account, purpose);
  if (!dbConfigured()) return of.memory.check(key);
  try {
    const result = await hit(run, of.rule, key);
    if (sweepDue(swept, Date.now())) void sweep(run).catch(() => undefined);
    return result;
  } catch (error) {
    console.error("[limits] the counter could not be reached; counting in memory", { purpose, error: (error as Error).name });
    return of.memory.check(key);
  }
}

/** When this process last swept old counters (`sweepDue`). */
const swept = { last: 0 };

/** Session lookups one address may cause: far above any honest use, far below a flood. */
const sessionLookups = limit({ limit: 300, windowMs: 5 * 60_000 });

const SESSION_COOKIE = /session_token=/;

/** The account behind a request, or null: no cookie, no accounts, or no session. */
export async function signedIn(request: Request): Promise<string | null> {
  if (!dbConfigured() || !SESSION_COOKIE.test(request.headers.get("cookie") ?? "")) return null;
  if (!sessionLookups.memory.check(callerKey(request, "session")).allowed) return null;
  try {
    const { auth, authEnabled } = await import("../auth/index.ts");
    return authEnabled ? ((await auth())?.actorId ?? null) : null;
  } catch {
    return null;
  }
}

export function tooMany(result: LimitResult): Response {
  return Response.json(
    { error: "Too many requests. Give it a moment.", operator: false },
    { status: 429, headers: toHeaders(result) },
  );
}

/**
 * Progress sync. A device pushes a few seconds after practice and pulls every
 * few minutes; this is room for several devices at once and nothing more.
 */
export const progressSync = limit({ limit: 60, windowMs: 5 * 60_000 });

/**
 * Saving the site language. One write per click in a language menu — nobody
 * changes language thirty times in ten minutes on purpose.
 */
export const preferenceWrite = limit({ limit: 30, windowMs: 10 * 60_000 });

/**
 * Following a channel. One follow resolves a handle against YouTube and reads
 * a feed — two outside requests on our behalf — so it is rationed per person
 * like every signed-in write. Twenty in ten minutes is a whole afternoon of
 * curating; a script hits it in a second.
 */
export const channelWrite = limit({ limit: 20, windowMs: 10 * 60_000 });

/**
 * Fetching or pasting a video's transcript. A fetch is two requests to
 * YouTube; a paste is a few kilobytes written once per video. Shared by the
 * people following the channel, so one person doing it is enough for all.
 */
export const videoTranscript = limit({ limit: 20, windowMs: 10 * 60_000 });

/**
 * Writing the questions for a video SPENDS A MODEL CALL from the shared free
 * pool — the same pool the chat draws on. It happens once per video for
 * everybody who follows the channel, on the first learner's request, so the
 * ceiling is low on purpose: ten new videos in ten minutes is not a person
 * learning, it is a loop.
 */
export const videoQuestions = limit({ limit: 10, windowMs: 10 * 60_000 });

/** Turning notifications on or off in a browser. A handful per device. */
export const pushWrite = limit({ limit: 20, windowMs: 10 * 60_000 });

/**
 * A thumb under an answer.
 *
 * Chat rates, keyed by caller: it writes one small row per press and needs no
 * account, like the chat it sits under. Thirty in five minutes is somebody
 * rating every answer of a long conversation; a script hits it in a second.
 */
export const chatFeedback = limit({ limit: 30, windowMs: 5 * 60_000 });

/**
 * Anonymous totals (`/api/usage`): one count per question answered, per run
 * started or finished. A fast learner answers a question every few seconds;
 * 240 in five minutes is far above that and far below a script.
 */
export const usage = limit({ limit: 240, windowMs: 5 * 60_000 });

/**
 * Funnel steps (`/api/funnel`): a browser sends each of five steps at most
 * once per tab session. 30 in five minutes per address leaves room for a
 * household or an office behind one address, and none for a script.
 */
export const funnel = limit({ limit: 30, windowMs: 5 * 60_000 });

/**
 * A native speaker's verdicts (`/api/review`): one small row per line read,
 * no account. A scene has about twenty lines and a careful reader takes a
 * few seconds on each; 200 in five minutes is several scenes at a run.
 */
export const lineReview = limit({ limit: 200, windowMs: 5 * 60_000 });

/**
 * A native speaker's recordings (`/api/review/recording`): one upload of a
 * few seconds per line said, or one taken back. A scene is about twenty
 * lines; sixty in five minutes is three scenes said without a pause, and
 * each is at most 400 kB.
 */
export const lineRecording = limit({ limit: 60, windowMs: 5 * 60_000 });

/**
 * A pilot asked for on a sector page: a person filling in a form. Five in an
 * hour is a team asking for several sectors; more is not a person.
 */
export const orgRequest = limit({ limit: 5, windowMs: 60 * 60_000 });

/** The confirmation of a pilot request, per address it goes to: the form must not fill somebody else's inbox. */
export const pilotMail = limit({ limit: 2, windowMs: 24 * 60 * 60_000 });

/**
 * Content-Security-Policy reports (`app/api/csp-report`). A page that breaks
 * the policy reports on every load, so a reader browsing a broken page sends
 * a few a minute; the sink keeps one row per kind, so more say nothing new.
 */
export const cspReport = limit({ limit: 30, windowMs: 5 * 60_000 });

/**
 * What an own key has spent (`app/api/model/own-spend`). Settings asks once
 * when it opens; each call is one ledger read. It takes any key, so without a
 * ceiling it was a free database query per request for anybody.
 */
export const ownSpend = limit({ limit: 30, windowMs: 5 * 60_000 });
/** Owner mails and invitations: a handful an hour is plenty, and nobody floods the owner's mailbox. */
export const accessGrant = limit({ limit: 5, windowMs: 60 * 60_000 });
/**
 * One-to-one outreach from the growth screen, each mail read and sent by a
 * person. Twenty a day is more than anybody writes by hand; more would be
 * bulk, which Swiss law does not allow without consent (BAKOM).
 */
export const outreach = limit({ limit: 20, windowMs: DAY_MS });

/**
 * Heidi listening to a podcast's opening minutes herself. Audio seconds on
 * the shared speech tier, once per episode for everybody who follows the
 * show — six in ten minutes is a person opening episodes, not a loop.
 */
export const episodeTranscribe = limit({ limit: 6, windowMs: 10 * 60_000 });

/**
 * "Tell me when this language is ready" (`/api/languages/interest`).
 *
 * Open to anyone and it writes a row with an address somebody typed, so it is
 * tight: a person asks for one to five languages once; a script filling the
 * list with other people's addresses is the thing to stop.
 */
export const languageInterest = limit({ limit: 6, windowMs: 10 * 60_000 });

/**
 * "Coming soon, get notified" on /plans (`/api/plans/notify`). Open to anyone
 * and it writes a row with an address somebody typed, so it is as tight as
 * the language list: once is what a person needs.
 */
export const passNotify = limit({ limit: 6, windowMs: 10 * 60_000 });

/**
 * Making a challenge or a live room (`/api/play/*`). Each writes a row nobody
 * has played yet, open to anyone without an account. A teacher makes one room
 * a lesson and a learner a challenge or two after a sitting; ten in ten
 * minutes is both with room to spare, and a script filling the tables hits it
 * at once.
 */
export const playCreate = limit({ limit: 10, windowMs: 10 * 60_000 });

/**
 * Joining a room, or handing in a challenge. Keyed by address like every
 * anonymous limit, and a class or a care home shares one address: fifty
 * people joining one room from the same Wi-Fi must all get in, so this sits
 * above a full room (50) and a second one. It is also what makes walking the
 * million six-digit codes pointless: 120 tries in ten minutes find a live room
 * about never.
 */
export const playJoin = limit({ limit: 120, windowMs: 10 * 60_000 });

/**
 * Asking for a table at the Stammtisch (`/api/stammtisch/tables`). Each one
 * may open a table and, for a topic of somebody's own, costs Heidi a read.
 * Somebody hopping tables asks a handful of times an evening.
 */
export const stammtischEnter = limit({ limit: 20, windowMs: 10 * 60_000 });

/**
 * Saying something at a table. A fast typist in a lively chat sends a line
 * every few seconds; this is above that and far below a script. The day's
 * allowance (`stammtisch/unlock.ts`) is the budget; this only stops a flood.
 */
export const stammtischSay = limit({ limit: 40, windowMs: 60_000 });

/**
 * Reading the language exchange: the partner list and an open conversation,
 * which asks for new lines every four seconds (15 a minute a tab). Far above
 * that, so somebody with a few tabs open never meets it, and far below a
 * script walking the list: each read of the list runs the reach rules over
 * its candidates (`exchange/store.ts`, `CANDIDATES_MAX`).
 */
export const exchangeRead = limit({ limit: 240, windowMs: 60_000 });

/**
 * One partner call (`exchange/call.ts`): each side asks every 1.5 seconds (40
 * a minute) and sends a burst of network candidates while connecting. Room
 * for both and a reconnect, far below a script.
 */
export const exchangeCall = limit({ limit: 300, windowMs: 60_000 });

/** Switching a filter, leaving, reporting, blocking, saying one is an adult. */
export const stammtischWrite = limit({ limit: 60, windowMs: 10 * 60_000 });
