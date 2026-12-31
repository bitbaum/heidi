"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdminLang, type AdminLang } from "@/lib/i18n/admin-lang";
import type { CallState, MailState, PeopleState, WebsiteState } from "../states";

/**
 * The organisation workbench's buttons (`/manage/growth/org/[key]`). Each
 * asks a FREE model only when pressed (`domain/growth/ai.ts`, `writer.ts`)
 * and keeps only what passed its checks: a website whose page shows the
 * list's number or address, people named word for word on their own pages,
 * drafts whose every number stands in the facts. For the team, admin or helper; the
 * organisation must be in the market.
 */

const today = () => new Date().toISOString().slice(0, 10);

async function manager() {
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  return who;
}

async function load(form: FormData) {
  const { run } = await import("@/lib/db/run");
  const { organisation } = await import("@/lib/domain/operator/sales");
  const lang = isAdminLang(form.get("lang")) ? (form.get("lang") as AdminLang) : "de";
  const org = await organisation(run, String(form.get("key") ?? ""), lang);
  return { run, org, locale: String(form.get("locale") ?? "de").slice(0, 5) };
}

const sender = (name: string | null) => (name ? `${name}, Heidi` : "Heidi");

function refresh(locale: string, key: string) {
  revalidatePath(`/${locale}/manage/growth/org/${encodeURIComponent(key)}`);
  revalidatePath(`/${locale}/manage/growth/market`);
  revalidatePath(`/${locale}/manage/growth`);
}

/** Search proposes, the page decides; a confirmed website is saved with the words that confirmed it. */
export async function findWebsiteAction(_prev: WebsiteState, form: FormData): Promise<WebsiteState> {
  if (!(await manager())) return { status: "error", why: "denied" };
  try {
    const { run, org, locale } = await load(form);
    if (!org) return { status: "error", why: "failed" };
    const { findWebsite } = await import("@/lib/domain/growth/ai");
    const { MARKET } = await import("@/lib/config/sales-voice");
    const { learn } = await import("@/lib/domain/growth/accounts");
    const site = org.unit.sites[0] ?? org.unit.group!;
    const found = await findWebsite(site, MARKET);
    if (!found.ok) return { status: "error", why: found.why };
    const seen = today();
    const facts = found.description ? [{ text: found.description, source: new URL(found.page).hostname.replace(/^www\./, ""), url: found.page, seen }] : [];
    await learn(run, site.key, { website: found.website }, { source: "Website (auf der Seite geprüft)", url: found.page, quote: found.evidence.quote, seen }, facts);
    refresh(locale, org.unit.key);
    return { status: "found", website: found.website, page: found.page, quote: found.evidence.quote };
  } catch {
    return { status: "error", why: "failed" };
  }
}

/** A website typed by the owner. */
export async function saveWebsiteAction(form: FormData): Promise<void> {
  if (!(await manager())) return;
  const { websiteOf } = await import("@/lib/kits/crm/model");
  const url = websiteOf(String(form.get("website") ?? ""));
  if (!url) return;
  const { run, org, locale } = await load(form);
  if (!org) return;
  const { learn } = await import("@/lib/domain/growth/accounts");
  const site = org.unit.sites[0] ?? org.unit.group!;
  await learn(run, site.key, { website: new URL(url).origin + "/" }, { source: "entered by hand", seen: today() });
  refresh(locale, org.unit.key);
}

/** People named on the organisation's own pages, proposed; nothing is saved here. */
export async function findPeopleAction(_prev: PeopleState, form: FormData): Promise<PeopleState> {
  if (!(await manager())) return { status: "error", why: "denied" };
  try {
    const { org } = await load(form);
    if (!org) return { status: "error", why: "failed" };
    const website = [...(org.unit.group ? [org.unit.group] : []), ...org.unit.sites].find((a) => a.website)?.website;
    if (!website) return { status: "error", why: "no-website" };
    const { findPeopleOnSite } = await import("@/lib/domain/growth/ai");
    const { MARKET } = await import("@/lib/config/sales-voice");
    const found = await findPeopleOnSite(website, org.unit.name, org.profile?.roles ?? [], MARKET);
    if (!found.ok) return { status: "error", why: found.why };
    return { status: "found", people: found.people.map((p) => ({ name: p.name, role: p.role, ...(p.email ? { email: p.email } : {}), ...(p.phone ? { phone: p.phone } : {}), quote: p.quote, page: p.page })), emails: found.emails };
  } catch {
    return { status: "error", why: "failed" };
  }
}

/**
 * A person added from a proposal or typed by hand, with where they were
 * read. A proposal carries its page and the words it was read in.
 */
