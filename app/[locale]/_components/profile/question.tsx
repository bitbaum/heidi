"use client";

import Link from "next/link";
import { useState } from "react";
import { useBrowserStore } from "@/lib/browser/store";
import { fill } from "@/lib/i18n/fill";
import { LOCALE_NAMES, MENU_ORDER } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { plural } from "@/lib/i18n/plural";
import { BRIDGE_LEVELS } from "@/lib/domain/meaning/meaning";
import { focusOf } from "@/lib/domain/practice/focus";
import { BACK_PARAM } from "@/lib/domain/practice/sitting";
import { withReason, type Profile, type StepId } from "@/lib/domain/profile/profile";
import { REASONS, scenesFor, type Reason } from "@/lib/domain/profile/reasons";
import { focusStore } from "@/lib/browser/focus-store";
import { LanguageLink } from "../shell/language-link";
import { SituationTiles } from "../situations/my-situations";
import { DifficultyControl } from "../session/difficulty";
import { setWeekGoal } from "@/lib/browser/streak-store";
import { syncSettingStore } from "../sync/sync-stores";
import { bridgeLevelStore } from "../shared/use-meaning";
import { InterestTiles } from "./interest-tiles";
import { profileStore } from "./profile-store";
import { useReminders, type ProfileKit } from "./use-profile";

const TILE = "choice flex min-h-14 w-full min-w-0 flex-col justify-center px-4 py-3 text-left";
const TITLE = "font-heading text-lg font-semibold leading-snug tracking-display text-fg-primary";

/**
 * ONE QUESTION of the profile, and the only place each is asked.
 *
 * The setup shows these one per screen; the profile card on «Mein Bereich»
 * opens the same component in place. There is no second form, so an answer
 * cannot read one way where it is given and another where it is changed.
 *
 * A TAP IS THE ANSWER. Every option writes the store that already holds that
 * value (`lib/domain/profile/profile.ts` says which), and `onAnswered` tells
 * the caller a single-choice question is done, so the setup can move on and
 * the card can close. Questions that take several taps never call it.
 */
export function ProfileQuestion({
  step,
  kit,
  profile,
  onAnswered,
  heading: Heading = "h2",
}: {
  step: StepId;
  kit: ProfileKit;
  profile: Profile;
  onAnswered?: () => void;
  heading?: "h1" | "h2" | "h3";
}) {
  const { t } = kit;
  const head = (question: string, help?: string) => (
    <>
      <Heading className="font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">{question}</Heading>
      {help && <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{help}</p>}
    </>
  );

  switch (step) {
    case "reason":
      return (
        <div>
          {head(t.reason.question, t.reason.help)}
          <div role="group" aria-label={t.reason.question} className="mt-5 grid grid-cols-safe gap-2">
            {REASONS.map((reason) => (
              <button key={reason} type="button" aria-pressed={profile.reason === reason} onClick={() => chooseReason(reason, kit, onAnswered)} className={TILE}>
                <span className={TITLE}>{t.reason.options[reason].title}</span>
                <span className="text-sm text-fg-secondary">{t.reason.options[reason].hint}</span>
              </button>
            ))}
          </div>
        </div>
      );
    case "bridge":
      return (
        <div>
          {head(kit.meaningT.question, kit.meaningT.help)}
          <div role="group" aria-label={kit.meaningT.question} className="mt-5 grid grid-cols-safe gap-2">
            {BRIDGE_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={profile.bridge === level}
                onClick={() => {
                  bridgeLevelStore.write(level);
                  onAnswered?.();
                }}
                className={TILE}
              >
                <span className={TITLE}>{kit.meaningT.levels[level]}</span>
              </button>
            ))}
          </div>
        </div>
      );
    case "rhythm":
      return (
        <div>
          {head(t.rhythm.question, t.rhythm.help)}
          <div role="group" aria-label={t.rhythm.question} className="mt-5 grid grid-cols-4 gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={profile.weekGoal === n}
                aria-label={plural(kit.streakT.goalDays, n, kit.locale)}
                onClick={() => {
                  setWeekGoal(n);
                  onAnswered?.();
                }}
                className="choice flex min-h-14 min-w-0 items-center justify-center font-heading text-xl font-semibold tracking-display"
              >
                {n}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="mb-0 mt-3 text-sm text-fg-secondary">
            {plural(kit.streakT.goalDays, profile.weekGoal, kit.locale)}
          </p>
        </div>
      );
    case "reminders":
      return <RemindersQuestion kit={kit} profile={profile} head={head} onAnswered={onAnswered} />;
    case "situations":
      return (
        <div>
          {head(kit.situationsT.title, kit.situationsT.lead)}
          <SituationTiles
            domains={kit.domains}
            chosen={profile.situations}
            onToggle={(id) =>
              focusStore.write(focusOf(profile.situations.includes(id) ? profile.situations.filter((s) => s !== id) : [...profile.situations, id]))
            }
          />
          <p aria-live="polite" className="mb-0 mt-4 font-mono text-caption uppercase tracking-caps text-fg-muted">
            {plural(t.situations.picked, profile.situations.length, kit.locale)}
          </p>
        </div>
      );
    case "interests":
      return (
        <div>
          {head(t.interests.question, t.interests.help)}
          <div className="mt-5">
            <InterestTiles options={t.interests.options} label={t.interests.question} chosen={profile.interests} />
          </div>
          <p aria-live="polite" className="mb-0 mt-4 font-mono text-caption uppercase tracking-caps text-fg-muted">
            {plural(t.situations.picked, profile.interests.length, kit.locale)}
          </p>
        </div>
      );
    case "warmup": {
      const session = `${href(kit.locale, "warmup")}/session?${BACK_PARAM}=${encodeURIComponent(href(kit.locale, "profile"))}`;
      const scene = profile.startAt ? (kit.sceneTitles[profile.startAt] ?? profile.startAt) : null;
      return (
        <div>
          {head(t.warmup.question, profile.warmupDone ? undefined : t.warmup.help)}
          {profile.warmupDone && (
            <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary">
              {scene ? fill(t.warmup.result, { scene }) : t.warmup.resultNoMiss}
            </p>
          )}
          {/* An outline, not the filled button: the screen's one primary action is «Weiter». */}
          <Link
            href={session}
            prefetch={false}
            className="mt-5 inline-flex min-h-12 items-center justify-center rounded-control border border-border-strong px-5 text-center font-medium text-fg-primary transition-colors hover:bg-surface-raised"
          >
            {profile.warmupDone ? t.warmup.again : t.warmup.start} →
          </Link>
        </div>
      );
    }
    case "difficulty":
      return <DifficultyControl t={kit.freshT} levels={kit.levels} onChange={onAnswered} />;
    case "language":
      return (
        <div>
          {head(t.language.question)}
          <ul className="mt-5 grid grid-cols-2 gap-2">
            {MENU_ORDER.map((l) => (
              <li key={l} className="min-w-0 last:odd:col-span-2">
                <LanguageLink
                  language={l}
                  href={href(l, "")}
                  hrefLang={l}
                  lang={l}
                  aria-current={l === kit.locale ? "true" : undefined}
                  className="choice flex min-h-12 w-full items-center justify-center px-2 text-center text-base"
                >
                  {LOCALE_NAMES[l]}
                </LanguageLink>
              </li>
            ))}
          </ul>
        </div>
      );
  }
}

