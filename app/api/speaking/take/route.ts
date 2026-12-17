import { readByok, redact } from "@/lib/domain/model/byok";
import { allow, allowToday, dailyLimitReached, signedIn, speakingTake, tooMany } from "@/lib/domain/limits";
import { teaserGate, teaserRefused } from "../../../../lib/domain/spend/teaser.ts";
import { recordingUsage } from "../../../../lib/domain/spend/usage.ts";
import { callerPassHolder } from "../../../../lib/pay/service.ts";
import { metered, type Who } from "../../../../lib/domain/spend/gate.ts";
import { judgeTake, NO_JUDGEMENT, readTakeRequest } from "@/lib/domain/speaking/judge";
import { courseData } from "@/lib/course/data";
import { routeCourse } from "@/lib/course/route";
import { reportServerError } from "../../../../lib/domain/errors/report.ts";

export const dynamic = "force-dynamic";

/**
 * One improvement on a line the learner spoke and then wrote down.
 *
 * The route is the HTTP around `judgeTake` (`lib/domain/speaking/judge.ts`),
 * which holds what is judged and why no audio ever arrives here: the limit,
 * the body, and where a failed model call is reported.
 *
 * EVERY PATH PAST THE LIMIT ANSWERS 200. Nothing the learner did is lost by
 * the model being unavailable, and the answer says which kind of nothing it
 * is (`opinion`), so the screen can tell a busy model from a sentence that
 * needed no change. The limit itself is a 429, which the screen also names.
 */
export async function POST(request: Request) {
  const allowed = await allow(speakingTake, request, "speaking-take");
  if (!allowed.allowed) return tooMany(allowed);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(NO_JUDGEMENT);
  }

  // A take is judged against the line of the request's course (A06).
  const course = courseData(routeCourse(request).id);
  const take = readTakeRequest(body, course.scenes);
  if (!take) return Response.json(NO_JUDGEMENT);

  // The day's allowance, shared with the chat (`allowToday`): a judgement is
  // a model call from the same pool. A learner on their own key spends none
  // of ours and is not counted.
  const holder = await callerPassHolder(request).catch(() => null);
  const tier = holder?.tier ?? "free";
  // A bridge take with no task asks no model anything (`judgeTake`), so it costs no place.
  const asksModel = take.variety === "target" || take.task !== null;
  const ownKey = readByok(take.byok).ok;
  // A guest's few checks and the day's teaser ceiling (`spend/teaser.ts`); a take that asks no model costs nothing and is not counted.
  const accountId = holder?.actorId ?? (await signedIn(request).catch(() => null));
  const teaser = asksModel ? await teaserGate(request, { feature: "speaking", accountId, tier, ownKey }) : null;
  if (teaser && !teaser.ok) return teaser.response;
  const spent = asksModel ? await allowToday(request, { tier, ownKey }) : null;
  // A guest's daily count is their address's: the way on is an account, which has a count of its own.
  if (spent) return accountId ? dailyLimitReached(spent) : teaserRefused("guest", "speaking", true);

  // The plan's franc meter (`spend/gate.ts`): a judgement on a billed model is held first, and at a spent meter the
  // take is judged on the free route, which every free learner's take is.
  const who: Who = { actorId: accountId, tier, ownKey, byok: take.byok, guestId: teaser?.ok ? teaser.guestId : null };
  const judge = () => metered(who, "speaking", (served, own) =>
    judgeTake({ ...take, byok: own }, {
      // Judged by the course's own gate and prompt: without it a Swiss
      // Standard German learner's «nicht» was marked as a slip for «nöd».
      pack: course.pack,
      pass: served,
      signal: request.signal,
      onError(error) {
        // redact(): a vendor error can echo the request, and the request may
        // have carried somebody's own key.
        console.error("[heidi/speaking-take]", redact(error instanceof Error ? error.message : String(error)));
        void reportServerError("/api/speaking/take", error);
      },
    }),
  );
  // A check the model could not give is not one of a guest's few: written with its calls, not counted as a use.
  const { result: judgement } = await recordingUsage(teaser?.ok ? teaser.actor : null, "speaking", judge, {
    used: ({ result }) => result.opinion !== "failed" && result.opinion !== "unavailable",
  });
  return teaser?.ok ? teaser.seal(Response.json(judgement)) : Response.json(judgement);
}
