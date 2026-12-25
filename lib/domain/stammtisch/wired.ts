import { randomInt } from "node:crypto";
import { sessionSecret } from "../../auth/secret.ts";
import type { CourseData } from "../../course/data.ts";
import type { CourseId } from "../../course/registry.ts";
import { run } from "../../db/run.ts";
import type { DisplayScene } from "../../situations/display.ts";
import { tierOf, type Tier } from "../../pay/tier.ts";
import { reportServerError } from "../errors/report.ts";
import { logFailure, nameOnly } from "../exchange/error-name.ts";
import { llmHealth, modelChain, withoutBanned, quickFirst } from "../model/chain.ts";
import { heidiLine, mediate } from "./mediate.ts";
import { metered } from "../spend/gate.ts";
import { DEFAULT_RULEBOOK, parseRulebook, type Rulebook } from "./rulebook.ts";
import type { Deps } from "./service.ts";
import { readRules } from "./store.ts";
import type { TopicScene } from "./topics.ts";

/**
 * The Stammtisch wired to a course: its situations, the model chain, the
 * database, and the rulebook the owner set for it. The one place the routes
 * get their `Deps` from; `service.ts` itself imports none of it.
 *
 * IN THE REQUEST'S COURSE (A06): tables are kept per course, and a table of
 * one course is mediated in that course's pack and drawn from its scenes.
 * The routes hand in the request's course (`http.ts`, `routeCourse`).
 */

/** A course's situations as a table needs them: their lines in the variety, and who says each. */
export function topicScenesOf(scenes: readonly DisplayScene[]): readonly TopicScene[] {
  let made = topicScenes.get(scenes);
  if (!made) {
    made = scenes.map((scene) => ({ id: scene.id, lines: scene.phrases.map((p) => ({ text: p.target, say: p.direction === "say" })) }));
    topicScenes.set(scenes, made);
  }
  return made;
}
/** Each course's scenes are built once (`courseData`), so their table form is made once too. */
const topicScenes = new WeakMap<readonly DisplayScene[], readonly TopicScene[]>();

/** The situation an own topic borrows its lines from: small talk, where the course has it. */
export function fallbackSceneOf(scenes: readonly TopicScene[]): string {
  return scenes.some((s) => s.id === "small-talk") ? "small-talk" : (scenes[0]?.id ?? "");
}

/**
 * Each course's rulebook, read at most every few seconds: a phone at a table
 * asks once a second and a half, and the rules change when the owner presses
 * save.
 */
const RULES_TTL_MS = 5_000;
const cached = new Map<CourseId, { at: number; rules: Rulebook }>();

export async function currentRules(course: CourseId, now = Date.now()): Promise<Rulebook> {
  const known = cached.get(course);
  if (known && now - known.at < RULES_TTL_MS) return known.rules;
  try {
    const rules = parseRulebook(await readRules(run, course));
    cached.set(course, { at: now, rules });
    return rules;
  } catch {
    // The rules could not be read: the last ones known, or the defaults. Never no rules.
    return known?.rules ?? DEFAULT_RULEBOOK;
  }
}

/** After a save, so the next request reads what was saved. */
export function forgetRules(course: CourseId): void {
  cached.delete(course);
}

/** A failed model call at a table: the error's NAME only, to the console and the sink (`exchange/error-name.ts`): a vendor error can echo the line. */
export const tableOnError = (where: string) => (error: unknown) => {
  logFailure("stammtisch", where, error);
  void reportServerError(`/api/stammtisch#${where}`, nameOnly(error));
};

/**
 * What a request needs, for somebody of this tier. Heidi's calls take the route their tier buys (`chainFor`).
 *
 * THE SHARED TABLE CHAIN: the Stammtisch's filter and Heidi's line read it
 * here, and the exchange's writing help and tone rewrite read it through
 * `safeFreeChain`. No auto-router in it for any tier, whatever the
 * environment names: `chainFor` already removes them for every caller, and it
 * is said again here so this chain does not depend on how it was built.
 */
export function tableChain(tier: Tier, env: Record<string, string | undefined> = process.env) {
  const routed = modelChain(null, env, tier);
  // Somebody is waiting for one line: the quick models first.
  const chain = quickFirst(withoutBanned(routed.chain));
  // A free person's table talk is paid for by the free pool and never by the capped paid fallback the free
  // chain keeps for chat turns: a screen of one line is not worth the day's paid calls (`mediate.ts`).
  return { ...routed, chain: tier === "free" ? chain.filter((link) => !link.provider.paid) : chain };
}

/** What a table needs of its course: the course's id, its pack, its scenes. */
export type TableCourse = Pick<CourseData, "course" | "pack" | "scenes">;

export function depsFor(tier: Tier, data: TableCourse, signal?: AbortSignal, actorId?: string): Deps {
  const chain = tableChain(tier);
  // The plan's franc meter (`spend/gate.ts`): a call on a billed link is held first; at a spent meter the same
  // call runs on the free table chain. Free, and a tier whose chain bills nothing, are not counted.
  const onTier = <T>(work: (links: typeof chain) => Promise<T>) =>
    metered({ actorId, tier }, "table", (served) => work(served === tier ? chain : tableChain("free")), { chain: chain.chain }).then((ran) => ran.result);
  const scenes = topicScenesOf(data.scenes);
  const pack = data.pack;
  return {
    run,
    course: data.course.id,
    pack,
    scenes,
    fallbackScene: fallbackSceneOf(scenes),
    secret: sessionSecret(),
    mediate: (text, ask) => onTier((links) => mediate(text, ask, { pack, chain: links, health: llmHealth, signal, onError: tableOnError("mediate") })),
    heidi: (topic, lines) => onTier((links) => heidiLine(topic, lines, { pack, chain: links, health: llmHealth, signal, onError: tableOnError("heidi") })),
    paid: async () => tier !== "free",
    seed: () => randomInt(0, 2 ** 31 - 1),
  };
}

export async function depsOf(actorId: string, data: TableCourse, signal?: AbortSignal): Promise<Deps> {
  return depsFor(await tierOf(actorId), data, signal, actorId);
}
