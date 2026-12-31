import type { AdminLang } from "../../i18n/admin-lang.ts";
import type { Run } from "../../db/run.ts";
import { afterCallMail, MAIL_AFTER, topicOf } from "../../config/call-guide.ts";
import { crmFocus, positioningOf, prospectIdOf, unitFact } from "../../config/growth.ts";
import { segmentDefaults } from "../../config/segments.ts";
import { VOICE_DE } from "../../config/sales-voice.ts";
import { ASSISTANT_NAME, SITE_URL } from "../../config/site.ts";
import { market, type MarketUnit } from "../../kits/crm/market.ts";
import type { Contact } from "../../kits/crm/model.ts";
import type { Profile } from "../../kits/crm/segments.ts";
import { accountsIn, contactsByAccount } from "../growth/accounts.ts";
import { tracked } from "../growth/links.ts";
import { callList, callWeek, isCallOutcome, stateOf, type CallReason, type CallWeek, type GrowthEvent, type MailDraft, type ProspectState } from "@bitbaum/adminkit/growth";
import { profilesIn } from "../growth/segments.ts";
import { eventsBySubject } from "../growth/store.ts";
import type { Brief } from "../growth/writer.ts";

/**
 * Heidi's side of the sales workbench (`/manage/growth/org/[key]`): one
 * organisation with its people, its customer type and its log, and the
 * BRIEF the writer is given (`domain/growth/writer.ts`). Nothing here asks
 * a model; the pages and actions do, on a button.
 */

/** The workspace's customer types: Heidi's defaults with what the back office changed or added. */
export function heidiProfiles(run: Run, lang: AdminLang): Promise<Profile[]> {
  return profilesIn(run, segmentDefaults(lang));
}

export type Organisation = {
  unit: MarketUnit;
  segment: string;
  profile: Profile | null;
  people: Contact[];
  /** Its id in the outreach log (`growth_events`, `prospect:<id>`). */
  prospectId: string;
  events: GrowthEvent[];
  state: ProspectState;
};

/** Every account key a unit answers to: the group, then its sites. */
export const keysOf = (unit: MarketUnit) => [...new Set([unit.key, ...(unit.group ? [unit.group.key] : []), ...unit.sites.map((s) => s.key)])];

export async function organisation(run: Run, key: string, lang: AdminLang): Promise<Organisation | null> {
  const [accounts, people, profiles, events] = await Promise.all([accountsIn(run), contactsByAccount(run), heidiProfiles(run, lang), eventsBySubject(run).catch(() => new Map<string, GrowthEvent[]>())]);
  // A site's own key finds its group's unit too: quick add answers with the account it added.
  const units = market(accounts, crmFocus);
  const unit = units.find((u) => u.key === key) ?? units.find((u) => u.sites.some((s) => s.key === key));
  if (!unit) return null;
  const segment = (unit.sites[0] ?? unit.group)?.segment ?? "";
  const prospectId = prospectIdOf(unit.key);
  const log = events.get(`prospect:${prospectId}`) ?? [];
  return {
    unit,
    segment,
    profile: profiles.find((p) => p.id === segment) ?? null,
    people: keysOf(unit).flatMap((k) => people.get(k) ?? []),
    prospectId,
    events: log,
    state: stateOf(log),
  };
}

/** The person to write to or ask for: one with an address first, then one whose role the type names first. */
export function bestContact(people: readonly Contact[], roles: readonly string[] = []): Contact | null {
  const rank = (c: Contact) => {
    const role = c.role.toLowerCase();
    const at = roles.findIndex((r) => role.includes(r.toLowerCase()));
    return (c.email ? 0 : 100) + (c.name ? 0 : 50) + (at < 0 ? roles.length : at) + (c.state === "bounced" || c.state === "opted-out" ? 1000 : 0);
  };
  return [...people].sort((a, b) => rank(a) - rank(b))[0] ?? null;
}

/** What may be said about them: the list's own sentence, then what was learned, each with where it was read. */
export function factsOf(unit: MarketUnit): Brief["facts"] {
  const list = (unit.sites[0] ?? unit.group)?.provenance[0];
  const learned = [...(unit.group ? [unit.group] : []), ...unit.sites].flatMap((a) => a.facts ?? []);
  const seen = new Set<string>();
  return [
    { text: unitFact(unit), ...(list ? { source: list.url ?? list.source } : {}) },
    ...learned.filter((f) => !seen.has(f.text) && seen.add(f.text)).map((f) => ({ text: f.text, source: f.url ?? f.source })),
  ].slice(0, 12);
}

/** Under a mail: the person's name as people write it, and where the product is. */
export function signatureOf(name: string | null): string {
  const product = `${ASSISTANT_NAME}, ${new URL(SITE_URL).host}`;
  const person = callerOf(name);
  return person === ASSISTANT_NAME ? product : `${person}\n${product}`;
}

