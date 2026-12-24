import { LADDER_PACKS } from "../../../lexicon/active.ts";
import { safeFormFor, type Entry, type Ladder, type LadderPack, type Style } from "../../../lexicon/ladder.ts";
import { standardPairs, type VarietyPack } from "../../../variety/pack.ts";
import { QUESTION_OPTIONS, type QuestionItem } from "../types.ts";
import { place } from "../templates/template.ts";
import type { ExerciseKind } from "./kind.ts";

/**
 * «kotzen» — which says the same thing politely, to a nurse?
 *
 * WHAT IT TESTS, and why it is hard in the right way. The prompt is a blunt
 * word a learner hears every day; the options are ALL polite, and only one of
 * them means the same thing («sich übergeben» beside «aufstoßen», «Wasser
 * lassen», «Stuhlgang haben»). So it cannot be answered by picking the
 * nicest-sounding option or by spotting a German cognate: the learner has to
 * know which polite phrase belongs to which blunt word. That mapping is the
 * thing people get wrong at the doctor's, and the reason the owner asked for
 * "synonyms and polite ways and styles of speech" (2026-12-10).
 *
 * LANGUAGE-NEUTRAL. The ladders are keyed by concept and the course decides
 * which language's ladders are asked: the taught variety's own, else its
 * bridge's. A Zurich learner answers in Standard German at the doctor's, which
 * is the product's own thesis (understand the dialect, reply in German), so
 * the German ladder is exactly what they need; a future German or French
 * course gets its own ladders as the taught language.
 *
 * NOTHING UNCHECKED IS ASKED. A prompt or an answer whose register was not
 * read in its source (`Entry.checked`) is left out: a question teaches its
 * answer as fact.
 */

/** The rungs a learner might bring to the doctor's by mistake. */
const BLUNT: readonly Style[] = ["coarse", "casual", "child"];

function primary(tag: string): string {
  return tag.split("-")[0]!.toLowerCase();
}

/** The ladder packs a course asks, and whether their forms are its target or its bridge. */
export function laddersFor(pack: VarietyPack, packs: readonly LadderPack[] = LADDER_PACKS): { pack: LadderPack; optionsIn: "target" | "bridge" }[] {
  // A regional course (`fr-CH`, `de-CH`) asks its language's ladders (`fr`,
  // `de`) as its own; a variety's own pack (`gsw-u-sd-chzh`) wins over them.
  const exact = packs.filter((p) => p.variety === pack.tag && p.ladders.length > 0);
  const own = exact.length > 0 ? exact : packs.filter((p) => p.variety === primary(pack.tag) && p.ladders.length > 0);
  if (own.length > 0) return own.map((p) => ({ pack: p, optionsIn: "target" }));
  // The bridge's ladders stand in only where the bridge is a standard of the taught language (German for Zurich German).
  // A bridge that only explains is another language: an English course asked which German word for «pissen» is polite (2026-12-24).
  const bridge = pack.bridges[0]?.tag;
  if (!bridge || !standardPairs(pack)) return [];
  return packs
    .filter((p) => primary(p.variety) === primary(bridge) && p.ladders.length > 0)
    .map((p) => ({ pack: p, optionsIn: "bridge" }));
}

/** The safest form of a ladder whose register was checked: an unchecked rung is skipped, never asked. */
function checkedSafe(ladder: Ladder): Entry | undefined {
  return safeFormFor({ ...ladder, entries: ladder.entries.filter((e) => e.checked) });
}

/**
 * The wrong options: the checked safe forms of OTHER ladders, the same area
 * first (another body function beside «to vomit»), in pack order so the
 * result is reproducible.
 */
function decoys(ladder: Ladder, pool: readonly Ladder[], right: string): string[] {
  const others = pool.filter((l) => l.id !== ladder.id);
  const sameArea = [...others.filter((l) => l.area === ladder.area), ...others.filter((l) => l.area !== ladder.area)];
  // Marked rungs first: if the answer is the one option that SOUNDS polite or
  // clinical, the question is answered by its tone and tests nothing.
  const marked = (l: Ladder) => (["polite", "euphemism", "medical"] as Style[]).includes(checkedSafe(l)?.style ?? "neutral");
  const ordered = [...sameArea.filter(marked), ...sameArea.filter((l) => !marked(l))];
  const out: string[] = [];
  for (const other of ordered) {
    const form = checkedSafe(other)?.form;
    if (form && form !== right && !out.includes(form)) out.push(form);
    if (out.length === QUESTION_OPTIONS - 1) break;
  }
  return out;
}

/**
 * Ladders whose safe form is not the same act as their blunt forms, so the
 * question's key would be wrong. «fart»: «Blähungen haben» is to be bloated,
 * not to pass wind, yet «furzen» and «pupsen» were asked with it as the key
 * (audit and owner, 2026-12-16). Kept as a ladder (the page shows all three
 * forms with their glosses); not asked until a checked safe form of the act exists.
 */
const NOT_ASKED: ReadonlySet<string> = new Set(["fart"]);

export function registerItems(pack: VarietyPack, packs: readonly LadderPack[] = LADDER_PACKS): QuestionItem[] {
  const items: QuestionItem[] = [];
  const found = laddersFor(pack, packs);
  // Decoys come from every pack of the same language: a small pack alone may
  // not hold three other concepts with a checked safe form.
  const pool = found.flatMap((f) => f.pack.ladders);
  for (const { pack: ladders, optionsIn } of found) {
    for (const ladder of ladders.ladders) {
      if (NOT_ASKED.has(ladder.id)) continue;
      const safe = checkedSafe(ladder);
      if (!safe) continue;
      const wrong = decoys(ladder, pool, safe.form);
      if (wrong.length < QUESTION_OPTIONS - 1) continue;
      for (const blunt of ladder.entries) {
        if (!blunt.checked || !BLUNT.includes(blunt.style)) continue;
        const id = `register:${ladders.id}:${ladder.id}:${blunt.form}`;
        const { options, answer } = place(id, safe.form, wrong);
        items.push({
          id,
          kind: "register",
          marking: "objective",
          german: blunt.form,
          options,
          optionsIn,
          answer,
          lesson: "register-polite",
          slots: { word: blunt.form, means: safe.form },
          // The level is the course's to give (`levels.ts`), like every other item's.
          source: { kind: "ladder", ladder: ladder.id, area: ladder.area },
        });
      }
    }
  }
  return items;
}

export const REGISTER_KIND: ExerciseKind = {
  id: "register",
  answering: "tap",
  decisions: "one",
  marking: "objective",
  fromPack: true,
  generate: (m) => registerItems(m.pack),
};
