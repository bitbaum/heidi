import { auth, authEnabled } from "../../../lib/auth/index.ts";
import { run } from "../../../lib/db/run.ts";
import { DEFAULT_LOCALE, EXPLANATION_LANGUAGE, isLocale, type Locale } from "../../../lib/i18n/locales.ts";
import { checkExplanation, extractJson } from "../../../lib/domain/chat/parse.ts";
import { cleanSay, ordered, proposalsFor, readFacts, reviewable, reviewEveryDays, reviewPeriod, reviewPrompt } from "../../../lib/domain/coach/review.ts";
import { tierOf } from "../../../lib/pay/tier.ts";
import { TEASER_LIMIT_HEADER, teaserGate } from "../../../lib/domain/spend/teaser.ts";
import { recordingUsage } from "../../../lib/domain/spend/usage.ts";
import { reportServerError } from "../../../lib/domain/errors/report.ts";
import { allow, coachReview, tooMany } from "../../../lib/domain/limits.ts";
import { redact } from "../../../lib/domain/model/byok.ts";
import { askModel } from "../../../lib/domain/model/ask.ts";
import { llmHealth, modelChain, quickFirst } from "../../../lib/domain/model/chain.ts";
import { take } from "../../../lib/domain/usage-meter.ts";
import { KIND_META } from "../../../lib/domain/practice/kinds/meta.ts";
import { routeCourse } from "../../../lib/course/route.ts";
import { courseData } from "../../../lib/course/data.ts";
import { courseDictionary } from "../../../lib/course/words.ts";

export const dynamic = "force-dynamic";

/** Short work: two sentences and a list of ids. */
const TIMEOUT_MS = 20_000;

const SKILLS = new Set<string>(Object.values(KIND_META).map((m) => m.skill));

/**
 * POST — the reading of a «Rückblick» a learner asked for
 * (`lib/domain/coach/review.ts`): `{ say, order }`, or `{ say: null }` when no
 * model wrote one. The page shows the same proposals either way.
 *
 * NOTHING HERE STARTS BY ITSELF. This route is called from one button, and it
 * is the only place the review spends a model call: one, with a prompt of
 * counts and names.
 *
 * ONCE PER THE TIER'S RHYTHM (weekly with Max, every 30 days for Plus and
 * free). An account is counted in Postgres per period (`usage_meter`,
 * kind `coach-reviews`), so a second device or a cleared browser does not buy
 * a second review. Without an account the learner's own record holds the
 * date, and this route allows a caller two a day at most.
 *
 * FREE MODELS ONLY, or the learner's own key. A paid fallback is never tried:
 * a review is not worth a charge nobody approved.
 *
 * FAILING IS FINE. Every path that cannot produce a reading answers 200 with
 * `say: null`, and says why in `why`, so the page falls back to its own
 * sentence without an error to handle.
 *
 * IN THE REQUEST'S COURSE (`routeCourse`, A06): the facts name that course's
 * grammar topics and scenes, and the reading names the variety it teaches.
 */
export async function POST(request: Request) {
  const actorId = authEnabled ? ((await auth().catch(() => null))?.actorId ?? null) : null;
  const allowed = await allow(coachReview, request, "coach", actorId);
  if (!allowed.allowed) return tooMany(allowed);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const locale: Locale = typeof body?.locale === "string" && isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
  const data = courseData(routeCourse(request).id);
  const facts = readFacts(body?.facts, {
    topic: (id) => data.display.grammar.some((t) => t.id === id),
    scene: (id) => data.scenes.some((s) => s.id === id),
    skill: (id) => SKILLS.has(id),
  });
  if (!facts) return Response.json({ error: "These are not the facts of a review." }, { status: 400 });

  const proposals = proposalsFor(facts);
  const none = (why: string) => Response.json({ say: null, order: [], why });
  if (!reviewable(facts) || proposals.length === 0) return none("nothing-to-read");

  const tier = actorId ? await tierOf(actorId) : "free";
  if (actorId) {
    try {
      // Once per the tier's rhythm (`REVIEW_EVERY_DAYS_BY_TIER`): weekly with Max, every 30 days otherwise.
      const days = reviewEveryDays(tier);
      // A week keeps the key it always had (the Monday); a longer period names its length.
      const period = days === 7 ? reviewPeriod(new Date(), 7) : `${days}d:${reviewPeriod(new Date(), days)}`;
      const counted = await take(run, actorId, "coach-reviews", period, 1, 1);
      if (!counted.ok) return none(days === 7 ? "weekly" : "period");
    } catch (error) {
      // A model call is never made on a count nobody could write.
      console.error("[heidi/coach] the meter could not be written", { error: (error as Error).name });
      return none("meter");
    }
  }

  const { chain, env, own } = modelChain(body?.byok);
  const links = own ? chain : quickFirst(chain.filter((link) => !link.provider.paid));
  if (links.length === 0) return none("no-model");
  // A guest's one review and the day's teaser ceiling (`spend/teaser.ts`), said as a reason like every other nothing.
  const teaser = await teaserGate(request, { feature: "coach", accountId: actorId, tier, ownKey: own });
  if (!teaser.ok) return none(teaser.response.headers.get(TEASER_LIMIT_HEADER) ?? "teaser");

  // The names as the reader's own pages write them, so the reading names a
  // topic the way the button under it does.
  const names = courseDictionary(locale, data.course, data.situations);
  const topics = names.grammar.topics as Record<string, { title: string } | undefined>;
  const scenes = names.situations.scenes as Record<string, { title: string } | undefined>;
  const skills = names.progressBy.skills as Record<string, string | undefined>;

  try {
    const { text: raw } = await recordingUsage(teaser.actor, "coach", () => askModel({
      feature: "coach",
      priority: "waiting",
      chain: links,
      env,
      health: llmHealth,
      temperature: 0.3,
      maxTokens: 300,
      timeoutMs: TIMEOUT_MS,
      signal: request.signal,
      messages: [
        {
          role: "user",
          content: reviewPrompt(
            facts,
            proposals,
            { topic: (id) => topics[id]?.title ?? id, scene: (id) => scenes[id]?.title ?? id, skill: (id) => skills[id] ?? id },
            EXPLANATION_LANGUAGE[locale],
            data.pack.name,
          ),
        },
      ],
    }));
    const parsed = (extractJson(raw) ?? {}) as { say?: unknown; order?: unknown };
    const say = cleanSay(parsed.say);
    const order = ordered(proposals, Array.isArray(parsed.order) ? parsed.order : []).map((p) => p.id);
    // Where the site speaks the variety it teaches, the reading is held to
    // the same check as every other generated line.
    if (!say || (data.pack.tag.split("-")[0] === locale && !checkExplanation(say, data.pack).ok)) return Response.json({ say: null, order, why: "reading-refused" });
    return teaser.seal(Response.json({ say, order }));
  } catch (error) {
    console.error("[heidi/coach]", redact(error instanceof Error ? error.message : String(error)));
    void reportServerError("/api/coach", error);
    return none("no-answer");
  }
}
