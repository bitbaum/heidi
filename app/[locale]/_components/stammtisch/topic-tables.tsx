"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { plural } from "@/lib/i18n/plural";
import type { Interest } from "@/lib/listening/interests";
import type { DebatePrompt } from "@/lib/domain/debate/cards";
import type { TopicTable } from "@/lib/domain/stammtisch/match";

/**
 * TABLES BY TOPIC (I02), in the lobby: one block per interest of the
 * learner's, each with a prompt card that opens the talk (a debate card of
 * the course, `domain/debate/cards.ts`), the tables where somebody who
 * shares it sits, and always the solo version with Heidi (the same card,
 * `/play/debate?topic=&card=`), so a topic with nobody else is not a dead end.
 *
 * A topic the course has no card for is shown without one, and offers a quiz
 * round on the topic instead (`/play/new?subject=topic:`).
 */
export function TopicTables({
  t,
  locale,
  names,
  topics,
  prompts,
  lang,
}: {
  t: Dictionary["stammtisch"]["meet"]["topics"];
  locale: Locale;
  names: Dictionary["profile"]["interests"]["options"];
  topics: readonly TopicTable[];
  prompts: Partial<Record<Interest, DebatePrompt>>;
  /** The course's language tag, for the prompt lines. */
  lang: string;
}) {
  if (topics.length === 0) return null;
  return (
    <section aria-labelledby="st-topics" className="mt-4 flex min-w-0 flex-col gap-3" data-stammtisch-topics>
      <div>
        <h3 id="st-topics" className="mb-1 font-heading text-lg font-semibold text-fg-primary">
          {t.title}
        </h3>
        <p className="mb-0 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.lead}</p>
      </div>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {topics.map((topic) => {
          const prompt = prompts[topic.interest];
          return (
            <li key={topic.interest} className="flex min-w-0 flex-col gap-2 rounded-control border border-border-subtle p-4" data-stammtisch-topic={topic.interest}>
              <p className="mb-0 flex min-w-0 flex-wrap items-baseline gap-x-2">
                <span className="font-semibold text-fg-primary">{names[topic.interest]}</span>
                <span className="text-sm text-fg-secondary">{topic.people > 0 ? plural(t.people, topic.people, locale) : t.nobody}</span>
              </p>
              {prompt && (
                <div className="flex min-w-0 flex-col">
                  <span className="text-caption text-fg-muted">{t.prompt}</span>
                  <span lang={lang} className="wrap-anywhere text-base font-medium text-fg-primary">
                    {prompt.said}
                  </span>
                  <span className="wrap-anywhere text-sm text-fg-secondary">{prompt.meaning}</span>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {topic.tables.map((table) => (
                  <Link
                    key={table.id}
                    href={href(locale, `stammtisch/${table.id}`)}
                    className="inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-raised"
                  >
                    {t.join} ({table.people})
                  </Link>
                ))}
                {prompt ? (
                  <Link
                    href={`${href(locale, "play/debate")}?topic=${topic.interest}&card=${prompt.card}`}
                    className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
                    data-stammtisch-solo
                  >
                    {t.solo} →
                  </Link>
                ) : (
                  // No card on this topic yet: a quiz round on it instead (I05), so the topic is never a dead end.
                  <Link
                    href={`${href(locale, "play/new")}?subject=topic:${topic.interest}`}
                    className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
                    data-stammtisch-round
                  >
                    {t.round} →
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
