"use client";

import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { useDisplay } from "../course/use-display";
import { masteredCount, masteredIn } from "@/lib/domain/practice/mastered";
import { useModelView } from "../sync/sync-stores";
import { SessionLink } from "../session/links";

/**
 * What you can do now that you could not before.
 *
 * THE FEATURE THE SPECIFICATION USED TO FORBID, and §3 now explains why it was
 * wrong to. The old rule refused "streaks, points, levels, percentages" as one
 * undifferentiated thing; the challenge — *why are we so hateful towards
 * streaks, percentages, gamification?* — was fair, and the answer is that two
 * independent questions had been collapsed into one:
 *
 *   WHAT IS COUNTED   consumption (days opened) or capability (forms you now
 *                     get right that you used to miss)
 *   HOW IS IT FRAMED  gain (here is what you can do) or loss (don't break
 *                     your streak)
 *
 * The dishonest quadrant is consumption counted and loss framed. That one is
 * still refused. This is the other corner, and withholding it was never
 * integrity — it was just a worse product.
 *
 * NOTHING HERE CAN GO DOWN IN FRONT OF THE READER. An area that slips below
 * the bar stops being listed; it is never reported as lost. `Mastered` carries
 * no previous count and no delta, so "down from 14" cannot be rendered from
 * this data without somebody adding the number first — which would be a
 * visible change to a tested module rather than a quiet one in a template.
 *
 * AND IT PRINTS THE THINGS, not just the number. Eleven grammar topics, named,
 * each a link. A bare count is a score; the same count beside what it is about
 * is a claim the reader can disagree with, which is the only kind this product
 * publishes.
 */
export function MasteredPanel({
  t,
  grammarT,
  vocabularyT,
  sceneTitles,
  locale,
}: {
  /** A situation's name by its id: «Am Apéro», never the raw `apero`. */
  sceneTitles: Readonly<Record<string, string>>;
  t: Dictionary["review"];
  grammarT: Dictionary["grammar"];
  vocabularyT: Dictionary["vocabulary"];
  locale: Locale;
}) {
  const display = useDisplay();
  const model = useModelView();
  const mastered = masteredIn(model);
  const total = masteredCount(mastered);

  /**
   * NOTHING YET RENDERS NOTHING. The empty box used to stay because a jump
   * strip at the top of the page linked here; the strip is gone, and a
   * personal page made of promises about later was the complaint. The top of
   * the page (`today-panel.tsx`) already offers the session that fills this.
   */
  if (total === 0) return null;

  const topicName = (id: string) => grammarT.topics[id as keyof typeof grammarT.topics]?.title ?? id;
  const groupName = (id: string) => vocabularyT.groups[id as keyof typeof vocabularyT.groups] ?? id;

  return (
    <section aria-labelledby="mastered-heading">
      <Heading t={t} />

      {/* ONE NUMBER, AND IT IS A COUNT OF THINGS — not a percentage, because
          there is no denominator that means anything. The pack is not the
          language. */}
      <p className="text-lead text-fg-primary">{fill(t.masteredCount, { n: String(total) })}</p>
      <p className="mb-6 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.masteredLead}</p>

      <div className="grid grid-cols-safe gap-x-10 gap-y-8 sm:grid-cols-2">
        {mastered.topics.length > 0 && (
          <Group title={t.masteredTopics}>
            {mastered.topics.map((id) => (
              <li key={id}>
                <Link
                  href={`${href(locale, "grammar")}/${id}`}
                  className="inline-flex min-h-11 items-center wrap-anywhere text-sm text-link underline underline-offset-4 hover:text-accent"
                >
                  {topicName(id)}
                </Link>
              </li>
            ))}
          </Group>
        )}

        {mastered.words.length > 0 && (
          <Group title={t.masteredWords}>
            {mastered.words.map((word) => (
              <li key={word}>
                <span lang={display.tag} dir={display.dir} className="inline-flex min-h-11 items-center wrap-anywhere text-sm text-dialect">
                  {word}
                </span>
              </li>
            ))}
          </Group>
        )}

        {mastered.groups.length > 0 && (
          <Group title={t.masteredGroups}>
            {mastered.groups.map((id) => (
              <li key={id}>
                <SessionLink
                  locale={locale}
                  scope={{ kind: "group", id }}
                  className="inline-flex min-h-11 items-center wrap-anywhere text-sm text-link underline underline-offset-4 hover:text-accent"
                >
                  {groupName(id)}
                </SessionLink>
              </li>
            ))}
          </Group>
        )}

        {mastered.scenes.length > 0 && (
          <Group title={t.masteredScenes}>
            {mastered.scenes.map((id) => (
              <li key={id}>
                <Link
                  href={`${href(locale, "situations")}/${id}`}
                  className="inline-flex min-h-11 items-center wrap-anywhere text-sm text-link underline underline-offset-4 hover:text-accent"
                >
                  {sceneTitles[id] ?? id}
                </Link>
              </li>
            ))}
          </Group>
        )}
      </div>

      {/* The caveat, said once and plainly: this is about the pack, not about
          the language. A learner who read it as the latter would have been
          given exactly the false confidence §8 exists to prevent. It named
          Swiss German to every course: a learner of French read it too. */}
      <p className="mt-6 max-w-measure text-sm leading-relaxed text-fg-muted">{t.masteredNote}</p>
    </section>
  );
}

function Heading({ t }: { t: Dictionary["review"] }) {
  return (
    <h2
      id="mastered-heading"
      className="mb-3 font-heading text-section font-semibold leading-tight tracking-display text-fg-primary"
    >
      {t.masteredTitle}
    </h2>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="font-mono text-caption uppercase tracking-caps text-fg-muted">{title}</h3>
      <ul className="mt-2 flex flex-col">{children}</ul>
    </div>
  );
}
