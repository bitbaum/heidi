"use client";

import Link from "next/link";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import { PREVIEW_SIZE, previewOf, type ListedSituation } from "@/lib/domain/situations/next";
import { RowLink, RowList } from "../shared/rows";
import { SectionHeading } from "../shared/section-heading";
import { PhoneFold } from "../shell/phone-fold";
import type { SituationKit } from "./situation-kit";
import { useSituations } from "./use-situations";

/**
 * The situations, as one list in one shape, wherever they are listed.
 *
 * WHAT IT REPLACED. Three things showed the same twenty situations in three
 * shapes: twenty chips to tick on the practice page («Wofür brauchst du
 * Schweizerdeutsch?»), a grid of tiles once some were ticked, and a boxed
 * board of "3/17" figures on the situations page. Each is now this: a row per
 * situation that opens it, with where the learner stands in it.
 *
 * THE ORDER IS THE LEARNER'S (`orderSituations`): a run left half way is
 * pinned at the top, then «Deine Situationen», then every domain with the
 * rest. It is not re-sorted by state — a list that reshuffles after every
 * answer cannot be learned.
 *
 * ONE LINE PER ROW. The state is the small line under the title; only the
 * situation recommended next carries a second line, its reason.
 *
 * THIRTY-SEVEN SITUATIONS AND COUNTING. The short list (`yours`) shows five
 * of the learner's own, from where they are (`previewOf`), not all fourteen
 * a reason can give; the full list opens with one line of links to its
 * domains, so somebody in care is not scrolled past twenty-three everyday
 * rows to find the ward.
 *
 * BEFORE THE BROWSER IS READ the rows are there without a state — the server
 * cannot see this learner — so the links are in the HTML and nothing claims
 * "new" to somebody half way through.
 */
export function SituationList({
  kit,
  variant = "all",
  linesLabel,
  fallbackTitle,
  allLabel,
  changeHref,
  changeLabel,
  contentsLabel,
}: {
  kit: SituationKit;
  /** `all`: every domain. `yours`: the learner's own and the next one, with a link to the rest. */
  variant?: "all" | "yours";
  /** «Sätze», for a situation nothing has been asked of yet. */
  linesLabel: string;
  /** The heading of the short list while the learner has chosen none: they are not "yours" yet. */
  fallbackTitle?: string;
  /** «Alle Situationen», under the short list. */
  allLabel?: string;
  /** Where the learner's own situations are chosen. */
  changeHref?: string;
  changeLabel?: string;
  /** The name of the line of links to the domains, for a screen reader («Inhalt»). */
  contentsLabel?: string;
}) {
  const { t, locale } = kit;
  const { ready, listed, open } = useSituations(kit);
  const base = href(locale, "situations");
  const lines = new Map(kit.outlines.map((o) => [o.id, o.lines]));
  const byId = new Map(listed.map((s) => [s.scene, s]));

  const meta = (s: ListedSituation | undefined, id: string) => {
    const size = `${lines.get(id) ?? 0} ${linesLabel}`;
    if (!ready || !s) return size;
    // "The next one in the list" is no reason worth a line of its own.
    if (s.state === "new") return s.next === "any" ? `${t.ending.next} · ${size}` : size;
    if (s.state === "started") return `${t.states.started} · ${fill(t.progress, { x: String(s.followed), y: String(s.total) })}`;
    return t.states[s.state];
  };
  const row = (id: string) => {
    const s = byId.get(id);
    return (
      <RowLink
        key={id}
        href={`${base}/${id}`}
        title={kit.titles[id] ?? id}
        body={ready && s?.next && s.next !== "any" ? `${t.ending.next}: ${t.why[s.next]}` : undefined}
        meta={meta(s, id)}
      />
    );
  };

  const yoursListed = ready ? listed.filter((s) => s.group === "yours") : [];
  const yours = yoursListed.map((s) => s.scene);
  const own = new Set(yours);
  const next = ready ? listed.find((s) => s.next) : undefined;
  // With nothing chosen the short list is the recommendation and what stands beside it.
  const short =
    yours.length > 0
      ? previewOf(yoursListed, PREVIEW_SIZE).map((s) => s.scene)
      : [...new Set([...(next ? [next.scene] : []), ...listed.map((s) => s.scene)])].slice(0, 4);
  const sections = kit.domains.map((domain) => ({ domain, rest: domain.scenes.filter((id) => !own.has(id)) })).filter((d) => d.rest.length > 0);

  return (
    <div className="flex flex-col gap-14 sm:gap-20">
      {ready && open && (
        <RowList>
          <RowLink
            href={`${base}/${open.scene}/run`}
            title={kit.titles[open.scene] ?? open.scene}
            meta={fill(t.brief.resume, { n: String(open.step), total: String(open.total) })}
          />
        </RowList>
      )}

      {(variant === "yours" || yours.length > 0) && (
        <section aria-labelledby="situations-yours">
          <SectionHeading id="situations-yours" title={yours.length > 0 || !fallbackTitle ? t.groups.yours : fallbackTitle} />
          <RowList className="mt-6">{(variant === "yours" ? short : yours).map(row)}</RowList>
          {(allLabel || changeHref) && (
            <p className="mb-0 mt-4 flex flex-wrap gap-x-6 gap-y-1">
              {variant === "yours" && allLabel && (
                <Link href={base} className={QUIET}>
                  {allLabel} →
                </Link>
              )}
              {changeHref && changeLabel && (
                <Link href={changeHref} className={QUIET}>
                  {changeLabel}
                </Link>
              )}
            </p>
          )}
        </section>
      )}

      {variant === "all" && sections.length > 1 && (
        <nav aria-label={contentsLabel} className="-mb-6 max-md:hidden sm:-mb-10">
          <p className="mb-0 flex flex-wrap gap-x-6 gap-y-1">
            {sections.map(({ domain, rest }) => (
              <a key={domain.id} href={`#${domain.id}`} className="group inline-flex min-h-11 items-center gap-2 text-base text-link hover:text-accent">
                <span className="underline underline-offset-4">{domain.title}</span>
                <span className="text-fg-muted group-hover:text-accent">{rest.length}</span>
              </a>
            ))}
          </p>
        </nav>
      )}

      {/* On a phone the areas are rows, each opening its situations; from 48rem all of them are open. */}
      {variant === "all" && (
        <div className="flex flex-col max-md:divide-y max-md:divide-border-subtle max-md:border-y max-md:border-border-subtle md:gap-20">
          {sections.map(({ domain, rest }) => (
            <PhoneFold key={domain.id} startOpen={sections.length <= 2} id={domain.id} title={domain.title} meta={String(rest.length)} labelledBy={`${domain.id}-heading`} className="scroll-mt-anchor" heading={<SectionHeading id={`${domain.id}-heading`} title={domain.title} />}>
              {/* Said once per domain, where its lines are listed: nobody who
                  speaks the variety has read them yet. */}
              {!domain.reviewed && <p className="mb-0 mt-3 max-w-measure text-sm leading-relaxed text-fg-muted">{t.review.none}</p>}
              <RowList className="mt-3 md:mt-6">{rest.map(row)}</RowList>
            </PhoneFold>
          ))}
        </div>
      )}
    </div>
  );
}

const QUIET = "inline-flex min-h-11 items-center text-base text-link underline underline-offset-4 hover:text-accent";
