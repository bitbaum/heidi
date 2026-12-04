import Link from "next/link";
import { LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import type { PaperFigureCopy } from "@/lib/config/paper-figures";

/**
 * The white paper's figures: each section's argument, drawn.
 *
 * WHY THEY EXIST. The paper was seven sections of prose and nothing else, and
 * a reader deciding whether to believe a product skims before reading. A
 * figure is what a skim lands on, so each one carries the section's one claim
 * and nothing the prose does not say (`lib/config/paper-figures.ts`).
 *
 * Drawn in the page's own ink: boxes, rules and the one red, from the tokens.
 * No image files, so they are sharp at any size, follow the theme, and a
 * number in one is the number counted at build time.
 */

/** The frame every figure sits in: the drawing, then a numbered caption. */
function Figure({
  number,
  label,
  caption,
  children,
}: {
  number: number;
  label: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="my-8 min-w-0 rounded-control border border-border-subtle bg-surface-raised p-4 sm:p-6" data-paper-figure={number}>
      {children}
      <figcaption className="mt-5 border-t border-border-subtle pt-3 text-sm leading-relaxed text-fg-muted">
        <span className="font-mono text-caption uppercase tracking-caps text-fg-primary">
          {label} {number}
        </span>{" "}
        {caption}
      </figcaption>
    </figure>
  );
}

/** An arrow between two steps: down on a phone, across from `lg`. */
function Arrow() {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center justify-center font-mono text-lg text-fg-muted">
      <span className="lg:hidden">↓</span>
      <span className="hidden lg:inline">→</span>
    </span>
  );
}

/** The course in four numbers, each a door to the thing counted. */
export function StatStrip({
  locale,
  t,
  counts,
}: {
  locale: Locale;
  t: PaperFigureCopy["stats"];
  counts: { topics: number; words: number; scenes: number; questions: number };
}) {
  const stats = [
    { value: counts.topics, label: t.topics, to: href(locale, "grammar") },
    { value: counts.words, label: t.words, to: href(locale, "vocabulary") },
    { value: counts.scenes, label: t.scenes, to: href(locale, "situations") },
    { value: counts.questions, label: t.questions, to: href(locale, "practice") },
  ];
  return (
    <div className="border-b border-border-subtle py-8" data-paper-stats>
      <ul className="m-0 grid list-none grid-cols-2 gap-px overflow-hidden rounded-control border border-border-subtle bg-border-subtle p-0 lg:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label} className="min-w-0 bg-surface-page">
            <Link href={stat.to} className="group flex h-full min-h-24 flex-col justify-between gap-2 p-4 hover:bg-surface-raised sm:p-5">
              <span className="font-heading text-title font-semibold leading-none tracking-display text-fg-primary tabular-nums">
                {stat.value.toLocaleString(LOCALE_TAGS[locale])}
              </span>
              <span className="text-sm leading-snug text-fg-secondary group-hover:text-fg-primary">
                {stat.label} <span aria-hidden="true">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {t.caption && <p className="mb-0 mt-3 text-sm text-fg-muted">{t.caption}</p>}
    </div>
  );
}

/** One sentence in the standard and in the dialect: why a German speaker is still lost. */
export function SentenceFigure({
  number,
  label,
  t,
  standard,
  dialect,
  dialectTag,
}: {
  number: number;
  label: string;
  t: PaperFigureCopy["sentence"];
  standard: string;
  dialect: string;
  dialectTag: string;
}) {
  return (
    <Figure number={number} label={label} caption={t.caption}>
      <div className="grid grid-cols-safe gap-3 lg:grid-cols-2">
        <div className="min-w-0 rounded-control border border-border-subtle bg-surface-page p-4">
          <p className="kicker mb-2">{t.taught}</p>
          <p lang="de" className="mb-0 font-heading text-xl font-semibold leading-snug text-fg-muted">
            «{standard}»
          </p>
        </div>
        <div className="min-w-0 rounded-control border border-border-strong bg-surface-page p-4">
          <p className="kicker mb-2">{t.said}</p>
          <p lang={dialectTag} className="mb-0 font-heading text-xl font-semibold leading-snug text-dialect">
            «{dialect}»
          </p>
        </div>
      </div>
    </Figure>
  );
}

/** One file in, every part of the product out. */
export function FileFigure({ number, label, t }: { number: number; label: string; t: PaperFigureCopy["file"] }) {
  return (
    <Figure number={number} label={label} caption={t.caption}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
        <div className="flex min-w-0 flex-col justify-center rounded-control bg-action p-4 text-on-action lg:w-2/5">
          <p className="mb-0 font-heading text-lg font-semibold leading-snug">{t.name}</p>
          <p className="mb-0 mt-2 font-mono text-caption uppercase tracking-caps opacity-80">{t.holds}</p>
        </div>
        <Arrow />
        <ul className="m-0 grid min-w-0 flex-1 list-none grid-cols-2 gap-2 p-0">
          {t.feeds.map((feed, index) => (
            <li
              key={feed}
              className={`flex min-h-11 min-w-0 items-center rounded-control border border-border-subtle bg-surface-page px-3 py-2 text-sm font-medium text-fg-primary ${
                index === t.feeds.length - 1 && t.feeds.length % 2 === 1 ? "col-span-2" : ""
              }`}
            >
              {feed}
            </li>
          ))}
        </ul>
      </div>
      <p className="mb-0 mt-3 rounded-control border border-dashed border-border-strong px-3 py-2 text-sm text-fg-secondary">{t.next}</p>
    </Figure>
  );
}

