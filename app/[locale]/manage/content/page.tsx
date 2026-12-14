import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { operatorWords, wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { INVENTORY } from "@/lib/domain/inventory/current";
import { questionsPerWord, thin, THIN_TOPIC, type Count } from "@/lib/domain/inventory/inventory";
import { Frame } from "../frame";
import { readiness } from "@/lib/course/readiness";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

/**
 * Heidi's own screen: what the course holds, counted from the material
 * (`lib/domain/inventory/inventory.ts`), and where it is thin.
 *
 * FOR DECIDING WHAT TO WRITE NEXT. The thin places come first after the
 * totals and each names the thing to open; the full tables are below for
 * whoever wants to check a figure.
 */
export default async function Content({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const w = operatorWords(locale).content;
  const dict = getDictionary(wordsLocale(locale));
  const i = INVENTORY;
  const t = thin(i);

  const skills = dict.progressBy.skills as Record<string, string | undefined>;
  const kinds = dict.practice.ask as Record<string, string | undefined>;
  const groups = dict.vocabulary.groups as Record<string, string | undefined>;
  const topics = dict.grammar.topics as Record<string, { title: string } | undefined>;
  const domains = dict.situations.domains as Record<string, { title: string } | undefined>;
  const topicHref = (id: string) => `/${locale}/grammar/${id}`;

  const totals: [string, number][] = [
    [w.questions, i.questions],
    [w.situations, i.situations.scenes],
    [w.lines, i.situations.lines],
    [w.words, i.vocabulary.words],
    [w.topics, i.grammar.topics],
    [w.reading, i.reading],
    [w.listening, i.listening],
  ];

  return (
    <Frame locale={locale} current="content" lead={w.lead}>
      {() => (
        <div className="max-w-measure" data-inventory={i.questions}>
          <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-5">
            {totals.map(([label, n]) => (
              <div key={label} className="min-w-0">
                <dt className="text-sm text-fg-secondary">{label}</dt>
                <dd className="m-0 font-heading text-3xl font-semibold tabular-nums text-fg-primary">{n}</dd>
              </div>
            ))}
          </dl>
          <p className="mb-0 mt-5 text-sm leading-relaxed text-fg-secondary">{w.verbs(i.vocabulary.withForms, i.vocabulary.forms)}</p>
          <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-secondary">{w.perWord(questionsPerWord(i))}</p>

          <h2 className="kicker mt-10">{w.thin}</h2>
          <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-secondary">{w.thinTopics(THIN_TOPIC)}</p>
          <Rows counts={t.topics} name={(id) => topics[id]?.title ?? id} href={topicHref} empty={w.nothingThin} open={w.open} />
          <p className="mb-0 mt-5 text-sm leading-relaxed text-fg-secondary">{w.thinSkills}</p>
          <Rows counts={t.skills} name={(id) => skills[id] ?? id} empty={w.nothingThin} open={w.open} />

          <h2 className="kicker mt-10">{w.bySkill}</h2>
          <Rows counts={i.bySkill} name={(id) => skills[id] ?? id} empty={w.nothingThin} open={w.open} />

          <h2 className="kicker mt-10">{w.byKind}</h2>
          <Rows counts={i.byKind} name={(id) => kinds[id] ?? id} empty={w.nothingThin} open={w.open} />

          <h2 className="kicker mt-10">{w.byLevel}</h2>
          <Rows counts={i.byLevel} name={(id) => w.levels[id] ?? id} empty={w.nothingThin} open={w.open} />

          <h2 className="kicker mt-10">{w.byGroup}</h2>
          <Rows counts={i.vocabulary.byGroup} name={(id) => groups[id] ?? id} href={() => `/${locale}/vocabulary`} empty={w.nothingThin} open={w.open} />

          <h2 className="kicker mt-10">{w.perTopic}</h2>
          <Rows counts={i.grammar.perTopic} name={(id) => topics[id]?.title ?? id} href={topicHref} empty={w.nothingThin} open={w.open} />

          <h2 className="kicker mt-10">{w.domains}</h2>
          <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
            {i.situations.domains.map((d) => (
              <li key={d.id} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 py-3">
                <span className="min-w-0 text-fg-primary">{domains[d.id]?.title ?? d.id}</span>
                <span className="text-sm tabular-nums text-fg-secondary">{w.domain(d.scenes, d.lines)}</span>
              </li>
            ))}
          </ul>

          <h2 className="mb-0 mt-10 font-heading text-xl font-semibold text-fg-primary">{w.courses}</h2>
          <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-secondary">{w.coursesLead}</p>
          <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0" data-courses>
            {readiness().map((r) => {
              const have = r.situations.reduce((n, d) => n + d.have, 0);
              const of = r.situations.reduce((n, d) => n + d.of, 0);
              return (
                <li key={r.course.id} className="py-3" data-course={r.course.id}>
                  <p className="mb-0 flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="font-medium text-fg-primary">{r.course.name} <span className="text-sm font-normal text-fg-muted">· {r.course.region}</span></span>
                    <span className="text-sm text-fg-secondary">{w.status[r.status]}</span>
                  </p>
                  <p className="mb-0 mt-1 text-sm tabular-nums text-fg-secondary">
                    {r.pack ? null : <>{w.noPack} · </>}
                    {w.coverage(have, of)} · {w.ladders(r.ladders)}
                  </p>
                  {r.course.open.length > 0 && <p className="mb-0 mt-1 text-sm text-fg-muted">{w.openQuestions} {r.course.open.join(" · ")}</p>}
                </li>
              );
            })}
          </ul>

          <p className="mb-0 mt-8 text-sm leading-relaxed text-fg-muted">{w.command}</p>
        </div>
      )}
    </Frame>
  );
}

/** One count per row: the name, the figure, and where it can be opened. */
function Rows({ counts, name, href, empty, open }: { counts: readonly Count[]; name: (id: string) => string; href?: (id: string) => string; empty: string; open: string }) {
  if (counts.length === 0) return <p className="mb-0 mt-3 text-fg-primary">{empty}</p>;
  return (
    <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
      {counts.map((c) => (
        <li key={c.id} className="flex min-w-0 items-baseline gap-3 py-3">
          <span className="w-14 shrink-0 text-right font-heading text-lg font-semibold tabular-nums text-fg-primary">{c.n}</span>
          <span className="min-w-0 flex-1 text-fg-primary">{name(c.id)}</span>
          {href && (
            <Link href={href(c.id)} prefetch={false} className="shrink-0 text-sm text-link underline underline-offset-4">
              {open} →
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
