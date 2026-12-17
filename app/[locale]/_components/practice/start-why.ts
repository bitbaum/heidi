import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { focusScope, freeToChoose, type Focus } from "@/lib/domain/practice/focus";
import type { Lean } from "@/lib/domain/practice/lean";
import type { Scope } from "@/lib/domain/practice/scope";
import { whyOfStart, whyText, type RoundFrom } from "@/lib/domain/practice/why";

/**
 * «Why this round» on a button that starts one: the dock's «Practise», the
 * next step, the start on `/practice`. Built from the two things the planner
 * will read (the scope and the lean), with no counts: the round does not
 * exist yet (`whyOfStart`). The session screen then says the counted line.
 *
 * `nameOf` names a page's scope (`practice/scope-name.ts`); a caller that
 * only ever starts everything or the learner's own situations can leave it.
 */
export function startWhy(
  words: Dictionary["practice"]["roundWhy"],
  locale: Locale,
  scope: Scope,
  focus: Focus | null,
  lean: Lean | null,
  nameOf: (scope: Scope) => string = () => "",
): string {
  const own = focusScope(focus);
  const mine = own.kind !== "all" && own.kind === scope.kind && own.id === scope.id;
  const from: RoundFrom = scope.kind === "all" ? { kind: "all" } : mine ? { kind: "focus" } : { kind: "scope", name: nameOf(scope) };
  const scenes = scope.kind === "all" ? null : (focus?.scenes ?? []);
  return whyText(whyOfStart({ from, lean, scenes, leans: freeToChoose(scope, focus) }), words, locale);
}
