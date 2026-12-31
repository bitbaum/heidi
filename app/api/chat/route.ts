import { readIntent } from "../../../lib/domain/chat/intent.ts";
import { activeRoleplay } from "../../../lib/domain/chat/roleplay.ts";
import { llmHealth } from "../../../lib/domain/model/chain.ts";
import { sseResponse } from "@bitbaum/ai-kit/sse";
import type { StreamEvent } from "../../../lib/domain/chat/events.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../../../lib/i18n/locales.ts";
import { soloThread } from "../../../lib/domain/chat/thread.ts";
import { answerOrRecall } from "../../../lib/domain/chat/starter-answers.ts";
import { HEIDI_ID, LEARNER_ID, type Answer, type ChatMessage } from "../../../lib/domain/chat/types.ts";
import { redact } from "../../../lib/domain/model/byok.ts";
import { decodeAnswer, readAnswerTask } from "../../../lib/domain/chat/answer.ts";
import { MAX_IMAGES, readImage } from "../../../lib/domain/chat/image.ts";
import { DAILY_LIMIT_HEADER, allow, allowToday, chat as chatLimit, chatWithPass, dailyLimitReached, guestPerAddress, signedIn, tooMany } from "../../../lib/domain/limits.ts";
import {
  countingTokens,
  guestLimitReached,
  memoryGuestStore,
  postgresGuestStore,
  takeGuestTurn,
  withGuest,
  type GuestStore,
  type GuestTurn,
} from "../../../lib/domain/chat/guest.ts";
import { dbConfigured } from "../../../lib/db/index.ts";
import { run } from "../../../lib/db/run.ts";
import { callerPassHolder } from "../../../lib/pay/service.ts";
import { metered, ownKeyServes, type Who } from "../../../lib/domain/spend/gate.ts";
import { teaserPaused } from "../../../lib/domain/spend/teaser.ts";
import { reportServerError } from "../../../lib/domain/errors/report.ts";
import { inRequestCourse } from "../../../lib/variety/request-pack.ts";
import { routeCourse } from "../../../lib/course/route.ts";
import { noteActivity } from "../../../lib/domain/metrics/activity.ts";
import { withShareSeal } from "../../../lib/domain/share/seal.ts";

// Relative `.ts` imports, not the `@/*` alias: node's test runner exercises
// this handler directly, and the alias only resolves inside Next's build. Same
// reason as `app/api/check/route.ts`, and the reason the guards below can be
// asserted at all.

export const dynamic = "force-dynamic";

/** Long enough for a pasted conversation, short enough that nobody pastes a novel. */
const MAX_INPUT = 2000;
/** Enough context for a follow-up; beyond this the oldest turns stop earning their tokens. */
const MAX_HISTORY = 20;

/** Guests are counted in Postgres; without a database, in this process until it restarts. */
const guestMemory = memoryGuestStore();
function guestStore(): GuestStore {
  return dbConfigured() ? postgresGuestStore(run) : guestMemory;
}

/**
 * A guest's turn, counted: its tokens are added when it brings an answer,
 * and the turn is given back when it does not (a failed turn must not use up
 * one of a guest's two answers). Anybody else's turn just runs.
 */
async function asGuest<T extends { result: { status: string } }>(turn: GuestTurn, store: GuestStore, work: () => Promise<T>): Promise<T> {
  if (turn.kind !== "taken") return work();
  let answered = false;
  try {
    const { result, tokens } = await countingTokens(work);
    answered = result.result.status === "answered";
    if (answered) await store.spend(turn.id, tokens).catch(() => undefined);
    return result;
  } finally {
    if (!answered) await (turn.scene ? store.refundScene(turn.id) : store.refund(turn.id)).catch(() => undefined);
  }
}

function bad(error: string, status: number, operator = false) {
  return Response.json({ error, operator }, { status });
}

