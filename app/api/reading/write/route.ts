import { routeCourse } from "../../../../lib/course/route.ts";
import { noteActivity } from "../../../../lib/domain/metrics/activity.ts";
import { courseData } from "../../../../lib/course/data.ts";
import { firstItem, writeText, writtenKey, type Ask, type NewsItem, type WrittenAsk } from "../../../../lib/domain/reading/written.ts";
import { FIELDS } from "../../../../lib/domain/interests/fields.ts";
import { INTERESTS, type Interest } from "../../../../lib/listening/interests.ts";
import { getDictionary } from "../../../../lib/i18n/index.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../../../../lib/i18n/locales.ts";
import { askModel } from "../../../../lib/domain/model/ask.ts";
import { llmHealth, modelChain } from "../../../../lib/domain/model/chain.ts";
import { readByok, redact } from "../../../../lib/domain/model/byok.ts";
import { allow, allowToday, chat as chatLimit, chatWithPass, dailyLimitReached, signedIn, tooMany } from "../../../../lib/domain/limits.ts";
import { teaserGate, teaserRefused } from "../../../../lib/domain/spend/teaser.ts";
import { recordingUsage, type Actor } from "../../../../lib/domain/spend/usage.ts";
import { callerPassHolder } from "../../../../lib/pay/service.ts";
import { metered, ownKeyServes } from "../../../../lib/domain/spend/gate.ts";
import type { Tier } from "../../../../lib/pay/tier.ts";
import { countUsage } from "../../../../lib/domain/usage/count.ts";
import { dbConfigured } from "../../../../lib/db/index.ts";
import { reportServerError } from "../../../../lib/domain/errors/report.ts";
import type { Level } from "../../../../lib/domain/vocabulary/distance.ts";
import { machineView, readerOf } from "../../../../lib/domain/reading/machine.ts";

// Relative `.ts` imports, not the `@/*` alias, so node's test runner can call
// this handler with a model written in the test (`route.test.ts`).

export const dynamic = "force-dynamic";

/** Two tries of a short text. */
const TIMEOUT_MS = 30_000;

/**
 * The news of the day: SRF's news feed (public RSS, Swiss, in German). Read
 * at the moment somebody presses the button, never on a schedule; its
 * headline and link are shown, the article is not copied.
 */
export const NEWS_FEED = "https://www.srf.ch/news/bnf/rss/1646";

type Deps = {
  /** The model for this request, or null when this deployment has none. */
  model: (request: Request, byok: unknown, pass: boolean | Tier) => Ask | null;
  news: (signal: AbortSignal) => Promise<NewsItem | null>;
  count: (key: string) => Promise<void>;
  /**
   * The limits, as the chat applies them; `refused` null means go on. `actor`: whose use the text is
   * (`spend/usage.ts`); `seal`: what the answer needs for a new guest (their cookie, `spend/teaser.ts`).
   */
  limits: (request: Request, byok: unknown) => Promise<{ refused: Response | null; pass: boolean | Tier; actor?: Actor | null; seal?: (response: Response) => Response }>;
};

/** Who a request was made by, kept from `limits` for `model`: the franc meter is per person (`spend/gate.ts`). */
const callers = new WeakMap<Request, string>();

const realDeps: Deps = {
  model: (request, byok, pass) => {
    if (modelChain(byok, process.env, pass).chain.length === 0) return null;
    const tier: Tier = pass === true ? "plus" : pass === false ? "free" : pass;
    // A text on a plan's billed model is held against the plan's franc meter first; at a spent meter it is
    // written on the free route.
    return async (messages) =>
      (
        await metered({ actorId: callers.get(request), tier, ownKey: readByok(byok).ok, byok }, "reading", (served, own) => {
          const { chain, env } = modelChain(own, process.env, served);
          return askModel({ feature: "reading", priority: "waiting", chain, env, health: llmHealth, temperature: 0.6, maxTokens: 1200, timeoutMs: TIMEOUT_MS, signal: request.signal, messages });
        })
      ).result.text;
  },
  news: async (signal) => {
    const response = await fetch(NEWS_FEED, { signal, cache: "no-store", headers: { accept: "application/rss+xml, text/xml" } });
    if (!response.ok) return null;
    return firstItem(await response.text());
  },
  count: async (key) => {
    // The gate's pass rate, on the owner's numbers page. Logged as well, so a
    // deployment without a database still shows it in its log.
    console.info("[heidi/written]", key);
    if (dbConfigured()) {
      const { run } = await import("../../../../lib/db/run.ts");
      await countUsage(run, key, new Date());
    }
  },
  limits: async (request, byok) => {
    // The same ceilings as the chat, and the same daily allowance: a text
    // costs what a turn costs.
    const holder = await callerPassHolder(request).catch(() => null);
    if (holder) callers.set(request, holder.actorId);
    const tier = holder?.tier ?? "free";
    const pass = tier !== "free";
    const allowed = await allow(pass ? chatWithPass : chatLimit, request, "chat");
    if (!allowed.allowed) return { refused: tooMany(allowed), pass: tier };
    const ownKey = await ownKeyServes(byok, "reading");
    // A guest's one text and the day's teaser ceiling (`spend/teaser.ts`).
    const accountId = holder?.actorId ?? (await signedIn(request).catch(() => null));
    const teaser = await teaserGate(request, { feature: "reading", accountId, tier, ownKey });
    if (!teaser.ok) return { refused: teaser.response, pass: tier };
    const spent = await allowToday(request, { tier, ownKey });
    // A guest's daily count is their address's: the way on is an account, which has a count of its own.
    if (spent) return { refused: accountId ? dailyLimitReached(spent) : teaserRefused("guest", "reading", true), pass: tier };
    // A signed-in reader's day of reading (`metrics/activity.ts`): a text asked for and let through.
    noteActivity(accountId, "reading", routeCourse(request).id);
    return { refused: null, pass: tier, actor: teaser.actor, seal: teaser.seal };
  },
};

