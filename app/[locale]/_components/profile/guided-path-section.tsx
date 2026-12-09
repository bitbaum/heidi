import { exchangeEnabled } from "@/lib/domain/exchange/enabled";
import { ACTIVE_COURSE } from "@/lib/course/registry";
import { GUIDED_CHECKPOINTS, GUIDED_LESSONS, GUIDED_PATHS, ROLE_PLAYS } from "@/lib/variety/guided";
import { CHALLENGE_SIZE } from "@/lib/domain/play/questions";
import { playablePool } from "@/lib/domain/play/subject";
import { testable } from "@/lib/domain/practice/mode";
import { sittingPool } from "@/lib/domain/practice/pool";
import { ASKED_ITEMS } from "@/lib/domain/practice/published";
import { askableLines } from "@/lib/domain/practice/situation-strength";
import type { Locale } from "@/lib/i18n/locales";
import { GuidedPath } from "./guided-path";

export function GuidedPathSection({ locale, titles, compact }: {
  locale: Locale;
  titles: Readonly<Record<string, { title: string }>>;
  compact?: boolean;
}) {
  const paths = GUIDED_PATHS.filter((path) => path.course === ACTIVE_COURSE.id);
  if (paths.length === 0) return null;
  return <GuidedPath exchangeAvailable={exchangeEnabled()} locale={locale} course={ACTIVE_COURSE.id} paths={paths} scenes={pathScenes(titles)} checkpoints={GUIDED_CHECKPOINTS} compact={compact} />;
}

function pathScenes(titles: Readonly<Record<string, { title: string }>>) {
  const lines = askableLines(ASKED_ITEMS);
  return Object.fromEntries(GUIDED_PATHS.flatMap((path) => path.lessons).map((id) => [
    id,
    {
      title: titles[id]?.title ?? id,
      rolePlay: ROLE_PLAYS[id],
      lesson: GUIDED_LESSONS[id],
      lines: [...(lines.get(id) ?? [])],
      playable: playablePool({ kind: "scene", id }).length >= CHALLENGE_SIZE,
      canTest: testable(sittingPool({ kind: "scene", id })),
    },
  ]));
}
