"use client";

import { useEffect } from "react";
import type { Answer } from "@/lib/domain/chat/types";
import type { Dictionary } from "@/lib/i18n";
import { DISPLAY } from "@/lib/variety/display";
import { useSaved } from "../vocabulary/use-saved";

/**
 * «Talk with Heidi»'s gentle fixes, under her reply: what the learner wrote,
 * struck through, and the Zurich German beside it (`conversePrompt`; each
 * `better` has passed the dialect gate in `parse.ts`).
 *
 * FILED INTO THE REVIEW, without a tap. A mistake made in conversation is the
 * one the learner most needs to meet again, and asking them to keep it would
 * be asking them to notice it twice. Each fix becomes a kept word (the right
 * form, its meaning, what they wrote as its sentence), so it comes back in
 * their reviews and sittings (`recallItems`). Saving twice is a no-op, and no
 * model is called for it: examples are only generated on a brought key, and
 * none is passed here.
 */
export function AnswerCorrections({ answer, t }: { answer: Answer; t: Dictionary["chat"] }) {
  const saved = useSaved();
  const fixes = answer.corrections ?? [];
  const ready = saved.ready;
  const { save, isSaved } = saved;

  useEffect(() => {
    if (!ready) return;
    for (const fix of fixes) if (!isSaved(fix.better)) save({ target: fix.better, bridge: fix.means, context: fix.said });
    // Once per answer, when storage is readable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, answer]);

  if (fixes.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-col gap-1.5" data-corrections>
      {fixes.map((fix) => (
        <li key={`${fix.said}→${fix.better}`} className="min-w-0 text-sm leading-snug text-fg-secondary">
          <span className="font-medium text-fg-primary">{t.talk.better}</span>{" "}
          <s className="wrap-anywhere text-fg-muted">{fix.said}</s>{" "}
          <span aria-hidden="true">→</span>{" "}
          <span lang={DISPLAY.tag} className="wrap-anywhere font-medium text-dialect">
            «{fix.better}»
          </span>
          <span className="ml-2 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.talk.filed}</span>
        </li>
      ))}
    </ul>
  );
}
