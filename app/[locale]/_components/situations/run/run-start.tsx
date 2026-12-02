"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { runStore } from "@/lib/browser/practice-stores";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { RUN_RESUME_WITHIN_MS, runOver } from "@/lib/domain/situations/run";
import { SCENE_ACTION } from "../../shared/scene";

/**
 * The one button of a situation's opener: start, or pick up where it was left.
 *
 * A run left half way is in this browser (`runStore`), so the server draws
 * «Los» and the browser corrects it once storage is read — the same button in
 * the same place, with other words. «Von vorn beginnen» is the quiet second,
 * and only exists beside a run to resume.
 *
 * ITS ROW IS ALWAYS THERE. The scene is aligned to its foot, so a line that
 * appears under the button pushes the button UP: a reader with a run to
 * resume watched «Los» jump 48px as storage was read, while aiming at it.
 * The row keeps its height empty, and the button never moves.
 */
export function RunStart({ scene, runHref, t }: { scene: string; runHref: string; t: Dictionary["situationRun"]["brief"] }) {
  const ready = useStorageReady();
  const stored = useBrowserStore(runStore);
  const router = useRouter();
  const [now] = useState(Date.now);
  const open =
    ready && stored && stored.scene === scene && stored.at > 0 && !runOver(stored) && now - Date.parse(stored.savedAt) <= RUN_RESUME_WITHIN_MS
      ? stored
      : null;

  return (
    <div>
      <Link href={runHref} prefetch={false} className={SCENE_ACTION}>
        {open ? fill(t.resume, { n: String(open.at + 1), total: String(open.steps.length) }) : t.start}
        <span aria-hidden="true">→</span>
      </Link>
      <div data-run-again className="mt-1 min-h-11">
        {open && (
          <button
            type="button"
            onClick={() => {
              runStore.clear();
              router.push(runHref);
            }}
            className="inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary"
          >
            {t.again}
          </button>
        )}
      </div>
    </div>
  );
}