/** The path of one generated line, with what the gate has really caught. */
export function GateFigure({
  number,
  label,
  t,
  caught,
  dialectTag,
}: {
  number: number;
  label: string;
  t: PaperFigureCopy["gate"];
  caught: readonly { from: string; to: string }[];
  dialectTag: string;
}) {
  return (
    <Figure number={number} label={label} caption={t.caption}>
      {/* Four stops do not fit across the reading column: two by two, and
          four across only where the page is wide enough for the words. */}
      <ol className="m-0 grid list-none grid-cols-safe gap-2 p-0 sm:grid-cols-2">
        {t.steps.map((step, index) => {
          const gate = index === 1 || index === 2;
          return (
            <li key={step.title} className={`min-w-0 rounded-control border bg-surface-page p-3 ${gate ? "border-accent" : "border-border-subtle"}`}>
              <p className={`mb-1 flex items-center justify-between font-mono text-caption uppercase tracking-caps ${gate ? "text-accent" : "text-fg-muted"}`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {index < t.steps.length - 1 && <span aria-hidden="true">→</span>}
              </p>
              <p className="mb-0 font-heading text-base font-semibold leading-snug text-fg-primary">{step.title}</p>
              <p className="mb-0 mt-1 text-sm leading-snug text-fg-secondary">{step.body}</p>
            </li>
          );
        })}
      </ol>
      {caught.length > 0 && (
        <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <p className="kicker mb-0">{t.caught}</p>
          {caught.map((pair) => (
            <p key={pair.from} className="mb-0 font-heading text-lg">
              <s lang="de" className="text-fg-muted">
                {pair.from}
              </s>
              <span aria-hidden="true" className="px-2 text-fg-muted">
                →
              </span>
              <span className="sr-only"> → </span>
              <span lang={dialectTag} className="font-semibold text-dialect">
                {pair.to}
              </span>
            </p>
          ))}
        </div>
      )}
    </Figure>
  );
}

/** What is not claimed, beside what is given in its place. */
export function RefuseFigure({ number, label, t }: { number: number; label: string; t: PaperFigureCopy["refuse"] }) {
  return (
    <Figure number={number} label={label} caption={t.caption}>
      <div className="grid grid-cols-safe gap-x-6 gap-y-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <p className="kicker mb-1 hidden sm:block">{t.not}</p>
        <p className="kicker mb-1 hidden sm:block">{t.instead}</p>
        {t.rows.map((row) => (
          <div key={row.not} className="contents">
            <p className="mb-0 border-t border-border-subtle pt-3 font-heading text-base font-semibold leading-snug text-fg-muted">
              <span className="kicker mb-1 block sm:hidden">{t.not}</span>
              <s>{row.not}</s>
            </p>
            <p className="mb-0 pb-3 text-base leading-snug text-fg-primary sm:border-t sm:border-border-subtle sm:pt-3">
              <span className="kicker mb-1 mt-2 block sm:hidden">{t.instead}</span>
              {row.instead}
            </p>
          </div>
        ))}
      </div>
    </Figure>
  );
}

/** Where a thing lives: the device, the account, a vendor. */
export function DataFigure({ number, label, t }: { number: number; label: string; t: PaperFigureCopy["data"] }) {
  const columns = [
    { title: t.device, items: t.deviceItems, strong: true },
    { title: t.account, items: t.accountItems, strong: false },
    { title: t.vendor, items: t.vendorItems, strong: false },
  ];
  return (
    <Figure number={number} label={label} caption={t.caption}>
      <div className="grid grid-cols-safe gap-3 lg:grid-cols-3">
        {columns.map((column) => (
          <div
            key={column.title}
            className={`min-w-0 rounded-control border bg-surface-page p-4 ${column.strong ? "border-border-strong" : "border-border-subtle"}`}
          >
            <p className="kicker mb-3">{column.title}</p>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {column.items.map((item) => (
                <li key={item} className="border-l-2 border-border-subtle pl-3 text-sm leading-snug text-fg-primary">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Figure>
  );
}

/** The afternoon's three checks, in order. */
export function CheckFigure({ number, label, t }: { number: number; label: string; t: PaperFigureCopy["check"] }) {
  return (
    <Figure number={number} label={label} caption={t.caption}>
      <ol className="m-0 flex list-none flex-col gap-2 p-0 lg:flex-row lg:items-stretch">
        {t.steps.map((step, index) => (
          <li key={step.title} className="contents">
            {index > 0 && <Arrow />}
            <div className="min-w-0 flex-1 rounded-control border border-border-subtle bg-surface-page p-3">
              <p className="mb-1 font-mono text-caption uppercase tracking-caps text-fg-muted">{String(index + 1).padStart(2, "0")}</p>
              <p className="mb-0 font-heading text-base font-semibold leading-snug text-fg-primary">{step.title}</p>
              <p className="mb-0 mt-1 text-sm leading-snug text-fg-secondary">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Figure>
  );
}
