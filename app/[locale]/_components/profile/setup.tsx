"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { inSentence } from "@/lib/i18n/in-sentence";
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
import { EditableProfileRows } from "./editable-rows";
import { SessionFrame } from "../session/frame";
import { SessionLink } from "../session/links";
import { profileStore } from "./profile-store";
import { ProfileQuestion } from "./question";
import { useProfile, type ProfileKit } from "./use-profile";
import { CarryOver, useProfileElsewhere } from "./carry-over";

/** How long a chosen tile stays in view before the next question replaces it. */
const SEEN_MS = 280;

/**
 * «Dein Profil einrichten»: five questions, one per screen, every one
 * skippable (`STEP_ORDER`): how much they follow, the dialect around them
 * (one tap, only a label on comparisons), what they like, what for, and a
 * name for the Stammtisch if they want one.
 *
 * THE SAME SCREEN AS A SITTING (`SessionFrame`): a cross to leave, a few dots
 * that say how far, the question, and the way on at the foot. A learner already
 * knows how that screen works from their first exercise.
 *
 * NEVER A WALL. It opens by itself once, after a first sitting went well, and
 * the cross leaves it at any point with nothing lost: each answer is written
 * the moment it is tapped, and the step reached is kept so a second visit
 * resumes there. Leaving without an answer is as valid as finishing.
 *
 * IT ENDS ON WHAT IT UNLOCKED AND ONE BUTTON (`Summary`), which starts the
 * first sitting that fits: the scene the warm-up pointed at, else a chosen
 * situation. The profile's rows are one tap below it, and every row opens
 * its question in place.
 */
export function ProfileSetup({ kit, sessionT, closeHref }: { kit: ProfileKit; sessionT: Dictionary["session"]; closeHref: string }) {
  const { t } = kit;
  const { profile, ready, bridgeOffered } = useProfile(kit);
  const record = useBrowserStore(profileStore);
  const elsewhere = useProfileElsewhere(record);
  const steps = stepsFor({ dialects: kit.dialectAreas.length > 0 });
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
  const answered = (view === "hears" && profile.hears !== null) || (view === "dialect" && profile.dialect !== null);
  // A single tap answers these, and the tap itself moves on. The others take several.
  const oneTap = view === "hears" || view === "dialect";
  const last = stepAfter(view, steps) === null;

  return (
    <SessionFrame t={sessionT} closeHref={closeHref} scrollKey={view}>
      <Dots at={at} total={steps.length} label={fill(t.progress, { n: String(n), total: String(steps.length) })} />
      <p className="mb-3 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.setupTitle}</p>
      {/* Set up in another course already: one tap instead of these questions. */}
      {at === 0 && elsewhere && <CarryOver from={elsewhere} t={t.carry} locale={kit.locale} onDone={() => setView("summary")} className="mb-6" />}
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
          {oneTap && !answered ? t.skip : last ? t.about.finish : t.next}
        </button>
      </Actions>
    </SessionFrame>
  );
}

/**
 * Where the learner stands, as a few dots: four questions are not a journey
 * that needs a bar. The one being answered is the long one.
 */
function Dots({ at, total, label }: { at: number; total: number; label: string }) {
  return (
    <div role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={at + 1} aria-label={label} className="mb-6 flex items-center gap-2">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`h-2.5 rounded-full transition-all duration-300 ${i === at ? "w-8 bg-accent" : i < at ? "w-2.5 bg-fg-primary" : "w-2.5 bg-border-strong"}`}
        />
      ))}
    </div>
  );
}

/**
 * The end of the setup: what the four answers just unlocked, and one button.
 *
 * TWO DOORS, NAMED BY WHAT IS BEHIND THEM: the reading feed, now chosen by
 * the learner's interests and level, and the people at the Stammtisch, who
 * can be suggested only when the switch was turned on. The filled button
 * starts the first sitting that fits, as before; every answer stays one tap
 * away under «Antworten ändern».
 */
function Summary({ kit, profile, bridgeOffered, onBack }: { kit: ProfileKit; profile: Profile; bridgeOffered: boolean; onBack: () => void }) {
  const t = kit.t.summary;
  const first = firstSession(profile);
  const scene = first.kind === "scene" ? (kit.sceneTitles[first.id] ?? first.id) : null;
  const topics = profile.interests.slice(0, 3).map((interest) => inSentence(kit.t.interests.options[interest], kit.locale));

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">{profile.name ? fill(t.titleNamed, { name: profile.name }) : t.title}</h1>
      <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{t.unlocked}</p>
      <ul className="mt-5 grid grid-cols-safe gap-3 sm:grid-cols-2">
        <li className="min-w-0">
          <Link href={kit.readingHref} prefetch={false} className="card flex h-full min-w-0 flex-col gap-1 px-5 py-4 transition-colors hover:bg-surface-raised">
            <span className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{t.feed} →</span>
            <span className="text-sm leading-relaxed text-fg-secondary">{topics.length > 0 ? fill(t.feedLine, { topics: topics.join(", ") }) : t.feedNone}</span>
          </Link>
        </li>
        <li className="min-w-0">
          <Link href={kit.stammtischHref} prefetch={false} className="card flex h-full min-w-0 flex-col gap-1 px-5 py-4 transition-colors hover:bg-surface-raised">
            <span className="font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary">{t.people} →</span>
            <span className="text-sm leading-relaxed text-fg-secondary">{profile.meet ? t.peopleOn : t.peopleOff}</span>
          </Link>
        </li>
      </ul>
      <details className="mt-5">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-fg-primary underline underline-offset-4">{t.change}</summary>
        <div className="card mt-2 px-5 py-2 sm:px-6">
          <EditableProfileRows kit={kit} profile={profile} bridgeOffered={bridgeOffered} />
        </div>
        <p className="mb-0 mt-3 text-sm leading-relaxed text-fg-muted">{t.lead}</p>
      </details>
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
