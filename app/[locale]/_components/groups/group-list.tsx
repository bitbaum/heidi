"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { useChildProfile } from "../social/use-child";
import { TextField } from "../shared/text-field";

type Group = { id: string; name: string; createdBy: string; createdAt: string; memberCount: number };

/**
 * The groups you are in, and a way to open another.
 *
 * The list is rendered on the SERVER and passed in. An earlier version fetched
 * it on mount, which meant a signed-in visitor watched an empty box until the
 * round trip finished, and the portal shipped a loading state for data it
 * already had the session to query. The server skips the query entirely when
 * nobody is signed in, so the signed-out case costs nothing either way.
 *
 * After creating one, `router.refresh()` re-runs the server component rather
 * than this file keeping a second copy of the list in sync by hand.
 */
export function GroupList({
  t,
  micT,
  locale,
  signedIn,
  groups,
}: {
  t: Dictionary["groups"];
  /** The microphone's words on the name field. */
  micT: Dictionary["chat"];
  locale: Locale;
  signedIn: boolean;
  groups: Group[];
}) {
  const router = useRouter();
  // X01: groups are found and opened here; a child's profile sees none of it.
  const child = useChildProfile();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        // X01: the adult gate (`api/groups`), said plainly with where to pass it.
        setError(res.status === 403 ? t.adult : t.failed);
        return;
      }
      setName("");
      // Straight into the room that was just opened: the invite, the focus
      // and the poster are there, and the list said nothing about them.
      const made = (await res.json().catch(() => null)) as { group?: { id?: string } } | null;
      if (made?.group?.id) router.push(href(locale, `groups/${made.group.id}`));
      else router.refresh();
    } catch {
      setError(t.failed);
    } finally {
      setBusy(false);
    }
  }

  if (child) return null;

  if (!signedIn) {
    return <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.signInFirst}</p>;
  }

  return (
    <div>
      <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.lead}</p>

      {groups.length === 0 && <p className="mt-4 font-mono text-sm text-fg-muted">{t.empty}</p>}

      {groups.length > 0 && (
        <ul className="mt-5 grid gap-px overflow-hidden rounded-control border border-border-subtle bg-border-subtle sm:grid-cols-2">
          {groups.map((g) => (
            <li key={g.id} className="bg-surface-page">
              <Link
                href={href(locale, `groups/${g.id}`)}
                className="flex min-h-16 items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-raised"
              >
                <span className="min-w-0">
                  <span className="block truncate font-heading text-lg leading-tight tracking-display text-fg-primary">
                    {g.name}
                  </span>
                  <span className="mt-0.5 block font-mono text-caption uppercase tracking-caps text-fg-muted">
                    {g.memberCount} {t.members}
                  </span>
                </span>
                <span aria-hidden="true" className="shrink-0 text-fg-muted">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={create} className="mt-8 border-t border-border-subtle pt-6">
        <h3 className="font-heading text-lg font-semibold leading-tight tracking-display text-fg-primary">
          {t.createTitle}
        </h3>
        <p className="mt-1 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.createHint}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <TextField
            id="group-name"
            multiline={false}
            ariaLabel={t.createTitle}
            value={name}
            onValueChange={setName}
            maxLength={60}
            placeholder={t.namePlaceholder}
            micT={micT}
            locale={locale}
            className="flex-1 basis-60"
          />
          <button
            type="submit"
            disabled={busy || !name.trim()}
            className="inline-flex min-h-11 items-center rounded-control bg-action px-5 font-medium text-on-action transition-colors disabled:bg-surface-sunk disabled:text-fg-muted"
          >
            {busy ? t.creating : t.create}
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
