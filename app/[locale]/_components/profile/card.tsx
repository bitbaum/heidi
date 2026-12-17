"use client";

import Link from "next/link";
import { href } from "@/lib/i18n/routes";
import { EditableProfileRows } from "./editable-rows";
import { headline, profileRows } from "./rows";
import { SyncLine } from "./sync-line";
import { useProfile, type ProfileKit } from "./use-profile";
import { useBrowserStore } from "@/lib/browser/store";
import { profileStore } from "./profile-store";
import { CarryOver, useProfileElsewhere } from "./carry-over";

/**
 * «Dein Profil» on the personal page: the answers in plain words, each
 * changed where it stands.
 *
 * ONE PLACE FOR HOW SOMEBODY LEARNS. The German level sat in the settings,
 * the weekly goal and the situations under «Mehr», the reminder beside the
 * account, the difficulty inside a sitting. They are one list now, and a tap
 * on a row opens the SAME question the setup asks (`EditableProfileRows`),
 * so there is no second form to keep in step with the first.
 *
 * Before the setup is done the card is its invitation: one outlined button,
 * never the filled one — today's sitting is this page's primary action.
 * After it, the answers in one line (`headline`) and every row folded under
 * «Antworten ansehen und ändern»: open, the nineteen rows were the longest
 * thing on the start page (walked as a care assistant, 2026-12-16).
 */
export function ProfileCard({ kit }: { kit: ProfileKit }) {
  const { t } = kit;
  const { profile, ready, bridgeOffered } = useProfile(kit);
  const elsewhere = useProfileElsewhere(useBrowserStore(profileStore));

  // Nothing is drawn until the stores are read: «Noch offen» must not flash
  // over answers that are there.
  if (!ready) return <div aria-hidden="true" className="min-h-64" />;

  const rows = profileRows(profile, kit, bridgeOffered);
  const summary = headline(rows);
  const started = profile.setup !== "open" || rows.some((row) => row.step === "reason" && !row.open);

  return (
    <section aria-labelledby="profile-heading" id="profile" className="scroll-mt-anchor">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 id="profile-heading" className="subhead">
          {t.title}
        </h2>
        {profile.setup !== "done" && (
          <Link
            href={href(kit.locale, "profile")}
            prefetch={false}
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary transition-colors hover:bg-surface-raised"
          >
            {started ? t.resume : t.open} →
          </Link>
        )}
      </div>
      {!started && (elsewhere ? <CarryOver from={elsewhere} t={t.carry} locale={kit.locale} className="mt-3" /> : <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.cardLead}</p>)}

      {started && (
        <>
          {summary.length > 0 && <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary" data-profile-headline>{summary.join(" · ")}</p>}
          <details className="group mt-2" data-profile-rows>
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-fg-primary underline underline-offset-4 [&::-webkit-details-marker]:hidden">
              {t.summary.change}
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" className="transition-transform group-open:rotate-180">
                <path d="M2 4.5 6 8.5 10 4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <div className="mt-1">
              <EditableProfileRows kit={kit} profile={profile} bridgeOffered={bridgeOffered} />
            </div>
          </details>
        </>
      )}

      {/* Signed out: where the progress is kept, and where an account is made.
          Signed in the choice is not here: it is in Settings, under privacy
          (`settings/page.tsx`), so «Keep on this device only» is not a button
          on the page somebody opens to practise. */}
      {!kit.signedIn && (
        <div className="mt-4 border-t border-border-subtle pt-4">
          <SyncLine t={t.sync} signedIn={false} signUpHref={kit.signUpHref} />
        </div>
      )}
    </section>
  );
}
