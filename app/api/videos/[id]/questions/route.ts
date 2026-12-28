import { requireActor } from "../../../../../lib/domain/actor.ts";
import { allow, tooMany, videoQuestions } from "../../../../../lib/domain/limits.ts";
import { redact } from "../../../../../lib/domain/model/byok.ts";
import { questionLanguage } from "../../../../../lib/channels/accepted.ts";
import { questionScope } from "../../../../../lib/channels/policy.ts";
import { pickClip } from "../../../../../lib/channels/clip.ts";
import { fuller, parseQuestions, questionsPrompt, withoutCopies, type QuestionSet } from "../../../../../lib/channels/questions.ts";
import { isFollowing, saveQuestions, videoById } from "../../../../../lib/channels/store.ts";
import { isItemId } from "../../../../../lib/channels/rss.ts";
import { routeCourse } from "../../../../../lib/course/route.ts";
import { courseData } from "../../../../../lib/course/data.ts";
import { askModel } from "../../../../../lib/domain/model/ask.ts";
import { llmHealth, modelChain } from "../../../../../lib/domain/model/chain.ts";
import { tierOf } from "../../../../../lib/pay/tier.ts";
import { teaserPaused } from "../../../../../lib/domain/spend/teaser.ts";
import { actorOf, recordingUsage } from "../../../../../lib/domain/spend/usage.ts";
import { FEATURE } from "../../../channels/route.ts";
import { reportServerError } from "../../../../../lib/domain/errors/report.ts";

export const dynamic = "force-dynamic";

/** Long enough to write five questions from a clip, or from nine thousand characters where there is none. */
const TIMEOUT_MS = 40_000;

/**
 * POST — the questions for this video, written once and kept.
 *
 * ON A LEARNER'S REQUEST, never in the sweep: this spends a model call from
 * the shared free pool, and the fleet's rule is that nothing in the
 * background does. The first follower to open the video pays the call;
 * everyone after reads the stored set. A brought key replaces the free
 * chain, as everywhere else.
 *
 * The model is asked twice at most. What it sends is read by
 * `parseQuestions`, which refuses a set whose answers are not in the
 * transcript; a second refusal is reported as "could not write questions"
 * rather than shown.
 *
 * HOW MUCH is asked is `policy.ts`: machine text of speech the recogniser
 * does not return faithfully gets the one question about the whole and no
 * detail questions, because a key built on one such line can be wrong.
 *
 * In the request's course (`routeCourse`, A06): the questions are asked in
 * that course's language and kept under it.
 */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });

  const { id } = await context.params;
  if (!isItemId(id)) return Response.json({ error: "invalid" }, { status: 400 });
  const data = courseData(routeCourse(request).id);
  const pack = data.pack;
  const course = { id: data.course.id, pack };
  const video = await videoById(id, course);
  if (!video) return Response.json({ error: "not-found" }, { status: 404 });
  if (!(await isFollowing(who.actorId, video.channelId))) return Response.json({ error: "not-following" }, { status: 403 });
  if (!video.transcript) return Response.json({ error: "no-transcript" }, { status: 409 });
  // `videoById` has already dropped a stored set from before the scope
  // existed or written under another one, so what is here is current.
  if (video.questions) return Response.json({ questions: video.questions });
  const scope = questionScope(video.transcript.source, video.channelSpoken, pack);
  if (scope === "none") return Response.json({ error: "no-transcript" }, { status: 409 });

  const allowed = await allow(videoQuestions, request, "video-questions", who.actorId);
  if (!allowed.allowed) return tooMany(allowed);

  const body = (await request.json().catch(() => ({}))) as { byok?: unknown };
  const { chain, env, own } = modelChain(body?.byok);
  if (chain.length === 0) return Response.json({ error: "unconfigured" }, { status: 503 });
  // On the free chain whatever the tier: a free account's set is a teaser, paused with the day's ceiling (`spend/teaser.ts`).
  const tier = await tierOf(who.actorId);
  const paused = await teaserPaused({ tier, ownKey: own, signedIn: true }, "video");
  if (paused) return paused;
  const actor = actorOf({ accountId: who.actorId, tier, ownKey: own });

  const clip = pickClip(video.transcript.lines);
  const prompt = questionsPrompt({
    title: video.title,
    lines: video.transcript.lines,
    askIn: questionLanguage(pack),
    rendering: video.transcript.source === "rendering",
    scope,
    clip,
  });
  const lineCount = video.transcript.lines.length;

  let kept: QuestionSet | null = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const { text, id: model } = await recordingUsage(actor, "video", () => askModel({
        feature: "video",
        priority: "waiting",
        chain,
        env,
        health: llmHealth,
        temperature: 0.3,
        maxTokens: scope === "gist" ? 500 : 1500,
        timeoutMs: TIMEOUT_MS,
        signal: request.signal,
        messages: [
          { role: "system", content: prompt.system },
          { role: "user", content: prompt.user },
        ],
      }));
      const parsed = parseQuestions(text, { lineCount, linesUsed: prompt.linesUsed, truncated: prompt.truncated, model, scope, variety: course.id, clip });
      // Questions that give themselves away by their wording are not asked:
      // one more attempt while any did, then whatever is left of the better one.
      const screened = parsed ? withoutCopies(parsed, video.transcript.lines) : { set: null, dropped: 0 };
      kept = fuller(kept, screened.set);
      if (screened.set && screened.dropped === 0) break;
      console.warn("[heidi/video-questions] refused", parsed ? `${screened.dropped} question(s)` : "the model's set", "for", id, "attempt", attempt + 1);
    } catch (error) {
      console.error("[heidi/video-questions]", redact(error instanceof Error ? error.message : String(error)));
      void reportServerError("/api/videos/[id]/questions", error);
      return Response.json({ error: "failed" }, { status: 502 });
    }
  }
  if (!kept) return Response.json({ error: "unusable" }, { status: 502 });
  await saveQuestions(id, kept);
  return Response.json({ questions: kept });
}
