"use client";

import type { Dictionary } from "@/lib/i18n";
import { withInterests } from "@/lib/domain/profile/profile";
import { INTERESTS, toggleInterest, type Interest } from "@/lib/listening/interests";
import { profileStore } from "./profile-store";

/**
 * «Was interessiert dich?» as tiles: several may be chosen, each tap is kept
 * at once (the profile's own record), and none is as valid an answer as nine.
 *
 * ONE COMPONENT, wherever it is asked: in the setup, on the profile card and
 * beside the suggestions on the listening page, so the question cannot read
 * one way in one place and another in the next.
 */
export function InterestTiles({ options, label, chosen }: { options: Dictionary["profile"]["interests"]["options"]; label: string; chosen: readonly Interest[] }) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-safe gap-2 sm:grid-cols-2">
      {INTERESTS.map((interest) => (
        <button
          key={interest}
          type="button"
          aria-pressed={chosen.includes(interest)}
          onClick={() => profileStore.write(withInterests(profileStore.read(), toggleInterest(chosen, interest)))}
          className="choice flex min-h-12 w-full min-w-0 items-center px-4 py-2 text-left text-base font-medium leading-snug text-fg-primary"
        >
          {options[interest]}
        </button>
      ))}
    </div>
  );
}
