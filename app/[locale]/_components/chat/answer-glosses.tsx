"use client";

import type { Answer } from "@/lib/domain/chat/types";
import type { Dictionary } from "@/lib/i18n";
import { sentenceWith } from "@/lib/domain/saved/context";
import { useDisplay } from "../course/use-display";
import { useBridgeLevel } from "../shared/use-meaning";
import { glossColumns } from "./gloss-columns";
import { KeepWord } from "./keep-word";

/**
 * The words of an answer worth keeping: each with its form, the reader's-
 * language gloss (the bridge form only where the reader's level shows German,
 * `glossColumns`), the rule it shows, and the control that keeps it. Part of `AnswerView`; drawn only when the answer has glosses.
 */
export function AnswerGlosses({
  answer: a,
  t,
  context,
  readerLang,
}: {
  answer: Answer;
  t: Dictionary["chat"];
  /** The learner's line this answers: a kept word takes it as its sentence if the word is in it. */
  context?: string;
  /** The language the explanations are written in, for `lang`. */
  readerLang?: string;
}) {
  const display = useDisplay();
  const { level } = useBridgeLevel();
  if (a.glosses.length === 0) return null;
  return (
    <div className="mt-3 border-t border-border-subtle pt-3">
      <h3 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.glossTitle}</h3>
      <ul className="mt-2 flex flex-col gap-1.5">
        {a.glosses.map((g) => {
          const shown = glossColumns(g, level, display.bridgeTag);
          return (
          <li key={g.form} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <KeepWord gloss={g} t={t} context={sentenceWith(g.form, [context, a.dialect, ...a.suggestions.map((s) => s.text)])} />
            <span lang={display.tag} className="font-mono text-sm font-medium text-dialect">
              {g.form}
            </span>
            {shown.standard && (
              <span lang={display.bridgeTag} className="font-mono text-xs text-fg-muted">
                {shown.standard}
              </span>
            )}
            {shown.reader && (
              <span lang={readerLang} className="text-sm text-fg-secondary">
                {shown.reader}
              </span>
            )}
            {g.rule && (
              <span className="rounded-control bg-surface-sunk px-1.5 font-mono text-caption text-fg-muted">
                {g.rule}
              </span>
            )}
          </li>
          );
        })}
      </ul>
    </div>
  );
}
