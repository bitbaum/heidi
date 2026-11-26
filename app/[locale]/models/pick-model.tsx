"use client";

import { setChatPrefs, useChatPrefs } from "../_components/chat/chat-prefs";

/** «Use» on `/models`: the same choice as the chat's model sheet, from where the numbers are. */
export function PickModel({ model, use, inUse }: { model: string; use: string; inUse: string }) {
  const prefs = useChatPrefs();
  const on = prefs.model === model;
  return (
    <button
      type="button"
      data-model-pick={model || "auto"}
      aria-pressed={on}
      onClick={() => setChatPrefs({ model })}
      className={`inline-flex min-h-11 shrink-0 items-center rounded-control border px-4 text-sm font-medium transition-colors ${on ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-strong text-fg-primary hover:bg-surface-raised"}`}
    >
      {on ? inUse : use}
    </button>
  );
}
