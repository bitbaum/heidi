"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { Actions, PRIMARY, SECONDARY } from "../exercises/actions";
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
    <div className="mt-3 rounded-control border border-border-strong bg-surface-raised p-5 sm:p-6">
      <p className="mb-0 max-w-measure font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
        {scopeLabel ? fill(f.allSeen, { what: scopeLabel }) : f.allSeenPlain}
      </p>
      <Actions>
        {widenHref ? (
          <Link href={widenHref} replace className={`${PRIMARY} inline-flex items-center justify-center`}>
            {f.widen}
          </Link>
        ) : (
          <CloseLink href={closeHref} className={`${PRIMARY} inline-flex items-center justify-center`}>
            {sessionT.finish}
          </CloseLink>
        )}
        <button type="button" onClick={onAgain} className={SECONDARY}>
          {f.againAnyway}
        </button>
      </Actions>
    </div>
  );
}
