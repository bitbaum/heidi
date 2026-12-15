"use client";

import { useReducer } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { CORE_POINT_CHARS, CORE_POINT_START, canSubmit, corePoint, type Original } from "@/lib/domain/reading/core-point";
import { Actions, PRIMARY, QUIET } from "../exercises/actions";
import { PROMPT_TEXT } from "../exercises/chrome";
import { TextField } from "../shared/text-field";

/**
 * «Say the core point in one sentence», after the questions of a retold
 * article (`lib/domain/reading/core-point.ts`). Written or dictated, then set
 * beside the original's headline with its link, for the learner to compare.
 * No verdict, no model call, nothing stored: the sentence is gone with the screen.
 */
export function CorePointView({
  original,
  t,
  micT,
  locale,
  onDone,
}: {
  original: Original;
  t: Dictionary["reading"]["corePoint"];
  micT: Dictionary["chat"];
  locale: Locale;
  onDone: () => void;
}) {
  const [state, send] = useReducer(corePoint, CORE_POINT_START);
  if (state.step === "done") return null;

  if (state.step === "write") {
    return (
      <form
        data-core-point
        onSubmit={(event) => {
          event.preventDefault();
          send({ kind: "submit" });
        }}
      >
        <p className="mb-0 text-sm font-medium leading-snug text-fg-secondary">{t.kicker}</p>
        <label htmlFor="core-point" className={`${PROMPT_TEXT} block text-fg-primary`}>
          {t.ask}
        </label>
        <TextField
          id="core-point"
          rows={2}
          maxLength={CORE_POINT_CHARS}
          value={state.draft}
          onValueChange={(text) => send({ kind: "type", text })}
          micT={micT}
          locale={locale}
          className="mt-4"
        />
        <p className="mb-0 mt-3 text-caption text-fg-muted">{t.private}</p>
        <Actions>
          <button type="submit" disabled={!canSubmit(state.draft)} className={PRIMARY}>
            {t.compare}
          </button>
          <button
            type="button"
            onClick={() => {
              send({ kind: "skip" });
              onDone();
            }}
            className={QUIET}
          >
            {t.skip}
          </button>
        </Actions>
      </form>
    );
  }

  return (
    <div data-core-point-compare>
      <p className="mb-0 text-sm font-medium leading-snug text-fg-secondary">{t.compareTitle}</p>
      <div className="grid-cols-safe mt-4 grid gap-4 sm:grid-cols-2">
        <section className="min-w-0 rounded-control bg-surface-raised px-4 py-3">
          <h2 className="kicker mb-1">{t.yours}</h2>
          <p className="mb-0 wrap-anywhere text-lg leading-snug text-fg-primary">{state.said}</p>
        </section>
        <section className="min-w-0 rounded-control border border-border-subtle px-4 py-3">
          <h2 className="kicker mb-1">{t.original}</h2>
          <p lang="de" className="mb-0 wrap-anywhere text-lg leading-snug text-fg-primary">
            {original.headline}
          </p>
          <a href={original.href} rel="noreferrer" target="_blank" className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent">
            {original.source} ↗
          </a>
        </section>
      </div>
      <p className="mb-0 mt-3 max-w-measure text-caption text-fg-muted">{t.selfCheck}</p>
      <Actions>
        <button
          type="button"
          onClick={() => {
            send({ kind: "continue" });
            onDone();
          }}
          className={PRIMARY}
          autoFocus
        >
          {t.next}
        </button>
      </Actions>
    </div>
  );
}
