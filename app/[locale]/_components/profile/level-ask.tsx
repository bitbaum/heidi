"use client";

import type { Dictionary } from "@/lib/i18n";
import { HEARS, withHears } from "@/lib/domain/profile/profile";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { profileStore } from "./profile-store";

/**
 * «How much do you understand already?», asked where the answer changes what
 * comes next: above the path and the round, before anything is taught. One
 * tap, then it is gone; the profile holds it and can change it. Without an
 * answer everything starts at the beginning, which is right for a beginner
 * and an insult to somebody who has the language (owner, 2026-12-31).
 */
export function LevelAsk({ t }: { t: Dictionary["profile"]["hears"] }) {
  const ready = useStorageReady();
  const record = useBrowserStore(profileStore);
  if (!ready || record?.hears) return null;
  return (
    <section aria-labelledby="level-ask" className="mb-8 max-w-2xl rounded-card border border-border-subtle bg-surface-card p-4 sm:p-5" data-level-ask>
      <h2 id="level-ask" className="m-0 font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
        {t.question}
      </h2>
      <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{t.help}</p>
      <div role="group" aria-labelledby="level-ask" className="mt-4 grid grid-cols-safe gap-2 sm:grid-cols-3">
        {HEARS.map((hears) => (
          <button
            key={hears}
            type="button"
            data-level={hears}
            onClick={() => profileStore.write(withHears(profileStore.read(), hears))}
            className="choice flex min-h-14 min-w-0 flex-col items-start justify-center gap-0.5 px-4 py-3 text-left"
          >
            <span className="font-heading text-base font-semibold leading-snug text-fg-primary">{t.options[hears].title}</span>
            <span className="text-sm leading-snug text-fg-secondary">{t.options[hears].hint}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
