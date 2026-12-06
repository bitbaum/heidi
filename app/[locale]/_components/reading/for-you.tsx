"use client";

import Link from "next/link";
import { useState } from "react";
import { mineStore, readingStore } from "@/lib/browser/reading-store";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { forYou, sharedInterests, type FeedEntry } from "@/lib/domain/reading/feed";
import { readingLevel } from "@/lib/domain/profile/profile";
import { NO_READING_LOG, stateOf } from "@/lib/domain/reading/progress";
import { DISPLAY } from "@/lib/variety/display";
import { profileStore } from "../profile/profile-store";
import { RowLink, RowList } from "../shared/rows";
import type { FeedRow } from "./reading-kit";

/** How many texts the feed shows: a screen, not the shelf. */
export const FEED_SIZE = 6;

type Entry = FeedEntry & { href: string; title: string; lang?: string; body: string; facts: string };

/**
 * «Für dich»: the texts for this learner's interests and level, best first
 * (`forYou` in `lib/domain/reading/feed.ts`): the shelf's texts, and the
 * texts Heidi already wrote for them on request (`mineStore`).
 *
 * Read in the browser, because the interests and the level are the
 * profile's, which lives here. Until storage is read it shows the shelf's
 * first texts, as the server rendered them, so nothing jumps under a finger
 * that is already moving.
 *
 * With no interests chosen, one line invites the four-tap setup; the feed is
 * then the shelf by level, which still works.
 */
export function ForYou({ rows, base, setupHref, t, options }: { rows: readonly FeedRow[]; base: string; setupHref: string; t: Dictionary["reading"]; options: Dictionary["profile"]["interests"]["options"] }) {
  const ready = useStorageReady();
  const profile = useBrowserStore(profileStore);
  const log = useBrowserStore(readingStore) ?? NO_READING_LOG;
  const mine = useBrowserStore(mineStore) ?? [];
  const [now] = useState(() => new Date());
  const interests = ready ? (profile?.interests ?? []) : [];
  const level = readingLevel(ready ? profile?.hears : null);

  const entries: Entry[] = [
    ...mine.map((m) => ({
      id: m.id,
      level: m.level,
      interests: m.interest ? [m.interest] : [],
      href: `${base}/mine?id=${encodeURIComponent(m.id)}`,
      title: m.title ?? t.written.label,
      ...(m.title ? { lang: DISPLAY.tag } : {}),
      body: t.origin.machine,
      facts: fill(t.facts, { words: String(m.words), minutes: String(m.minutes) }),
    })),
    ...rows.map((r) => ({ ...r, href: `${base}/${r.id}`, body: r.origin })),
  ];
  const feed = forYou(entries, { interests, level }, (id) => (ready ? stateOf(log, id, now) : "new")).slice(0, FEED_SIZE);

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
      <RowList ordered>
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
      </RowList>
    </div>
  );
}
