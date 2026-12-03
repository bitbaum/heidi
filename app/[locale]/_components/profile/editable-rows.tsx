"use client";

import { useCallback, useState } from "react";
import type { Profile, StepId } from "@/lib/domain/profile/profile";
import { ProfileQuestion } from "./question";
import { profileRows, ProfileRows } from "./rows";
import type { ProfileKit } from "./use-profile";

/**
 * The profile's rows, each changed where it stands: a tap on a row opens the
 * SAME question the setup asks (`ProfileQuestion`) under it.
 *
 * ONE COMPONENT FOR BOTH PLACES AN ANSWER IS READ BACK: the card on «Mein
 * Bereich» and the summary the setup ends on. The summary used to be a list
 * to read, with one way back that led through every question again; an
 * answer is now corrected on the line that states it.
 */
export function EditableProfileRows({ kit, profile, bridgeOffered }: { kit: ProfileKit; profile: Profile; bridgeOffered: boolean }) {
  const [open, setOpen] = useState<StepId | null>(null);
  const close = useCallback(() => setOpen(null), []);

  return (
    <ProfileRows
      rows={profileRows(profile, kit, bridgeOffered)}
      openStep={open}
      onOpen={(step) => setOpen((now) => (now === step ? null : step))}
      onClose={close}
      renderOpen={(step) => (
        <>
          <ProfileQuestion step={step} kit={kit} profile={profile} heading="h3" onAnswered={close} />
          <button
            type="button"
            onClick={close}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-surface-raised"
          >
            {kit.t.done}
          </button>
        </>
      )}
    />
  );
}