/** Who is on the phone: the person's name as people say it, or the product's where the account has none. */
export function callerOf(name: string | null): string {
  const person = (name ?? "").trim();
  return person ? `${person.charAt(0).toUpperCase()}${person.slice(1)}` : ASSISTANT_NAME;
}

/** The page a first message links to, tracked to this organisation. */
function linkOf(org: Organisation, touch: string): string {
  const proof = org.profile?.proof || positioningOf(org.segment).proof || `${SITE_URL}/de/organisations`;
  return tracked(proof, { source: "mail", medium: "email", campaign: `outreach-${org.segment || "other"}`, content: `${org.prospectId}-${touch}` });
}

/**
 * The mail promised on the last call and not sent yet, written and with whom
 * it goes to; null when nothing is owed. Read from the log, so it is still
 * there tomorrow.
 */
export function promisedMail(org: Organisation, name: string | null): (MailDraft & { to: string; outcome: string }) | null {
  const at = org.events.findLastIndex((e) => e.kind === "called");
  const outcome = org.events[at]?.data?.outcome;
  if (!isCallOutcome(outcome) || !MAIL_AFTER.includes(outcome)) return null;
  if (org.events.slice(at + 1).some((e) => e.kind === "sent" || e.kind === "closed")) return null;
  // The person of the call, saved with it, before anybody known from the website.
  const spoken = org.people.findLast((p) => p.provenance.some((x) => x.source === FROM_CALL));
  const person = spoken?.email ? spoken : bestContact(org.people, org.profile?.roles);
  const draft = afterCallMail(outcome, { ...(person?.name ? { name: person.name } : {}), link: linkOf(org, "call"), from: signatureOf(name), topic: topicOf(org.segment) });
  return { ...draft, to: person?.email ?? org.unit.group?.email ?? org.unit.sites.find((x) => x.email)?.email ?? "", outcome };
}

/** Where somebody was learned of on the phone, as `callAction` writes it. */
export const FROM_CALL = "phone call";

/**
 * The one thing to do next to sell today: somebody to call first, then a list
 * with numbers while there is nobody to call, then a mail to a customer
 * (`due` leaves research partners out), then choosing whom to work on.
 */
export function nextMove(day: { reachable: number; calls: number; due: number }): "numbers" | "call" | "write" | "quiet" {
  return day.calls > 0 ? "call" : day.reachable === 0 ? "numbers" : day.due > 0 ? "write" : "quiet";
}

/**
 * The writer's brief for one organisation. The type's words come from the
 * workspace (a type added in the back office has its own); a field it left
 * empty falls back to the product's positioning for the segment.
 */
export function briefOf(org: Organisation, sender: string, person: Contact | null = bestContact(org.people, org.profile?.roles), signature?: string): Brief {
  const p = org.profile;
  const fallback = positioningOf(org.segment);
  return {
    organisation: org.unit.name,
    ...(person && (person.name || person.role) ? { person: { ...(person.name ? { name: person.name } : {}), ...(person.role ? { role: person.role } : {}) } } : {}),
    facts: factsOf(org.unit),
    profile: {
      audience: p?.audience || fallback.audience,
      pain: p?.pain || fallback.pain,
      promise: p?.promise || fallback.promise,
      offer: p?.offer || fallback.offer,
      avoid: p?.avoid?.length ? p.avoid : fallback.avoid,
      roles: p?.roles ?? [],
    },
    sender,
    ...(signature ? { signature } : {}),
    voice: VOICE_DE,
    link: linkOf(org, "0"),
  };
}

export type CallRow = { key: string; name: string; type: string; size: MarketUnit["size"]; reason: CallReason; phone: string; since?: string };

/** Heidi's call list for today (`growth/calls.ts`, `callList`), with each organisation's type name, and the last week of calling. */
export async function heidiCallList(run: Run, now: Date, lang: AdminLang, max = 12): Promise<{ rows: CallRow[]; week: CallWeek }> {
  const [accounts, profiles, events] = await Promise.all([accountsIn(run).catch(() => []), heidiProfiles(run, lang), eventsBySubject(run).catch(() => new Map<string, GrowthEvent[]>())]);
  const names = new Map(profiles.map((p) => [p.id, p.name]));
  const list = callList(market(accounts, crmFocus), (u) => stateOf(events.get(`prospect:${prospectIdOf(u.key)}`) ?? []), now, max);
  const rows = list.map(({ unit, reason, phone, since }) => {
    const segment = (unit.sites[0] ?? unit.group)?.segment ?? "";
    return { key: unit.key, name: unit.name, type: names.get(segment) ?? segment, size: unit.size, reason, phone, ...(since ? { since } : {}) };
  });
  return { rows, week: callWeek(events.values(), now) };
}
