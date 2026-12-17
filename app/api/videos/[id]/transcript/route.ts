import { requireActor } from "../../../../../lib/domain/actor.ts";
import { allow, episodeTranscribe, tooMany, videoTranscript } from "../../../../../lib/domain/limits.ts";
import { tierOf } from "../../../../../lib/pay/tier.ts";
import { teaserPaused } from "../../../../../lib/domain/spend/teaser.ts";
import { unitRateMicro } from "../../../../../lib/domain/spend/units.ts";
import { recordUsage } from "../../../../../lib/domain/spend/usage.ts";
import { acceptedLanguages, allowAutomatic, questionLanguageTag } from "../../../../../lib/channels/accepted.ts";
import { fetchCaptions, fetchPublisherTranscript, transcribeOpening } from "../../../../../lib/channels/remote.ts";
import { isItemId } from "../../../../../lib/channels/rss.ts";
import { isFollowing, saveTranscript, videoById, type VideoDetail } from "../../../../../lib/channels/store.ts";
import { MAX_PASTE_CHARS, parsePasted, type Transcript } from "../../../../../lib/channels/transcript.ts";
import { routeCourse } from "../../../../../lib/course/route.ts";
import { courseData } from "../../../../../lib/course/data.ts";
import type { VarietyPack } from "../../../../../lib/variety/pack.ts";
import { FEATURE } from "../../../channels/route.ts";
import { publicFetch } from "../../../../../lib/channels/public-fetch.ts";
import { spokenFor } from "../../../../../lib/channels/spoken.ts";
import { reportServerError } from "../../../../../lib/domain/errors/report.ts";

export const dynamic = "force-dynamic";

/**
 * POST — get this item a transcript.
 *
 * A YouTube video: ask YouTube for the captions, in a language the pack
 * accepts, and keep what comes back — including the answer "refused", which
 * is what tells the screen to offer the paste path. With `{ pasted }`: the
 * learner copied the platform's own transcript panel; it is parsed into
 * timed lines and kept as `pasted`.
 *
 * A podcast episode: the publisher's transcript if the feed linked one;
 * otherwise Heidi's own transcription of the opening minutes, where the
 * pack trusts a recogniser for the bridge AND the register does not say the
 * source is dialect — a recogniser translates dialect away, and a text that
 * is not what was said is not a transcript (HEIDI.md §8). Labelled as
 * automatic, with how far it reaches.
 *
 * Only a follower may write; what is written is shared with every follower,
 * because the transcript is the publisher's text and not anybody's progress.
 * A paste replaces the questions, which were about the old text.
 *
 * Which captions count, and the recogniser's language, are the request's
 * course's (`routeCourse`, A06).
 */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });
  const allowed = await allow(videoTranscript, request, "video-transcript", who.actorId);
  if (!allowed.allowed) return tooMany(allowed);

  const { id } = await context.params;
  if (!isItemId(id)) return Response.json({ error: "invalid" }, { status: 400 });
  const course = routeCourse(request);
  const pack = courseData(course.id).pack;
  const video = await videoById(id, { id: course.id, pack });
  if (!video) return Response.json({ error: "not-found" }, { status: 404 });
  if (!(await isFollowing(who.actorId, video.channelId))) return Response.json({ error: "not-following" }, { status: 403 });

  const body = (await request.json().catch(() => ({}))) as { pasted?: unknown };
  if (typeof body?.pasted === "string") {
    // A paste fills a gap; it never replaces the publisher's or the
    // platform's text. It is shared with every follower, so "any follower may
    // overwrite" was "anybody who follows a popular channel may replace its
    // transcript, and its questions, for everyone". A paste may still correct
    // an earlier paste.
    if (video.transcript && video.transcript.source !== "pasted") {
      return Response.json({ state: "ready", transcript: video.transcript });
    }
    if (body.pasted.length > MAX_PASTE_CHARS) return Response.json({ error: "too-long" }, { status: 413 });
    const lines = parsePasted(body.pasted);
    if (!lines) return Response.json({ error: "not-a-transcript" }, { status: 422 });
    const transcript: Transcript = { lines, source: "pasted", lang: "" };
    await saveTranscript(id, transcript, "ready");
    return Response.json({ state: "ready", transcript });
  }

  // Already there: do not ask the platform twice for one item.
  if (video.transcript) return Response.json({ state: "ready", transcript: video.transcript });

  if (video.kind === "podcast") return episode(video, pack, who.actorId, request.signal);

  const result = await fetchCaptions(id, publicFetch, { accepted: acceptedLanguages(pack), allowAuto: allowAutomatic(pack) });
  if (result.state === "ready") {
    await saveTranscript(id, result.transcript, "ready");
    return Response.json({ state: "ready", transcript: result.transcript });
  }
  await saveTranscript(id, null, result.state);
  return Response.json({ state: result.state });
}

async function episode(video: VideoDetail, pack: VarietyPack, actorId: string, signal: AbortSignal) {
  if (video.transcriptLink) {
    const transcript = await fetchPublisherTranscript(video.transcriptLink, publicFetch);
    if (transcript) {
      await saveTranscript(video.id, transcript, "ready");
      return Response.json({ state: "ready", transcript });
    }
  }

  // The register's word decides WHAT the machine text is. On a dialect source
  // the recogniser writes Standard German — a rendering of what was meant,
  // labelled as one wherever it is shown — never a transcript of the dialect.
  // Measured 2026-11-09: no product or public model writes Zurich German
  // speech in dialect spelling reliably (best ~46% words right); Whisper
  // renders it into Standard German at ~23% WER, mostly rewordings.
  // A channel followed before the register could recognise it by name has
  // no stored word; ask the register now rather than treat it as unknown.
  const spoken = video.channelSpoken ?? spokenFor(video.channelUrl, null, { name: video.channelName });
  const as = spoken === "dialect" ? "rendering" : "auto";
  if (!allowAutomatic(pack) || !video.mediaUrl) {
    await saveTranscript(video.id, null, "none");
    return Response.json({ state: "none", reason: "no-recogniser" });
  }

  const allowed = await allow(episodeTranscribe, null, "episode-transcribe", actorId);
  if (!allowed.allowed) return tooMany(allowed);
  // Audio at the speech vendor: a free account's is a teaser, paused with the day's ceiling (`spend/teaser.ts`).
  const tier = await tierOf(actorId);
  const paused = await teaserPaused({ tier, ownKey: false, signedIn: true }, "video");
  if (paused) return paused;
  // Written as one clip at the clip price (`spend/units.ts`): a floor, since an opening is longer than a dictated line.
  const rate = unitRateMicro("dictation");
  void recordUsage({ kind: "account", id: actorId, tier }, "video", { uses: 1, units: 1, billed: rate, list: rate });

  try {
    const result = await transcribeOpening(video.mediaUrl, publicFetch, { language: questionLanguageTag(pack), signal, as });
    if (result.state === "ready") {
      await saveTranscript(video.id, result.transcript, "ready");
      return Response.json({ state: "ready", transcript: result.transcript });
    }
    if (result.state === "unconfigured") return Response.json({ state: "none", reason: "no-recogniser" });
    await saveTranscript(video.id, null, "none");
    return Response.json({ state: "none" });
  } catch (error) {
    // Not written down: a vendor that was down for a minute should not brand
    // the episode as having no transcript until somebody clears it.
    console.error("[heidi/episode-transcript]", error instanceof Error ? error.message : String(error));
    void reportServerError("/api/videos/[id]/transcript", error);
    return Response.json({ state: "none", reason: "failed" });
  }
}
