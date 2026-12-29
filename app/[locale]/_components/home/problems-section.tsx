import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { RowLink, RowList } from "../shared/rows";
import { SectionHeading } from "../shared/section-heading";
import { PROBLEM_SCALES, problemHref, problemLinkLabel, type ProblemScaleId } from "@/lib/config/problems";

/**
 * "What Heidi solves", on the signed-out home page: one person's moments
 * first, then the ones a whole city has. Each card is the problem, then what
 * Heidi does about it today, then the page that does it.
 *
 * The order and the links live in `lib/config/problems.ts`; the words in the
 * dictionaries, by id. The link label is never a third wording: it is the nav
 * label of a route or the title of a scene, read from where those pages read
 * it themselves.
 *
 * LAYOUT, per AGENTS.md. `grid-cols-safe` under the base column, `min-w-0` on
 * every card and `wrap-anywhere` on the link, because a scene title in
 * Romansh or a quoted dialect line is a long unbroken run nobody here wrote
 * for 320px. The cards are not links themselves: the problem and the answer
 * are text to read, and the one thing to press is the 44px row at the bottom.
 */
export function ProblemsSection({
  locale,
  dict,
  scales = PROBLEM_SCALES.map((s) => s.id),
  compact = false,
  limit,
  closing = true,
}: {
  locale: Locale;
  dict: Dictionary;
  /** Which scales to show. The home page shows a person's own; /organisations, society's. */
  scales?: readonly ProblemScaleId[];
  /**
   * The moment and where to go, without the paragraph about it. On the home
   * page the six solution paragraphs were most of a 4,700px section on a
   * phone: an argument somebody had to read before reaching the next button.
   * The page each card opens says the same thing, in place.
   */
  compact?: boolean;
  /** At most this many moments per scale; the home page shows three and links on. */
  limit?: number;
  /** The «not your moment? ask Heidi» line. It speaks to one learner («du»), so /organisations, which says «Sie», leaves it out. */
  closing?: boolean;
}) {
  const t = dict.home.problems;

  return (
    <section className="reveal py-14 sm:py-24" aria-labelledby="problems">
      <SectionHeading id="problems" title={t.title} lead={compact ? undefined : t.sub} />

      {PROBLEM_SCALES.filter((scale) => scales.includes(scale.id)).map((scale) => {
        const words = t.scales[scale.id];
        const headingId = `problems-${scale.id}`;
        return (
          <div key={scale.id} className="mt-10 sm:mt-12">
            <h3 id={headingId} className="kicker">
              {words.title}
            </h3>
            <p className="mb-0 mt-2 max-w-measure text-base text-fg-secondary">{words.sub}</p>
            {/* Rows, not cards: a moment somebody recognises, and the whole
                row goes to the page that answers it. */}
            <RowList className="mt-5">
              {scale.items.slice(0, limit ?? scale.items.length).map((item) => {
                const card = t.items[item.id];
                return (
                  <RowLink
                    key={item.id}
                    href={problemHref(locale, item.link)}
                    title={card.problem}
                    body={compact ? undefined : card.solution}
                    meta={problemLinkLabel(dict, item.link)}
                  />
                );
              })}
            </RowList>
          </div>
        );
      })}

      {closing && (
        <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-measure text-base leading-relaxed text-fg-primary sm:text-lg">{t.closing}</p>
          <Link
            href={href(locale, "chat")}
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90"
          >
            {t.closingCta} →
          </Link>
        </div>
      )}
    </section>
  );
}
