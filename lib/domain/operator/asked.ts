import type { Run } from "../../db/run.ts";
import { eventsBySubject, record } from "../growth/store.ts";
import { heidiProspects } from "./growth.ts";

/**
 * Somebody we wrote to asked for a pilot. Their file has to know it: any
 * answer stops the sequence, and without this they would get the next
 * reminder of a mail they had already acted on. Found by the link they came
 * with (`utm_content=<prospect>-<step>`), else by the address we wrote to.
 */
export async function prospectAsked(run: Run, request: { email: string; campaign?: string | undefined }): Promise<string | null> {
  const prospects = await heidiProspects(run);
  const content = request.campaign?.split("/").at(-1)?.replace(/-\d+$/, "");
  const email = request.email.toLowerCase();
  let id = prospects.find((p) => p.id === content)?.id;
  if (!id) {
    const events = await eventsBySubject(run);
    id = prospects.find((p) => p.contact.email?.toLowerCase() === email || events.get(`prospect:${p.id}`)?.some((e) => e.kind === "address" && String(e.data?.email ?? "").toLowerCase() === email))?.id;
  }
  if (!id) return null;
  await record(run, { subject: `prospect:${id}`, kind: "replied", at: new Date().toISOString(), data: { via: "request" } }, null);
  return id;
}
