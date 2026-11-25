import { clientIp, slidingWindow, toHeaders, type LimitResult } from "@bitbaum/limitkit";
import { PASS_CHAT_MULTIPLIER } from "../config/payments.ts";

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
 * The assistant. Each call spends from a shared free-tier budget that is the
 * same pool every other visitor draws on — so the ceiling protects other
 * learners, not the server.
 *
 * Generous on purpose: a real conversation is a dozen turns, and someone
 * working through a long WhatsApp thread should never meet this.
 */
export const chat = slidingWindow({ limit: 30, windowMs: 5 * 60_000 });

/**
 * The connection probe. Tighter, because it makes a real outbound call per
 * request and takes an arbitrary key — which makes it the one endpoint here
 * that could be pointed at a vendor to test stolen credentials in bulk.
 * Nobody legitimately needs more than a few attempts to paste a key correctly.
 */
export const modelCheck = slidingWindow({ limit: 6, windowMs: 5 * 60_000 });

/**
 * Dictation that falls back to the server.
 *
 * The browser's own recogniser is free and local; this path is neither. It
 * uploads audio and pays a vendor per second of it, so it needs a tighter
 * ceiling than the chat — and unlike the chat, one abusive caller here costs
 * bandwidth as well as budget. Enough for a long conversation dictated a
 * sentence at a time; nowhere near enough to transcribe a podcast.
 */
export const dictation = slidingWindow({ limit: 20, windowMs: 5 * 60_000 });

/**
 * Lines read aloud by the server voice (`/api/speak`), for a device with no
 * German voice of its own. Each is a paid call at Google once the free tier
 * is spent; a learner pressing "read aloud" on every answer of a long chat is
 * well inside this, a script is not. Repeats are served from a cache and
 * still count here, so the limit is about the caller, not the bill.
 */
/** Each one mints a real invoice through the payee's wallet. */
export const payCheckout = slidingWindow({ limit: 6, windowMs: 10 * 60_000 });

/**
 * The chat allowance of somebody holding a pass (`PASS_CHAT_MULTIPLIER` times
 * the open one). The one thing a pass changes.
 */
export const chatWithPass = slidingWindow({ limit: 30 * PASS_CHAT_MULTIPLIER, windowMs: 5 * 60_000 });

export const speak = slidingWindow({ limit: 40, windowMs: 5 * 60_000 });

/**
 * Sentences generated for a word somebody just kept.
 *
 * Higher than the chat limit because it is a much smaller call — about 174
 * tokens against 2,234 — and because it fires as a side effect of pressing
 * save, which a learner working through a long message does several times in a
 * row. Rationing it at chat rates would punish exactly the behaviour the
 * feature exists to encourage.
 */
export const example = slidingWindow({ limit: 60, windowMs: 5 * 60_000 });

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
export const groupWrite = slidingWindow({ limit: 20, windowMs: 10 * 60_000 });

/**
 * Posting into a group.
 *
 * Looser than making one and tighter than the solo chat: every message may
 * wake Heidi, which spends from the same shared budget, and a group has
 * several people drawing on it at once.
 */
export const groupMessage = slidingWindow({ limit: 40, windowMs: 5 * 60_000 });

/**
 * Private conversations: creating, renaming, deleting.
 *
 * Keyed by ACTOR rather than by IP where the caller is signed in — an office
 * or a university shares one address, and rate-limiting a signed-in person by
 * their neighbours' traffic is a limit on the wrong thing.
 */
export const conversationWrite = slidingWindow({ limit: 40, windowMs: 10 * 60_000 });

/**
 * Posting into a private conversation.
 *
 * The same ceiling as the solo chat, because it is the same act — the only
 * difference is that the server now remembers it.
 */
export const conversationMessage = slidingWindow({ limit: 30, windowMs: 5 * 60_000 });

/**
 * Proposing topics, opening rounds, saying you will come.
 *
 * The same shape of hole as `groupWrite` and the same ceiling: every one of
 * these writes a row nobody asked for, and a proposals board is a thing people
 * see, so a script filling it with rounds is defacement rather than cost. You
 * propose a topic roughly never; twenty in ten minutes is already generous.
 */
