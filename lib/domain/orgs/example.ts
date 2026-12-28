import { matchBoard, type MatchView } from "./team-match.ts";
import { DEFAULT_COURSE } from "../../course/registry.ts";
import { SITE_URL } from "../../config/site.ts";
import { orgScenes } from "./course-scenes.ts";
import { PILOT_DAYS, coursePath, leadStage, type CourseScene } from "./journey.ts";
import type { OrgCheck } from "./store.ts";
import { teamWeek } from "./team-week.ts";

/**
 * THE INVENTED TEAM of `/organisations/demo`: six people in the fourth week
 * of a pilot in a care home. Its situations and its stage come from the same
 * rules as a real team's; only names, days and scores are made up, and the
 * page says so. Nothing of it is in the database, and no link in it joins.
 */
const DAY_MS = 86_400_000;
const PEOPLE = [["Ana M.", 29, true], ["Dragan P.", 29, true], ["Fatima K.", 28, true], ["João S.", 27, true], ["Lea B.", 26, false], ["Tenzin D.", 21, false]] as const;

export const examplePeople = (now: Date) => PEOPLE.map(([name, days, after]) => ({ name, after, joinedAt: new Date(now.getTime() - days * DAY_MS).toISOString() }));

/** Their week so far, by the real rule. */
export const exampleWeek = () => teamWeek(PEOPLE.length, [3, 2, 2, 1, 1, 0].map((days, i) => ({ actorId: String(i), days })))!;

export const EXAMPLE_FIGURES: OrgCheck = { before: { mean: 5.2, n: 6 }, after: { mean: 7.3, n: 4 }, change: { mean: 2, n: 4 } };

export function exampleLead(now: Date, locale: string, org: string) {
  const people = examplePeople(now);
  const second = people.filter((p) => p.after).length;
  const { stage, secondFrom } = leadStage({ joined: people.map((p) => p.joinedAt), first: people.length, second, check: true }, now);
  return {
    stage,
    secondFrom,
    check: true,
    people: people.length,
    seats: 12,
    first: people.length,
    second,
    figures: EXAMPLE_FIGURES,
    voice: { answers: 6, helps: 5, goesOn: 5 },
    org,
    exampleUrl: `${SITE_URL}/${locale}/organisations/demo`,
    ends: new Date(Date.parse(people[0]!.joinedAt) + (PILOT_DAYS + 14) * DAY_MS).toISOString(),
    // The public page, not a join link: a message copied out of the example leads somewhere true.
    joinUrl: `${SITE_URL}/${locale}/organisations`,
    courseUrl: `${SITE_URL}/${locale}/organisations`,
  };
}

/** One of them, half way: five situations hold, one is begun. */
export function exampleCourse(now: Date) {
  const scenes: CourseScene[] = orgScenes("care", DEFAULT_COURSE.id).map((id, i) => {
    const standing = i < 2 ? "sure" : i < 5 ? "steady" : i === 5 ? "met" : "new";
    return { id, standing, askable: 12, held: { sure: 12, steady: 9, met: 4, new: 0 }[standing] };
  });
  const before = new Date(now.getTime() - 10 * DAY_MS).toISOString();
  return { course: DEFAULT_COURSE.id, check: true, scenes, before: { score: 5, total: 10 }, after: null, path: coursePath({ check: true, scenes, before, after: null }, now) };
}

/** A team game half-way through its week, for the example page: the example team ahead of an invented second one. */
export function exampleMatch(now: Date, names: { mine: string; other: string }): MatchView {
  const match = { challengeId: "example", orgId: "mine", createdAt: new Date(now.getTime() - 3 * DAY_MS).toISOString(), endsAt: new Date(now.getTime() + 4 * DAY_MS).toISOString() };
  const board = matchBoard([{ orgId: "mine", name: names.mine, players: 5, right: 37 }, { orgId: "other", name: names.other, players: 4, right: 27 }], "mine");
  return { match, board, over: false, mine: { orgId: "mine", right: 8 } };
}
