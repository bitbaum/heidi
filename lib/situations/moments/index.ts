import { BUSINESS_MOMENTS } from "./business.ts";
import { INTERVIEW_MOMENTS } from "./interviews.ts";
import { SOCIAL_MOMENTS } from "./social.ts";
import type { Moment, MomentDomain, MomentPath } from "./moment.ts";
import { SHARED_DOMAINS } from "./domains.ts";
import { SHARED_PATHS } from "./paths.ts";
import { EXAM_DOMAIN, EXAM_MOMENTS, EXAM_PATHS } from "../../exams/moments.ts";
import { INDUSTRY_DOMAINS, INDUSTRY_MOMENTS, INDUSTRY_PATHS } from "../industries/index.ts";

export type { Moment, MomentDomain, MomentPath } from "./moment.ts";

/** Every shared moment, in the order a domain lists them. */
export const MOMENTS: readonly Moment[] = [...INTERVIEW_MOMENTS, ...BUSINESS_MOMENTS, ...INDUSTRY_MOMENTS, ...SOCIAL_MOMENTS, ...EXAM_MOMENTS];

/** The headings they stand under, after a course's own. */
export const MOMENT_DOMAINS: readonly MomentDomain[] = [...SHARED_DOMAINS.slice(0, 2), ...INDUSTRY_DOMAINS, ...SHARED_DOMAINS.slice(2), EXAM_DOMAIN];

/** The paths over them: for anybody, for an exam, then one per industry. */
export const MOMENT_PATHS: readonly MomentPath[] = [...SHARED_PATHS, ...EXAM_PATHS, ...INDUSTRY_PATHS];

const BY_ID = new Map(MOMENTS.map((moment) => [moment.id, moment]));

export function momentById(id: string): Moment | undefined {
  return BY_ID.get(id);
}