/** Trust nothing from the client: ids, authors and timestamps are all rebuilt here. */
export function sanitise(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(-MAX_HISTORY)
    .map((m, i) => {
      if (typeof m !== "object" || m === null) return null;
      const v = m as Record<string, unknown>;
      const body = typeof v.body === "string" ? v.body.slice(0, MAX_INPUT) : "";
      if (!body) return null;
      // Only two authors exist today, and a client cannot invent a third.
      const authorId = v.authorId === HEIDI_ID ? HEIDI_ID : LEARNER_ID;
      const createdAt =
        typeof v.createdAt === "string" && !Number.isNaN(Date.parse(v.createdAt))
          ? v.createdAt
          : new Date(Date.now() - (MAX_HISTORY - i) * 1000).toISOString();
      // Heidi's sendable line, so the model remembers what she actually wrote.
      // Context only: nothing here is shown, stored or trusted as an answer.
      const dialect = authorId === HEIDI_ID && typeof v.dialect === "string" ? v.dialect.slice(0, MAX_INPUT) : "";
      const translated = authorId === HEIDI_ID && v.intent === "translate";
      const task = authorId === HEIDI_ID ? readAnswerTask(v.task) : undefined;
      const answer = dialect || translated || task ? decodeAnswer({ text: body, dialect, ...(task ? { task } : {}), ...(translated ? { intent: "translate" } : {}) }) : null;
      return { id: `h${i}`, authorId, body, createdAt, ...(answer ? { answer } : {}) } satisfies ChatMessage;
    })
    .filter((m): m is ChatMessage => m !== null);
}

/**
 * The turn runs in the request's course (A06): its pack is the one every
 * `packInScope()` below reads, across the model's awaits (`request-pack.ts`).
 * With `HEIDI_MULTI_COURSE` off that is the deployment's own, as before.
 */
export async function POST(request: Request) {
  return inRequestCourse(request, () => answerTurn(request));
}

