"use client";

import { useState } from "react";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { focusOf } from "@/lib/domain/practice/focus";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Reason } from "@/lib/situations/pack";
import { focusStore } from "@/lib/browser/focus-store";

export type SituationDomain = { id: string; title: string; scenes: { id: string; title: string; reasons: readonly Reason[] }[] };

const SECONDARY =
  "inline-flex min-h-12 items-center justify-center rounded-control border border-border-strong px-5 text-center font-medium text-fg-primary transition-colors hover:bg-surface-raised";

/**
 * "Meine Situationen" — the first thing a new learner is asked, and from then
 * on the one obvious next step.
 *
 * Nobody asked what somebody needs Swiss German FOR, so a nurse, a parent and
 * a new colleague all met the same items. Asked once, here, the answer decides
 * what every "practise" button draws from (`focusScope`). It is never a wall:
 * the button that starts a sitting is above it, on every page it is on, and
 * works with nothing chosen.
 *
 * A TAP IS THE CHOICE. Each tile writes the record as it is pressed, so the
 * start button above already means "these" — it used to start everything
 * unless the learner found this form's own button. That is also why the form
 * carries no filled button: it tailors the sitting, it does not start one.
 */
export function MySituations({
  t,
  domains,
}: {
  t: Dictionary["mySituations"];
  domains: SituationDomain[];
}) {
  const ready = useStorageReady();
  const focus = useBrowserStore(focusStore);
  const [editing, setEditing] = useState(false);

  // Nothing is drawn until the browser's record is read: a learner who has
  // chosen must not watch the question flash up and vanish.
  if (!ready) return <div aria-hidden="true" className="min-h-48 rounded-control bg-surface-raised" />;

  const titles = new Map(domains.flatMap((d) => d.scenes.map((s) => [s.id, s.title] as const)));
  const chosen = focus?.scenes ?? [];

  if (chosen.length > 0 && !editing) {
    return (
      <section aria-labelledby="my-situations" className="card p-5 sm:p-6">
        <h2 id="my-situations" className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
          {t.chosenTitle}
        </h2>
        <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">{t.chosenLead}</p>
        {/* Many of one kind: one line that scrolls sideways, never a wrapping heap. */}
        <ul className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-6 sm:px-6">
          {chosen.map((id) => (
            <li key={id} className="shrink-0 rounded-control border border-border-subtle bg-surface-page px-3 py-2 text-sm text-fg-primary">
              {titles.get(id) ?? id}
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setEditing(true)} className={`${SECONDARY} mt-5`}>
          {t.change}
        </button>
      </section>
    );
  }

  const toggle = (id: string) => {
    // Stay on the form: the first tile pressed must not swap it for the summary.
    setEditing(true);
    focusStore.write(focusOf(chosen.includes(id) ? chosen.filter((s) => s !== id) : [...chosen, id]));
  };

  return (
    <section aria-labelledby="my-situations" className="card p-5 sm:p-6">
      <h2 id="my-situations" className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
        {t.title}
      </h2>
      <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.lead}</p>

      <SituationTiles domains={domains} chosen={chosen} onToggle={toggle} />

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <p aria-live="polite" className="mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">
          {fill(t.picked, { n: String(chosen.length) })}
        </p>
        {chosen.length > 0 && (
          <button type="button" onClick={() => setEditing(false)} className={SECONDARY}>
            {t.done}
          </button>
        )}
      </div>
    </section>
  );
}

/**
 * The situations as tiles, by domain. One grid for both places a learner
 * chooses them: «Meine Situationen» on the practice page and the profile.
 */
export function SituationTiles({
  domains,
  chosen,
  onToggle,
}: {
  domains: SituationDomain[];
  chosen: readonly string[];
  onToggle: (id: string) => void;
}) {
  const toggle = onToggle;
  return (
    <>
      {domains.map((domain) => (
        <fieldset key={domain.id} className="mt-6">
          <legend className="font-mono text-caption uppercase tracking-caps text-fg-muted">{domain.title}</legend>
          <div className="mt-3 grid grid-cols-safe gap-2 xs:grid-cols-2 lg:grid-cols-3">
            {domain.scenes.map((scene) => (
              <button
                key={scene.id}
                type="button"
                /* No checkbox square inside the tile: the square cost 30px of
                   a 148px tile, and «Treppenhaus» or «Вечернее беспокойство»
                   then did not fit at 390px. `choice` (globals.css) draws the
                   chosen state — outline, tint, and a mark in the corner. */
                aria-pressed={chosen.includes(scene.id)}
                onClick={() => toggle(scene.id)}
                className="choice flex min-h-12 min-w-0 items-center px-3 py-2 text-left text-base"
              >
                <span className="min-w-0">{scene.title}</span>
              </button>
            ))}
          </div>
        </fieldset>
      ))}
    </>
  );
}
