"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Interest } from "@/lib/listening/interests";
import { mineStore, readingStore } from "@/lib/browser/reading-store";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { forYou, sharedInterests, type FeedEntry } from "@/lib/domain/reading/feed";
import { readingLevel } from "@/lib/domain/profile/profile";
import { NO_READING_LOG, stateOf } from "@/lib/domain/reading/progress";
import { useDisplay } from "../course/use-display";
import { profileStore } from "../profile/profile-store";
import { RowLink, RowList } from "../shared/rows";
import type { FeedRow } from "./reading-kit";

/** How many texts the feed shows: a screen, not the shelf. */
export const FEED_SIZE = 6;

/** A retold article as `/api/reading/articles` lists it. */
type Article = { id: string; title: string; level: 1 | 2 | 3; interests: Interest[]; source: string; words: number; minutes: number };

type Entry = FeedEntry & { href: string; title: string; lang?: string; body: string; facts: string };

/**
 * «Für dich»: the texts for this learner's interests and level, best first
 * (`forYou` in `lib/domain/reading/feed.ts`): the shelf's texts, the texts
 * Heidi already wrote for them on request (`mineStore`), and the articles
 * from openly licensed sources Heidi retold (`/api/reading/articles`, at the
 * level nearest theirs). The retold articles exist in one course only
 * (`hasArticles`): in any other, `retold` is false and none is asked for.
 *
 * Read in the browser, because the interests and the level are the
 * profile's, which lives here. Until something is known about the reader (an
 * interest, a level, a text of theirs) there is no feed, only the line that
 * invites the four-tap setup: the shelf itself stands right below.
 */
export function ForYou({ rows, retold, base, setupHref, t, options }: { rows: readonly FeedRow[]; /** Whether this course has retold articles to list (`hasArticles`). */ retold: boolean; base: string; setupHref: string; t: Dictionary["reading"]; options: Dictionary["profile"]["interests"]["options"] }) {
  const display = useDisplay();
  const ready = useStorageReady();
  const profile = useBrowserStore(profileStore);
  const log = useBrowserStore(readingStore) ?? NO_READING_LOG;
  const mine = useBrowserStore(mineStore) ?? [];
  const [now] = useState(() => new Date());
  const interests = ready ? (profile?.interests ?? []) : [];
  const level = readingLevel(ready ? profile?.hears : null);
  const [articles, setArticles] = useState<readonly Article[]>([]);
  // One of the learner's own interests to narrow the feed to, or all of them.
  const [only, setOnly] = useState<Interest | null>(null);
  useEffect(() => {
    if (!ready || !retold) return;
    const abort = new AbortController();
    fetch(`/api/reading/articles?level=${level}`, { signal: abort.signal })
      .then((r) => (r.ok ? r.json() : { articles: [] }))
      .then((body: { articles?: Article[] }) => setArticles(Array.isArray(body.articles) ? body.articles : []))
      .catch(() => undefined);
    return () => abort.abort();
  }, [ready, level, retold]);

  const entries: Entry[] = [
    ...mine.map((m) => ({
      id: m.id,
      level: m.level,
      interests: m.interest ? [m.interest] : [],
      href: `${base}/mine?id=${encodeURIComponent(m.id)}`,
      title: m.title ?? t.written.label,
      ...(m.title ? { lang: display.tag } : {}),
      body: t.origin.machine,
      facts: fill(t.facts, { words: String(m.words), minutes: String(m.minutes) }),
    })),
    ...articles.map((a) => ({
      id: a.id,
      level: a.level,
      interests: a.interests,
      href: `${base}/article/${a.id}?level=${a.level}`,
      title: a.title,
      lang: display.tag,
      body: fill(t.article.origin, { source: a.source }),
      facts: fill(t.facts, { words: String(a.words), minutes: String(a.minutes) }),
    })),
    ...rows.map((r) => ({ ...r, href: `${base}/${r.id}`, body: r.origin })),
  ];
  const picked = only && interests.includes(only) ? only : null;
  const shown = picked ? entries.filter((e) => e.interests.includes(picked)) : entries;
  const feed = forYou(shown, { interests: picked ? [picked] : interests, level }, (id) => (ready ? stateOf(log, id, now) : "new")).slice(0, FEED_SIZE);
  // With nothing known about the reader the feed is the shelf's first rows, which stand right below: one list, not two.
  const personal = interests.length > 0 || mine.length > 0 || articles.length > 0 || (ready && Boolean(profile?.hears));
  const chip = (on: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-4 text-base font-medium ${on ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-strong text-fg-primary hover:bg-surface-raised"}`;

  return (
    <div>
      {ready && interests.length === 0 && (
        <p className="mb-4 max-w-measure text-base leading-relaxed text-fg-secondary">
          {t.forYou.noInterests}{" "}
          <Link href={setupHref} className="inline-flex min-h-11 items-center font-medium text-link underline underline-offset-4 hover:text-accent">
            {t.forYou.setup} →
          </Link>
        </p>
      )}
      {interests.length > 1 && (
        <div role="group" aria-label={t.forYou.title} className="mb-4 flex flex-wrap gap-2" data-for-you-chips>
          <button type="button" aria-pressed={picked === null} className={chip(picked === null)} onClick={() => setOnly(null)}>
            {t.forYou.all}
          </button>
          {interests.map((i) => (
            <button key={i} type="button" aria-pressed={picked === i} className={chip(picked === i)} onClick={() => setOnly(picked === i ? null : i)}>
              {options[i]}
            </button>
          ))}
        </div>
      )}
      {picked && feed.length === 0 && <p className="mb-4 max-w-measure text-base leading-relaxed text-fg-secondary">{fill(t.forYou.noneFor, { topic: options[picked] })}</p>}
      {personal && <RowList ordered>
        {feed.map((entry) => {
          const because = sharedInterests(entry, { interests })[0];
          return (
            <RowLink
              key={entry.id}
              href={entry.href}
              title={entry.title}
              lang={entry.lang}
              body={because ? `${entry.body} · ${fill(t.forYou.because, { topic: options[because] })}` : entry.body}
              meta={`${entry.facts} · ${t.forYou.levels[entry.level]} · ${t.state[ready ? stateOf(log, entry.id, now) : "new"]}`}
            />
          );
        })}
      </RowList>}
    </div>
  );
}
