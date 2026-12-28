import { run } from "../../db/run.ts";
import { courseData } from "../../course/data.ts";
import type { CourseId } from "../../course/registry.ts";
import { createChallenge } from "../play/service.ts";
import { EVERYTHING, parseSubject } from "../play/subject.ts";
import { orgStarts } from "./start.ts";
import { matchOver, teamMatches, type Match } from "./team-match.ts";

/**
 * A team starts a game: ten questions of its own sector in the first course
 * its seats give (all of that course where the sector has too few), kept as
 * an ordinary challenge so it is played, marked and explained like one. A
 * team has one game at a time: while one runs, that one is returned.
 * Null when the team has no course this site offers.
 */
export async function startTeamMatch(org: { id: string; sector: string; courses: readonly CourseId[] }, now = new Date()): Promise<Match | null> {
  const latest = await teamMatches.latestOf(org.id);
  if (latest && !matchOver(latest, now)) return latest;
  const course = orgStarts(org)[0]?.course;
  if (!course) return null;
  const data = courseData(course);
  const area = parseSubject(`area:${org.sector}`, data.domains);
  const made = (area ? await createChallenge(run, data, area, now.getTime()) : null) ?? (await createChallenge(run, data, EVERYTHING, now.getTime()));
  return made ? teamMatches.start(made.id, org.id, now) : null;
}
