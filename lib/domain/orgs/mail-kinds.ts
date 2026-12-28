/**
 * The mails of a pilot, each at most once, and each with news or one thing to
 * do: the message for the team the moment the page is open; that the first
 * person has joined; how the team starts, as soon as three have sat the check
 * (the first real number, days in and not weeks); nobody has joined; time for
 * the second check; the result. When each is due: `lead-mails.ts`.
 *
 * A file of its own because the words name how many there are, and the
 * browser loads those.
 */
export const LEAD_MAILS = ["welcome", "joined", "start", "invite", "second", "result"] as const;
export type LeadMail = (typeof LEAD_MAILS)[number];
