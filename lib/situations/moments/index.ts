import { BUSINESS_MOMENTS } from "./business.ts";
import { INTERVIEW_MOMENTS } from "./interviews.ts";
import { SOCIAL_MOMENTS } from "./social.ts";
import type { Moment } from "./moment.ts";

export { MOMENT_DOMAINS } from "./domains.ts";
export { MOMENT_PATHS } from "./paths.ts";
export type { Moment, MomentDomain, MomentPath } from "./moment.ts";

/** Every shared moment, in the order a domain lists them. */
export const MOMENTS: readonly Moment[] = [...INTERVIEW_MOMENTS, ...BUSINESS_MOMENTS, ...SOCIAL_MOMENTS];

const BY_ID = new Map(MOMENTS.map((moment) => [moment.id, moment]));

export function momentById(id: string): Moment | undefined {
  return BY_ID.get(id);
}
