import { BACK_PARAM } from "../practice/sitting.ts";
import { MAX_SCOPE_SCENES, MAX_SCOPE_WORDS } from "../practice/scope.ts";

/**
 * Where «Üben» and «Bis es sitzt» go from the knowledge map and its card.
 *
 * THE SITTING'S OWN ADDRESS (plan of 2026-12-03, binding between workstreams):
 * `/[locale]/practice/session?` + one scope key + optional `goal=nail`.
 * `module=<situation area>` and `goal=nail` are read by the session screen;
 * a build that does not know `goal` yet opens an ordinary sitting on the same
 * scope, which is still the right questions.
 */
export type Drill =
  | { key: "scene" | "topic" | "group" | "module"; id: string }
  | { key: "scenes"; ids: readonly string[] }
  | { key: "words"; words: readonly string[] };

export function drillPath(locale: string, drill: Drill, { nail = false, back }: { nail?: boolean; back?: string } = {}): string {
  const params = new URLSearchParams();
  if (drill.key === "scenes") {
    // One situation is the `scene` scope, so its sitting is named and resumed as before.
    if (drill.ids.length === 1) params.set("scene", drill.ids[0]!);
    else params.set("scenes", drill.ids.slice(0, MAX_SCOPE_SCENES).join(","));
  } else if (drill.key === "words") params.set("words", drill.words.slice(0, MAX_SCOPE_WORDS).join(","));
  else params.set(drill.key, drill.id);
  if (nail) params.set("goal", "nail");
  if (back) params.set(BACK_PARAM, back);
  return `/${locale}/practice/session?${params.toString()}`;
}

/** The guided run of one situation: «Situation starten». `back`: the page closing it returns to; else the situation's own. */
export function runPath(locale: string, scene: string, back?: string): string {
  return `/${locale}/situations/${scene}/run${back ? `?${new URLSearchParams({ [BACK_PARAM]: back })}` : ""}`;
}
