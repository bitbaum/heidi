"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore, useStorageReady } from "@/lib/browser/store";
import { forYou, type Suggestable } from "@/lib/listening/interests";
import { InterestTiles } from "../profile/interest-tiles";
import { profileStore } from "../profile/profile-store";

const QUIET =
  "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary transition-colors hover:bg-surface-raised";

/**
 * «Für dich» on the listening page: the rows that fit what this learner said
 * interests them, first on the page: under the title, above the warning and
 * the catalogue.
 *
 * THE PAGE IS PUBLIC AND CACHED, the interests are in this browser. So the
 * server sends every row that could be suggested, already drawn (`rows`) and
 * already ranked (`candidates`), and the choice among them is made here by
 * `forYou`. Nothing about the learner goes to the server to draw this.
 *
 * NOBODY IS MADE TO ANSWER. With nothing chosen this is one quiet card that
 * opens the question in place; the day's three picks below it stay as they
 * were. With something chosen, each row says which choice it is there for,
 * and how much Heidi will be able to ask about it once it is followed.
 *
 * FOLLOWING NEEDS AN ACCOUNT, and the line under the list says so before the
 * tap rather than after it: the button then leads to the channels page,
 * which signs the learner in and brings them back.
 */
export function ForYou({
  t,
  options,
  candidates,
  rows,
  allHref,
}: {
  t: Dictionary["listening"]["forYou"];
  options: Dictionary["profile"]["interests"]["options"];
  candidates: readonly Suggestable[];
  /** Each candidate's row, drawn on the server, by id. */
  rows: Readonly<Record<string, React.ReactNode>>;
  /** Where the whole catalogue starts on this page. */
  allHref: string;
}) {
  const ready = useStorageReady();
  const chosen = useBrowserStore(profileStore)?.interests ?? [];
  const [editing, setEditing] = useState(false);
  /** The tiles were opened from the invite card, and are still open. */
  const [fromInvite, setFromInvite] = useState(false);
  const picks = forYou(chosen, candidates);

  // Until the browser's stores are read nothing is known: the room is kept so the page does not jump.
  if (!ready) return <div aria-hidden="true" className="mt-8 min-h-24" />;

  const tiles = (
    <div className="mt-4">
      <InterestTiles options={options} label={t.inviteTitle} chosen={chosen} />
      <button
        type="button"
        onClick={() => {
          setEditing(false);
          setFromInvite(false);
          // The card becomes the list where it stood; without this the reader
          // is left wherever «Fertig» was, somewhere in the middle of it.
          if (fromInvite) requestAnimationFrame(() => document.getElementById("for-you")?.scrollIntoView({ block: "start" }));
        }}
        className={`${QUIET} mt-4`}
      >
        {t.done}
      </button>
    </div>
  );

  // WHILE CHOOSING, THE CARD STAYS A CARD. The first tile tapped already makes
  // a pick, and swapping to the list at that moment put three rows above the
  // tiles: on a browser without scroll anchoring (Safari) they left the screen
  // under the finger. The list is drawn once «Fertig» says the choosing is over.
  if (picks.length === 0 || fromInvite) {
    return (
      <section aria-labelledby="for-you" className="mt-8 max-w-measure rounded-control border border-border-subtle px-4 py-4">
        <h2 id="for-you" className="scroll-mt-anchor font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">
          {t.inviteTitle}
        </h2>
        <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{t.inviteBody}</p>
        {editing ? (
          tiles
        ) : (
          <button
            type="button"
            onClick={() => {
              setEditing(true);
              setFromInvite(true);
            }}
            className={`${QUIET} mt-3`}
          >
            {t.choose}
          </button>
        )}
      </section>
    );
  }

  return (
    <section aria-labelledby="for-you" className="mt-8">
      <h2 id="for-you" className="scroll-mt-anchor font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
        {t.title}
      </h2>
      <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.lead}</p>
      <ul className="mt-4 flex flex-col">
        {picks.map((pick) => (
          <li key={pick.id} className="border-t border-border-subtle py-4 first:border-t-0">
            <p className="mb-1 font-mono text-caption uppercase tracking-caps text-fg-muted">{fill(t.because, { interest: options[pick.because] })}</p>
            {rows[pick.id]}
            <p className="mb-0 mt-2 max-w-measure text-sm leading-relaxed text-fg-secondary">{t.scope[pick.scope]}</p>
          </li>
        ))}
      </ul>
      <p className="mb-0 mt-2 max-w-measure text-sm leading-relaxed text-fg-muted">{t.followNote}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a href={allHref} className={QUIET}>
          {t.all} ↓
        </a>
        {!editing && (
          <button type="button" onClick={() => setEditing(true)} className={QUIET}>
            {t.change}
          </button>
        )}
      </div>
      {editing && tiles}
    </section>
  );
}
