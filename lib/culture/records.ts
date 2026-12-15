import type { Register } from "../situations/pack.ts";
import { CONVENTIONS, type ConventionId } from "../situations/conventions.ts";
import { SOURCES, type SourceId } from "../research/sources.ts";

/**
 * CULTURE CONTENT RECORDS (S07): one record per piece of culture material a
 * lesson may be built around, carrying what the requirement asks a record to
 * carry — source, reuse permission, region, register, context and editorial
 * review — so a lesson can be refused for what it lacks (`lessonRefusal`).
 *
 * THE RULE THE CONTRACT TEST HOLDS: no record is shown as a lesson without a
 * reuse permission that clears it AND an editorial review that approved it,
 * with who and when. A record may exist without either — that is how the
 * material still to be cleared is tracked — but the lesson page will not
 * render it as a lesson, only as what it is: waiting.
 *
 * SEEDED ONLY FROM WHAT EXISTS. The two conventions of
 * `lib/situations/conventions.ts`, each held to sources opened for that claim,
 * on the course's own lines that carry them; and the two creators or clips
 * mentioned in the product workshop, which nobody has identified yet
 * (`docs/handoffs/2026-12-09-heidi-learning-product-workshop.md`: «not
 * identified from the available screenshots») — recorded as `to-identify`,
 * with no name, no link and no permission, so nothing can be adapted from
 * them by accident. Nothing here was reviewed by an editor yet; the day it
 * is, the review is an edit to the record (who, when).
 */

/** Where the material comes from. */
export type CultureSource =
  /** A habit stated by sources in `lib/research/sources.ts`, shown on the course's own lines that carry it. */
  | { kind: "convention"; convention: ConventionId; cites: readonly SourceId[] }
  /** A clip or creator named somewhere but not yet found: nothing can be built from it. */
  | { kind: "to-identify"; mentionedIn: string };

/**
 * May it be reused here, and on what ground.
 *
 *   own-lines-cited-claim  the lines are Heidi's own course lines; the claim
 *                          about the habit is quoted from its cited sources
 *   licensed               an open licence or written permission, named
 *   to-clear               nobody has asked yet
 */
export type ReusePermission = { kind: "own-lines-cited-claim" } | { kind: "licensed"; licence: string; url: string } | { kind: "to-clear" };

/** Editorial review of the record as a lesson. */
export type EditorialReview = { status: "unreviewed" } | { status: "approved" | "rejected"; by: string; at: string };

/** Where it holds: a dialect area id of the atlas grid, or German-speaking Switzerland as a whole. */
export type CultureRegion = "deutschschweiz" | (string & {});

export type CultureRecord = {
  id: string;
  source: CultureSource;
  permission: ReusePermission;
  region: CultureRegion | null;
  register: Register | null;
  /** Which situation it lives in: a scene id, so the context is the scene's own words. */
  context: string | null;
  review: EditorialReview;
};

export const CULTURE_RECORDS: readonly CultureRecord[] = [
  {
    // The lines: «Chasch das bis morn aaluege?», «Chasch mer s Dokumänt schicke?» — said with «du» at work.
    id: "request-is-instruction",
    source: { kind: "convention", convention: "request-is-instruction", cites: CONVENTIONS["request-is-instruction"].sources },
    permission: { kind: "own-lines-cited-claim" },
    // Künzle 2011 and Ackermann 2021 state it of German-speaking Switzerland, not of Zurich alone.
    region: "deutschschweiz",
    register: "informal",
    context: "at-work",
    review: { status: "unreviewed" },
  },
  {
    // The lines: «Ich hett gärn zwei Gipfeli.», «Ich hett gärn s Menü.» — at a counter where you are asked with «Sie».
    id: "order-as-a-wish",
    source: { kind: "convention", convention: "order-as-a-wish", cites: CONVENTIONS["order-as-a-wish"].sources },
    permission: { kind: "own-lines-cited-claim" },
    region: "deutschschweiz",
    register: "formal",
    context: "bakery",
    review: { status: "unreviewed" },
  },
  {
    id: "workshop-clip-1",
    source: { kind: "to-identify", mentionedIn: "docs/handoffs/2026-12-09-heidi-learning-product-workshop.md" },
    permission: { kind: "to-clear" },
    region: null,
    register: null,
    context: null,
    review: { status: "unreviewed" },
  },
  {
    id: "workshop-clip-2",
    source: { kind: "to-identify", mentionedIn: "docs/handoffs/2026-12-09-heidi-learning-product-workshop.md" },
    permission: { kind: "to-clear" },
    region: null,
    register: null,
    context: null,
    review: { status: "unreviewed" },
  },
];

export type LessonRefusal = "no-source" | "no-permission" | "not-reviewed" | "no-region" | "no-register" | "no-context";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Why a record may NOT be shown as a lesson, or null when it may. The first
 * reason found, in the order a reader would ask: where is it from, may we use
 * it, has anybody checked it, and does it say where, how and when it is said.
 */
export function lessonRefusal(record: CultureRecord): LessonRefusal | null {
  const src = record.source;
  if (src.kind !== "convention" || src.cites.length === 0 || !src.cites.every((id) => id in SOURCES)) return "no-source";
  const p = record.permission;
  if (p.kind === "to-clear" || (p.kind === "licensed" && !(p.licence.trim() && /^https:\/\//.test(p.url)))) return "no-permission";
  const r = record.review;
  if (r.status !== "approved" || !r.by.trim() || !DATE.test(r.at)) return "not-reviewed";
  if (!record.region) return "no-region";
  if (!record.register) return "no-register";
  if (!record.context) return "no-context";
  return null;
}

export function showableAsLesson(record: CultureRecord): boolean {
  return lessonRefusal(record) === null;
}

export function cultureRecord(id: string, records: readonly CultureRecord[] = CULTURE_RECORDS): CultureRecord | undefined {
  return records.find((r) => r.id === id);
}

/**
 * The «when is this appropriate?» question of a lesson: the course lines that
 * carry the convention are the material; the options are the contexts the
 * dictionaries write for it, the right one first (placed by the page).
 */
export type AppropriateQuestion = { options: readonly string[]; answer: 0 };
