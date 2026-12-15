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

export function GuidedPathSection({ locale, titles, compact }: {
  locale: Locale;
  titles: Readonly<Record<string, { title: string }>>;
  compact?: boolean;
}) {
  const guided = activeGuided();
  const paths = guided.paths.filter((path) => path.course === ACTIVE_COURSE.id);
  if (paths.length === 0) return null;
  return <GuidedPath locale={locale} course={ACTIVE_COURSE.id} paths={paths} scenes={pathScenes(guided, titles)} checkpoints={guided.checkpoints} lt={getDictionary(locale).learning.path} compact={compact} />;
}

export function pathScenes(guided: Guided, titles: Readonly<Record<string, { title: string }>>) {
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
