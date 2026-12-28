import { VARIETY } from "../../variety/active.ts";
import { check } from "../../variety/check.ts";
import { takePrompt } from "../../variety/prompt.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { EXPLANATION_LANGUAGE, DEFAULT_LOCALE, isLocale, type Locale } from "../../i18n/locales.ts";
import { DEFAULT_CORRECTION, isCorrectionLevel, type CorrectionLevel } from "../../voice/correction.ts";
import { extractJson } from "../chat/parse.ts";
import { askModel, type AskModelOptions } from "../model/ask.ts";
import { llmHealth, mayCorrect, modelChain, quickFirst, type ModelChain } from "../model/chain.ts";
import type { Tier } from "../../pay/tier.ts";
import { languageNotes, type Note } from "./feedback.ts";
import type { Opinion } from "./opinion.ts";
import { meaningInstructions, meaningPrompt, parseMeaning, type Meaning } from "./meaning.ts";
import { MAX_SAID_LENGTH, takeVariety } from "./take.ts";
import { mayRewrite, spokenVarieties } from "./varieties.ts";
import { sayTasks, type SpeakingTask, type TaskScene } from "./tasks.ts";

/**
 * One improvement on a line the learner spoke and then wrote down — the
 * judgement itself, apart from the HTTP around it.
 *
 * WHAT THIS NEVER RECEIVES IS THE POINT: there is no audio here. The recording
 * is measured in the browser by `delivery.ts`, and this sees only the sentence
 * the learner CONFIRMED they said. That is forced by §7: no system transcribes
 * Zurich German reliably, and a machine transcript shown as "what you said"
 * would be wrong in exactly the way a learner cannot detect. So the learner is
 * the transcriber, and the writing-down is itself a retrieval act.
 *
 * FAILING IS FINE. The measurements and the deterministic gate findings are
 * already on screen; this is one extra opinion on top. But the learner is
 * told WHICH kind of nothing came back (`opinion`): a model that had nothing
 * to add, a model that could not be reached, and a rate limit used to print
 * the same sentence.
 */

/** Short work, like the example route. */
const TIMEOUT_MS = 15_000;

export type TakeRequest = {
  said: string;
  variety: "target" | "bridge";
  reader: Locale;
  /** How much the learner asked to be told. Device-local, so it arrives on the request. */
  level: CorrectionLevel;
  /** The task the take answered, found by id in the packs. Null for free speech. */
  task: SpeakingTask | null;
  byok: unknown;
};

/**
 * Read the request body. Null when there is no sentence to judge.
 *
 * The task is found HERE, by id, from the packs: its meaning and its points
 * never arrive from the browser, so nothing a client sends reaches a prompt
 * except the learner's own sentence.
 */
export function readTakeRequest(body: unknown, scenes: readonly TaskScene[]): TakeRequest | null {
  const { said, locale, byok, correction, variety, task } = (body ?? {}) as Record<string, unknown>;
  const text = typeof said === "string" ? said.trim() : "";
  if (!text || text.length > MAX_SAID_LENGTH) return null;
  return {
    said: text,
    variety: takeVariety(variety),
    reader: typeof locale === "string" && isLocale(locale) ? locale : DEFAULT_LOCALE,
    level: isCorrectionLevel(correction) ? correction : DEFAULT_CORRECTION,
    task: typeof task === "string" ? (sayTasks(scenes).find((t) => t.id === task) ?? null) : null,
    byok,
  };
}

export type Suggestion = { better: string; why: string; flagged: unknown[] };

export type TakeJudgement = { language: Note[]; suggestion: Suggestion | null; meaning: Meaning | null; opinion: Opinion };

/** No sentence, or nothing to judge: the shape every caller can render. */
export const NO_JUDGEMENT: TakeJudgement = { language: [], suggestion: null, meaning: null, opinion: "not-asked" };

export type JudgeDeps = {
  /** The request's course's pack (`routeCourse`). The default course's only where a caller has no request. */
  pack?: VarietyPack;
  chain?: ModelChain;
  complete?: (args: AskModelOptions) => Promise<{ text: string }>;
  signal?: AbortSignal;
  /** The learner holds a pass: their calls take the pass route (`chainFor`). */
  pass?: boolean | Tier;
  /** Called with the error of a failed model call. The judgement still returns. */
  onError?: (error: unknown) => void;
};

