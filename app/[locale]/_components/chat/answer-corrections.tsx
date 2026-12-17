"use client";

import type { Answer } from "@/lib/domain/chat/types";
import type { Dictionary } from "@/lib/i18n";
import { isFiled } from "@/lib/domain/saved/corrections";
import { EMPTY } from "@/lib/domain/saved/types";
import { useBrowserStore } from "@/lib/browser/store";
import { useDisplay } from "../course/use-display";
import { savedStore } from "../vocabulary/use-saved";

/**
 * «Talk with Heidi»'s gentle fixes, under her reply: what the learner wrote,
 * struck through, and the Zurich German beside it (`conversePrompt`; each
 * `better` has passed the dialect gate in `parse.ts`).
 *
 * FILED INTO THE REVIEW, without a tap, and not here. A mistake made in
 * conversation is the one the learner most needs to meet again, so it is
 * written when the answer arrives (`use-workspace-transport.ts`,
 * `domain/saved/corrections.ts`): each fix becomes a kept word (the right
 * form, its meaning, what they wrote as its sentence) and is due at once in
 * their reviews and sittings (`recallItems`). This component only draws, and
 * says «in your review» for a fix that IS in the list it reads: one too long
 * to keep, or one the learner has since removed, carries no such label.
 */
export function AnswerCorrections({ answer, t }: { answer: Answer; t: Dictionary["chat"] }) {
  const display = useDisplay();
  const saved = useBrowserStore(savedStore) ?? EMPTY;
  const fixes = answer.corrections ?? [];

  if (fixes.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-col gap-1.5" data-corrections>
      {fixes.map((fix) => (
        <li key={`${fix.said}→${fix.better}`} className="min-w-0 text-sm leading-snug text-fg-secondary">
          <span className="font-medium text-fg-primary">{t.talk.better}</span>{" "}
          <s className="wrap-anywhere text-fg-muted">{fix.said}</s>{" "}
          <span aria-hidden="true">→</span>{" "}
          <span lang={display.tag} className="wrap-anywhere font-medium text-dialect">
            «{fix.better}»
          </span>
          {isFiled(saved, fix) && (
            <span data-correction-filed className="ml-2 font-mono text-caption uppercase tracking-caps text-fg-muted">
              {t.talk.filed}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
