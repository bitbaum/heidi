"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { drillPath, type Drill } from "@/lib/domain/progress/links";
import { rememberOrigin } from "../session/origin";

/**
 * Into a sitting from the map or its card, in one tap: the scope, and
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

/** The two sizes of button the sheet and the card use: one filled, the rest outlined. */
export const BUTTON = {
  primary: "inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 text-base font-medium text-on-action hover:opacity-90",
  secondary:
    "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-5 text-base font-medium text-fg-primary hover:bg-surface-sunk",
} as const;
