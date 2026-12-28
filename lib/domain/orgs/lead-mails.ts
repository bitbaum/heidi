import { SITE_TIME_ZONE } from "../../config/site.ts";
import type { Org, OrgMember, CourseChecks } from "./store.ts";
import { leadStage, type LeadStageId } from "./journey.ts";
import { LEAD_MAILS, type LeadMail } from "./mail-kinds.ts";
import { orgStarts } from "./start.ts";

export { LEAD_MAILS, type LeadMail };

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
  // The first course that has an average: with several, each has its own on the page.
  const figures = withCheck.map((start) => checked.get(start.course)?.figures).find((f) => f?.before) ?? null;
  return { people: people.length, first, second, check, figures, ...leadStage({ joined: people.map((m) => m.joinedAt), first, second, check }, now) };
}

const DAY_MS = 86_400_000;
export const INVITE_AFTER_DAYS = 2;

export type LeadMoment = { stage: LeadStageId; claimedAt: string; mailed: readonly string[]; people: number; /** Three first checks are in: there is an average to show. */ started: boolean };

/** The mail that is due now, if any. After two weeks without anybody, a reminder no longer helps. */
export function leadMailDue(input: LeadMoment, now: Date): LeadMail | null {
  const days = (now.getTime() - Date.parse(input.claimedAt)) / DAY_MS;
  const sent = (kind: LeadMail) => input.mailed.includes(kind);
  const due: LeadMail | null =
    input.stage === "result"
      ? "result"
      : input.stage === "second-check"
        ? "second"
        : input.stage === "invite"
          ? // The first one goes out at once (`pilot-events.ts`); here only when it could not.
            !sent("welcome") && days < INVITE_AFTER_DAYS
            ? "welcome"
            : days >= INVITE_AFTER_DAYS && days < 14
              ? "invite"
              : null
          : input.started
            ? "start"
            : input.people > 0 && !sent("start")
              ? "joined"
              : null;
  return due && !sent(due) ? due : null;
}

/** For the owner: which mail goes out by itself next, if the pilot goes on as it does. */
export function nextLeadMail(input: LeadMoment): LeadMail | null {
  const ahead: LeadMail[] = input.stage === "result" ? ["result"] : input.stage === "second-check" ? ["second", "result"] : input.stage === "invite" ? ["welcome", "invite", "joined"] : ["joined", "start", "second", "result"];
  const left = ahead.filter((kind) => !input.mailed.includes(kind) && !(kind === "joined" && (input.started || input.mailed.includes("start"))));
  return left[0] ?? null;
}

/** Working hours where these people work: Monday to Friday, eight to five. */
export function officeHours(now: Date): boolean {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: SITE_TIME_ZONE, weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(now).map((p) => [p.type, p.value]));
  const hour = Number(parts.hour);
  return !["Sat", "Sun"].includes(parts.weekday!) && hour >= 8 && hour < 17;
}
