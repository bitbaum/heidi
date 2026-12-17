"use client";

import Link from "next/link";
import { useState } from "react";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import { sizeOf, type AreaRow, type Item, type Step, type Tally } from "@/lib/domain/progress/plan";
import type { SituationKit } from "../situations/situation-kit";
import { ActionLink, DrillLink, actionLabel } from "./drill-link";
import type { KnowledgeKit } from "./knowledge-kit";
import { NextStepCard } from "./next-step";
import { useKnowledge } from "./use-knowledge";

/**
 * «Was du kannst»: the next step, then where the learner stands area by area,
 * each area opening onto its situations (or topics, or word groups) in the
 * order to do them. The reasoning is at the top of `progress/page.tsx`; the
 * numbers come from `planOf` (`lib/domain/progress/plan.ts`).
 */
export function KnowledgeView({ kit, situations, next = true }: {
  kit: KnowledgeKit;
  situations: Pick<SituationKit, "outlines" | "warmupScenes" | "warmupLadder">;
  /** False where the page shows the one next action (`NextActionSection`) above: two next steps from two selectors disagreed. */
  next?: boolean;
}) {
  const knowledge = useKnowledge(kit, situations);
  const { t } = kit;

  if (!knowledge.ready) return <div className="min-h-[32rem]" aria-hidden="true" />;

  const focus = areaOf(kit, knowledge.next);
  // Native disclosures, like every other in-page one (`more-section.tsx`):
  // the area the next step is in starts open, the reader opens the rest.
  const block = (row: AreaRow) => <AreaBlock key={row.id} kit={kit} row={row} open={row.id === focus || knowledge.areas.length === 1} />;

  return (
    <div className="flex min-w-0 flex-col gap-12">
      {next && <NextStepCard kit={kit} knowledge={knowledge} />}

      <section aria-labelledby="standing" className="min-w-0">
        <h2 id="standing" className="kicker mb-3 font-normal">
          {t.standing.title}
        </h2>
        {knowledge.fresh && <p className="mb-4 max-w-measure text-base leading-relaxed text-fg-secondary">{t.empty}</p>}
        {knowledge.areas.length > 0 && (
          <>
            <Legend t={t} />
            <ul className="mt-4 divide-y divide-border-subtle border-y border-border-subtle">{knowledge.areas.map(block)}</ul>
          </>
        )}
        {knowledge.untouched.length > 0 && (
          <details className="group/others mt-4 min-w-0">
            <summary className="flex min-w-0 cursor-pointer list-none flex-wrap items-baseline gap-x-3 gap-y-1 text-base text-fg-secondary [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">{fill(t.untouched, { names: knowledge.untouched.map((r) => kit.areas[r.id] ?? r.id).join(", ") })}</span>
              <span className="inline-flex min-h-11 items-center font-medium text-fg-primary underline decoration-border-strong underline-offset-4 hover:decoration-2">
                <span className="group-open/others:hidden">{t.standing.show}</span>
                <span className="hidden group-open/others:inline">{t.standing.hide}</span>
              </span>
            </summary>
            <ul className="mt-2 divide-y divide-border-subtle border-y border-border-subtle">{knowledge.untouched.map(block)}</ul>
          </details>
        )}
      </section>
    </div>
  );
}

/** The area a step is in, so that area is the one open. */
function areaOf(kit: KnowledgeKit, step: Step | null): string | null {
  if (!step) return null;
  if (step.why.kind === "words") return kit.course.areas.find((a) => a.kind === "words")?.id ?? null;
  const id = `${step.why.kind === "topic" ? "topic" : "scene"}:${step.why.ref}`;
  return kit.course.nodes.find((n) => n.id === id)?.area ?? null;
}

/**
 * The one visual on the page: what sits, what wobbles, and — the track left
 * over — what was never asked. Its numbers are its accessible name.
 */
function Bar({ tally, label, className }: { tally: Tally; label: string; className: string }) {
  const total = sizeOf(tally);
  const width = (n: number) => `${total > 0 ? (n / total) * 100 : 0}%`;
  return (
    <span role="img" aria-label={label} className={`flex overflow-hidden rounded-full bg-surface-sunk ring-1 ring-inset ring-border-subtle ${className}`}>
      {tally.sits > 0 && <span className="h-full bg-fg-primary" style={{ width: width(tally.sits) }} />}
      {tally.shaky > 0 && <span className="h-full bg-accent" style={{ width: width(tally.shaky) }} />}
    </span>
  );
}

