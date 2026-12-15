import { ACTIVE_COURSE } from "@/lib/course/registry";
import { activeGuided, type Guided } from "@/lib/variety/guided";
import { CHALLENGE_SIZE } from "@/lib/domain/play/questions";
import { playablePool } from "@/lib/domain/play/subject";
import { testable } from "@/lib/domain/practice/mode";
import { sittingPool } from "@/lib/domain/practice/pool";
import { ASKED_ITEMS } from "@/lib/domain/practice/published";
import { askableLines } from "@/lib/domain/practice/situation-strength";
import type { Locale } from "@/lib/i18n/locales";
import { GuidedPath } from "./guided-path";
import { getDictionary } from "@/lib/i18n";
import { sceneLookup } from "@/lib/domain/warmup/run";
import { WARMUP_ITEMS } from "../../warmup/items";
import { SITUATIONS } from "@/lib/situations/active";
import { sameSkillAs } from "@/lib/situations/skills";

export function GuidedPathSection({ locale, titles, compact }: {
  locale: Locale;
  titles: Readonly<Record<string, { title: string }>>;
  compact?: boolean;
}) {
  const guided = activeGuided();
  const paths = guided.paths.filter((path) => path.course === ACTIVE_COURSE.id);
  if (paths.length === 0) return null;
  return <GuidedPath locale={locale} course={ACTIVE_COURSE.id} paths={paths} scenes={pathScenes(guided, titles)} checkpoints={guided.checkpoints} compact={compact} warmupScenes={warmupScenes()} placementT={getDictionary(locale).placement} skills={pathSkills(guided, titles)} pathT={getDictionary(locale).learningPath} />;
}

/**
 * «Same skill as in …» (L06): for each lesson, up to two other scenes that
 * practise the same skill, those on a guided path first, by title.
 */
function pathSkills(guided: Guided, titles: Readonly<Record<string, { title: string }>>) {
  const lessons = [...new Set(guided.paths.flatMap((path) => path.lessons))];
  const same = sameSkillAs(lessons, SITUATIONS, lessons);
  return Object.fromEntries(Object.entries(same).map(([id, entries]) => [
    id,
    entries.map(({ skill, scenes }) => ({ skill, titles: scenes.slice(0, 2).map((scene) => titles[scene]?.title ?? scene) })),
  ]));
}

/** Which scene each warm-up line comes from: the one small map the warm-up's portrait is read with. */
function warmupScenes(): Record<string, string> {
  const sceneOf = sceneLookup(WARMUP_ITEMS);
  return Object.fromEntries(WARMUP_ITEMS.flatMap((item) => (sceneOf(item.id) ? [[item.id, sceneOf(item.id)!]] : [])));
}

function pathScenes(guided: Guided, titles: Readonly<Record<string, { title: string }>>) {
  const lines = askableLines(ASKED_ITEMS);
  return Object.fromEntries(guided.paths.flatMap((path) => path.lessons).map((id) => [
    id,
    {
      title: titles[id]?.title ?? id,
      rolePlay: guided.rolePlays[id],
      lesson: guided.lessons[id],
      lines: [...(lines.get(id) ?? [])],
      playable: playablePool({ kind: "scene", id }).length >= CHALLENGE_SIZE,
      canTest: testable(sittingPool({ kind: "scene", id })),
    },
  ]));
}
