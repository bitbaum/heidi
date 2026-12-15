import { CONVENTIONS } from "../../situations/conventions.ts";
import type { CultureRecord } from "../../culture/records.ts";

/**
 * This course's culture content records (S07, `lib/culture/records.ts`): the
 * two conventions of `situations/conventions.ts` on the course's own lines,
 * and the two workshop clips nobody has identified yet. Content, so it lives
 * with the pack; the rule that refuses a record as a lesson stays in
 * `culture/records.ts`. Nothing here is reviewed yet.
 */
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
