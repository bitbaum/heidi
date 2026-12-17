import type { ReplyMark } from "./replies.ts";

/**
 * CALLS, the other half of reaching someone. A call is one event
 * (`called`, with its outcome and the owner's note) and, like a reply, may
 * move the prospect: a meeting is a meeting, "not now" pauses it, "no" closes
 * it. Calls do not count as mail touches, so calling first does not make the
 * first mail read like a follow-up.
 *
 * The owner taps the outcome, or pastes their notes and a free model fills
 * the form (`owner/forms.ts`, `call`), every value quoted from the notes.
 */

export const CALL_OUTCOMES = ["meeting", "interested", "info", "later", "referral", "no", "unreached"] as const;
export type CallOutcome = (typeof CALL_OUTCOMES)[number];

/** What the model is told each outcome means (the `call` form's choices). */
export const CALL_MEANS: Record<CallOutcome, string> = {
  meeting: "a meeting, call or visit was agreed, or a date or time for one",
  interested: "the right person was reached and is interested, no meeting fixed yet",
  info: "they asked to get information by e-mail first",
  later: "not now: call again later or on a day they named",
  referral: "they named another person who is responsible",
  no: "they are not interested",
  unreached: "nobody was reached: no answer, a voicemail, or the person was not there",
};

const isDay = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);

/** The log step a call usually means. A call nobody answered moves nothing. */
export function callProposal(outcome: CallOutcome, now: Date, until?: string): { mark: ReplyMark; until?: string } {
  switch (outcome) {
    case "meeting":
      return { mark: "meeting" };
    case "interested":
    case "info":
    case "referral":
      return { mark: "replied" };
    case "no":
      return { mark: "closed" };
    case "later": {
      const day = isDay(until) && until! > now.toISOString().slice(0, 10) ? until! : new Date(now.getTime() + 90 * 86_400_000).toISOString().slice(0, 10);
      return { mark: "snoozed", until: day };
    }
    case "unreached":
      return { mark: "keep" };
  }
}

export const isCallOutcome = (v: unknown): v is CallOutcome => typeof v === "string" && (CALL_OUTCOMES as readonly string[]).includes(v);
