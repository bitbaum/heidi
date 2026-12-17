"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { plural } from "@/lib/i18n/plural";
import { useBrowserStore } from "@/lib/browser/store";
import { playStore } from "@/lib/browser/play-store";
import { freshPlayers, madeChallenges, withSeen } from "@/lib/domain/play/device";

/** How many of the challenges made here are asked about: the newest, a handful of requests at most. */
const ASK_AT_MOST = 5;

/**
 * «Your challenges» on the Play page: the challenges this browser made
 * (`play/device.ts`), newest first, each with how many have played it and
 * how many of them are new since the maker last looked. Replaces the old
 * «N new players» notice, which showed nothing at all until somebody new had
 * played, so a maker could not find their own challenge again.
 *
 * A solo round (`solo`) is listed only once somebody else has played it: it
 * was played alone, and becomes a challenge when its link is passed on.
 *
 * No account and no list on the server of who made what: a maker on another
 * phone sees nothing here, and a signed-in maker is also told by
 * notification (`play/notify.ts`). Renders nothing when there is nothing.
 */
export function YourChallenges({ t, locale, subjects }: { t: Dictionary["play"]; locale: Locale; subjects: Readonly<Record<string, string>> }) {
  const device = useBrowserStore(playStore);
  const [counts, setCounts] = useState<Record<string, number>>({});
  // Asked once per page view: the ids are read when the page opens, not on every write.
  const [ids] = useState(() => madeChallenges(playStore.read(), Date.now()).slice(0, ASK_AT_MOST).map((m) => m.id));

  useEffect(() => {
    let live = true;
    for (const id of ids) {
      fetch(`/api/play/challenges/${id}`, { cache: "no-store" })
        .then((response) => (response.ok ? response.json() : null))
        .then((body: { players?: unknown } | null) => {
          if (live && body && typeof body.players === "number") setCounts((now) => ({ ...now, [id]: body.players as number }));
        })
        .catch(() => undefined);
    }
    return () => {
      live = false;
    };
  }, [ids]);

  const rows = ids.flatMap((id) => {
    const made = device?.made?.[id];
    const players = counts[id];
    if (!made || players === undefined) return [];
    if (made.solo && players <= 1) return [];
    return [{ id, players, fresh: freshPlayers(made, players), subject: subjects[made.subject] ?? t.everything }];
  });
  if (rows.length === 0) return null;

  const t2 = t.front;
  return (
    <section aria-labelledby="play-mine" className="mt-10 flex min-w-0 flex-col gap-3" data-your-challenges>
      <h2 id="play-mine" className="mb-0 font-heading text-xl font-semibold text-fg-primary">
        {t2.mineTitle}
      </h2>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {rows.map(({ id, players, fresh, subject }) => (
          <li key={id} className="min-w-0">
            <Link
              href={href(locale, `play/c/${id}`)}
              onClick={() => {
                const next = withSeen(playStore.read(), id, players);
                if (next) playStore.write(next);
              }}
              className="flex min-h-11 min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5 rounded-control border border-border-subtle px-4 py-3 hover:bg-surface-raised"
            >
              <span className="min-w-0 wrap-anywhere text-base font-medium text-fg-primary">{subject}</span>
              <span className="text-sm text-fg-secondary">{plural(t2.minePlayers, players, locale)}</span>
              {fresh > 0 && <span className="text-sm font-semibold text-fg-primary" data-fresh>{plural(t2.mineNew, fresh, locale)}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
