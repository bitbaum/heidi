"use client";

import { ModelChip as Chip } from "@bitbaum/chatkit/react";

import type { ByokConfig } from "@/lib/domain/model/byok";
import type { Dictionary } from "@/lib/i18n";
import { shortModel, useChatPrefs, useLastServed } from "../chat/chat-prefs";
import { useServedBy } from "./use-served-by";

/**
 * The model button in every chat header: chatkit's `ModelChip`. It NAMES the
 * model, in order: the reader's own key, the free model they picked, the model
 * that wrote the last answer, else «Model» (not «Auto»: the composer's
 * intent switch beside it also reads «Automatisch», and two buttons with one
 * word that do different things is the confusion); and opens the sheet. Its title
 * (the advanced view on hover and to a screen reader) adds the vendor that
 * served the last turn (AI02); the answer itself never names it.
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
  const by = useServedBy(served, byok);
  return (
    <Chip
      model={byok?.model}
      label={t.chip}
      picked={prefs.model}
      served={served}
      format={shortModel}
      answeredBy={by.provider ? `${t.answeredBy} ${by.provider} ·` : t.answeredBy}
      onOpen={onOpen}
      className={className.replace(/\bck-glass\b/, "").trim()}
    />
  );
}
