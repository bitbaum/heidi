import { OFFICE_TIME_ZONE } from "../../config/pilot-words.ts";
import type { Org, OrgMember, CourseChecks } from "./store.ts";
import { leadStage, type LeadStageId } from "./journey.ts";
import { orgStarts } from "./start.ts";

/**
 * Where a pilot stands, from who joined and who sat a check: one reading for
 * the lead's page and for the lead's mails, so a mail never says something
 * the page does not.
 */
export function pilotStanding(org: Pick<Org, "sector" | "courses">, members: readonly OrgMember[], checked: ReadonlyMap<string, CourseChecks>, now = new Date()) {
  const people = members.filter((m) => m.role === "member");
  const withCheck = orgStarts(org).filter((start) => start.check);
  // With two languages, a check in one of them is enough to have begun.
  const sat = (form: "before" | "after") => people.filter((m) => withCheck.some((start) => checked.get(start.course)?.done.get(m.actorId)?.[form])).length;
  const [first, second, check] = [sat("before"), sat("after"), withCheck.length > 0];
  return { people: people.length, first, second, check, ...leadStage({ joined: people.map((m) => m.joinedAt), first, second, check }, now) };
}

/** The three mails of a pilot, each at most once: nobody has joined, time for the second check, the result. */
export const LEAD_MAILS = ["invite", "second", "result"] as const;
export type LeadMail = (typeof LEAD_MAILS)[number];

const DAY_MS = 86_400_000;
export const INVITE_AFTER_DAYS = 3;

/** The mail that is due now, if any. After two weeks without anybody, a reminder no longer helps. */
export function leadMailDue(input: { stage: LeadStageId; claimedAt: string; mailed: readonly string[] }, now: Date): LeadMail | null {
  const due: LeadMail | null =
    input.stage === "invite"
      ? now.getTime() - Date.parse(input.claimedAt) >= INVITE_AFTER_DAYS * DAY_MS && now.getTime() - Date.parse(input.claimedAt) < 14 * DAY_MS
        ? "invite"
        : null
      : input.stage === "second-check"
        ? "second"
        : input.stage === "result"
          ? "result"
          : null;
  return due && !input.mailed.includes(due) ? due : null;
}

/** Working hours where these people work: Monday to Friday, eight to five. */
export function officeHours(now: Date): boolean {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: OFFICE_TIME_ZONE, weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(now).map((p) => [p.type, p.value]));
  const hour = Number(parts.hour);
  return !["Sat", "Sun"].includes(parts.weekday!) && hour >= 8 && hour < 17;
}
