import { auth, authEnabled } from "../../../../lib/auth/index.ts";
import { titleLanguage } from "../../../../lib/domain/made/languages.ts";
import { inTheirLanguage, planPrompt, readPlan, translated, translatePrompt, type Plan } from "../../../../lib/domain/made/plan.ts";
import { cleanSource, gather, type ReadPage } from "../../../../lib/domain/made/source.ts";
import { DEFAULT_LOCALE, isLocale, LOCALES, type Locale } from "../../../../lib/i18n/locales.ts";
import { extractJson } from "../../../../lib/domain/chat/parse.ts";
import { draftByRules, type Level } from "../../../../lib/domain/paths/draft.ts";
import { draftScenesFor } from "../../../../lib/domain/prepare/scenes.ts";
import { fetchPage } from "../../../../lib/kits/crm/fetch-page.ts";
import { tierOf } from "../../../../lib/pay/tier.ts";
import { metered, ownKeyServes } from "../../../../lib/domain/spend/gate.ts";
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

/** A page of names and one short description each: somebody is looking at the button. */
const TIMEOUT_MS = 40_000;
/** What the rules read of a long text: its beginning says what it is about. */
const RULES_READ = 1_500;

const readPage: ReadPage = async (address) => {
  const page = await fetchPage(address);
  return page.ok ? { ok: true, html: page.html } : { ok: false };
};

/**
 * POST: a learning path made from what a learner hands in
 * (`lib/domain/made/plan.ts`): a sentence, a job advertisement, a link, or a
 * mix. The answer is `{ lessons, made, name, by, model, read, unread }`:
 * `lessons` the path in order, `made` the ones only this learner has, named
 * and not yet written (`/api/made/scene` writes one), `by` `ai` or `rules`,
 * `read` and `unread` the sites whose pages were and were not readable.
 *
 * ALWAYS A DRAFT, NEVER AN ERROR. No model, no allowance left, no answer in
 * time: the rules draft it from the course's own conversations, and the
 * screen says so. The one thing refused is a link alone that cannot be read:
 * there is nothing to make a path from, and pasting the text is a way on.
 *
 * WHICH MODEL: a plan's own, held against its franc meter like every other
 * billed call; a guest and a free account the free ones; a reader's own key
 * is theirs.
 *
 * Nothing is kept: the learner changes the draft and keeps it in their own
 * profile, or does not.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const source = cleanSource(body?.need);
  if (!source) return Response.json({ error: "Say what the path is for." }, { status: 400 });
  const locale: Locale = typeof body?.locale === "string" && isLocale(body.locale) ? body.locale : DEFAULT_LOCALE;
  const start: Level = body?.start === 2 || body?.start === 3 ? body.start : 1;

  const data = courseData(routeCourse(request).id);
  const scenes = draftScenesFor(locale, data);
  const actorId = authEnabled ? ((await auth().catch(() => null))?.actorId ?? null) : null;
  const allowed = (await allow(pathDraft, request, "path", actorId)).allowed;
  // Past the limit no page is fetched either: this is not a way to make our server read the web.
  const { text, read, unread } = allowed ? await gather(source, readPage) : { text: source, read: [], unread: [] };
  if (!text) return Response.json({ lessons: [], made: [], by: "unread", read, unread });
  const byRules = () => Response.json({ lessons: draftByRules(text.slice(0, RULES_READ), scenes, start, data.guided.paths), made: [], by: "rules", read, unread });
  if (!allowed) return byRules();

  const tier = actorId ? await tierOf(actorId) : "free";
  const { chain, own } = modelChain(body?.byok, process.env, tier);
  if (chain.length === 0) return byRules();
  const teaser = await teaserGate(request, { feature: "path", accountId: actorId, tier, ownKey: own && (await ownKeyServes(body?.byok, "path")) });
  if (!teaser.ok) return byRules();

  try {
    const { answer, plan } = await recordingUsage(teaser.actor, "path", async () => {
      const { result } = await metered({ actorId, tier, ownKey: own, byok: body?.byok, guestId: teaser.guestId }, "path", async (served, key) => {
        const now = modelChain(key, process.env, served);
        const ask = (content: string, maxTokens: number) => askModel({
          feature: "path",
          priority: "waiting",
          chain: quickFirst(now.chain),
          env: now.env,
          health: llmHealth,
          temperature: 0.4,
          maxTokens,
          timeoutMs: TIMEOUT_MS,
          signal: request.signal,
          messages: [{ role: "user", content }],
        });
        const { name: titles, tag } = titleLanguage(locale);
        const said = (of: Locale) => draftScenesFor(of, data);
        const first = await ask(planPrompt({ source: text, scenes, start, course: data.pack.name, titles }), 2000);
        const drafted = readPlan(extractJson(first.text), scenes, locale);
        const theirs = inTheirLanguage(said(isLocale(tag) ? tag : locale), LOCALES.filter((of) => of !== tag && titleLanguage(of).tag === of).map(said));
        const right = (plan: Plan | null) => plan !== null && plan.made.every((scene) => theirs(scene.about));
        if (!drafted || right(drafted)) return { ...first, plan: drafted };
        // Never shown in a language the reader did not choose: put right once, or left to the rules.
        const second = await ask(translatePrompt(drafted, titles), 1200);
        const plan = translated(drafted, extractJson(second.text));
        return { ...first, plan: right(plan) ? plan : null };
      });
      return { answer: result, plan: result.plan };
    }, { used: ({ plan }) => plan !== null });
    if (!plan) return byRules();
    return teaser.seal(Response.json({ ...plan, by: "ai", model: answer.link.model, read, unread }));
  } catch (error) {
    console.error("[heidi/paths]", redact(error instanceof Error ? error.message : String(error)));
    void reportServerError("/api/paths/draft", error);
    return byRules();
  }
}