async function answerTurn(request: Request) {
  // Before the body is even read: each call spends from a free-tier budget
  // shared with every other visitor, so the ceiling protects them, not us.
  // A pass triples the allowance, and its holder's turn tries the pass model
  // first (`lib/domain/model/pass-model.ts`). Looked up only for a request
  // that carries a session, so nothing is added to an anonymous one.
  const holder = await callerPassHolder(request).catch(() => null);
  const tier = holder?.tier ?? "free";
  const pass = tier !== "free";
  const allowed = await allow(pass ? chatWithPass : chatLimit, request, "chat");
  if (!allowed.allowed) return tooMany(allowed);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return bad("Could not read that request.", 400);
  }

  const { input, history, locale, byok, images, stream, intent, prefer, learner, level, correctionStyle, converse, explain } = (body ?? {}) as {
    explain?: unknown;
    level?: unknown;
    correctionStyle?: unknown;
    converse?: unknown;
    learner?: unknown;
    intent?: unknown;
    prefer?: unknown;
    input?: unknown;
    history?: unknown;
    locale?: unknown;
    byok?: unknown;
    images?: unknown;
    stream?: unknown;
  };

  const text = typeof input === "string" ? input.trim() : "";
  if (!text) return bad("Give Heidi something to work with.", 400);
  if (text.length > MAX_INPUT) return bad(`That is longer than ${MAX_INPUT} characters.`, 400);

  const reader: Locale = typeof locale === "string" && isLocale(locale) ? locale : DEFAULT_LOCALE;

  // The day's allowance of free turns (`allowToday`). Here, after the body,
  // because whether a turn draws on it depends on the key it brings.
  // Exempt only when the key will really be used (`ownKeyServes`): a well-formed key with no room is an ordinary turn.
  const ownKey = await ownKeyServes(byok, "chat");
  const spent = await allowToday(request, { tier, ownKey });
  if (spent) return dailyLimitReached(spent);

  /**
   * Pictures are VALIDATED here and routed downstream. They are no longer
   * REFUSED here.
   *
   * This route used to answer 400 "Reading a picture needs your own model" for
   * any attachment without a brought key, and `byok.ts` stated as fact that
   * "the free chain has no model that can read a picture". Neither was true of
   * free models — `google/gemma-4-26b-a4b-it:free` was already in the chain
   * this app installs, and loki probed it live on 2026-08-13 reading an image
   * correctly. It was true of a CHAIN with no vision routing, which is a
   * different thing and was fixable in one place.
   *
   * ai-kit 1.11 routes on it, so whether a picture can be read is decided by
   * the chain rather than asserted by this route. If nothing reachable can
   * see, `respondInThread` says `blind` and the reader is told the one thing
   * that helps. Guessing that here, from the presence of a key, would be a
   * second opinion about a question the chain can answer for itself.
   */
  const pictures: string[] = [];
  for (const candidate of Array.isArray(images) ? images.slice(0, MAX_IMAGES) : []) {
    const checked = readImage(candidate);
    if (!checked.ok) return bad(`That image could not be used: ${checked.reason}`, 400);
    pictures.push(checked.dataUrl);
  }

  /*
    THE GUEST TEASER (`lib/domain/chat/guest.ts`): without an account, two
    answers and one role play to its end, then the chat asks for a free account. Taken here, after every
    check that could refuse the turn for another reason, so a refused turn
    never uses one up. A brought key spends nothing of ours and is not a
    guest turn.
  */
  const messages: ChatMessage[] = [
    ...sanitise(history),
    { id: "now", authorId: LEARNER_ID, body: text, createdAt: new Date().toISOString() },
  ];
  const guests = guestStore();
  const account = holder?.actorId ?? (await signedIn(request).catch(() => null));
  // The day's teaser ceiling (`spend/teaser.ts`), before a guest's turn is taken, so a paused turn uses none up.
  const paused = await teaserPaused({ tier, ownKey, signedIn: Boolean(account) }, "chat");
  if (paused) return paused;
  const guest = await takeGuestTurn(request, guests, {
    signedIn: Boolean(account),
    ownKey,
    admit: async () => (await allow(guestPerAddress, request, "chat-guest")).allowed,
    // One role play goes to its end without an account; a translation is never a scene.
    scene: readIntent(intent) === "talk" ? (activeRoleplay(messages)?.phase ?? null) : null,
  });
  if (guest.kind === "full") return guestLimitReached();
  const secure = new URL(request.url).protocol === "https:";
  // An answer that could become a share page carries the server's seal on it (`share/seal.ts`).
  const course = routeCourse(request).id;
  const sealed = <A extends Answer>(answer: A): A => withShareSeal(answer, text, course);

  const turn = {
    thread: soloThread(new Date(messages[0].createdAt)),
    messages,
    locale: reader,
    byok,
    pictures,
    // Translate or talk, and the free model the reader picked: both checked
    // downstream (`intent.ts`, `preferred`), so nothing here trusts them.
    intent,
    prefer,
    // A few lines of the profile, from a learner who switched that on; checked downstream (`learner.ts`).
    learner,
    // The learner's level, checked downstream (`level.ts`): replies are pitched at it.
    level,
    // How the learner wants to be corrected, checked downstream (`profile/preferences.ts`).
    correctionStyle,
    // The language the learner asked to be explained to in, checked downstream (`explain.ts`).
    explain,
    // «Talk with Heidi»: only `true` counts, and only on a talk turn (`respond.ts`).
    converse,
    health: llmHealth,
    signal: request.signal,
  };

  /**
   * THE FRANC METER (`lib/domain/spend/gate.ts`). A paying person's turn may
   * walk a billed link (the pass or Max model). The most the turn can cost is
   * held first; when the last thirty days have no room for it, the turn runs
   * on the free route instead (`served` is then `free`) and the answer carries
   * `meter`, which the screen turns into a sentence: used up, from when there
   * is room again, and the two ways on (Max, a key of one's own). A turn that
   * bills nothing (free, a brought key, no billed link) is not counted.
   */
  // `actorId` and `guestId` also name whose use this is (`spend/usage.ts`); a free account's turn is never held.
  const who: Who = { actorId: account, tier: tier === "max" || tier === "plus" ? tier : "free", ownKey, byok, guestId: guest.kind === "taken" ? guest.id : null };
  // A signed-in person's day in the chat (`metrics/activity.ts`); a guest has no row. Never awaited.
  noteActivity(account, "chat", course);

  /**
   * The same turn, reported as it happens.
   *
   * ONE route rather than two, because everything above this line — the rate
   * limit, the input ceiling, the picture checks, the history rebuild — is
   * identical and is the part that must not diverge. Only the shape of the
   * reply differs, and it differs at the last possible moment.
   *
   * What goes over the wire is a tagged union, not raw tokens: `text` events
   * carry the explanation so far, and exactly one terminal event says how it
   * ended. A stream that just stopped would be indistinguishable from a vendor
   * dying mid-sentence, which is the failure this is most likely to hit.
   */
  if (stream === true) {
    return withGuest(sseResponse<StreamEvent>(
      async (emit) => {
        const { result, meter } = await asGuest(guest, guests, () => metered(who, "chat", (served, own) =>
          answerOrRecall({
            ...turn,
            pass: served,
            // The key only while it is inside the reader's own limit (`spend/own-key.ts`).
            byok: own,
            // Deltas are dropped once empty: the model writes `mode` before
            // `text`, so the first few events would otherwise be "" and the
            // reader would see the thinking dots replaced by nothing.
            onText: (soFar) => {
              if (soFar) emit({ type: "text", text: soFar });
            },
          }),
        ));

        if (result.status === "unconfigured") emit({ type: "error", kind: "unconfigured" });
        else if (result.status === "blind") emit({ type: "error", kind: "blind" });
        // A translation in the wrong language twice (`translate-guard.ts`): nothing was streamed, nothing is shown.
        else if (result.status === "untranslated") emit({ type: "error", kind: "untranslated" });
        else if (result.status === "crowded") emit({ type: "error", kind: "crowded", ...(result.retryAt ? { retryAt: result.retryAt } : {}) });
        else if (result.status === "silent") emit({ type: "silent" });
        else emit({ type: "answer", answer: sealed(meter ? { ...result.answer, meter } : result.answer) });
      },
      {
        signal: request.signal,
        // Without this a job that throws closes a 200 having said nothing, and
        // the client cannot tell that from an answer that never came.
        onError: (error) => {
          if (!request.signal.aborted) {
            console.error("[heidi/chat:stream]", redact(error instanceof Error ? error.message : String(error)));
            void reportServerError("/api/chat", error);
          }
          return { type: "error", kind: "failed" };
        },
      },
    ), guest, secure);
  }

  try {
    const { result, meter } = await asGuest(guest, guests, () => metered(who, "chat", (served, own) => answerOrRecall({ ...turn, pass: served, byok: own })));

    if (result.status === "unconfigured") {
      // The honest answer, not a crash and not a fake one. The deterministic
      // half of Heidi — the dialect check — still works without a key; this
      // half cannot.
      return bad("Heidi's language model is not configured on this deployment yet.", 503, true);
    }

    if (result.status === "blind") {
      // 415 Unsupported Media Type, and the status is the whole signal: the
      // client keys its sentence on the STATUS and never on a flag in the body
      // (see `errorFor` in transports.ts, and the incident that taught it).
      // 503 would say "Heidi is unconfigured", which is false — everything
      // except reading pictures works.
      return bad("No model within reach can read a picture right now.", 415, true);
    }

    if (result.status === "untranslated") {
      // 422, and the status is the signal (`errorFor` in transports.ts): the
      // translation came back in the wrong language twice and is not shown.
      return bad("The translation came back in the wrong language. Try again.", 422, true);
    }

    if (result.status === "crowded") {
      // 429 with its own header value (`errorFor`): the free models are taken, nobody did anything wrong.
      // `Retry-After` when a vendor said when it is back: the page says the time instead of "later".
      const wait = result.retryAt ? Math.max(1, Math.ceil((result.retryAt - Date.now()) / 1000)) : null;
      return Response.json(
        { error: "The free answers are all taken at the moment. Try again later." },
        { status: 429, headers: { [DAILY_LIMIT_HEADER]: "crowded", ...(wait ? { "Retry-After": String(wait) } : {}) } },
      );
    }

    if (result.status === "silent") {
      // Cannot happen in a two-party thread, but a silent turn is a normal
      // outcome in the group case this model is built for — so it is handled
      // rather than assumed away.
      return Response.json({ skipped: true, reason: result.reason });
    }

    return withGuest(Response.json(sealed(meter ? { ...result.answer, meter } : result.answer)), guest, secure);
  } catch (error) {
    if (request.signal.aborted) return bad("Cancelled.", 499);
    // redact(): a vendor error can echo the request, and the request carried
    // somebody's credential. A key must never reach a log line.
    console.error("[heidi/chat]", redact(error instanceof Error ? error.message : String(error)));
    void reportServerError("/api/chat", error);
    return bad("Heidi could not answer that just now. Try again in a moment.", 502, true);
  }
}
