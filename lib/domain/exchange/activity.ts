import type { CourseId } from "../../course/registry.ts";
import type { LessonFocus } from "../paths/path.ts";
import { exchangeOf, type ExchangeSide } from "./match.ts";
import { LOCALE_GROUP, isLocale } from "../../i18n/locales.ts";
import type { Role } from "../../situations/pack.ts";

/**
 * AN AUTHORED PAIR ACTIVITY (PRD T02): something two people do together in
 * the language exchange, or one person rehearses alone. Authored per course,
 * like a guided path, and reached through the course's content
 * (`lib/variety/content.ts` → `Guided.activities`), never imported by name.
 *
 * WHAT ONE IS MADE OF, and why each part is there:
 *
 *   roles      exactly two, each with its own objective in both explanation
 *              languages: the two people must not have the same task, or the
 *              conversation has nothing to negotiate
 *   rounds     one card per role per round, so both people can play each role
 *              with fresh facts (a new calendar), not by repeating the last one
 *   stage      where on a path it is offered (after which lessons) and what it
 *              practises (`LessonFocus`), so a lesson can start it
 *   solo       the situation a learner rehearses alone when no partner is
 *              there (`/situations/<id>/run`)
 *
 * THE PLAN (`steps`): every round in the first language, then every round in
 * the second, the roles swapping round by round and the second language
 * starting the other way round. Two rounds in two languages is four steps:
 * each person has played both roles in both languages, and each round's card
 * from both sides.
 *
 * WHICH LANGUAGE FIRST is the pair's explicit choice (`orderLanguages`), never
 * a default the screen picks silently; the languages on offer are the ones
 * the pair actually exchanges (`practiceLanguages`).
 *
 * Pure: no database, no browser. The cards are the explanation language's
 * (`de` or `en`), like a lesson's role play; the pair SPEAKS the language
 * they agreed.
 */
export type Bilingual = { de: string; en: string };

export type ActivityRole = {
  id: string;
  name: Bilingual;
  objective: Bilingual;
};

export type ActivityRound = {
  /** One card per role id: what that person knows and has to do in this round. */
  cards: Readonly<Record<string, Bilingual>>;
};

export type ActivityStage = {
  /** Lessons (scene ids) after which the activity is offered on a path. */
  lessons: readonly string[];
  focus: LessonFocus;
};

export type Activity = {
  id: string;
  course: CourseId;
  title: Bilingual;
  /** What the pair agrees on before round one. */
  brief: Bilingual;
  stage: ActivityStage;
  roles: readonly [ActivityRole, ActivityRole];
  rounds: readonly ActivityRound[];
  /**
   * The situation to rehearse alone when no partner is there. `seats`: which
   * role speaks each side of that situation's lines, so the dialogue game
   * (`play/duo.ts`) can name whose turn it is with the activity's roles.
   */
  solo?: { situation: string; seats?: Readonly<Record<Role, string>> };
};

/** What is wrong with an authored activity; empty when nothing is. */
export function activityProblems(activity: Activity, situationExists: (id: string) => boolean = () => true): string[] {
  const problems: string[] = [];
  const filled = (b: Bilingual | undefined) => Boolean(b && b.de.trim() && b.en.trim());
  const [a, b] = activity.roles;
  if (!a || !b || a.id === b.id) problems.push("two distinct roles");
  for (const role of activity.roles) {
    if (!filled(role.name)) problems.push(`role ${role.id}: name in both languages`);
    if (!filled(role.objective)) problems.push(`role ${role.id}: objective in both languages`);
  }
  if (a && b && a.objective.en === b.objective.en) problems.push("the two roles have the same objective");
  if (!filled(activity.title) || !filled(activity.brief)) problems.push("title and brief in both languages");
  if (activity.rounds.length === 0) problems.push("at least one round");
  activity.rounds.forEach((round, i) => {
    for (const role of activity.roles) if (!filled(round.cards[role.id])) problems.push(`round ${i + 1}: a card for ${role.id}`);
  });
  if (activity.stage.lessons.length === 0) problems.push("a stage: at least one lesson");
  if (activity.solo && !situationExists(activity.solo.situation)) problems.push(`solo situation ${activity.solo.situation} does not exist`);
  const seats = activity.solo?.seats;
  if (seats && (seats.learner === seats.other || !activity.roles.some((r) => r.id === seats.learner) || !activity.roles.some((r) => r.id === seats.other))) {
    problems.push("solo seats: one distinct role of the activity per side");
  }
  return problems;
}

/** The other role. */
export function otherRole(activity: Activity, roleId: string): ActivityRole {
  const [a, b] = activity.roles;
  return roleId === a.id ? b : a;
}

export function roleById(activity: Activity, roleId: string): ActivityRole {
  return activity.roles.find((r) => r.id === roleId) ?? activity.roles[0];
}

/**
 * The languages a pair can practise: what one of them learns and the other
 * speaks, mine first. One language when only one of them gets help, none
 * when there is nothing to exchange (then the activity is solo rehearsal).
 */
export function practiceLanguages(me: ExchangeSide, them: ExchangeSide): string[] {
  const { gives, gets } = exchangeOf(me, them);
  return [...new Set([...gives.slice(0, 1), ...gets.slice(0, 1), ...gives, ...gets])].slice(0, 2);
}

/** The pair's agreed first language at the front; the other practice language after it. */
export function orderLanguages(languages: readonly string[], first: string | null): string[] {
  if (!first || !languages.includes(first)) return [...languages];
  return [first, ...languages.filter((l) => l !== first)];
}

export type Step = { round: number; language: string | null; role: string };

/**
 * The whole plan for one person: each round in each language, the roles
 * swapping round by round. `startRole` is the role this person takes first;
 * the partner starts with the other one.
 */
export function steps(activity: Activity, languages: readonly string[], startRole: string): Step[] {
  const langs: (string | null)[] = languages.length > 0 ? [...languages] : [null];
  const start = roleById(activity, startRole);
  const plan: Step[] = [];
  langs.forEach((language, index) => {
    for (let round = 0; round < activity.rounds.length; round++) {
      // Round by round the roles swap; the next language starts the other way round, so every round's card is played from both sides.
      const swap = (round + index) % 2 === 1;
      plan.push({ round, language, role: swap ? otherRole(activity, start.id).id : start.id });
    }
  });
  return plan;
}

/** The card this person reads at a step. */
export function cardAt(activity: Activity, step: Step): Bilingual {
  return activity.rounds[step.round]?.cards[step.role] ?? { de: "", en: "" };
}

/** Activities offered after a lesson (`stage.lessons`). */
export function activitiesAt(activities: readonly Activity[], lessonId: string): Activity[] {
  return activities.filter((a) => a.stage.lessons.includes(lessonId));
}

/** The explanation language of an authored text: German for German readers and readers of the dialect the site teaches, English otherwise. */
export function explainedLang(locale: string): keyof Bilingual {
  return locale === "de" || (isLocale(locale) && LOCALE_GROUP[locale] === "dialect") ? "de" : "en";
}

/** That language's half of an authored text, and the `lang` it is printed with (`explainedLang`). */
export function explained(text: Bilingual, locale: string): string {
  return text[explainedLang(locale)];
}
