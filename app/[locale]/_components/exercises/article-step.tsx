// experience-exempt: the answer is graded as written Zurich German against the pack's article and noun; dictation would write it in Standard German and grade the recogniser, not the learner (HEIDI.md §6)
"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useDisplay } from "../course/use-display";
import type { ArticleItem } from "@/lib/domain/practice/types";
import { acceptsArticle } from "@/lib/domain/practice/conjugate";
import { useExerciseWords } from "./words";
import { Actions, PRIMARY } from "./actions";

/**
 * Step two of the article drill: write the article with its noun.
 *
 * Choosing `de`, `d` or `s` is recognition; writing «s Velo» is the thing a
 * learner will have to do with their own mouth, and the only way a Standard
 * German reader stops saying the noun bare. It comes after the choice,
 * right or wrong: a miss writes the right one out once, which is what fixes it.
 */
export function ArticleStep({ item, onDone }: { item: ArticleItem; onDone: (right: boolean, wrote: string) => void }) {
  const display = useDisplay();
  const { t } = useExerciseWords();
  const fieldId = useId();
  const field = useRef<HTMLInputElement>(null);
  const [wrote, setWrote] = useState("");

  useEffect(() => {
    field.current?.focus();
  }, []);

  function check() {
    if (wrote.trim()) onDone(acceptsArticle(item, wrote, display.spelling.locale), wrote.trim());
  }

  return (
    <div className="mt-5" data-article-step>
      <label htmlFor={fieldId} className="mb-2 block text-base text-fg-secondary">
        {t.articleType.ask}
      </label>
      <input
        id={fieldId}
        ref={field}
        type="text"
        aria-label={t.articleType.label}
        value={wrote}
        onChange={(event) => setWrote(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            check();
          }
        }}
        lang={display.tag} dir={display.dir}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className="w-full max-w-sm rounded-control border border-border-strong bg-surface-page px-4 py-3 font-heading text-lg text-fg-primary focus-visible:border-accent focus-visible:outline-none"
      />
      <Actions>
        <button type="button" onClick={check} disabled={!wrote.trim()} className={PRIMARY}>
          {t.check}
        </button>
      </Actions>
    </div>
  );
}