/** The three colours, said once. */
function Legend({ t }: { t: KnowledgeKit["t"] }) {
  const swatch = (className: string, word: string) => (
    <span className="flex items-center gap-1.5">
      <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${className}`} />
      {word}
    </span>
  );
  return (
    <div className="min-w-0 text-sm text-fg-secondary">
      <p className="mb-0 flex flex-wrap gap-x-4 gap-y-1">
        {swatch("bg-fg-primary", t.legend.sits)}
        {swatch("bg-accent", t.legend.shaky)}
        {swatch("bg-surface-sunk ring-1 ring-inset ring-border-subtle", t.legend.open)}
      </p>
      <p className="mb-0 mt-1 max-w-measure text-fg-muted">{t.legend.note}</p>
    </div>
  );
}

function tallyLabel(t: KnowledgeKit["t"], kind: AreaRow["kind"], tally: Tally): string {
  return fill(t.tally, { unit: t.unit[kind], sits: String(tally.sits), shaky: String(tally.shaky), open: String(tally.open) });
}

/** New rows an open area shows before «Alle zeigen»: the next few to start, not a column of twenty empty bars. */
const NEW_SHOWN = 3;

function AreaBlock({ kit, row, open }: { kit: KnowledgeKit; row: AreaRow; open: boolean }) {
  const { t, locale } = kit;
  const [all, setAll] = useState(false);
  let untried = 0;
  const shown = all ? row.items : row.items.filter((i, at) => at === 0 || i.status !== "new" || untried++ < NEW_SHOWN);
  const name = kit.areas[row.id] ?? row.id;
  return (
    <li className="min-w-0">
      <details open={open} className="group min-w-0">
        <summary className="flex min-h-16 w-full min-w-0 cursor-pointer list-none items-start gap-3 py-4 text-left [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            {row.home && <span className="kicker mb-1 block">{t.home}</span>}
            <span className="block font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{name}</span>
            <Bar tally={row.tally} label={tallyLabel(t, row.kind, row.tally)} className="mt-2 h-2.5 w-full" />
            <span className="mt-1.5 block text-sm text-fg-secondary">
              {fill(t.started[row.kind], { n: String(row.started), of: String(row.of) })}
              {" · "}
              {fill(t.part[row.kind], { sits: String(row.tally.sits), of: String(sizeOf(row.tally)) })}
            </span>
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="mt-1 size-5 shrink-0 text-fg-muted transition-transform group-open:rotate-180 group-hover:text-fg-primary motion-reduce:transition-none"
          >
            <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
          <div className="min-w-0 pb-4">
            <p className="mb-2">
              {row.kind === "situations" ? (
                <DrillLink locale={locale} drill={{ key: "module", id: row.id }} className="text-sm font-medium text-fg-primary underline decoration-border-strong underline-offset-4 hover:decoration-2">
                  {t.act.area}
                </DrillLink>
              ) : (
                <Link
                  href={href(locale, row.kind === "grammar" ? "grammar" : "vocabulary")}
                  className="text-sm font-medium text-fg-primary underline decoration-border-strong underline-offset-4 hover:decoration-2"
                >
                  {t.act.page}
                </Link>
              )}
            </p>
            <ul className="divide-y divide-border-subtle border-t border-border-subtle">
              {shown.map((item) => (
                <ItemRow key={item.id} kit={kit} kind={row.kind} item={item} />
              ))}
            </ul>
            {shown.length < row.items.length && (
              <button
                type="button"
                onClick={() => setAll(true)}
                className="mt-1 min-h-11 text-sm font-medium text-fg-primary underline decoration-border-strong underline-offset-4 hover:decoration-2"
              >
                {fill(t.standing.more, { n: String(row.items.length) })}
              </button>
            )}
          </div>
      </details>
    </li>
  );
}

/** One situation, topic or group: its name, its bar and status, and the action that fits it. The whole row is the action. */
function ItemRow({ kit, kind, item }: { kit: KnowledgeKit; kind: AreaRow["kind"]; item: Item }) {
  const { t, locale } = kit;
  return (
    <li className="min-w-0">
      <ActionLink locale={locale} action={item.action} className="group flex min-h-14 min-w-0 items-center gap-3 py-3">
        <span className="min-w-0 flex-1">
          <span className="block text-base font-medium leading-snug text-fg-primary">{kit.names[item.id]?.short ?? item.ref}</span>
          <span className="mt-1.5 flex min-w-0 items-center gap-2">
            <Bar tally={item.tally} label={tallyLabel(t, kind, item.tally)} className="h-1.5 w-16 shrink-0" />
            <span className={`min-w-0 text-sm ${item.status === "shaky" ? "font-medium text-accent" : "text-fg-secondary"}`}>{t.status[item.status]}</span>
          </span>
        </span>
        <span className="max-w-[40%] shrink-0 text-right text-sm font-medium text-fg-secondary group-hover:text-fg-primary">
          {actionLabel(t, item.action, item.status)} <span aria-hidden="true">→</span>
        </span>
      </ActionLink>
    </li>
  );
}
