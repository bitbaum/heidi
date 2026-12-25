"use client";

import { useId, useMemo, useRef, useState } from "react";
import { evidenceStore } from "@/lib/browser/practice-stores";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { NO_EVIDENCE } from "@/lib/domain/mastery/evidence";
import { masteryOf, type Ledger, type Mastery, type Plan } from "@/lib/domain/mastery/mastery";
import { panelOf, weakWordsShown, type PanelText } from "@/lib/domain/mastery/panel";
import { subjectsScope, type Scope } from "@/lib/domain/practice/scope";
import { useDisplay } from "../course/use-display";
import { useDismiss } from "../shared/use-dismiss";
import { SessionLink } from "../session/links";
import { useMemoryView, useModelView, useStatsView } from "../sync/sync-stores";

/** This browser's records, as mastery reads them; null until storage is readable. */
export function useLedger(): Ledger | null {
  const ready = useStorageReady();
  const model = useModelView();
  const memory = useMemoryView();
  const stats = useStatsView();
  const evidence = useBrowserStore(evidenceStore) ?? NO_EVIDENCE;
  return useMemo(() => (ready ? { model, memory, evidence, stats, now: new Date() } : null), [ready, model, memory, evidence, stats]);
}

/** One topic's mastery from this browser's records (`docs/mastery.md`). The same call every surface makes. */
export function useMastery(plan: Plan | null): Mastery | null {
  const ledger = useLedger();
  return useMemo(() => (ledger && plan ? masteryOf(plan, ledger) : null), [ledger, plan]);
}

/**
 * THE MASTERY PANEL: the top of a situation page.
 *
 * One percentage, what it is made of, what is weak, and ONE button that
 * practises the weakest part («Bis es sitzt», a `nail` sitting over the weak
 * subjects; the whole situation when there are none). Two languages: the
 * reader's (the labels) and the Zurich German of the words, with their
 * articles. Before the browser's records are readable it holds its place
 * without numbers, so nothing jumps.
 */
export function MasteryPanel({
  plan,
  t,
  topics,
  locale,
  whole,
  practise,
  mix = false,
}: {
  plan: Plan;
  t: PanelText;
  /** Grammar topic titles in the reader's language, by id. */
  topics: Readonly<Record<string, string>>;
  locale: string;
  /** The scope «Bis es sitzt» falls back to: the whole topic. */
  whole: Scope;
  /** The button's words (`practice.nail.entry`). */
  practise: string;
  /**
   * The button opens a fresh mix of the WHOLE topic (`?goal=mix`) instead of
   * a drill on the named weak subjects. For a grammar topic: its weak list was
   * the same handful of sentences every time, and the mix weighs what was
   * missed and what was never asked by itself (`nail.ts`).
   */
  mix?: boolean;
}) {
  const display = useDisplay();
  const m = useMastery(plan);
  // Before the first answer the panel was a column of zeros, seven grammar
  // topics marked «new» and a count of question kinds not yet at the hardest
  // level: true, and a wall to somebody who has not started. One line instead.
  const fresh = m !== null && m.percent === 0 && m.accuracy === null && m.words.known === 0 && m.sentences.understood === 0 && m.hardestPassed === null;
  const view = m && !fresh ? panelOf(m, t, (id) => topics[id]) : null;
  const scope = !mix && m && m.practise.length > 0 ? subjectsScope(m.practise) : whole;
  const [allWeak, setAllWeak] = useState(false);
  const weakId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  // The full weak-word list is a disclosure: Escape folds it back and returns focus to the button.
  useDismiss({ open: allWeak, onDismiss: () => setAllWeak(false), containerRef: sectionRef, focusRef: moreRef, onPointerOutside: false, onNavigate: false });

  return (
    <section ref={sectionRef} aria-labelledby="mastery-title" data-mastery={m?.percent ?? ""} className="min-w-0 rounded-control border border-border-subtle bg-surface-raised p-5">
      <h2 id="mastery-title" className="kicker mb-0">
        {t.title}
      </h2>
      {/* Before the first answer: what will be here, not a large 0% that reads as a bad mark. */}
      {fresh ? (
        <p className="mb-0 mt-2 min-h-10 text-base leading-relaxed text-fg-secondary" data-mastery-fresh>
          {t.fresh}
        </p>
      ) : (
        <p className="mb-0 mt-2 text-4xl font-semibold tabular-nums text-fg-primary" aria-live="polite">
          {view ? view.percent : " "}
        </p>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={view?.value ?? 0}
        aria-labelledby="mastery-title"
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-border-subtle"
      >
        <div className="h-full bg-fg-primary" style={{ width: `${view?.value ?? 0}%` }} />
      </div>
      {view?.complete && <p className="mb-0 mt-3 text-base text-fg-primary">{view.complete}</p>}

      {view && (
        <ul className="mb-0 mt-4 flex list-none flex-col gap-1 p-0 text-base text-fg-secondary">
          {view.rows.map((row) => (
            <li key={row.id} data-row={row.id}>
              {row.text}
            </li>
          ))}
        </ul>
      )}

      {view && view.topics.length > 0 && (
        <div className="mt-4">
          <p className="mb-1 text-sm text-fg-muted">{t.grammar}</p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {view.topics.map((topic) => (
              <li
                key={topic.id}
                data-holds={topic.holds}
                className="max-w-full rounded-control border border-border-subtle px-2 py-1 text-sm text-fg-secondary"
              >
                {topic.title} · <span className={topic.holds ? "text-fg-primary" : "text-fg-muted"}>{topic.state}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {view?.weak && (view.weak.words.length > 0 || view.weak.kinds) && (
        <div className="mt-4">
          <p className="mb-1 text-sm text-fg-muted">{t.weak}</p>
          {view.weak.words.length > 0 && (
            <p className="mb-0 min-w-0 text-base">
              <span id={weakId} lang={display.tag} className="text-dialect">
                {weakWordsShown(view.weak, allWeak).join(" · ")}
              </span>
              {view.weak.more && (
                <>
                  {" "}
                  <button
                    ref={moreRef}
                    type="button"
                    aria-expanded={allWeak}
                    aria-controls={weakId}
                    onClick={() => setAllWeak((open) => !open)}
                    className="inline-flex min-h-11 items-center rounded-control px-1 text-base text-fg-secondary underline underline-offset-2 hover:text-fg-primary"
                  >
                    {allWeak ? view.weak.less : view.weak.more}
                  </button>
                </>
              )}
            </p>
          )}
          {view.weak.kinds && <p className="mb-0 mt-1 text-sm text-fg-secondary">{view.weak.kinds}</p>}
        </div>
      )}

      <SessionLink
        locale={locale}
        scope={scope}
        goal={mix ? "mix" : "nail"}
        className="mt-5 inline-flex min-h-11 items-center rounded-control border border-border-strong px-5 text-base font-medium text-fg-primary hover:bg-surface-sunk"
      >
        {practise}
      </SessionLink>
    </section>
  );
}
