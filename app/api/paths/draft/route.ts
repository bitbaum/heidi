import { auth, authEnabled } from "../../../../lib/auth/index.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../../../../lib/i18n/locales.ts";
import { extractJson } from "../../../../lib/domain/chat/parse.ts";
import { cleanNeed, DRAFT_MIN, draftByRules, draftPrompt, readDraft, type Level } from "../../../../lib/domain/paths/draft.ts";
import { draftScenesFor } from "../../../../lib/domain/prepare/scenes.ts";
import { tierOf } from "../../../../lib/pay/tier.ts";
import { teaserGate } from "../../../../lib/domain/spend/teaser.ts";
import { recordingUsage } from "../../../../lib/domain/spend/usage.ts";
import { reportServerError } from "../../../../lib/domain/errors/report.ts";
import { allow, pathDraft } from "../../../../lib/domain/limits.ts";
import { redact } from "../../../../lib/domain/model/byok.ts";
import { askModel } from "../../../../lib/domain/model/ask.ts";
import { llmHealth, modelChain, quickFirst } from "../../../../lib/domain/model/chain.ts";
import { routeCourse } from "../../../../lib/course/route.ts";
import { courseData } from "../../../../lib/course/data.ts";

export const dynamic = "force-dynamic";

/** A list of ids: short work, and somebody is looking at the button. */
const TIMEOUT_MS = 15_000;

/**
 * POST: a learning path drafted from what a learner says they need
 * (`lib/domain/paths/draft.ts`): `{ lessons, by }`, where `by` is `ai` or
 * `rules`.
 *
 * ALWAYS A DRAFT, NEVER AN ERROR. No model, no allowance left, no answer in
 * time, an answer without a known situation: the rules draft it from the same
 * list, and the screen says so. A model is free or the learner's own key; a
 * path is not worth a charge nobody approved.
 *
 * Nothing is kept: the learner changes the draft and keeps it in their own
 * profile, or does not.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const need = cleanNeed(body?.need);
  if (!need) return Response.json({ error: "Say what the path is for." }, { status: 400 });
  const locale: Locale = typeof body?.locale === "string" && isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
  const start: Level = body?.start === 2 || body?.start === 3 ? body.start : 1;

  const data = courseData(routeCourse(request).id);
  const scenes = draftScenesFor(locale, data);
  const byRules = () => Response.json({ lessons: draftByRules(need, scenes, start, data.guided.paths), by: "rules" });

  const actorId = authEnabled ? ((await auth().catch(() => null))?.actorId ?? null) : null;
  if (!(await allow(pathDraft, request, "path", actorId)).allowed) return byRules();
  const { chain, env, own } = modelChain(body?.byok);
  const links = own ? chain : quickFirst(chain.filter((link) => !link.provider.paid));
  if (links.length === 0) return byRules();
  const teaser = await teaserGate(request, { feature: "path", accountId: actorId, tier: actorId ? await tierOf(actorId) : "free", ownKey: own });
  if (!teaser.ok) return byRules();

  try {
    const { text } = await recordingUsage(teaser.actor, "path", () => askModel({
      feature: "path",
      priority: "waiting",
      chain: links,
      env,
      health: llmHealth,
      temperature: 0.2,
      maxTokens: 250,
      timeoutMs: TIMEOUT_MS,
      signal: request.signal,
      messages: [{ role: "user", content: draftPrompt(need, scenes, start, data.pack.name) }],
    }));
    const lessons = readDraft(extractJson(text), scenes);
    // One or two situations are no path: the rules may still know neighbours of them.
    if (lessons.length < DRAFT_MIN) return byRules();
    return teaser.seal(Response.json({ lessons, by: "ai" }));
  } catch (error) {
    console.error("[heidi/paths]", redact(error instanceof Error ? error.message : String(error)));
    void reportServerError("/api/paths/draft", error);
    return byRules();
  }
}
