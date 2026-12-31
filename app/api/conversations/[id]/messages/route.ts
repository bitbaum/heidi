import { requireActor } from "../../../../../lib/domain/actor.ts";
import { checkBody, mayAppend, mayWrite, retryTarget } from "../../../../../lib/domain/conversations/rules.ts";
import {
  appendMessage,
  asSoloMessages,
  asSoloStored,
  conversationById,
  countMessages,
  messagesIn,
  setConversationLocale,
} from "../../../../../lib/domain/conversations/store.ts";
import { soloThread } from "../../../../../lib/domain/chat/thread.ts";
import { answerOrRecall } from "../../../../../lib/domain/chat/starter-answers.ts";
import { MAX_IMAGES, readImage } from "../../../../../lib/domain/chat/image.ts";
import { HEIDI_ID } from "../../../../../lib/domain/chat/types.ts";
import { readByok, redact } from "../../../../../lib/domain/model/byok.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../../../../../lib/i18n/locales.ts";
import { teaserPaused } from "../../../../../lib/domain/spend/teaser.ts";
import { allow, allowToday, conversationMessage, conversationMessageWithPass, dailyLimitReached, tooMany } from "../../../../../lib/domain/limits.ts";
import { reportServerError } from "../../../../../lib/domain/errors/report.ts";
import { UUID } from "../../../../../lib/http/ids.ts";
import { tierOf } from "../../../../../lib/pay/tier.ts";
import { metered, ownKeyServes } from "../../../../../lib/domain/spend/gate.ts";
import { inRequestCourse } from "../../../../../lib/variety/request-pack.ts";
import { routeCourse } from "../../../../../lib/course/route.ts";
import { noteActivity } from "../../../../../lib/domain/metrics/activity.ts";
import { withShareSeal } from "../../../../../lib/domain/share/seal.ts";

// Relative `.ts` imports, not the `@/*` alias: node's test runner exercises
// these handlers directly, and the alias only resolves inside Next's build.

export const dynamic = "force-dynamic";

const chatFeature = { name: "The chat history", toDo: "to keep your conversations" };

/**
 * Say something, and get Heidi's answer stored beside it.
 *
 * This is `/api/groups/[id]/messages` with the membership check replaced by an
 * ownership one, and it keeps that route's posture deliberately: if the model
 * fails, the learner's message is ALREADY SAVED and the request still
 * succeeds. Failing the whole request would make a message that is safely in
 * the database look like one that was lost.
 */
/** The turn is answered in the request's course (A06), like `/api/chat`'s: its pack is the one `respondInThread` reads. */
export function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return inRequestCourse(request, () => post(request, context));
}

