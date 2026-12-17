"use client";

import type { Answer } from "@/lib/domain/chat/types";
import type { Dictionary } from "@/lib/i18n";
import { suggestionLabel } from "@/lib/domain/chat/moves";
import { useDisplay } from "../course/use-display";
import { Copy } from "./copy-button";
import { Speak } from "./speak-button";

/**
 * The lines an answer offers to send, each saying which language it is, with
 * its translation, its Speak and (when the gate passed it) its Copy. Part of
 * `AnswerView`; drawn only when the answer has suggestions.
 */
export function AnswerSuggestions({
  answer: a,
  t,
  voiceT,
  readerLang,
  readsVariety,
}: {
  answer: Answer;
  t: Dictionary["chat"];
  voiceT: Dictionary["voice"];
  /** The language the translations are written in, for `lang`. */
  readerLang?: string;
  /** The reader is on the variety's own site and reads a dialect line directly: its translation is noise. */
  readsVariety: boolean;
}) {
  const display = useDisplay();
  if (a.suggestions.length === 0) return null;
  return (
    <div className="mt-3 border-t border-border-subtle pt-3" data-fc-avoid>
      <h3 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.suggestionsTitle}</h3>
      <ul className="mt-2 flex flex-col gap-2">
        {a.suggestions.map((s) => (
          <li key={`${s.label}-${s.text}`} className="rounded-control border border-border-subtle p-2">
            {/* The same row as the dialect block's, for the same reasons. */}
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
              <span className="min-w-0 font-mono text-caption uppercase leading-[1.9] tracking-caps text-fg-muted">
                {suggestionLabelText(s.label, t)}
                {/* Which language this line actually IS. Without it the two
                    sit side by side looking like two moods of one thing,
                    and the person cannot tell which to send to a landlord
                    and which to send to a friend — which is the entire
                    decision the pair exists to help them make. */}
                {s.variety === "bridge" && (
                  /* `inline-block whitespace-nowrap`: the answer card is
                     `wrap-anywhere` for pasted links, and an inline badge
                     at the end of a long label was split «Schrift /
                     deutsch» across two lines at 320px (the broken-word
                     audit, 2026-10-23). As a block it moves to the next
                     line whole. */
                  <span
                    className={`${suggestionLabelText(s.label, t) ? "ml-2 " : ""}inline-block whitespace-nowrap rounded-sm bg-surface-sunk px-1.5 py-0.5 text-fg-secondary`}
                  >
                    {t.writtenStandard}
                  </span>
                )}
              </span>
              <span className="flex min-w-0 items-start gap-3">
                <Speak text={s.text} t={voiceT} dialect={s.variety !== "bridge"} />
                {s.clean && <Copy text={s.text} t={t} />}
              </span>
            </div>
            {/* A bridge line is not dialect, so it is not coloured or
                tagged as dialect — a screen reader reading Swiss Standard
                German with Zurich phonology is exactly the confusion this
                whole field exists to remove. */}
            <p
              /* The comment above is the whole rule, and this element did
                 not implement it: it set the COLOUR conditionally and the
                 language never, so a dialect line was coloured as dialect
                 and still read aloud as the page's language. */
              {...(s.variety === "bridge" ? { lang: display.bridgeTag } : { lang: display.tag })}
              className={`mt-0.5 text-base leading-relaxed ${
                s.variety === "bridge" ? "text-fg-primary" : "text-dialect"
              }`}
            >
              {s.text}
            </p>
            {s.english && !(readsVariety && s.variety !== "bridge") && (
              <p lang={readerLang} className="text-sm text-fg-secondary">
                {s.english}
              </p>
            )}
            {!s.clean && (
              <p className="mt-1 font-mono text-caption text-danger">
                {t.flagged} {s.flags.join(", ")}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A suggestion's label in the reader's language — see `suggestionLabel`. */
function suggestionLabelText(raw: string, t: Dictionary["chat"]): string {
  const label = suggestionLabel(raw);
  switch (label.kind) {
    case "axis":
      return t.moves[label.axis].label;
    case "tone":
      return t.tones[label.tone];
    case "hidden":
      return "";
    case "raw":
      return label.text;
  }
}
