import { DEFAULT_LOCALE, isLocale } from "../i18n/locales.ts";
import type { Org, orgsOn } from "../domain/orgs/store.ts";
import { leadMail, sendPilotMail, tellOwner } from "./pilot-mail.ts";

/**
 * Somebody now runs the pilot. The owner hears it at once, and the lead gets
 * the message for their team as a mail: the page is often open on an office
 * computer, and the team's chat is on a phone. Never throws: the pilot is
 * open either way, and a welcome that did not go out is tried again by the
 * hourly sweep.
 */
export async function pilotStarted(store: ReturnType<typeof orgsOn>, org: Org): Promise<void> {
  await tellOwner("started", org);
  try {
    const to = org.leadMails ? await store.contact(org.id) : null;
    if (!to) return;
    const message = leadMail("welcome", { locale: isLocale(to.locale) ? to.locale : DEFAULT_LOCALE, name: to.name, organisation: org.name, orgId: org.id, joinToken: org.joinToken });
    if (await sendPilotMail(to.email, message, `pilot:${org.id}:welcome`)) await store.markMailed(org.id, "welcome");
  } catch (error) {
    console.warn("[orgs] the welcome mail waits for the sweep", error instanceof Error ? error.name : "unknown");
  }
}
