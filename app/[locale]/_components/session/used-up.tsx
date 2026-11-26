"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { Ending, ENDING_PRIMARY, ENDING_QUIET } from "../shared/ending";
import { CloseLink } from "./links";

/**
 * Nothing due and nothing new: the scope is used up for now. Said, with the
 * way on — instead of dealing the same questions again as if they were a
 * sitting. "Again anyway" is there for the learner who wants exactly that.
 */
export function UsedUp({
  t,
  sessionT,
  scopeLabel,
  widenHref,
  closeHref,
  onAgain,
}: {
  t: Dictionary["practice"];
  sessionT: Dictionary["session"];
  scopeLabel?: string;
  widenHref?: string;
  closeHref: string;
  onAgain: () => void;
}) {
  const f = t.fresh;
  return (
    <Ending
      title={scopeLabel ? fill(f.allSeen, { what: scopeLabel }) : f.allSeenPlain}
      primary={
        widenHref ? (
          <Link href={widenHref} replace className={ENDING_PRIMARY}>
            {f.widen}
          </Link>
        ) : (
          <CloseLink href={closeHref} className={ENDING_PRIMARY}>
            {sessionT.finish}
          </CloseLink>
        )
      }
      secondary={
        <button type="button" onClick={onAgain} className={ENDING_QUIET}>
          {f.againAnyway}
        </button>
      }
    />
  );
}
