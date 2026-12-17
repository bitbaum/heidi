"use client";

import { useRef } from "react";
import { useDismiss } from "../shared/use-dismiss";
import { fill } from "@/lib/i18n/fill";
import { LOCALE_NAMES, languageName } from "@/lib/i18n/locales";
import { plural } from "@/lib/i18n/plural";
import type { Profile, StepId } from "@/lib/domain/profile/profile";
import type { ProfileKit } from "./use-profile";
import { currentImmediate } from "@/lib/domain/paths/placement";
import { goalAhead } from "@/lib/domain/profile/goal";
import { formatDate } from "@/lib/i18n/dates";

export type ProfileRow = { step: StepId; label: string; value: string; open: boolean };

/**
 * The profile in plain words: one row per answer, in the order the setup asks
 * them. ONE list, read by the setup's summary and by the card on «Mein
 * Bereich», so the two cannot describe the same learner differently.
 *
 * A row that could change nothing for this learner is left out (the German
 * question without meanings to show, the reminder without an address); a row
 * not yet answered says so and is `open`.
 */
export function profileRows(profile: Profile, kit: ProfileKit, bridgeOffered: boolean): ProfileRow[] {
  const { t } = kit;
  const scene = profile.startAt ? (kit.sceneTitles[profile.startAt] ?? profile.startAt) : null;
  const row = (step: StepId, value: string | null): ProfileRow => ({ step, label: t.rows[step], value: value ?? t.notSet, open: value === null });
  return [
    row("hears", profile.hears ? t.hears.options[profile.hears].title : null),
    // Only where the course has dialect areas to choose from.
    ...(kit.dialectAreas.length > 0 ? [row("dialect", profile.dialect ? (kit.dialectAreas.find((a) => a.id === profile.dialect)?.endonym ?? null) : null)] : []),
    row("interests", interestsValue(profile, kit)),
    row("reason", reasonsValue(profile, kit)),
    row("about", profile.meet ? (profile.name ? fill(t.about.shownAs, { name: profile.name }) : t.about.shownAnon) : t.about.off),
    ...(bridgeOffered ? [row("bridge", profile.bridge ? kit.meaningT.levels[profile.bridge] : null)] : []),
    // Only where the course has meanings in some language to choose from.
    ...(kit.glossLanguages.length > 0 ? [row("explain", profile.explain && kit.glossLanguages.includes(profile.explain) ? languageName(profile.explain) : t.explain.auto)] : []),
    // Only where the course has words of other languages to tailor by.
    ...(kit.kinLanguages.length > 0 ? [row("known", knownValue(profile, kit))] : []),
    // Only where the course offers a language to pick up along the way.
    ...(kit.sideLanguages.length > 0 ? [row("side", profile.side && kit.sideLanguages.includes(profile.side) ? languageName(profile.side) : t.side.none)] : []),
    row("rude", profile.rude ? t.rude.on : t.rude.off),
    row("chat", profile.chat ? t.chat.on : t.chat.off),
    row("rhythm", plural(kit.streakT.goalDays, profile.weekGoal, kit.locale)),
    ...(profile.reminders.state === "unavailable" ? [] : [row("reminders", profile.reminders.state === "on" ? t.reminders.on : t.reminders.off)]),
    row("situations", profile.situations.length > 0 ? plural(t.situations.picked, profile.situations.length, kit.locale) : t.situations.all),
    row("difficulty", kit.freshT[profile.difficulty]),
    // Only where the course has a warm-up (its ladder, `PackContent.warmup`).
    ...(kit.warmupLadder.tiers.length > 0 ? [row("warmup", profile.warmupDone ? (scene ? fill(t.warmup.startAt, { scene }) : t.warmup.noMiss) : null)] : []),
    row("language", LOCALE_NAMES[kit.locale]),
    row("produce", profile.produce ? kit.placementT.produce.options[profile.produce].title : null),
    row("goal", goalValue(profile, kit)),
    row("target", targetValue(profile, kit)),
    row("role", roleValue(profile, kit)),
  ];
}

/** The answers that say most about what this learner practises, in this order. */
const HEADLINE: readonly StepId[] = ["reason", "role", "target", "interests"];

/**
 * The profile in one line: what they learn for, their work, their goal with a
 * date and what they like, as far as answered, at most three. What the card
 * on «Mein Bereich» shows instead of every row (the rows were nineteen, open
 * on the start page, under the day's one button).
 */
export function headline(rows: readonly ProfileRow[]): string[] {
  return HEADLINE.flatMap((step) => rows.filter((row) => row.step === step && !row.open).map((row) => row.value)).slice(0, 3);
}

