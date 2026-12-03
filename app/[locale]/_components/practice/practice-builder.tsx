"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { createSearch } from "@bitbaum/searchkit";
import { Highlight } from "@bitbaum/searchkit/react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useStorageReady } from "@/lib/browser/store";
import { HOWS, WHATS, WHICH_KIND, choiceHref, ready, targetState, weakSubjects, type How, type Target, type What } from "@/lib/domain/practice/builder";
import { RowChoice, RowList } from "../shared/rows";
import { useStatsView } from "../sync/sync-stores";
import type { BuilderTargets } from "./builder-data";

/** Rows shown before «show all»: a phone screen, not fifty-three situations. */
const FIRST_ROWS = 6;

/**
 * «Was willst du üben?» (`lib/domain/practice/builder.ts`): WHAT, then WHICH,
 * then HOW, and one button that opens the sitting. At the top of /practice and
 * as a card on the personal page — the same component, so the same choices.
 *
 * Each list row has one shape (`RowChoice`, the chosen twin of `RowLink`) and
 * says where the learner stands on it, from their own answers: not started,
 * in progress, strong. The search is `@bitbaum/searchkit`'s, the fleet's one.
 */
export function PracticeBuilder({
  t,
  targets,
  locale,
  back,
  headingLevel = 2,
}: {
  t: Dictionary["practice"]["builder"];
  targets: BuilderTargets;
  locale: string;
  /** The page the sitting closes back to. */
  back: string;
  headingLevel?: 2 | 3;
}) {
  const id = useId();
  const storage = useStorageReady();
  const stats = useStatsView();
  const [what, setWhat] = useState<What | null>(null);
  const [which, setWhich] = useState<string | undefined>(undefined);
  const [how, setHow] = useState<How>("round");
  const [hard, setHard] = useState(false);
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);

  const kind = what ? WHICH_KIND[what] : undefined;
  const list: Target[] = kind ? targets[kind] : [];
  const searcher = useMemo(
    () => createSearch(list, { fields: [{ name: "title", get: (target) => target.title }, { name: "meta", get: (target) => target.meta }] }),
    [list],
  );
  const found = query.trim() ? searcher.search(query).map((hit) => hit.item) : list;
  const shown = all || query.trim() ? found : found.slice(0, FIRST_ROWS);
  const weak = useMemo(() => (storage ? weakSubjects(stats) : []), [storage, stats]);

  const choice = what ? { what, which, how, hard, weak } : null;
  const href = choice && ready(choice) ? choiceHref(locale, choice, back) : null;
  const Heading = headingLevel === 2 ? "h2" : "h3";

  function pick(next: What) {
    setWhat(next);
    setWhich(undefined);
    setQuery("");
    setAll(false);
  }

  const stateLabel = (target: Target) => (storage ? t.states[targetState(target, stats)] : undefined);
  // «Alle Wörter» / «Alle Formen»: the whole kind, as the first row.
  const allRow = what === "words" ? t.allWords : what === "grammar" ? t.allGrammar : null;

  return (
    <section aria-labelledby={`${id}-title`} data-builder className="min-w-0">
      <Heading id={`${id}-title`} className="subhead">
        {t.title}
      </Heading>
      <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.lead}</p>

      <Step title={t.what}>
        <div role="group" aria-label={t.what} className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap">
          {WHATS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={what === value}
              onClick={() => pick(value)}
              data-builder-what={value}
              className="choice min-h-11 shrink-0 whitespace-nowrap px-4 font-heading text-base font-semibold tracking-display"
            >
              {t.kinds[value]}
            </button>
          ))}
        </div>
      </Step>

      {kind && (
        <Step title={t.which}>
          <label htmlFor={`${id}-search`} className="sr-only">
            {t.search}
          </label>
          <input
            id={`${id}-search`}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.searchPlaceholder}
            autoComplete="off"
            className="min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-4 text-base text-fg-primary placeholder:text-fg-muted focus-visible:border-accent focus-visible:outline-none"
          />
          <RowList className="mt-3">
            {allRow && !query.trim() && <RowChoice pressed={which === undefined} onPress={() => setWhich(undefined)} title={allRow} />}
            {shown.map((target) => (
              <RowChoice
                key={target.id}
                pressed={which === target.id}
                onPress={() => setWhich(target.id)}
                title={<Highlight text={target.title} query={query} markClassName="bg-transparent text-fg-primary underline decoration-2 underline-offset-2" />}
                meta={[target.meta, stateLabel(target)].filter(Boolean).join(" · ") || undefined}
              />
            ))}
          </RowList>
          {found.length === 0 && <p className="mb-0 mt-3 text-sm text-fg-muted">{t.noMatch}</p>}
          {!all && !query.trim() && found.length > FIRST_ROWS && (
            <button type="button" onClick={() => setAll(true)} className="mt-2 inline-flex min-h-11 items-center text-base text-link underline underline-offset-4 hover:text-accent">
              {fill(t.showAll, { n: String(found.length) })}
            </button>
          )}
        </Step>
      )}

      {what === "weak" && (
        <p className="mb-0 mt-6 max-w-measure text-base leading-relaxed text-fg-secondary" data-builder-weak={weak.length}>
          {weak.length > 0 ? fill(t.weakCount, { n: String(weak.length) }) : t.weakNone}
        </p>
      )}

      {what && (
        <Step title={t.how}>
          <div role="group" aria-label={t.how} className="grid-cols-safe grid gap-2 sm:grid-cols-3">
            {HOWS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={how === value}
                onClick={() => setHow(value)}
                data-builder-how={value}
                className="choice flex min-h-11 min-w-0 flex-col justify-center px-4 py-2 text-left"
              >
                <span className="block font-heading text-base font-semibold tracking-display">{t.modes[value]}</span>
                <span className="mt-0.5 block text-sm leading-snug text-fg-muted">{t.modeHints[value]}</span>
              </button>
            ))}
          </div>
          {how !== "test" && (
            <label className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-3 text-base text-fg-primary">
              <input type="checkbox" checked={hard} onChange={(event) => setHard(event.target.checked)} className="size-5 accent-current" />
              {t.hardFirst}
            </label>
          )}
        </Step>
      )}

      {what && (
        <div className="mt-6">
          {href ? (
            <Link
              href={href}
              data-builder-start
              className="inline-flex min-h-14 w-full items-center justify-center rounded-control bg-action px-6 text-lg font-semibold text-on-action hover:opacity-90 sm:w-auto sm:min-w-64"
            >
              {t.start} →
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-14 w-full items-center justify-center rounded-control border border-border-subtle px-6 text-lg font-semibold text-fg-muted sm:w-auto sm:min-w-64"
            >
              {t.start}
            </span>
          )}
        </div>
      )}
    </section>
  );
}

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 min-w-0">
      <p className="kicker mb-2">{title}</p>
      {children}
    </div>
  );
}
