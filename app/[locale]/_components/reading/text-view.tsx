"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { pieces } from "@/lib/domain/reading/gloss";
import { useDisplay } from "../course/use-display";
import { Actions, PRIMARY } from "../exercises/actions";
import { Meaning } from "../shared/meaning";
import { useSaved } from "../vocabulary/use-saved";
import { useExerciseWords } from "../exercises/words";
import { ListenLine } from "../voice/listen-line";
import type { ShownText } from "./reading-kit";

type Picked = { sentence: number; piece: number; word: string };

/**
 * A text to read: large, calm, in the dialect's ink, every word pressable.
 *
 * WHAT A TAP SHOWS, and what it refuses to. The word's entry in the course's
 * vocabulary, where there is one, in the language this reader reads meanings
 * in (`<Meaning>`); «noch keine Erklärung» where there is none, because a
 * guessed meaning is the one thing a learner cannot check. For a line of the
 * course the whole sentence is one more tap away; a sourced sentence has no
 * translation and none is made up for it.
 *
 * The meaning stands in the bar at the foot (`Actions`), above «Zu den
 * Fragen»: where the thumb is, and never over the text. The bar keeps its
 * height from the first render (the hint is in it), so the text does not
 * move under the finger when a word is pressed.
 */
export function TextView({ text, t, onDone }: { text: ShownText; t: Dictionary["reading"]; onDone: () => void }) {
  const display = useDisplay();
  const { voiceT } = useExerciseWords();
  const [picked, setPicked] = useState<Picked | null>(null);
  const [whole, setWhole] = useState(false);
  const saved = useSaved();

  const groups: number[][] = [];
  text.sentences.forEach((_, i) => {
    if (i === 0 || text.paragraphs.includes(i) || text.exchange) groups.push([]);
    groups.at(-1)!.push(i);
  });

  const sentence = picked ? text.sentences[picked.sentence] : undefined;
  const meaning = picked ? text.meanings[picked.word.toLocaleLowerCase()] : undefined;

  return (
    <article data-reading-text>
      <p className="kicker mb-2">{text.origin}</p>
      <h1 lang={text.lang} className="headline mb-0 text-3xl sm:text-4xl">
        {text.title}
      </h1>
      <p className="mb-0 mt-2 text-sm text-fg-muted">{text.facts}</p>
      {/* The whole text in the course's voice, where it speaks the course's language (`ListenLine`). */}
      <ListenLine line={{ target: text.sentences.map((s) => s.target).join(" ") }} t={voiceT} />

      <div lang={display.tag} className={`mt-8 flex flex-col ${text.exchange ? "gap-4" : "gap-6"}`}>
        {groups.map((group) => (
          <p
            key={group[0]}
            className={`mb-0 min-w-0 wrap-anywhere font-heading text-2xl font-medium leading-[1.55] tracking-display text-dialect ${
              text.exchange && text.sentences[group[0]!]!.mine ? "border-l-2 border-border-strong pl-4" : ""
            }`}
          >
            {text.exchange && text.sentences[group[0]!]!.mine && (
              <span lang="" className="kicker mb-1 block">
                {t.you}
              </span>
            )}
            {group.map((index, n) => (
              <span key={index}>
                {n > 0 && " "}
                {pieces(text.sentences[index]!.target).map((piece, at) =>
                  piece.word ? (
                    <button
                      key={at}
                      type="button"
                      aria-pressed={picked?.sentence === index && picked.piece === at}
                      onClick={() => {
                        setPicked({ sentence: index, piece: at, word: piece.text });
                        setWhole(false);
                      }}
                      className="rounded-sm decoration-border-strong decoration-2 underline-offset-[0.3em] hover:underline aria-pressed:bg-surface-sunk aria-pressed:underline"
                    >
                      {piece.text}
                    </button>
                  ) : (
                    // A number keeps its unit on its line («8 km»); the words are untouched.
                    piece.text.replace(/(\d) /g, "$1\u00a0")
                  ),
                )}
              </span>
            ))}
          </p>
        ))}
      </div>

      <footer className="mt-10 border-t border-border-subtle pt-5 text-sm leading-relaxed text-fg-secondary">
        <p className="mb-0 max-w-measure">
          {text.provenance.line} {text.provenance.note}
        </p>
        {text.provenance.links.length > 0 && (
          <ul className="mt-1 flex flex-wrap gap-x-5">
            {text.provenance.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} rel="noreferrer" className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="mb-0 mt-2 max-w-measure text-fg-muted">{t.provenance.unreviewed}</p>
      </footer>

      <Actions
        status={
          <div role="status" data-reading-meaning className="min-h-16 rounded-control bg-surface-raised px-4 py-3">
            {!picked ? (
              <p className="mb-0 text-base text-fg-secondary">{t.hint}</p>
            ) : (
              <>
                <p className="mb-0 flex min-w-0 flex-wrap items-baseline gap-x-3">
                  <span lang={display.tag} className="font-heading text-lg font-semibold tracking-display text-dialect">
                    {picked.word}
                  </span>
                  {meaning ? (
                    <span lang={display.bridgeTag} className="min-w-0 text-base text-fg-primary">
                      <Meaning text={meaning} />
                    </span>
                  ) : (
                    <span className="text-base text-fg-muted">{t.noMeaning}</span>
                  )}
                  {meaning && <span className="kicker">{t.vocabulary}</span>}
                  {/* Into the review queue (the kept words), with the sentence it was met in. */}
                  {meaning && saved.ready && (
                    <button
                      type="button"
                      aria-pressed={saved.isSaved(picked.word)}
                      onClick={() =>
                        saved.isSaved(picked.word) ? saved.forget(picked.word) : saved.save({ target: picked.word, bridge: meaning, ...(sentence ? { context: sentence.target } : {}) })
                      }
                      className="inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4 hover:text-accent"
                    >
                      {saved.isSaved(picked.word) ? `✓ ${t.kept}` : `+ ${t.keep}`}
                    </button>
                  )}
                </p>
                {(sentence?.meaning || sentence?.bridge) &&
                  (whole ? (
                    sentence.meaning ? (
                      <p className="mb-0 mt-1 max-w-measure text-base leading-snug text-fg-secondary">{sentence.meaning}</p>
                    ) : (
                      <p lang={display.bridgeTag} className="mb-0 mt-1 max-w-measure text-base leading-snug text-fg-secondary">
                        <Meaning text={sentence.bridge!} />
                      </p>
                    )
                  ) : (
                    <button type="button" onClick={() => setWhole(true)} className="-mb-2 inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4 hover:text-accent">
                      {t.wholeLine}
                    </button>
                  ))}
              </>
            )}
          </div>
        }
      >
        <button type="button" onClick={onDone} className={PRIMARY}>
          {t.toQuestions} →
        </button>
      </Actions>
    </article>
  );
}