/**
 * The reason, and the situations it starts with — only while none are chosen:
 * a learner who already picked their situations keeps exactly those.
 */
function chooseReason(reason: Reason, kit: ProfileKit, onAnswered?: () => void) {
  profileStore.write(withReason(profileStore.read(), reason));
  if ((focusStore.read()?.scenes.length ?? 0) === 0) {
    const start = scenesFor(reason, kit.domains.flatMap((d) => d.scenes));
    if (start.length > 0) focusStore.write(focusOf(start));
  }
  onAnswered?.();
}

function RemindersQuestion({
  kit,
  profile,
  head,
  onAnswered,
}: {
  kit: ProfileKit;
  profile: Profile;
  head: (question: string, help?: string) => React.ReactNode;
  onAnswered?: () => void;
}) {
  const t = kit.t.reminders;
  const { on, set } = useReminders(kit.canMail);
  const syncOn = useBrowserStore(syncSettingStore)?.on === true;
  const [failed, setFailed] = useState(false);
  const isOn = profile.reminders.state === "on";

  const choose = async (next: boolean) => {
    setFailed(false);
    const ok = await set(next);
    if (ok) onAnswered?.();
    else setFailed(true);
  };

  return (
    <div>
      {head(t.question, t.help)}
      {/* The server reads what is due from the synced record; without it a reminder could never be right. */}
      {!syncOn && <p className="mb-0 mt-3 max-w-measure text-sm leading-relaxed text-fg-muted">{t.needsSync}</p>}
      <div role="group" aria-label={t.question} className="mt-5 grid grid-cols-safe gap-2">
        <button type="button" disabled={on === null || !syncOn} aria-pressed={on !== null && isOn} onClick={() => void choose(true)} className={`${TILE} disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-fg-muted`}>
          <span className={TITLE}>{t.yes}</span>
        </button>
        <button type="button" disabled={on === null} aria-pressed={on !== null && !isOn} onClick={() => void choose(false)} className={`${TILE} disabled:cursor-not-allowed disabled:border-border-subtle disabled:text-fg-muted`}>
          <span className={TITLE}>{t.no}</span>
        </button>
      </div>
      {failed && (
        <p role="alert" className="mb-0 mt-3 text-sm text-fg-primary">
          {t.failed}
        </p>
      )}
    </div>
  );
}
