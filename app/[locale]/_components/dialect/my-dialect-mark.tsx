"use client";

import { useBrowserStore } from "@/lib/browser/store";
import { profileStore } from "../profile/profile-store";

/**
 * «your dialect» beside the area the learner said they hear around them
 * (the profile's `dialect`, asked in the setup).
 *
 * A LABEL, NOTHING MORE (dialects doc §2.7: "your dialect first, others one
 * tap away and visibly labelled"). It changes no order and filters nothing,
 * and with no answer it renders nothing: the pages stay what they are for
 * everybody else. It reads the browser's own profile, so it appears after
 * the page has loaded and is never in the server's HTML.
 */
export function MyDialectMark({ area, label, className = "" }: { area: string; label: string; className?: string }) {
  const record = useBrowserStore(profileStore);
  if (record?.dialect !== area) return null;
  return (
    <span data-my-dialect className={`inline-block rounded-control border border-border-strong px-2 py-0.5 font-mono text-caption uppercase tracking-caps text-fg-primary ${className}`}>
      {label}
    </span>
  );
}
