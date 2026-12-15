"use client";

import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { CORRECTION_STYLES, DEFAULT_CORRECTION, DEFAULT_LENGTH, SESSION_LENGTHS } from "@/lib/domain/profile/preferences";
import { sessionSize } from "@/lib/domain/practice/mode";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { ProfileRecord } from "@/lib/domain/profile/profile";
import { profileStore } from "../profile/profile-store";

/**
 * Two presentation preferences (L07), each a row of three like «How hard»
 * (`difficulty.tsx`): how long a sitting is, and how the conversation
 * partner corrects. Kept in the profile record, so they travel with it.
 * The line under each says what the choice does, in numbers where it has
 * them: «8 questions a sitting».
 */
export function PracticePreferences({ t, className = "" }: { t: Dictionary["learning"]["prefs"]; className?: string }) {
  const ready = useStorageReady();
  const record = useBrowserStore(profileStore);
  const length = record?.sessionLength ?? DEFAULT_LENGTH;
  const correction = record?.correctionStyle ?? DEFAULT_CORRECTION;
  const write = (change: Partial<Pick<ProfileRecord, "sessionLength" | "correctionStyle">>) => profileStore.write({ ...profileStore.read(), ...change, at: new Date().toISOString() });

  return (
    <div className={`flex min-w-0 flex-col gap-6 ${className}`} data-practice-preferences>
      <div className="min-w-0">
        <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.lengthTitle}</h2>
        <div role="group" aria-label={t.lengthTitle} className="mt-2 grid grid-cols-3 gap-2">
          {SESSION_LENGTHS.map((value) => (
            <button
              key={value}
              type="button"
              disabled={!ready}
              aria-pressed={ready && value === length}
              onClick={() => write({ sessionLength: value })}
              className="choice min-h-11 min-w-0 px-1 py-2 text-center font-heading text-sm font-semibold tracking-display xs:px-3 xs:text-base"
            >
              {t.length[value]}
            </button>
          ))}
        </div>
        <p className="mb-0 mt-2 min-h-5 text-sm text-fg-secondary">{ready ? fill(t.lengthNow, { n: String(sessionSize("mixed", length)) }) : ""}</p>
      </div>
      <div className="min-w-0">
        <h2 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.correctionTitle}</h2>
        <div role="group" aria-label={t.correctionTitle} className="mt-2 grid grid-cols-3 gap-2">
          {CORRECTION_STYLES.map((value) => (
            <button
              key={value}
              type="button"
              disabled={!ready}
              aria-pressed={ready && value === correction}
              onClick={() => write({ correctionStyle: value })}
              className="choice min-h-11 min-w-0 px-1 py-2 text-center font-heading text-sm font-semibold tracking-display xs:px-3 xs:text-base"
            >
              {t.correction[value]}
            </button>
          ))}
        </div>
        <p className="mb-0 mt-2 min-h-5 text-sm text-fg-secondary">{ready ? t.correctionNow[correction] : ""}</p>
      </div>
    </div>
  );
}
