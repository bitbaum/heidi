"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { drillPath, runPath, type Drill } from "@/lib/domain/progress/links";
import type { Action, Status } from "@/lib/domain/progress/plan";
import { rememberOrigin } from "../session/origin";
import type { KnowledgeKit } from "./knowledge-kit";

/**
 * Into a sitting from «Was du kannst» or its card, in one tap: the scope, and
 * `goal=nail` for «Bis es sitzt». Closes back to the page it was pressed on,
 * like every other way into a sitting (`SessionLink`).
 */
export function DrillLink({ locale, drill, nail, className, children }: { locale: string; drill: Drill; nail?: boolean; className?: string; children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <Link href={drillPath(locale, drill, { nail, back: pathname })} prefetch={false} onClick={() => rememberOrigin()} className={className}>
      {children}
    </Link>
  );
}

/** One `Action` of the plan as a link: the guided run, a sitting, or a sitting until it sits. */
export function ActionLink({ locale, action, className, children }: { locale: string; action: Action; className?: string; children: React.ReactNode }) {
  if (action.kind === "run")
    return (
      <Link href={runPath(locale, action.scene)} prefetch={false} className={className}>
        {children}
      </Link>
    );
  return (
    <DrillLink locale={locale} drill={action.drill} nail={action.kind === "nail"} className={className}>
      {children}
    </DrillLink>
  );
}

/** The word on an action: «Starten» for what is new, «Bis es sitzt» for what wobbles, «Üben» for the rest. */
export function actionLabel(t: KnowledgeKit["t"], action: Action, status?: Status): string {
  if (action.kind === "nail") return t.act.nail;
  if (action.kind === "run" || status === "new") return t.act.start;
  return t.act.practise;
}

/** The two sizes of button the page and the card use: one filled, the rest outlined. */
export const BUTTON = {
  primary: "inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 text-base font-medium text-on-action hover:opacity-90",
  secondary:
    "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-5 text-base font-medium text-fg-primary hover:bg-surface-sunk",
} as const;
