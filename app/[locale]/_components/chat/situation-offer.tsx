"use client";

import { useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { sceneHref } from "../situations/scene-flow";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { focusStore } from "@/lib/browser/focus-store";
import { focusOf } from "@/lib/domain/practice/focus";

/**
 * «Das klingt nach «Schule». Zu deinen Situationen hinzufügen?»
 *
 * The answer may name a situation of the course the pasted message belongs to
 * and the learner has not chosen (`Answer.situation`, `learner.ts`). It is a
 * question, and nothing is added until they tap: «Meine Situationen» is what
 * they SAID they need, so nothing but their own tap writes to it.
 *
 * Shown only while the scene is still not theirs (they may have added it
 * elsewhere since), and only where the dictionary has a title for it: an id
 * the model made up that slipped through has no title and draws nothing.
 */
export function SituationOffer({ scene, title, t, locale }: { locale?: Locale; scene: string; title: string | undefined; t: Dictionary["chat"]["addSituation"] }) {
  const ready = useStorageReady();
  const chosen = useBrowserStore(focusStore)?.scenes ?? [];
  const [added, setAdded] = useState(false);
  if (!ready || !title) return null;
  if (added) {
    return (
      <p role="status" className="mb-0 mt-3 flex flex-wrap items-center gap-x-4 text-sm leading-relaxed text-fg-secondary">
        {fill(t.added, { scene: title })}
        {/* On to it, now that they said they need it. */}
        {locale && <Link href={sceneHref(locale, scene)} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
          {title} →
        </Link>}
      </p>
    );
  }
  if (chosen.includes(scene)) return null;
  return (
    <div className="mt-3 flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1" data-situation-offer={scene}>
      <p className="mb-0 min-w-0 text-sm leading-relaxed text-fg-secondary">{fill(t.offer, { scene: title })}</p>
      <button
        type="button"
        onClick={() => {
          focusStore.write(focusOf([...(focusStore.read()?.scenes ?? []), scene]));
          setAdded(true);
        }}
        className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary hover:bg-surface-raised"
      >
        {t.add}
      </button>
    </div>
  );
}
