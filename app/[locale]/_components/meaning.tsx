"use client";

import { BRIDGE_LEVELS } from "@/lib/domain/meaning/meaning";
import type { Dictionary } from "@/lib/i18n";
import { useStorageReady } from "@/lib/browser/store";
import { useBridgeLevel, useMeaning } from "./use-meaning";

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
 * (the setting); without it nothing is marked until an answer is given (the
 * question).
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

/** The setting: always there for an interface language that has glosses. */
export function MeaningSetting({ t }: { t: Dictionary["meaning"] }) {
  const ready = useStorageReady();
  const { offered } = useBridgeLevel();
  // Nothing during the server pass: marking "good" and then flipping to the
  // stored answer is a flash of the wrong setting.
  if (!ready || !offered) return null;
  return (
    <div className="mt-8">
      <h3 className="text-base font-semibold text-fg-primary">{t.question}</h3>
      <p className="mt-1 max-w-measure text-base leading-relaxed text-fg-secondary">{t.help}</p>
      <Levels t={t} current />
    </div>
  );
}

/**
 * The same question, asked once beside the exercises.
 *
 * It does not block anything: the exercises below it work unanswered, with
 * meanings in the bridge language as before. It appears only where an answer
 * changes something (the interface language has glosses) and only until one
 * is given, after which the setting is where to change it.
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
