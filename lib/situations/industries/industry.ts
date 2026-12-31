import type { Locale } from "../../i18n/locales.ts";
import type { Explained, Moment } from "../moments/moment.ts";
import type { IndustryId } from "./names.ts";

/**
 * AN INDUSTRY: what somebody who works in it, or wants to, has to be able to
 * say. One record, and content only. From it follow
 *
 *   the heading its situations stand under, in every course that has lines,
 *   its path («Banking and insurance»), chosen for whoever says they work there,
 *   what a round leans toward for them (`practice/lean.ts`),
 *   and what the organisation pages offer an employer in it (`config/sectors.ts`).
 *
 * A new industry is its names (`names.ts`), one file like the others here and
 * one entry in `index.ts`. How to write one: `docs/engineering/situations.md`.
 */
export type Industry = {
  id: IndustryId;
  /** One line under the heading: what is practised. */
  lead: Readonly<Record<Locale, string>>;
  /** The moments only this industry has. */
  moments: readonly Omit<Moment, "domain" | "reasons">[];
  /** Its path, in order: its own moments and shared ones. */
  lessons: readonly string[];
  /** The task at the path's end. */
  checkpoint: Explained;
};
