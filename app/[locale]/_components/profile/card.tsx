"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { href } from "@/lib/i18n/routes";
import type { StepId } from "@/lib/domain/profile/profile";
import { ProfileQuestion } from "./question";
import { profileRows, ProfileRows } from "./rows";
import { SyncLine } from "./sync-line";
import { useProfile, type ProfileKit } from "./use-profile";

/**
 * «Dein Profil» on the personal page: the answers in plain words, each
 * changed where it stands.
 *
 * ONE PLACE FOR HOW SOMEBODY LEARNS. The German level sat in the settings,
 * the weekly goal and the situations under «Mehr», the reminder beside the
 * account, the difficulty inside a sitting. They are one list now, and a tap
 * on a row opens the SAME question the setup asks (`ProfileQuestion`), so
 * there is no second form to keep in step with the first.
 *
 * Before the setup is done the card is its invitation: one outlined button,
 * never the filled one — today's sitting is this page's primary action.
 */
export function ProfileCard({ kit }: { kit: ProfileKit }) {
  const { t } = kit;
  const { profile, ready, bridgeOffered } = useProfile(kit);
  const [open, setOpen] = useState<StepId | null>(null);
  const close = useCallback(() => setOpen(null), []);

  // Nothing is drawn until the stores are read: «Noch offen» must not flash
  // over answers that are there.
  if (!ready) return <div aria-hidden="true" className="min-h-64" />;

  const rows = profileRows(profile, kit, bridgeOffered);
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
      {!started && <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.cardLead}</p>}

      {started && (
      <div className="mt-3">
        <ProfileRows
          rows={rows}
          openStep={open}
          onOpen={(step) => setOpen((now) => (now === step ? null : step))}
          onClose={close}
          renderOpen={(step) => (
            <>
              <ProfileQuestion step={step} kit={kit} profile={profile} heading="h3" onAnswered={() => setOpen(null)} />
              <button
                type="button"
                onClick={() => setOpen(null)}
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-5 text-sm font-medium text-fg-primary transition-colors hover:bg-surface-raised"
              >
                {t.done}
              </button>
            </>
          )}
        />
      </div>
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
