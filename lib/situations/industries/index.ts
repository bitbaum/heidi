import type { Moment, MomentDomain, MomentPath } from "../moments/moment.ts";
import type { Reason } from "../pack.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { CARE } from "./care.ts";
import { CONSTRUCTION } from "./construction.ts";
import { FINANCE } from "./finance.ts";
import { HEALTH } from "./health.ts";
import { HOSPITALITY } from "./hospitality.ts";
import type { Industry } from "./industry.ts";
import { LOGISTICS } from "./logistics.ts";
import { INDUSTRY_NAMES, type IndustryId } from "./names.ts";
import { OFFICE } from "./office.ts";
import { PHARMA } from "./pharma.ts";
import { PUBLIC } from "./public.ts";
import { RETAIL } from "./retail.ts";
import { SCHOOL } from "./school.ts";
import { TECH } from "./tech.ts";

export { INDUSTRY_IDS, INDUSTRY_NAMES, type IndustryId } from "./names.ts";
export type { Industry } from "./industry.ts";

/** Every industry that has a record, in the order it is offered. */
export const INDUSTRIES: readonly Industry[] = [OFFICE, FINANCE, TECH, PHARMA, RETAIL, LOGISTICS, PUBLIC, HOSPITALITY, CONSTRUCTION, CARE, HEALTH, SCHOOL];

/** Caring for people is a reason of its own to learn, beside work. */
const REASONS: Partial<Record<IndustryId, readonly Reason[]>> = { care: ["work", "care"], health: ["work", "care"] };
const reasonsOf = (id: IndustryId): readonly Reason[] => REASONS[id] ?? ["work"];

export const industryPathId = (id: IndustryId) => `industry-${id}`;

export const INDUSTRY_MOMENTS: readonly Moment[] = INDUSTRIES.flatMap((industry) => industry.moments.map((moment) => ({ ...moment, domain: industry.id, reasons: reasonsOf(industry.id) })));

export const INDUSTRY_DOMAINS: readonly MomentDomain[] = INDUSTRIES.filter((industry) => industry.moments.length > 0).map((industry) => ({
  id: industry.id,
  words: Object.fromEntries(LOCALES.map((l) => [l, { title: INDUSTRY_NAMES[industry.id][l].name, lead: industry.lead[l] }])) as MomentDomain["words"],
}));

export const INDUSTRY_PATHS: readonly MomentPath[] = INDUSTRIES.map((industry) => ({
  id: industryPathId(industry.id),
  title: Object.fromEntries(LOCALES.map((l) => [l, INDUSTRY_NAMES[industry.id][l].name])) as MomentPath["title"],
  reasons: reasonsOf(industry.id),
  roles: [industry.id],
  lessons: industry.lessons,
  checkpoint: industry.checkpoint,
}));

/** The situations that are this industry's, for a round that leans toward somebody's work and for what an employer is shown. */
export function industryScenes(id: IndustryId): readonly string[] {
  const industry = INDUSTRIES.find((i) => i.id === id);
  return industry ? [...new Set([...industry.moments.map((m) => m.id), ...industry.lessons])] : [];
}