export async function addPersonAction(form: FormData): Promise<void> {
  if (!(await manager())) return;
  const { run, org, locale } = await load(form);
  if (!org) return;
  const { addContact } = await import("@/lib/domain/growth/accounts");
  const { emailOf, phoneOf, websiteOf } = await import("@/lib/kits/crm/model");
  const text = (n: string, max = 120) => String(form.get(n) ?? "").trim().slice(0, max);
  const role = text("role");
  const name = text("name");
  const email = emailOf(text("email"));
  const phone = phoneOf(text("phone")) ?? (text("phone") || null);
  if (!role && !name && !email) return;
  const url = websiteOf(text("source", 500));
  const quote = text("quote", 300);
  await addContact(run, {
    accountKey: org.unit.key,
    role,
    ...(name ? { name } : {}),
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    provenance: [{ source: url ? new URL(url).hostname.replace(/^www\./, "") : "entered by hand", ...(url ? { url } : {}), ...(quote ? { quote } : {}), seen: today() }],
    state: "unverified",
  });
  refresh(locale, org.unit.key);
  // The form empties on save, which looked like nothing had happened.
  redirect(`/${locale}/manage/growth/org/${encodeURIComponent(org.unit.key)}?saved=person#org-people`);
}

/** Something read about them, with the link it was read on: what a mail may say. No link, no fact. */
export async function addFactAction(form: FormData): Promise<void> {
  if (!(await manager())) return;
  const { websiteOf } = await import("@/lib/kits/crm/model");
  const text = String(form.get("fact") ?? "").replace(/\s+/g, " ").trim().slice(0, 400);
  const url = websiteOf(String(form.get("source") ?? ""));
  if (!text || !url) return;
  const { run, org, locale } = await load(form);
  if (!org) return;
  const { learn } = await import("@/lib/domain/growth/accounts");
  const seen = today();
  const source = new URL(url).hostname.replace(/^www\./, "");
  await learn(run, org.unit.group?.key ?? org.unit.sites[0]!.key, {}, { source, url, seen }, [{ text, source, url, seen }]);
  refresh(locale, org.unit.key);
}

export async function statusAction(form: FormData): Promise<void> {
  if (!(await manager())) return;
  const next = String(form.get("status") ?? "");
  if (next !== "listed" && next !== "working" && next !== "parked") return;
  const { run, org, locale } = await load(form);
  if (!org) return;
  const { setStatus } = await import("@/lib/domain/growth/accounts");
  await setStatus(run, org.unit.key, next);
  refresh(locale, org.unit.key);
}

/**
 * `do=write`: the first mail, written and checked, or the sequence's own
 * template. `do=send`: the edited mail goes out through the outreach path
 * (`operator/outreach.ts`: limits, checks, one idempotency key per step);
 * the organisation is put to work first, so the log knows it.
 */
export async function mailAction(prev: MailState, form: FormData): Promise<MailState> {
  const who = await manager();
  if (!who) return { status: "error", why: "denied" };
  try {
    const { run, org, locale } = await load(form);
    if (!org) return { status: "error", why: "failed" };
    if (form.get("do") === "send") {
      const draft = { to: String(form.get("to") ?? "").trim(), subject: String(form.get("subject") ?? "").trim().slice(0, 200), body: String(form.get("body") ?? "").trim().slice(0, 6000) };
      const { setStatus } = await import("@/lib/domain/growth/accounts");
      const { sendOutreach } = await import("@/lib/domain/operator/outreach");
      if (org.unit.status !== "working") await setStatus(run, org.unit.key, "working");
      const sent = await sendOutreach(run, { id: org.prospectId, step: 0, ...draft }, who.actorId);
      refresh(locale, org.unit.key);
      return sent ? { status: "sent", to: draft.to } : { status: "draft", ...draft, template: prev.status === "draft" ? prev.template : false, failed: true };
    }
    const { bestContact, briefOf, signatureOf } = await import("@/lib/domain/operator/sales");
    const { writeMail } = await import("@/lib/domain/growth/writer");
    const { freeAsk } = await import("@/lib/domain/growth/ai");
    const person = bestContact(org.people, org.profile?.roles);
    const brief = briefOf(org, sender(who.name), person, signatureOf(who.name));
    const to = person?.email ?? org.unit.group?.email ?? org.unit.sites.find((s) => s.email)?.email ?? "";
    const written = await writeMail(brief, freeAsk("growth-first-mail", 900, {}, 15_000));
    if (written.ok) return { status: "draft", to, ...written.value, template: false };
    const { draftFor, prospectFromUnit } = await import("@/lib/config/growth");
    const fallback = draftFor(prospectFromUnit(org.unit, org.people, 0), 0, { from: signatureOf(who.name), ...(person?.name ? { name: person.name } : {}) });
    return { status: "draft", to, ...fallback, template: true };
  } catch {
    return { status: "error", why: "failed" };
  }
}

/**
 * A call, logged: the `called` event with its outcome and note, the step it
 * usually means (`calls.ts`), and a person named in it. The organisation is
 * put to work, so it follows on `/manage/growth`.
 */
