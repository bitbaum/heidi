"use client";

import { useContext } from "react";
import { BRIDGE_LEVELS, bridgeOnScreen } from "@/lib/domain/meaning/meaning";
import type { Dictionary } from "@/lib/i18n";
import { useStorageReady } from "@/lib/browser/store";
import type { Glossary } from "@/lib/domain/meaning/meaning";
import { SeedContext, useBridgeLevel, useMeaning } from "./use-meaning";

/** Meanings the server sent with the page (`glossesIn`), for everything inside. */
export function GlossSeed({ glosses, children }: { glosses: Glossary | null; children: React.ReactNode }) {
  return <SeedContext.Provider value={glosses}>{children}</SeedContext.Provider>;
}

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
  optional = false,
  own = false,
}: {
  text: string;
  /** How the bridge form is drawn where it is shown, when it is more than the text (a search highlight). */
  bridge?: React.ReactNode;
  /**
   * A line that can go without a meaning (an example, a verb form): where the
   * reader's language has no gloss for it, nothing rather than Standard German
   * (`shownLine`).
   */
  optional?: boolean;
  /**
   * A statement to judge («Stimmt das?»): in the reader's own language
   * whatever they said about the bridge. The false ones are written in it
   * (`claim-language.ts`), so a true one shown in German answers itself.
   */
  own?: boolean;
}) {
  const { show, line, locale, pending } = useMeaning();
  const seed = useContext(SeedContext);
  if (own && seed) return <span lang={locale}>{Object.hasOwn(seed, text) ? seed[text] : text}</span>;
  // Its place is kept, so nothing moves when the words arrive.
  if (pending) return optional ? null : <span className="invisible">{bridge}</span>;
  const shown = optional ? line(text) : show(text);
  if (shown === null) return null;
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
 * Something written in Standard German for Standard German readers (the false
 * friend «Not: Fussbodenbelag»): drawn only where German is on the screen
 * (`bridgeOnScreen`). On a page with glosses that is off until the reader
 * turns it on, also on the server, so it never flashes up first.
 */
export function ForBridgeReaders({ children }: { children: React.ReactNode }) {
  const { level, offered } = useBridgeLevel();
  return bridgeOnScreen(level, offered ? "glossed" : null) ? <>{children}</> : null;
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
  const { asked, answered } = useBridgeLevel();
  if (!ready || !asked || answered) return null;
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
  const { asked, answered } = useBridgeLevel();
  // An exercise starts when its meanings are in the reader's language, not before.
  const { pending } = useMeaning();
  if (!asked || (ready && answered)) return pending ? null : <>{children}</>;
  if (!ready) return null;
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
 * ON A PAGE WITH GLOSSES THE MEANINGS ARE IN THE PAGE'S LANGUAGE ALONE until
 * the learner says otherwise (`effectiveBridgeLevel`): target language plus
 * their own, two languages on the screen. This is the one explicit switch
 * that adds Standard German beside them («some»: the German and the gloss),
 * and it turns itself off again from the same place, so it never vanishes
 * under a finger. The Zurich line is never glossed: it is the question.
 *
 * A text link, not a button that looks like an answer, under the options.
 */
export function GlossOffer({ label, offLabel }: { label: string; offLabel: string }) {
  const ready = useStorageReady();
  const { level, asked, set } = useBridgeLevel();
  if (!ready || !asked) return null;
  const on = level !== "none";
  return (
    <button
      type="button"
      data-gloss-offer
      aria-pressed={on}
      onClick={() => set(on ? "none" : "some")}
      className="mt-4 inline-flex min-h-11 items-center text-left text-sm text-fg-secondary underline decoration-border-strong underline-offset-4 hover:text-fg-primary"
    >
      {on ? offLabel : label}
    </button>
  );
}
