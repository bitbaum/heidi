"use client";

import { BRIDGE_LEVELS, DEFAULT_BRIDGE_LEVEL } from "@/lib/domain/meaning/meaning";
import type { Dictionary } from "@/lib/i18n";
import { useStorageReady } from "@/lib/browser/store";
import { useParams } from "next/navigation";
import { fill } from "@/lib/i18n/fill";
import { languageName } from "@/lib/i18n/locales";
import { useBridgeLevel, useExplainLanguage, useMeaning } from "./use-meaning";

/**
 * A meaning, in the language this learner reads it in.
 *
 * Give it the bridge form the page was already printing. A learner who knows
 * the bridge well gets that string back as bare text, so the page is the page
 * it was; otherwise the gloss is added or put in its place, marked with its
 * own `lang` because the element around it is announced as the bridge
 * language. The rule itself is `shownMeaning`.
 */
export function Meaning({
  text,
  bridge = text,
}: {
  text: string;
  /** How the bridge form is drawn where it is shown, when it is more than the text (a search highlight). */
  bridge?: React.ReactNode;
}) {
  const { show, locale } = useMeaning();
  const shown = show(text);
  if (shown.gloss === undefined) return bridge;
  return (
    <>
      {shown.bridge !== undefined && (
        <>
          {bridge}
          <span aria-hidden="true"> · </span>
        </>
      )}
      <span lang={locale}>{shown.gloss}</span>
    </>
  );
}

/**
 * The three answers, in the same row of equal cells as the appearance
 * control. `current` marks the level in force even before anybody answered
 * (kept for a caller that shows the setting); without it nothing is marked
 * until an answer is given (the question). The setting itself is a row of the
 * profile now (`profile/question.tsx`).
 */
function Levels({ t, current }: { t: Dictionary["meaning"]; current: boolean }) {
  const { level, answered, set } = useBridgeLevel();
  return (
    <div role="group" aria-label={t.question} className="mt-3 grid max-w-md grid-cols-3 gap-2">
      {BRIDGE_LEVELS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={(current || answered) && level === option}
          onClick={() => set(option)}
          className="choice flex min-h-11 min-w-0 items-center justify-center px-2 text-center text-sm"
        >
          {t.levels[option]}
        </button>
      ))}
    </div>
  );
}

/**
 * The same question, asked once beside the exercises.
 *
 * It does not block anything: the exercises below it work unanswered, with
 * meanings in the bridge language as before. It appears only where an answer
 * changes something (the interface language has glosses) and only until one
 * is given, after which the profile is where to change it.
 */
export function MeaningQuestion({ t }: { t: Dictionary["meaning"] }) {
  const ready = useStorageReady();
  const { offered, answered } = useBridgeLevel();
  if (!ready || !offered || answered) return null;
  return (
    <aside className="mb-6 rounded-control border border-border-subtle bg-surface-base p-4">
      <p className="mb-0 text-base font-semibold text-fg-primary">{t.question}</p>
      <p className="mb-0 mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary">
        {t.help} {t.change}
      </p>
      <Levels t={t} current={false} />
    </aside>
  );
}

/**
 * The same question, in front of the first exercise, once.
 *
 * The question lived on `/practice` alone, and the buttons people use — the
 * «Üben» bar, a situation's «Los» — go past it, so an English reader met
 * German answers to choose from with no way to ask for English (seen on a
 * phone, 2026-11-29). In an interface language with glosses, before it has
 * been answered, the exercise waits for one tap. German and Swiss German
 * readers never see it: there is nothing to choose.
 */
export function MeaningGate({ t, children }: { t: Dictionary["meaning"]; children: React.ReactNode }) {
  const ready = useStorageReady();
  const { offered, answered } = useBridgeLevel();
  if (!offered) return <>{children}</>;
  if (!ready) return null;
  if (answered) return <>{children}</>;
  return (
    <div className="mx-auto max-w-md px-5 py-16" data-meaning-gate>
      <p className="mb-0 font-heading text-2xl font-semibold leading-snug text-fg-primary">{t.question}</p>
      <p className="mb-0 mt-2 text-base leading-relaxed text-fg-secondary">
        {t.help} {t.change}
      </p>
      <Levels t={t} current={false} />
    </div>
  );
}

/**
 * The same question as ONE quiet tap, where a gate would stand in the way:
 * the warm-up, a newcomer's first eight lines, which `MeaningGate` does not
 * hold up.
 *
 * An English reader was handed a Zurich line and four German readings with
 * nothing in their own language, though every one of those readings has an
 * English gloss. The method keeps the German unless the learner says their
 * German is less than good (`lib/domain/meaning/meaning.ts`), and this is
 * that saying: it answers «etwas», so the German stays and the gloss is added
 * beside it. The Zurich line is never glossed: it is the question.
 *
 * A text link, not a button that looks like an answer, under the options.
 * It switches both ways: once on it offers to turn itself off.
 */
export function GlossOffer({ label, labelIn, offLabel }: { label: string; /** With `{language}`: for a learner whose meanings are in another language than the page. */ labelIn: string; offLabel: string }) {
  const ready = useStorageReady();
  const { level, offered, set } = useBridgeLevel();
  const { locale: page } = useParams<{ locale?: string }>();
  const language = useExplainLanguage();
  if (!ready || !offered) return null;
  // `label` names the page's language («… in English»), which is wrong for one who chose another.
  const offer = language && language !== page ? fill(labelIn, { language: languageName(language) }) : label;
  // A switch, not a one-way door: with the gloss on, the same place turns it
  // off again (back to the German alone), so it never vanishes under a finger.
  const on = level !== DEFAULT_BRIDGE_LEVEL;
  return (
    <button
      type="button"
      data-gloss-offer
      aria-pressed={on}
      onClick={() => set(on ? DEFAULT_BRIDGE_LEVEL : "some")}
      className="mt-4 inline-flex min-h-11 items-center text-left text-sm text-fg-secondary underline decoration-border-strong underline-offset-4 hover:text-fg-primary"
    >
      {on ? offLabel : offer}
    </button>
  );
}