export async function judgeTake(request: TakeRequest, deps: JudgeDeps = {}): Promise<TakeJudgement> {
  const pack = deps.pack ?? VARIETY;
  const complete = deps.complete ?? askModel;
  const { said: text, task: asked } = request;

  /**
   * A TAKE WHOSE WORDS MAY NOT BE REWRITTEN STOPS HERE (`mayRewrite`).
   *
   * Everything below this branch is about the TARGET variety: the gate
   * reads the pack's forms, the prompt asks for the pack's variety. A Standard
   * German sentence run through it came back with «nicht» as a foreign form
   * to be replaced by «nöd», so a bridge take stops here. So does a target
   * take whose words a recogniser wrote, where its error rate is too high to
   * judge forms: the rewrite would correct the machine's sentence and bill it
   * to the learner (HEIDI.md §8). With a task it is ONE call, about the
   * meaning only, and only because the learner pressed the button; without
   * one, no call at all.
   */
  const spoken = spokenVarieties(pack).find((v) => v.id === request.variety);
  if (!spoken || !mayRewrite(spoken)) {
    if (!asked) return NO_JUDGEMENT;
    const { chain: links, env } = deps.chain ?? modelChain(request.byok, process.env, deps.pass ?? false);
    const chain = quickFirst(links);
    if (chain.length === 0) return { ...NO_JUDGEMENT, opinion: "unavailable" };
    try {
      const { text: raw } = await complete({
        feature: "speaking",
        priority: "waiting",
        chain,
        env,
        health: llmHealth,
        temperature: 0,
        maxTokens: 120,
        timeoutMs: TIMEOUT_MS,
        signal: deps.signal,
        messages: [{ role: "user", content: meaningPrompt({ said: text, meaning: asked.meaning, points: asked.points }) }],
      });
      const meaning = parseMeaning(extractJson(raw), asked.points);
      return { ...NO_JUDGEMENT, meaning, opinion: meaning ? "given" : "nothing" };
    } catch (error) {
      deps.onError?.(error);
      return { ...NO_JUDGEMENT, opinion: "failed" };
    }
  }

  /**
   * THE DETERMINISTIC HALF, which needs no model and is computed before the
   * chain is even looked at: a deployment with no key still tells a learner
   * they said a Bernese word. It runs on the server because the pack carries
   * English prose fields that must never reach a reader in another language
   * (`lib/variety/display.test.ts`).
   *
   * `off` IS HONOURED BEFORE THE GATE RUNS, not after: a learner who asked not
   * to be corrected should not have their sentence judged and the verdict
   * quietly discarded.
   *
   * `blocking` AND `all` DO THE SAME THING HERE, on purpose. `feedback.ts`
   * keeps `foreign` findings (a real word of another variety, which can be
   * HEARD) and drops `unattested` ones (orthographic; there is no way to SAY
   * a `ß`). So a spoken take has one correctable class and the two upper
   * levels coincide. Mapping `blocking` onto "unattested only" would silence
   * the word notes entirely at the DEFAULT level.
   */
  const language = request.level === "off" ? [] : languageNotes(text, pack);

  const { chain: links, env, own } = deps.chain ?? modelChain(request.byok, process.env, deps.pass ?? false);
  // Quick ones first, and only those that may correct this course (`mayCorrect`).
  const chain = own ? links : quickFirst(links).filter((l) => mayCorrect(l, pack));
  // No model configured is a deployment without this one extra opinion, not
  // an error: the measurements and the gate findings above still stand.
  if (chain.length === 0) return { language, suggestion: null, meaning: null, opinion: "unavailable" };

  try {
    const { text: raw } = await complete({
      feature: "speaking",
      priority: "waiting",
      chain,
      env,
      health: llmHealth,
      // Low: this is a correction, and a creative correction is a different
      // sentence rather than a better one.
      temperature: 0.3,
      maxTokens: asked ? 400 : 300,
      timeoutMs: TIMEOUT_MS,
      signal: deps.signal,
      // The meaning verdict rides in this call: no second one.
      messages: [
        {
          role: "user",
          content: takePrompt(pack, { said: text, explainIn: EXPLANATION_LANGUAGE[request.reader] }) + (asked ? `\n\n${meaningInstructions(asked)}` : ""),
        },
      ],
    });

    const parsed = extractJson(raw) as { better?: unknown; why?: unknown } | null;
    const better = typeof parsed?.better === "string" ? parsed.better.trim() : "";
    const why = typeof parsed?.why === "string" ? parsed.why.trim() : "";
    // Read by `parseMeaning`, which holds the verdict to the task's own points.
    const meaning = asked ? parseMeaning(parsed, asked.points) : null;
    if (!better) return { language, suggestion: null, meaning, opinion: meaning ? "given" : "nothing" };

    // THE SAME GATE AS EVERY OTHER GENERATED LINE. A model asked for Zurich
    // German will hand back Bernese forms fluently, and the learner is buying
    // the variety precisely because they cannot tell. Flagged rather than
    // dropped, so drift stays visible — §9's first guard, applied here.
    const gate = check(better, pack, "foreign");
    const flagged = gate.findings.filter((f) => f.severity === "foreign" || f.severity === "unattested");
    return { language, meaning, suggestion: { better, why, flagged }, opinion: "given" };
  } catch (error) {
    deps.onError?.(error);
    // The gate findings are deterministic and already computed; a dead vendor
    // must not take them down with it.
    return { language, suggestion: null, meaning: null, opinion: "failed" };
  }
}
