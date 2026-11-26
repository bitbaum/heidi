"use client";

import type { Reason } from "@/lib/situations/pack";

export type SituationDomain = { id: string; title: string; scenes: { id: string; title: string; reasons: readonly Reason[] }[] };

/**
 * The situations as tiles, by domain. The one place a learner CHOOSES them
 * is the profile (`profile/question.tsx`); everywhere they are listed to be
 * opened, they are rows (`situation-list.tsx`).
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