/** «fide im März, 1. März 2027»: their words (or the kind) and the day; a day gone by says so. */
function targetValue(profile: Profile, kit: ProfileKit): string | null {
  const goal = profile.goal;
  if (!goal) return null;
  const t = kit.t.target;
  if (!goalAhead(goal, new Date())) return t.past;
  return fill(t.value, { what: goal.label ?? t.kinds[goal.kind], date: formatDate(`${goal.date}T12:00:00Z`, kit.locale) });
}

/** The work they do, by its name, or their own words for «other». */
function roleValue(profile: Profile, kit: ProfileKit): string | null {
  const role = profile.role;
  if (!role) return null;
  return role.kind === "other" && role.label ? role.label : kit.t.role.options[role.kind];
}

/** What is coming up, until two weeks have passed; «nothing right now» is an answer. */
function goalValue(profile: Profile, kit: ProfileKit): string | null {
  const answer = profile.immediate;
  if (!answer) return null;
  const words = kit.placementT.goal;
  if (answer.goal === "none") return words.options.none;
  return currentImmediate(answer, Date.now()) ? words.options[answer.goal] : words.over;
}

/** One reason by its name, several as a count: the names are whole phrases and a row is one line on a phone. */
function reasonsValue(profile: Profile, kit: ProfileKit): string | null {
  const { reasons } = profile;
  if (reasons.length === 0) return null;
  return reasons.length === 1 ? kit.t.reason.options[reasons[0]!].title : plural(kit.t.situations.picked, reasons.length, kit.locale);
}

/** The known languages by name; «none» is an answer, never answered is open. */
function knownValue(profile: Profile, kit: ProfileKit): string | null {
  if (profile.known === null) return null;
  const names: Readonly<Record<string, string>> = kit.knownT.names;
  const mine = kit.kinLanguages.filter((tag) => profile.known!.includes(tag));
  return mine.length === 0 ? kit.t.known.none : mine.map((tag) => names[tag] ?? tag).join(", ");
}

/** Up to two interests by name, more as a count: a row is one line on a phone. Nothing chosen is still open. */
function interestsValue(profile: Profile, kit: ProfileKit): string | null {
  const { interests } = profile;
  if (interests.length === 0) return null;
  if (interests.length > 2) return plural(kit.t.situations.picked, interests.length, kit.locale);
  return interests.map((interest) => kit.t.interests.options[interest]).join(", ");
}

/** The rows as a list. With `onOpen` each is a button that opens its question; without, it is read only. */
export function ProfileRows({
  rows,
  openStep,
  onOpen,
  onClose,
  renderOpen,
}: {
  rows: readonly ProfileRow[];
  openStep?: StepId | null;
  onOpen?: (step: StepId) => void;
  /** Escape closes the open row and returns focus to it. */
  onClose?: () => void;
  /** What a row shows under itself while it is open: its question. */
  renderOpen?: (step: StepId) => React.ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  // A question opened in place is being answered, not browsed: a tap elsewhere
  // on the page must not throw the half-made choice away, so only Escape (and
  // leaving the page) closes it.
  useDismiss({ open: Boolean(openStep) && Boolean(onClose), onDismiss: onClose ?? NOTHING, containerRef: list, focusRef: trigger, onPointerOutside: false });

  return (
    <ul ref={list} className="divide-y divide-border-subtle">
      {rows.map((row) => {
        const line = (
          <>
            <span className="shrink-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{row.label}</span>
            <span className={`min-w-0 flex-1 text-right text-base leading-snug ${row.open ? "text-fg-muted" : "text-fg-primary"}`}>{row.value}</span>
          </>
        );
        const isOpen = openStep === row.step;
        return (
          <li key={row.step} className="min-w-0">
            {onOpen ? (
              <button
                type="button"
                ref={isOpen ? trigger : undefined}
                aria-expanded={isOpen}
                onClick={() => onOpen(row.step)}
                className="flex min-h-12 w-full min-w-0 items-center gap-3 py-2 text-left hover:bg-surface-raised"
              >
                {line}
                <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" className={`shrink-0 text-fg-muted transition-transform ${isOpen ? "rotate-180" : ""}`}>
                  <path d="M2 4.5 6 8.5 10 4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ) : (
              <div className="flex min-h-11 min-w-0 items-center gap-3 py-2">{line}</div>
            )}
            {isOpen && renderOpen && <div className="pb-5 pt-2">{renderOpen(row.step)}</div>}
          </li>
        );
      })}
    </ul>
  );
}

const NOTHING = () => {};
