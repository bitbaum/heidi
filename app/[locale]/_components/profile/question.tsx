"use client";

import Link from "next/link";
import { useState } from "react";
import { useBrowserStore } from "@/lib/browser/store";
import { fill } from "@/lib/i18n/fill";
import { LOCALE_NAMES, MENU_ORDER, languageName } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { plural } from "@/lib/i18n/plural";
import { BRIDGE_LEVELS } from "@/lib/domain/meaning/meaning";
import { focusOf } from "@/lib/domain/practice/focus";
import { BACK_PARAM } from "@/lib/domain/practice/sitting";
import { IMMEDIATE_GOALS, PRODUCTION } from "@/lib/domain/paths/placement";
import { GOAL_KINDS, LABEL_MAX, ROLES, dayOf, isDay, type GoalKind } from "@/lib/domain/profile/goal";
import { HEARS, NAME_MAX, withChat, withGoal, withRole, withDialect, withExplain, withHears, withImmediate, withKnown, withMeet, withName, withProduce, withReasons, withRude, withSide, type Profile, type StepId } from "@/lib/domain/profile/profile";
import { reasonsServed, scenesFor, situationsAfter, type Reason } from "@/lib/domain/profile/reasons";
import { focusStore } from "@/lib/browser/focus-store";
import { LanguageLink } from "../shell/language-link";
import { SituationTiles, type SituationDomain } from "../situations/my-situations";
import { DifficultyControl } from "../session/difficulty";
import { setWeekGoal } from "@/lib/browser/streak-store";
import { syncSettingStore } from "../sync/sync-stores";
import { setBridgeLevel } from "../shared/use-meaning";
import { InterestTiles } from "./interest-tiles";
import { TextField } from "../shared/text-field";
import { shareFromProfile } from "@/lib/domain/stammtisch/match";
import { WeekGoalChoice } from "./week-goal-choice";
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
 *
 * THE SITUATIONS ARE THE REASONS' FOLLOW-UP. With reasons given, that
 * question shows the situations that serve them and keeps every other one
 * behind one line (`SituationsQuestion`): a carer is not asked about forty
 * tiles to find her fourteen.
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
    case "hears":
      return (
        <div>
          {head(t.hears.question, t.hears.help)}
          <div role="group" aria-label={t.hears.question} className="mt-5 grid grid-cols-safe gap-2">
            {HEARS.map((hears) => (
              <button
                key={hears}
                type="button"
                aria-pressed={profile.hears === hears}
                onClick={() => {
                  profileStore.write(withHears(profileStore.read(), hears));
                  onAnswered?.();
                }}
                className={TILE}
              >
                <span className={TITLE}>{t.hears.options[hears].title}</span>
                <span className="text-sm text-fg-secondary">{t.hears.options[hears].hint}</span>
              </button>
            ))}
          </div>
        </div>
      );
    case "dialect":
      // One tap, and «several / don't know» is as good an answer as a place:
      // it is only a label on comparisons, never a filter (dialects doc §2.7).
      return (
        <div>
          {head(t.dialect.question, t.dialect.help)}
          <div role="group" aria-label={t.dialect.question} className="mt-5 grid grid-cols-safe gap-2 sm:grid-cols-2">
            {kit.dialectAreas.map((area) => (
              <button
                key={area.id}
                type="button"
                aria-pressed={profile.dialect === area.id}
                onClick={() => {
                  profileStore.write(withDialect(profileStore.read(), area.id));
                  onAnswered?.();
                }}
                className={TILE}
              >
                <span lang={area.lang} className={TITLE}>{area.endonym}</span>
                <span className="text-sm text-fg-secondary">{area.town}</span>
              </button>
            ))}
            <button
              type="button"
              aria-pressed={false}
              onClick={() => {
                profileStore.write(withDialect(profileStore.read(), null));
                onAnswered?.();
              }}
              className={TILE}
            >
              <span className={TITLE}>{t.dialect.unsure.title}</span>
              <span className="text-sm text-fg-secondary">{t.dialect.unsure.hint}</span>
            </button>
          </div>
        </div>
      );
    case "about":
      return <AboutQuestion kit={kit} profile={profile} head={head} />;
    case "reason":
      return (
        <div>
          {head(t.reason.question, t.reason.help)}
          <div role="group" aria-label={t.reason.question} className="mt-5 grid grid-cols-safe gap-2">
            {/* Only the reasons this course's situations serve (`reasonsServed`). */}
            {reasonsServed(kit.domains.flatMap((d) => d.scenes)).map((reason) => (
              <button key={reason} type="button" aria-pressed={profile.reasons.includes(reason)} onClick={() => toggleReason(reason, kit)} className={TILE}>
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
                  setBridgeLevel(level);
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
    case "known": {
      const names: Readonly<Record<string, string>> = kit.knownT.names;
      const mine = profile.known ?? [];
      return (
        <div>
          {head(t.known.question, t.known.help)}
          <div role="group" aria-label={t.known.question} className="mt-5 grid grid-cols-safe gap-2 sm:grid-cols-2">
            {kit.kinLanguages.map((tag) => (
              <button
                key={tag}
                type="button"
                aria-pressed={mine.includes(tag)}
                onClick={() => profileStore.write(withKnown(profileStore.read(), mine.includes(tag) ? mine.filter((k) => k !== tag) : [...mine, tag]))}
                className={TILE}
              >
                <span className={TITLE}>{names[tag] ?? tag}</span>
              </button>
            ))}
          </div>
        </div>
      );
    }
    case "explain": {
      const chosen = profile.explain && kit.glossLanguages.includes(profile.explain) ? profile.explain : null;
      const choose = (language: string | null) => {
        profileStore.write(withExplain(profileStore.read(), language));
        onAnswered?.();
      };
      return (
        <div>
          {head(t.explain.question, t.explain.help)}
          <div role="group" aria-label={t.explain.question} className="mt-5 grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={chosen === null} onClick={() => choose(null)} className="choice col-span-2 flex min-h-12 w-full items-center justify-center px-2 text-center text-base">
              {t.explain.auto}
            </button>
            {kit.glossLanguages.map((language) => (
              <button
                key={language}
                type="button"
                lang={language}
                aria-pressed={chosen === language}
                onClick={() => choose(language)}
                className="choice flex min-h-12 w-full min-w-0 items-center justify-center px-2 text-center text-base"
              >
                {languageName(language)}
              </button>
            ))}
          </div>
        </div>
      );
    }
    case "side": {
      const chosen = profile.side && kit.sideLanguages.includes(profile.side) ? profile.side : null;
      const choose = (language: string | null) => {
        profileStore.write(withSide(profileStore.read(), language));
        onAnswered?.();
      };
      return (
        <div>
          {head(t.side.question, t.side.help)}
          <div role="group" aria-label={t.side.question} className="mt-5 grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={chosen === null} onClick={() => choose(null)} className="choice col-span-2 flex min-h-12 w-full items-center justify-center px-2 text-center text-base">
              {t.side.none}
            </button>
            {kit.sideLanguages.map((language) => (
              <button
                key={language}
                type="button"
                lang={language}
                aria-pressed={chosen === language}
                onClick={() => choose(language)}
                className="choice flex min-h-12 w-full min-w-0 items-center justify-center px-2 text-center text-base"
              >
                {languageName(language)}
              </button>
            ))}
          </div>
        </div>
      );
    }
    case "rude":
      return (
        <div>
          {head(t.rude.question, t.rude.help)}
          <div role="group" aria-label={t.rude.question} className="mt-5 grid grid-cols-safe gap-2">
            {([true, false] as const).map((on) => (
              <button
                key={String(on)}
                type="button"
                aria-pressed={profile.rude === on}
                onClick={() => {
                  profileStore.write(withRude(profileStore.read(), on));
                  onAnswered?.();
                }}
                className={TILE}
              >
                <span className={TITLE}>{on ? t.rude.yes : t.rude.no}</span>
              </button>
            ))}
          </div>
        </div>
      );
    case "chat":
      return (
        <div>
          {head(t.chat.question, t.chat.help)}
          <div role="group" aria-label={t.chat.question} className="mt-5 grid grid-cols-safe gap-2">
            {([true, false] as const).map((on) => (
              <button
                key={String(on)}
                type="button"
                aria-pressed={profile.chat === on}
                onClick={() => {
                  profileStore.write(withChat(profileStore.read(), on));
                  onAnswered?.();
                }}
                className={TILE}
              >
                <span className={TITLE}>{on ? t.chat.yes : t.chat.no}</span>
              </button>
            ))}
          </div>
        </div>
      );
    case "rhythm":
      return (
        <div>
          {head(t.rhythm.question, t.rhythm.help)}
          <div className="mt-5">
            <WeekGoalChoice
              label={t.rhythm.question}
              chosen={profile.weekGoal}
              dayLabel={(n) => plural(kit.streakT.goalDays, n, kit.locale)}
              onChoose={(n) => {
                setWeekGoal(n);
                onAnswered?.();
              }}
            />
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
          {/* After reasons were given this is their follow-up, and it is headed as
              one: «Wofür brauchst du …?» directly after «Wofür lernst du?» read as
              the same question asked twice. */}
          {head(profile.reasons.length > 0 ? t.situations.question : kit.situationsT.title, kit.situationsT.lead)}
          <SituationsQuestion kit={kit} profile={profile} />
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
    case "produce":
      return (
        <div>
          {head(kit.placementT.produce.question, kit.placementT.produce.help)}
          <div role="group" aria-label={kit.placementT.produce.question} className="mt-5 grid grid-cols-safe gap-2">
            {PRODUCTION.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={profile.produce === level}
                onClick={() => {
                  profileStore.write(withProduce(profileStore.read(), level));
                  onAnswered?.();
                }}
                className={TILE}
              >
                <span className={TITLE}>{kit.placementT.produce.options[level].title}</span>
                <span className="text-sm text-fg-secondary">{kit.placementT.produce.options[level].hint}</span>
              </button>
            ))}
          </div>
        </div>
      );
    case "goal":
      return (
        <div>
          {head(kit.placementT.goal.question, kit.placementT.goal.help)}
          <div role="group" aria-label={kit.placementT.goal.question} className="mt-5 grid grid-cols-safe gap-2">
            {[...IMMEDIATE_GOALS, "none" as const].map((goal) => (
              <button
                key={goal}
                type="button"
                aria-pressed={profile.immediate?.goal === goal}
                onClick={() => {
                  profileStore.write(withImmediate(profileStore.read(), goal));
                  onAnswered?.();
                }}
                className={TILE}
              >
                <span className={TITLE}>{kit.placementT.goal.options[goal]}</span>
              </button>
            ))}
          </div>
          {profile.immediate?.goal === "letter" && (
            <p className="mb-0 mt-4 max-w-measure text-base leading-relaxed text-fg-secondary">
              {kit.placementT.goal.letter}{" "}
              <Link href={href(kit.locale, "chat")} prefetch={false} className="underline">{kit.placementT.goal.letterLink}</Link>
            </p>
          )}
          {onAnswered && (
            <button type="button" onClick={onAnswered} className="mt-4 inline-flex min-h-11 items-center underline">
              {kit.placementT.goal.skip}
            </button>
          )}
        </div>
      );
    case "target":
      return <TargetQuestion kit={kit} profile={profile} head={head} onAnswered={onAnswered} />;
    case "role":
      return <RoleQuestion kit={kit} profile={profile} head={head} onAnswered={onAnswered} />;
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
 * A reason given or taken back, and with it the situations it brings
 * (`situationsAfter`): what another reason or the learner's own tap chose
 * stays as it is.
 */
function toggleReason(reason: Reason, kit: ProfileKit) {
  const record = profileStore.read();
  const before = record?.reasons ?? [];
  const after = before.includes(reason) ? before.filter((r) => r !== reason) : [...before, reason];
  profileStore.write(withReasons(record, after));
  const chosen = focusStore.read()?.scenes ?? [];
  const next = situationsAfter(chosen, before, after, kit.domains.flatMap((d) => d.scenes));
  if (next.length !== chosen.length || next.some((id, i) => id !== chosen[i])) focusStore.write(focusOf(next));
}

/** The domains with only the scenes `keep` lets through; a domain left empty is dropped. */
function domainsWith(domains: readonly SituationDomain[], keep: (id: string) => boolean): SituationDomain[] {
  return domains.map((domain) => ({ ...domain, scenes: domain.scenes.filter((scene) => keep(scene.id)) })).filter((domain) => domain.scenes.length > 0);
}

/**
 * «Meine Situationen», asked as the follow-up of the reasons.
 *
 * With reasons given: their situations, and every other one behind «Weitere
 * Situationen». That line starts open when one of the others is already
 * chosen, so nothing chosen is out of sight when the question opens. With no reason given there
 * is nothing to narrow by, and every situation is shown, as before.
 */
function SituationsQuestion({ kit, profile }: { kit: ProfileKit; profile: Profile }) {
  const serving = new Set(scenesFor(profile.reasons, kit.domains.flatMap((d) => d.scenes)));
  const mine = domainsWith(kit.domains, (id) => serving.has(id));
  const rest = domainsWith(kit.domains, (id) => !serving.has(id));
  // Read once, when the question opens: a tile chosen in there later must not fold or unfold it.
  const [startOpen] = useState(() => profile.situations.some((id) => !serving.has(id)));
  const toggle = (id: string) =>
    focusStore.write(focusOf(profile.situations.includes(id) ? profile.situations.filter((s) => s !== id) : [...profile.situations, id]));

  if (mine.length === 0) return <SituationTiles domains={kit.domains} chosen={profile.situations} onToggle={toggle} />;

  return (
    <>
      <SituationTiles domains={mine} chosen={profile.situations} onToggle={toggle} />
      {rest.length > 0 && (
        /* A native disclosure: it is a part of this question folded away,
           not a panel over the page, so there is nothing to dismiss. */
        <details open={startOpen} className="group mt-6 border-t border-border-subtle pt-2">
          <summary className="flex min-h-12 min-w-0 cursor-pointer list-none items-center justify-between gap-3 text-base font-medium text-fg-primary [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">{kit.t.situations.more}</span>
            <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-fg-muted transition-transform group-open:rotate-180">
              <path d="M2 4.5 6 8.5 10 4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <SituationTiles domains={rest} chosen={profile.situations} onToggle={toggle} />
        </details>
      )}
    </>
  );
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

/**
 * «Und am Stammtisch?»: a name if they want one, and one switch.
 *
 * NOTHING IS SHARED UNTIL THE SWITCH IS ON, and it starts off. With it on,
 * the Stammtisch may suggest tables and people by shared interests and
 * level, showing this name (or, without one, nothing but «someone»). Never an
 * address or a picture. Turning it off takes it all back.
 */
function AboutQuestion({ kit, profile, head }: { kit: ProfileKit; profile: Profile; head: (question: string, help?: string) => React.ReactNode }) {
  const { t } = kit;
  const [draft, setDraft] = useState(profile.name ?? "");
  const keep = (value: string) => profileStore.write(withName(profileStore.read(), value));
  return (
    <div>
      {head(t.about.question, t.about.help)}
      <div className="mt-5 max-w-md">
        <TextField
          micT={kit.micT}
          locale={kit.locale}
          label={t.about.name}
          placeholder={t.about.namePlaceholder}
          multiline={false}
          maxLength={NAME_MAX}
          value={draft}
          onValueChange={(next) => {
            setDraft(next);
            keep(next);
          }}
        />
        <p className="mb-0 mt-2 text-sm leading-relaxed text-fg-muted">{t.about.nameHelp}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={profile.meet}
        onClick={() => {
          profileStore.write(withMeet(profileStore.read(), !profile.meet));
          // Signed in: the server learns at once, so «off» empties what was shared now, not at the next visit.
          if (kit.signedIn) void fetch("/api/stammtisch/me", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(shareFromProfile(profileStore.read())) }).catch(() => undefined);
        }}
        className={`${TILE} mt-5 max-w-md`}
      >
        <span className="flex items-center justify-between gap-3">
          <span className={`${TITLE} min-w-0`}>{t.about.meet}</span>
          <span aria-hidden="true" className={`inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-border-strong px-0.5 transition-colors ${profile.meet ? "justify-end bg-accent" : "justify-start bg-surface-raised"}`}>
            <span className="h-5 w-5 rounded-full bg-surface-base shadow" />
          </span>
        </span>
        <span className="text-sm text-fg-secondary">{profile.meet ? t.about.meetOn : t.about.meetHelp}</span>
      </button>
    </div>
  );
}

/**
 * A goal with a date (`profile/goal.ts`): what kind, which day, and, if they
 * like, a few words of their own («fide im März»). Saved with one button, so
 * a half-typed date is never stored; removed with another.
 */
function TargetQuestion({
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
  const t = kit.t.target;
  const [kind, setKind] = useState<GoalKind>(profile.goal?.kind ?? "exam");
  const [date, setDate] = useState(profile.goal?.date ?? "");
  const [label, setLabel] = useState(profile.goal?.label ?? "");
  const [today] = useState(() => dayOf(new Date()));
  const valid = isDay(date) && date >= today;
  return (
    <div>
      {head(t.question, t.help)}
      <div role="group" aria-label={t.question} className="mt-5 grid grid-cols-safe gap-2">
        {GOAL_KINDS.map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={TILE}>
            <span className={TITLE}>{t.kinds[k]}</span>
          </button>
        ))}
      </div>
      <div className="mt-5 grid max-w-md gap-4">
        <label className="grid gap-1 text-sm font-medium text-fg-secondary">
          {t.date}
          <input
            type="date"
            value={date}
            min={today}
            onChange={(event) => setDate(event.target.value)}
            className="min-h-12 rounded-control border border-border-strong bg-surface-raised px-3 text-base text-fg-primary"
          />
        </label>
        <TextField
          micT={kit.micT}
          locale={kit.locale}
          label={t.label}
          placeholder={t.labelPlaceholder}
          multiline={false}
          maxLength={LABEL_MAX}
          value={label}
          onValueChange={setLabel}
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={!valid}
          onClick={() => {
            profileStore.write(withGoal(profileStore.read(), { kind, date, label }));
            onAnswered?.();
          }}
          className="inline-flex min-h-12 items-center rounded-control bg-action px-5 font-semibold text-on-action disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t.save}
        </button>
        {profile.goal && (
          <button
            type="button"
            onClick={() => {
              profileStore.write(withGoal(profileStore.read(), null));
              setDate("");
              setLabel("");
              onAnswered?.();
            }}
            className="inline-flex min-h-11 items-center underline"
          >
            {t.clear}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * The work they do: one tap from the list; «other» may add a few words of
 * their own. A round then leans toward that work's situations (`ROLE_LEAN`).
 */
function RoleQuestion({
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
  const t = kit.t.role;
  const [label, setLabel] = useState(profile.role?.label ?? "");
  return (
    <div>
      {head(t.question, t.help)}
      <div role="group" aria-label={t.question} className="mt-5 grid grid-cols-safe gap-2">
        {ROLES.map((role) => (
          <button
            key={role}
            type="button"
            aria-pressed={profile.role?.kind === role}
            onClick={() => {
              profileStore.write(withRole(profileStore.read(), { kind: role, label: role === "other" ? label : undefined }));
              if (role !== "other") onAnswered?.();
            }}
            className={TILE}
          >
            <span className={TITLE}>{t.options[role]}</span>
          </button>
        ))}
      </div>
      {profile.role?.kind === "other" && (
        <div className="mt-5 max-w-md">
          <TextField
            micT={kit.micT}
            locale={kit.locale}
            label={t.other}
            placeholder={t.otherPlaceholder}
            multiline={false}
            maxLength={LABEL_MAX}
            value={label}
            onValueChange={(next) => {
              setLabel(next);
              profileStore.write(withRole(profileStore.read(), { kind: "other", label: next }));
            }}
          />
        </div>
      )}
      {profile.role && (
        <button
          type="button"
          onClick={() => {
            profileStore.write(withRole(profileStore.read(), null));
            setLabel("");
            onAnswered?.();
          }}
          className="mt-4 inline-flex min-h-11 items-center underline"
        >
          {t.none}
        </button>
      )}
    </div>
  );
}
