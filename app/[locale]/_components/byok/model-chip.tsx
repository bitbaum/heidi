"use client";

import type { ByokConfig } from "@/lib/domain/model/byok";
import type { Dictionary } from "@/lib/i18n";
import { shortModel, useChatPrefs, useLastServed } from "../chat/chat-prefs";

/**
 * The model button in every chat header: it NAMES the model, and opens the
 * sheet where another one is picked.
 *
 * It used to say «Model» on the full chat and was missing from the dock
 * altogether, so a reader could neither tell which model answered nor reach
 * the choice from where they were chatting. Now, in order:
 *
 *   own key     the model they connected (green dot)
 *   a pick      the free model they picked
 *   automatic   the model that wrote the last answer, else «Auto»
 */
export function ModelChip({
  t,
  byok,
  onOpen,
  className = "",
}: {
  t: Dictionary["model"];
  byok: ByokConfig | null;
  onOpen: () => void;
  className?: string;
}) {
  const prefs = useChatPrefs();
  const served = useLastServed();
  const name = byok ? byok.model : prefs.model ? shortModel(prefs.model) : served ? shortModel(served) : t.auto;
  const title = byok ? `${t.connectedWith} ${byok.model}` : served ? `${t.answeredBy} ${served}` : t.pickTitle;
  return (
    <button
      type="button"
      data-model-chip={byok ? "own" : prefs.model ? "picked" : "free"}
      onClick={onOpen}
      title={title}
      aria-label={`${t.pickTitle}: ${name}`}
      className={`inline-flex min-h-11 min-w-0 max-w-40 items-center gap-1.5 rounded-control px-2 font-mono text-caption uppercase tracking-caps transition-colors hover:bg-surface-raised ${byok ? "text-ok" : "text-fg-secondary hover:text-fg-primary"} ${className}`}
    >
      {byok && <span aria-hidden="true" className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-ok" />}
      <span className="min-w-0 truncate normal-case">{name}</span>
      <svg aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="shrink-0">
        <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