async function logCall(form: FormData): Promise<CallState> {
  const who = await manager();
  if (!who) return { status: "error", why: "denied" };
  const { isCallOutcome, callProposal } = await import("@bitbaum/adminkit/growth");
  const outcome = form.get("outcome");
  if (!isCallOutcome(outcome)) return { status: "error", why: "outcome" };
  try {
    const { run, org, locale } = await load(form);
    if (!org) return { status: "error", why: "failed" };
    const { record } = await import("@/lib/domain/growth/store");
    const { addContact, setStatus } = await import("@/lib/domain/growth/accounts");
    const { FROM_CALL } = await import("@/lib/domain/operator/sales");
    const { emailOf, phoneOf } = await import("@/lib/kits/crm/model");
    const now = new Date();
    const subject = `prospect:${org.prospectId}`;
    const note = String(form.get("note") ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
    if (org.unit.status !== "working" && outcome !== "no") await setStatus(run, org.unit.key, "working");
    await record(run, { subject, kind: "called", at: now.toISOString(), data: { outcome, ...(note ? { note } : {}) } }, who.actorId);
    const step = callProposal(outcome, now, String(form.get("until") ?? "") || undefined);
    if (step.mark !== "keep") {
      const data: Record<string, string> = { via: "call", outcome };
      if (step.mark === "snoozed" && step.until) data.until = `${step.until}T00:00:00.000Z`;
      if (step.mark === "closed") data.reason = outcome;
      await record(run, { subject, kind: step.mark, at: new Date(now.getTime() + 1).toISOString(), data }, who.actorId);
    }
    const text = (n: string) => String(form.get(n) ?? "").trim().slice(0, 120);
    const name = text("name");
    const email = emailOf(text("email"));
    if (name || email) {
      const phone = phoneOf(text("phone")) ?? (text("phone") || null);
      await addContact(run, {
        accountKey: org.unit.key,
        role: text("role"),
        ...(name ? { name } : {}),
        ...(email ? { email } : {}),
        ...(phone ? { phone } : {}),
        provenance: [{ source: FROM_CALL, ...(note ? { quote: note } : {}), seen: now.toISOString().slice(0, 10) }],
        state: "unverified",
      });
    }
    refresh(locale, org.unit.key);
    return { status: "logged", at: now.toISOString() };
  } catch {
    return { status: "error", why: "failed" };
  }
}

/**
 * One tap from the call list (`/manage/growth`, "Heute anrufen"): the outcome
 * alone, logged as on the organisation's page (`logCall`), then back to the
 * list. Works without JavaScript.
 */
export async function quickCallAction(form: FormData): Promise<void> {
  const result = await logCall(form);
  const locale = String(form.get("locale") ?? "de").replace(/[^a-zA-Z-]/g, "").slice(0, 5) || "de";
  const { redirect } = await import("next/navigation");
  redirect(`/${locale}/manage/growth?${result.status === "logged" ? "called" : "callFailed"}=1#growth-calls`);
}

/** The end of the phone guide on the organisation's page: logged, then back to it, where the promised mail waits. */
export async function guideCallAction(form: FormData): Promise<void> {
  const result = await logCall(form);
  const locale = String(form.get("locale") ?? "de").replace(/[^a-zA-Z-]/g, "").slice(0, 5) || "de";
  const key = encodeURIComponent(String(form.get("key") ?? ""));
  redirect(`/${locale}/manage/growth/org/${key}?saved=${result.status === "logged" ? "call" : "call-failed"}#org-call`);
}

/**
 * The mail promised on the phone (`promisedMail`), as edited. A meeting whose
 * day is still in [brackets] is not sent. Without a meeting the organisation
 * is on the call list again some days later: the mail says so.
 */
export async function promisedMailAction(_prev: MailState, form: FormData): Promise<MailState> {
  const who = await manager();
  if (!who) return { status: "error", why: "denied" };
  try {
    const { run, org, locale } = await load(form);
    if (!org) return { status: "error", why: "failed" };
    const { promisedMail } = await import("@/lib/domain/operator/sales");
    const owed = promisedMail(org, who.name);
    if (!owed) return { status: "error", why: "failed" };
    const draft = { to: String(form.get("to") ?? "").trim(), subject: String(form.get("subject") ?? "").trim().slice(0, 200), body: String(form.get("body") ?? "").trim().slice(0, 6000) };
    const { ASK_AGAIN_DAYS, openBracket } = await import("@/lib/config/call-guide");
    if (openBracket(`${draft.subject}\n${draft.body}`)) return { status: "draft", ...draft, template: false, open: true };
    const { sendOutreach } = await import("@/lib/domain/operator/outreach");
    const step = Math.max(-1, ...org.state.touches.map((t) => t.step)) + 1;
    if (!(await sendOutreach(run, { id: org.prospectId, step, ...draft }, who.actorId))) return { status: "draft", ...draft, template: false, failed: true };
    if (owed.outcome !== "meeting") {
      const { record } = await import("@/lib/domain/growth/store");
      const now = Date.now();
      await record(run, { subject: `prospect:${org.prospectId}`, kind: "snoozed", at: new Date(now + 1).toISOString(), data: { via: "call", until: `${new Date(now + ASK_AGAIN_DAYS * 86_400_000).toISOString().slice(0, 10)}T00:00:00.000Z` } }, who.actorId);
    }
    refresh(locale, org.unit.key);
    return { status: "sent", to: draft.to };
  } catch {
    return { status: "error", why: "failed" };
  }
}
