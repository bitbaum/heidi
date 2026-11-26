"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore } from "@/lib/browser/store";
import {
  firstSession,
  resumeAt,
  stepAfter,
  stepBefore,
  stepsFor,
  withOffered,
  withSetup,
  withStep,
  type Profile,
  type StepId,
} from "@/lib/domain/profile/profile";
import { ALL } from "@/lib/domain/practice/scope";
import { Actions, PRIMARY, QUIET, SECONDARY } from "../exercises/actions";
import { SessionFrame } from "../session/frame";
import { SessionLink } from "../session/links";
import { profileStore } from "./profile-store";
import { ProfileQuestion } from "./question";
import { profileRows, ProfileRows } from "./rows";
import { useProfile, type ProfileKit } from "./use-profile";

/** How long a chosen tile stays in view before the next question replaces it. */
const SEEN_MS = 280;

/**
 * «Dein Profil einrichten»: one question per screen, every one skippable.
 *
 * THE SAME SCREEN AS A SITTING (`SessionFrame`): a cross to leave, a bar that
 * says how far, the question, and the way on at the foot. A learner already
 * knows how that screen works from their first exercise.
 *
 * NEVER A WALL. It opens by itself once, after a first sitting went well, and
 * the cross leaves it at any point with nothing lost: each answer is written
 * the moment it is tapped, and the step reached is kept so a second visit
 * resumes there. Leaving without an answer is as valid as finishing.
 *
 * THE WARM-UP IS THE LAST STEP AND IS NOT COPIED. Its button opens the real
 * warm-up screen with this page as the place to come back to; the result is
 * read from the warm-up's own record.
 *
 * IT ENDS ON ONE CARD AND ONE BUTTON, which starts the first sitting that
 * fits: the scene the warm-up pointed at, else a chosen situation.
 */
export function ProfileSetup({ kit, sessionT, closeHref }: { kit: ProfileKit; sessionT: Dictionary["session"]; closeHref: string }) {
  const { t } = kit;
  const { profile, ready, bridgeOffered } = useProfile(kit);
  const record = useBrowserStore(profileStore);
  const steps = stepsFor({ bridge: bridgeOffered, reminders: kit.canMail });
  /** Where the learner has moved to on this visit; null until they move. */
  const [moved, setMoved] = useState<StepId | "summary" | null>(null);
  // Until then: a finished setup opens on its summary, an unfinished one
  // where it was left. Null while the stores are not readable yet.
  const view = moved ?? (ready ? (record?.setup?.state === "done" ? "summary" : resumeAt(record, steps)) : null);
  const setView = setMoved;

  // Opening it is what «offered once» records, whether or not anything is answered.
  useEffect(() => {
    if (!ready) return;
    const now = profileStore.read();
    if (!now?.offered) profileStore.write(withOffered(now));
  }, [ready]);

  const show = (next: StepId | "summary") => {
    if (next === "summary") profileStore.write(withSetup(profileStore.read(), "done"));
    else profileStore.write(withStep(profileStore.read(), next));
    setView(next);
  };

  if (view === null) return <SessionFrame t={sessionT} closeHref={closeHref} scrollKey="loading" />;

  if (view === "summary") {
    return (
      <SessionFrame t={sessionT} closeHref={closeHref} scrollKey="summary">
        <Summary kit={kit} profile={profile} bridgeOffered={bridgeOffered} onBack={() => setView(steps.at(-1)!)} />
      </SessionFrame>
    );
  }

  const at = steps.indexOf(view);
  const n = at + 1;
  const before = stepBefore(view, steps);
  const forward = () => show(stepAfter(view, steps) ?? "summary");
  const answered = isAnswered(view, profile, record?.reason !== undefined);
  // A single tap answers these, and the tap itself moves on.
  const oneTap = view === "reason" || view === "bridge" || view === "rhythm" || view === "reminders";

  return (
    <SessionFrame
      t={sessionT}
      closeHref={closeHref}
      progress={{ n, done: at, total: steps.length, label: fill(t.progress, { n: String(n), total: String(steps.length) }) }}
      scrollKey={view}
    >
      <p className="mb-3 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.setupTitle}</p>
      <ProfileQuestion key={view} step={view} kit={kit} profile={profile} heading="h1" onAnswered={oneTap ? () => window.setTimeout(forward, SEEN_MS) : undefined} />
      <Actions>
        {before && (
          <button type="button" onClick={() => show(before)} className={QUIET}>
            ← {t.back}
          </button>
        )}
        {/* The filled button only where pressing it is the way on. Where a
            tile is the answer, skipping is the quieter outline. */}
        <button type="button" onClick={forward} className={oneTap && !answered ? SECONDARY : PRIMARY}>
          {oneTap && !answered ? t.skip : t.next}
        </button>
      </Actions>
    </SessionFrame>
  );
}

/** Whether this step already holds an answer, so the way on reads «Weiter» rather than «Überspringen». */
function isAnswered(step: StepId, profile: Profile, hasReason: boolean): boolean {
  if (step === "reason") return hasReason;
  if (step === "bridge") return profile.bridge !== null;
  if (step === "reminders") return profile.reminders.state === "on";
  return false;
}

function Summary({ kit, profile, bridgeOffered, onBack }: { kit: ProfileKit; profile: Profile; bridgeOffered: boolean; onBack: () => void }) {
  const t = kit.t.summary;
  const first = firstSession(profile);
  const scene = first.kind === "scene" ? (kit.sceneTitles[first.id] ?? first.id) : null;

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">{t.title}</h1>
      <div className="card mt-5 px-5 py-2 sm:px-6">
        <ProfileRows rows={profileRows(profile, kit, bridgeOffered)} />
      </div>
      <p className="mb-0 mt-3 text-sm leading-relaxed text-fg-muted">{t.lead}</p>
      {/* Quiet, and last: an account is worth having and is not what this screen is for. */}
      {kit.signUpHref && (
        <p className="mb-0 mt-4 flex flex-wrap items-center gap-x-3 text-sm leading-relaxed text-fg-secondary">
          <span>{t.account}</span>
          <Link href={kit.signUpHref} prefetch={false} className="inline-flex min-h-11 items-center font-medium text-fg-primary underline underline-offset-4 hover:text-accent">
            {kit.t.sync.account} →
          </Link>
        </p>
      )}
      <Actions>
        <button type="button" onClick={onBack} className={QUIET}>
          ← {kit.t.back}
        </button>
        <SessionLink
          locale={kit.locale}
          scope={first.kind === "scene" ? { kind: "scene", id: first.id } : ALL}
          className={`${PRIMARY} inline-flex items-center justify-center text-center`}
        >
          {scene ? fill(t.start, { scene }) : t.startAll}
        </SessionLink>
      </Actions>
    </div>
  );
}
