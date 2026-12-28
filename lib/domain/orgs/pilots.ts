import type { Run } from "../../db/run.ts";
import type { LeadStageId } from "./journey.ts";
import { nextLeadMail, pilotStanding, type LeadMail } from "./lead-mails.ts";
import type { orgsOn } from "./store.ts";
import { stuck } from "./story.ts";
import { allNotes, waiting, type Note } from "./talk.ts";

/** Every pilot as the owner needs it: where it stands, who waits, what goes out by itself next. */
export async function pilotsOverview(store: ReturnType<typeof orgsOn>, run: Run, now = new Date()) {
  const [all, notes] = await Promise.all([store.list(), allNotes(run)]);
  return Promise.all(
    all.map(async (org) => {
      const standing = pilotStanding(org, await store.members(org.id), await store.checks(org), now);
      const own: Note[] = notes.get(org.id) ?? [];
      const stage: LeadStageId | "unopened" = org.hasAdmin ? standing.stage : "unopened";
      const next: LeadMail | null = org.stopped || !org.leadMails || !org.fromRequest ? null : org.claimedAt ? nextLeadMail({ ...standing, claimedAt: org.claimedAt, mailed: org.mailed, started: Boolean(standing.figures?.before) }) : "welcome";
      return { org, standing, stage, next, notes: own, waiting: waiting(own), stuck: stuck({ claimedAt: org.claimedAt, openedAt: org.createdAt, stage: standing.stage, stopped: org.stopped, fromRequest: org.fromRequest }, now) };
    }),
  );
}