async function post(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const who = await requireActor(chatFeature);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });

  // By actor, not by IP: a signed-in person should not be rationed by whoever
  // else is behind their office's address.
  // A pass triples the allowance here as it does in `/api/chat`.
  const tier = await tierOf(who.actorId);
  const pass = tier !== "free";
  const allowed = await allow(pass ? conversationMessageWithPass : conversationMessage, request, "conversation-message", who.actorId);
  if (!allowed.allowed) return tooMany(allowed);

  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ error: "No such conversation." }, { status: 404 });

  const conversation = await conversationById(id);
  if (!mayWrite(conversation, who.actorId) || !conversation) {
    return Response.json({ error: "No such conversation." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Could not read that request." }, { status: 400 });
  }

  const { text, byok, images, locale: asked, intent, prefer, learner, level, correctionStyle, retry, converse, explain } = (body ?? {}) as {
    explain?: unknown;
    correctionStyle?: unknown;
    converse?: unknown;
    retry?: unknown;
    level?: unknown;
    learner?: unknown;
    intent?: unknown;
    prefer?: unknown;
    text?: unknown;
    byok?: unknown;
    images?: unknown;
    locale?: unknown;
  };
  const checked = checkBody(text);
  if (!checked.ok) {
    return Response.json({ error: `That message is ${checked.problem.replace("-", " ")}.` }, { status: 400 });
  }

  // The day's allowance of free turns, counted with `/api/chat`'s (`allowToday`).
  // Exempt only when the key will really be used (`ownKeyServes`).
  const ownKey = await ownKeyServes(byok, "chat");
  const spent = await allowToday(request, { tier, ownKey, actorId: who.actorId });
  if (spent) return dailyLimitReached(spent);
  // The day's teaser ceiling, for a free account (`spend/teaser.ts`).
  const paused = await teaserPaused({ tier, ownKey, signedIn: true }, "chat");
  if (paused) return paused;

  const room = mayAppend(await countMessages(conversation.id));
  if (!room.ok) return Response.json({ error: room.problem }, { status: 409 });

  // Validated so a malformed data URL never reaches a vendor — then COUNTED
  // and dropped. The pictures are answered from and never stored.
  const pictures: string[] = [];
  for (const candidate of Array.isArray(images) ? images.slice(0, MAX_IMAGES) : []) {
    const image = readImage(candidate);
    if (image.ok) pictures.push(image.dataUrl);
  }

  /**
   * "Try again" re-runs the turn; it does not say the sentence a second time.
   *
   * The failed turn's message is ALREADY stored (this route answers 201 with
   * `answered: false`). Appending it again filled the model's history with the
   * question twice, and a late answer that had landed after the client gave up
   * was thrown away and asked for again. So a retry looks at the end of the
   * thread first: the same message still unanswered is asked again as it is;
   * the same message with Heidi's answer already under it hands that answer
   * back without a model call.
   */
  let mine = null;
  if (retry === true) {
    const target = retryTarget(await messagesIn(conversation.id), who.actorId, checked.body, HEIDI_ID);
    if (target.kind === "own") mine = target.row;
    else if (target.kind === "answered") return Response.json({ messages: asSoloStored([target.row], who.actorId) }, { status: 201 });
  }
  mine ??= await appendMessage({
    conversationId: conversation.id,
    authorId: who.actorId,
    body: checked.body,
    imageCount: pictures.length,
  });
  noteActivity(who.actorId, "chat", routeCourse(request).id);

  // The language of the page the reader is writing from. The locale is in the
  // URL, so it is a choice, not a negotiation. Pinning it to the thread's first
  // message meant switching the site to Züridütsch still got German
  // explanations in every conversation started before the switch, under a
  // composer promising "Erklärige uf Züridütsch". The stored one is the
  // fallback for a client that sends none.
  const locale: Locale =
    typeof asked === "string" && isLocale(asked)
      ? asked
      : isLocale(conversation.locale)
        ? conversation.locale
        : DEFAULT_LOCALE;
  if (locale !== conversation.locale) await setConversationLocale(conversation.id, locale);

  const stored = await messagesIn(conversation.id);
  let reply = null;
  /**
   * A picture arrived and nothing reachable can read one.
   *
   * Reported rather than swallowed. Every other non-answer here (unconfigured,
   * silent) legitimately leaves the turn without a reply and the reader tries
   * again — but a blind turn cannot be retried into working, and saying
   * nothing would leave someone re-sending the same screenshot.
   */
  let blind = false;
  /** A translation in the wrong language twice (`translate-guard.ts`): not stored, and the reader is told. */
  let untranslated = false;
  /** The free models are all taken for now: not a failure, and the reader is told what still works. */
  let crowded = false;
  let retryAt: number | undefined;
  try {
    // The plan's franc meter, as in `/api/chat`: held first, and on the free route with a note when there is no room.
    const { result: turn, meter } = await metered({ actorId: who.actorId, tier, ownKey: readByok(byok).ok, byok }, "chat", (served, own) => answerOrRecall({
      thread: soloThread(new Date(conversation.createdAt)),
      messages: asSoloMessages(stored, who.actorId),
      locale,
      // The key only while it is inside the reader's own limit (`spend/own-key.ts`).
      byok: own,
      // A pass holder's turn tries the pass model first; see `/api/chat`.
      pass: served,
      pictures,
      // Translate or talk, and the reader's model pick; checked in respond.
      intent,
      prefer,
      learner,
      // The learner's level, so every reply is pitched at it (`level.ts`).
      level,
      // How the learner wants to be corrected (`profile/preferences.ts`); checked in respond.
      correctionStyle,
      // The language the learner asked to be explained to in (`explain.ts`); checked in respond.
      explain,
      // «Talk with Heidi»: only `true` counts, and only on a talk turn (`respond.ts`).
      converse,
      signal: request.signal,
    }));

    if (turn.status === "blind") blind = true;
    if (turn.status === "untranslated") untranslated = true;
    if (turn.status === "crowded") {
      crowded = true;
      retryAt = turn.retryAt;
    }

    if (turn.status === "answered") {
      reply = await appendMessage({
        conversationId: conversation.id,
        authorId: HEIDI_ID,
        body: turn.answer.text,
        // Sealed when it could become a share page (`share/seal.ts`); the seal is stored with it, so Share works on reload.
        answer: withShareSeal(meter ? { ...turn.answer, meter } : turn.answer, checked.body, routeCourse(request).id),
      });
    }
  } catch (error) {
    // redact(): a vendor error can echo the request, and the request may have
    // carried somebody's key.
    console.error("[heidi/conversations]", redact(error instanceof Error ? error.message : String(error)));
    void reportServerError("/api/conversations/[id]/messages", error);
  }

  /**
   * MAPPED, like every other way a message leaves this module.
   *
   * `appendMessage` returns the ROW, and a row carries the OIDC `sub` as its
   * author. The transcript is built on the fixed `LEARNER_ID`, so an unmapped
   * row is not the reader's own message as far as the UI is concerned: it
   * renders left-aligned, in the shell reserved for a third person, with the
   * raw actor UUID printed above it as that person's name. Reported from a
   * phone — someone signed in, sent a line, and watched their own sentence
   * come back attributed to `C9E52937-6020-4CC0-…`.
   *
   * It survived because the mapping was in the two places anybody looks: the
   * page that server-renders a saved thread, and the history this route hands
   * the model a few lines above. This was the third boundary, and the only one
   * a reader sees live. `conversations.test.ts` pins it.
   */
  const sent = asSoloStored(reply ? [mine, reply] : [mine], who.actorId);
  // 201 either way: the reader's OWN message was stored, which is what this
  // status is about. `blind` rides alongside so the client can say the one
  // useful sentence instead of leaving the turn unanswered in silence.
  return Response.json({ messages: sent, ...(blind ? { blind: true } : {}), ...(untranslated ? { untranslated: true } : {}), ...(crowded ? { crowded: true, ...(retryAt ? { retryAt } : {}) } : {}), ...(reply ? {} : { answered: false }) }, { status: 201 });
}