export const speakingWrite = slidingWindow({ limit: 20, windowMs: 10 * 60_000 });

/**
 * One comment on one spoken take.
 *
 * Chat rates, because it is a chat call: the same shared free-tier budget,
 * spent by the same person, on a text they typed themselves. The recording
 * never reaches this — only the sentence the learner confirmed — so it costs
 * no more than any other turn.
 */
export const speakingTake = slidingWindow({ limit: 30, windowMs: 5 * 60_000 });

/**
 * The dialect checker. Pure, local, costs nothing but CPU — so this is only
 * about not letting one client monopolise the box.
 */
export const dialectCheck = slidingWindow({ limit: 120, windowMs: 60_000 });

/**
 * Identify the caller.
 *
 * Behind Caddy the socket address is the proxy's, so `clientIp()` reads the
 * forwarded headers — which is also why this is a rate limit and not a
 * security boundary: a header can be forged. It exists to stop accidental and
 * casual abuse from spending a budget shared with everybody else.
 */
/**
 * Identify a SIGNED-IN caller by who they are.
 *
 * `clientIp` is the right key for an anonymous route and the wrong one here:
 * everyone behind one office NAT shares an address, so an IP limit on a
 * signed-in feature rations a person by their colleagues' traffic.
 */
export function actorKey(actorId: string, prefix: string): string {
  return `${prefix}:actor:${actorId}`;
}

export function callerKey(request: Request, prefix: string): string {
  return `${prefix}:${clientIp(request.headers) ?? "unknown"}`;
}

/** A 429 that says how long to wait, in the shape every client already reads. */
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
export const progressSync = slidingWindow({ limit: 60, windowMs: 5 * 60_000 });

/**
 * Saving the site language. One write per click in a language menu — nobody
 * changes language thirty times in ten minutes on purpose.
 */
export const preferenceWrite = slidingWindow({ limit: 30, windowMs: 10 * 60_000 });

/**
 * Following a channel. One follow resolves a handle against YouTube and reads
 * a feed — two outside requests on our behalf — so it is rationed per person
 * like every signed-in write. Twenty in ten minutes is a whole afternoon of
 * curating; a script hits it in a second.
 */
export const channelWrite = slidingWindow({ limit: 20, windowMs: 10 * 60_000 });

/**
 * Fetching or pasting a video's transcript. A fetch is two requests to
 * YouTube; a paste is a few kilobytes written once per video. Shared by the
 * people following the channel, so one person doing it is enough for all.
 */
export const videoTranscript = slidingWindow({ limit: 20, windowMs: 10 * 60_000 });

/**
 * Writing the questions for a video SPENDS A MODEL CALL from the shared free
 * pool — the same pool the chat draws on. It happens once per video for
 * everybody who follows the channel, on the first learner's request, so the
 * ceiling is low on purpose: ten new videos in ten minutes is not a person
 * learning, it is a loop.
 */
export const videoQuestions = slidingWindow({ limit: 10, windowMs: 10 * 60_000 });

/** Turning notifications on or off in a browser. A handful per device. */
export const pushWrite = slidingWindow({ limit: 20, windowMs: 10 * 60_000 });

/**
 * A thumb under an answer.
 *
 * Chat rates, keyed by caller: it writes one small row per press and needs no
 * account, like the chat it sits under. Thirty in five minutes is somebody
 * rating every answer of a long conversation; a script hits it in a second.
 */
export const chatFeedback = slidingWindow({ limit: 30, windowMs: 5 * 60_000 });

/**
 * Heidi listening to a podcast's opening minutes herself. Audio seconds on
 * the shared speech tier, once per episode for everybody who follows the
 * show — six in ten minutes is a person opening episodes, not a loop.
 */
export const episodeTranscribe = slidingWindow({ limit: 6, windowMs: 10 * 60_000 });

/**
 * "Tell me when this language is ready" (`/api/languages/interest`).
 *
 * Open to anyone and it writes a row with an address somebody typed, so it is
 * tight: a person asks for one to five languages once; a script filling the
 * list with other people's addresses is the thing to stop.
 */
export const languageInterest = slidingWindow({ limit: 6, windowMs: 10 * 60_000 });
