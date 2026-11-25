"use client";

import type { Answer } from "@/lib/domain/chat/types";
import type { Dictionary } from "@/lib/i18n";
import { sentenceWith } from "@/lib/domain/saved/context";
import { DISPLAY } from "@/lib/variety/display";
import { KeepWord } from "./keep-word";

/**
 * The words of an answer worth keeping: each with its form, the bridge form,
 * the reader's-language gloss and the rule it shows, and the control that
 * keeps it. Part of `AnswerView`; drawn only when the answer has glosses.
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
  if (a.glosses.length === 0) return null;
  return (
    <div className="mt-3 border-t border-border-subtle pt-3">
      <h3 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.glossTitle}</h3>
      <ul className="mt-2 flex flex-col gap-1.5">
        {a.glosses.map((g) => (
          <li key={g.form} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <KeepWord gloss={g} t={t} context={sentenceWith(g.form, [context, a.dialect, ...a.suggestions.map((s) => s.text)])} />
            {/* Three languages on one row — dialect, German, English —
                and none of them used to say so. */}
            <span lang={DISPLAY.tag} className="font-mono text-sm font-medium text-dialect">
              {g.form}
            </span>
            {g.standard && (
              <span lang={DISPLAY.bridgeTag} className="font-mono text-xs text-fg-muted">
                {g.standard}
              </span>
            )}
            {/* For a German reader the reader's-language gloss IS the
                German: «hüt Abig · heute Abend · heute Abend». Said once. */}
            {g.english && g.english.trim().toLocaleLowerCase(DISPLAY.bridgeTag) !== g.standard?.trim().toLocaleLowerCase(DISPLAY.bridgeTag) && (
              <span lang={readerLang} className="text-sm text-fg-secondary">
                {g.english}
              </span>
            )}
            {g.rule && (
              <span className="rounded-control bg-surface-sunk px-1.5 font-mono text-caption text-fg-muted">
                {g.rule}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