function level(raw: unknown): Level {
  return raw === 2 || raw === 3 ? raw : 1;
}

export async function handle(request: Request, deps: Deps): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, reason: "bad" }, { status: 400 });
  }
  const v = (body ?? {}) as { kind?: unknown; interest?: unknown; locale?: unknown; byok?: unknown; level?: unknown };
  const locale: Locale = typeof v.locale === "string" && isLocale(v.locale) ? v.locale : DEFAULT_LOCALE;
  // Written in the request's course and checked against its own lines (A06).
  const course = courseData(routeCourse(request).id);
  const label = getDictionary(locale, course.course).reading.written.label;

  // Every sentence's meaning in the reader's own language too, where that is not the bridge.
  const reader = readerOf(locale);
  let ask: WrittenAsk;
  let interest: Interest | undefined;
  if (v.kind === "interest" && typeof v.interest === "string" && (INTERESTS as readonly string[]).includes(v.interest)) {
    interest = v.interest as Interest;
    ask = { kind: "interest", topic: getDictionary("en").profile.interests.options[interest], words: FIELDS[interest].words, level: level(v.level), ...(reader ? { readers: [reader] } : {}) };
  } else if (v.kind === "news") {
    ask = { kind: "news", item: { headline: "", link: "", teaser: "" }, level: level(v.level), ...(reader ? { readers: [reader] } : {}) };
  } else {
    return Response.json({ ok: false, reason: "bad" }, { status: 400 });
  }

  const { refused, pass, actor = null, seal = (response: Response) => response } = await deps.limits(request, v.byok);
  if (refused) return refused;

  const model = deps.model(request, v.byok, pass);
  if (!model) return Response.json({ ok: false, reason: "failed" }, { status: 503 });

  try {
    if (ask.kind === "news") {
      const item = await deps.news(AbortSignal.any([request.signal, AbortSignal.timeout(8_000)]));
      if (!item) return Response.json({ ok: false, reason: "failed" }, { status: 502 });
      ask = { ...ask, item };
    }
    const id = `written-${ask.kind}-${Date.now().toString(36)}`;
    // One use however many tries the text takes; the meter inside each try does not write it again.
    const out = await recordingUsage(actor, "reading", () => writeText({ ask, model, pack: course.pack, published: course.reading.published, id }), { used: (written) => written.ok });
    await deps.count(writtenKey(ask.kind, out.ok)).catch(() => undefined);
    const source = ask.kind === "news" ? { headline: ask.item.headline, link: ask.item.link } : undefined;
    if (!out.ok) return Response.json({ ok: false, reason: out.reason === "gate" ? "refused" : "failed", ...(source ? { source } : {}) });
    // The words the vocabulary knows (tap to translate) and three to five questions, worked out here: the vocabulary stays on the server.
    const view = machineView(out.text, locale, interest, course.reading.wordMeanings);
    return seal(Response.json({ ok: true, text: out.text, label, ...view, ...(interest ? { interest } : {}), ...(source ? { source } : {}) }));
  } catch (error) {
    console.error("[heidi/written]", redact(error instanceof Error ? error.message : String(error)));
    void reportServerError("/api/reading/write", error);
    return Response.json({ ok: false, reason: "failed" }, { status: 502 });
  }
}

/** On a press only: there is no GET and nothing scheduled behind this. */
export async function POST(request: Request) {
  return handle(request, realDeps);
}
