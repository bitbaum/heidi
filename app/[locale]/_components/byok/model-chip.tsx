"use client";

import { ModelChip as Chip } from "@bitbaum/chatkit/react";

import type { ByokConfig } from "@/lib/domain/model/byok";
import type { Dictionary } from "@/lib/i18n";
import { shortModel, useChatPrefs, useLastServed } from "../chat/chat-prefs";

/**
 * The model button in every chat header: chatkit's `ModelChip`. It NAMES the
 * model, in order: the reader's own key, the free model they picked, the model
 * that wrote the last answer, else «Auto»; and opens the sheet.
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
  return (
    <Chip
      model={byok?.model}
      label={t.auto}
      picked={prefs.model}
      served={served}
      format={shortModel}
      answeredBy={t.answeredBy}
      onOpen={onOpen}
      className={className.replace(/\bck-glass\b/, "").trim()}
    />
  );
}
