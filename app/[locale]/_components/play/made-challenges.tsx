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
 * «3 new players finished your challenge», on the Play page, for the
 * challenges this browser made (`play/device.ts`). Each is asked how many
 * have played it (`GET /api/play/challenges/<id>`, `players`); what was new
 * stops being new when the maker opens its board from here.
 *
 * No account and no list on the server of who made what: a maker on another
 * phone sees nothing here, and a signed-in maker is also told by
 * notification (`play/notify.ts`).
 */
export function MadeChallenges({ t, locale, subjects }: { t: Dictionary["play"]; locale: Locale; subjects: Readonly<Record<string, string>> }) {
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

  const fresh = ids.flatMap((id) => {
    const made = device?.made?.[id];
    const players = counts[id];
    if (!made || players === undefined) return [];
    const n = freshPlayers(made, players);
    return n > 0 ? [{ id, n, players, subject: subjects[made.subject] ?? t.everything }] : [];
  });
  if (fresh.length === 0) return null;

  return (
    <ul className="m-0 mb-8 flex list-none flex-col gap-3 p-0" data-made-challenges>
      {fresh.map(({ id, n, players, subject }) => (
        <li key={id} className="min-w-0 rounded-control border border-border-subtle p-4">
          <p className="mb-1 wrap-anywhere text-base font-semibold text-fg-primary">{plural(t.loop.fresh, n, locale, { subject })}</p>
          <Link
            href={href(locale, `play/c/${id}`)}
            onClick={() => {
              const next = withSeen(playStore.read(), id, players);
              if (next) playStore.write(next);
            }}
            className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent"
          >
            {t.loop.freshLink}
          </Link>
        </li>
      ))}
    </ul>
  );
}
