import { redact } from "@/lib/domain/model/byok";
import { allow, allowToday, dailyLimitReached, signedIn, speakingTake, tooMany } from "@/lib/domain/limits";
import { teaserGate, teaserRefused } from "../../../../lib/domain/spend/teaser.ts";
import { recordingUsage } from "../../../../lib/domain/spend/usage.ts";
import { callerPassHolder } from "../../../../lib/pay/service.ts";
import { metered, ownKeyServes, type Who } from "../../../../lib/domain/spend/gate.ts";
import { judgeTake, NO_JUDGEMENT, readTakeRequest } from "@/lib/domain/speaking/judge";
import { mayRewrite, spokenVarieties } from "@/lib/domain/speaking/varieties";
import { courseData } from "@/lib/course/data";
import { routeCourse } from "@/lib/course/route";
import { noteActivity } from "@/lib/domain/metrics/activity";
import { packOf } from "@/lib/variety/active";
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

  // A take is judged against the line, the gate and the variety of the
  // request's course (A06). The pack was the deployment's default: a Swiss
  // French take went through the Zurich gate and a prompt asking for Zurich
  // German.
  const course = routeCourse(request);
  const pack = packOf(course);
  const take = readTakeRequest(body, courseData(course.id).scenes);
  if (!take) return Response.json(NO_JUDGEMENT);

  // The day's allowance, shared with the chat (`allowToday`): a judgement is
  // a model call from the same pool. A learner on their own key spends none
  // of ours and is not counted.
  const holder = await callerPassHolder(request).catch(() => null);
  const tier = holder?.tier ?? "free";
  // A take that may not be rewritten and has no task asks no model anything (`judgeTake`), so it costs no place.
  const spoken = spokenVarieties(pack).find((v) => v.id === take.variety);
  const asksModel = (spoken !== undefined && mayRewrite(spoken)) || take.task !== null;
  const ownKey = await ownKeyServes(take.byok, "speaking");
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
  noteActivity(accountId, "speaking", course.id);
  const judge = () => metered(who, "speaking", (served, own) =>
    judgeTake({ ...take, byok: own }, {
      pack,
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
