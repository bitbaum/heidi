"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useDismiss } from "../shared/use-dismiss";
import { Chevron } from "./app-rows";

const onHash = (changed: () => void) => {
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
};

/**
 * A section that is a row to tap on a phone, and the section it always was
 * from 48rem. A page of ten sections is then ten rows on one screen.
 *
 * A link to the section, or to something inside it (`anchors`), opens it.
 */
export function PhoneFold({
  id,
  title,
  meta,
  heading,
  anchors = [],
  className = "",
  labelledBy,
  startOpen = false,
  level: Heading = "h2",
  children,
}: {
  id?: string;
  title: string;
  /** A small fact beside the title in the row: how many are inside. */
  meta?: string;
  /** The heading as it is drawn from 48rem. */
  heading: React.ReactNode;
  anchors?: readonly string[];
  className?: string;
  labelledBy?: string;
  /** Open on a phone from the start: a page of one or two sections has nothing to fold. */
  startOpen?: boolean;
  /** The heading's level on a phone: `h3` for a fold under a section's own heading. */
  level?: "h2" | "h3";
  children: React.ReactNode;
}) {
  const body = useId();
  const hash = useSyncExternalStore(onHash, () => decodeURIComponent(location.hash.slice(1)), () => "");
  const linked = hash !== "" && (hash === id || anchors.includes(hash));
  const [chosen, setChosen] = useState<boolean | null>(null);
  const open = chosen ?? (linked || startOpen);
  const section = useRef<HTMLElement>(null);
  const row = useRef<HTMLButtonElement>(null);
  // It opens in the page, not over it: a tap elsewhere leaves it open.
  useDismiss({ open, onDismiss: () => setChosen(false), containerRef: section, focusRef: row, onPointerOutside: false, onNavigate: false });

  // The browser scrolled before the section was open; go to it now it is.
  useEffect(() => {
    if (linked) document.getElementById(hash)?.scrollIntoView({ block: "start" });
  }, [linked, hash]);

  return (
    <section ref={section} id={id} aria-labelledby={labelledBy} className={className} data-phone-fold>
      <Heading className="m-0 md:hidden">
        <button ref={row} type="button" aria-expanded={open} aria-controls={body} onClick={() => setChosen(!open)} className="flex min-h-14 w-full items-center justify-between gap-4 py-2.5 text-left text-base font-medium leading-snug text-fg-primary">
          <span className="min-w-0 wrap-anywhere">{title}</span>
          <span className="flex shrink-0 items-center gap-2 text-sm font-normal tabular-nums text-fg-muted">
            {meta}
            <Chevron down={open} />
          </span>
        </button>
      </Heading>
      <div className="max-md:hidden">{heading}</div>
      <div id={body} className={open ? "max-md:pb-8" : "max-md:hidden"}>{children}</div>
    </section>
  );
}
