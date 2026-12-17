import type { Run } from "../../db/run.ts";
import { fetchPage, type PageResult } from "../../kits/crm/fetch-page.ts";
import { accountKey, type Account, type Provenance } from "../../kits/crm/model.ts";
import { classify, found, readPage } from "../../kits/crm/quick.ts";
import type { Filled } from "../../kits/forms/fill.ts";
import { accountByKey, addContact, applyPlan, setStatus, SPACE } from "./accounts.ts";

/**
 * ADD A LEAD FROM WHATEVER IS AT HAND (`kits/crm/quick.ts` decides what it
 * is): a name, a website, an e-mail signature, a job ad. The account is
 * stored as "working", because adding it by hand means someone means to
 * write to it, so it is in today's outreach at once.
 *
 * Addresses, phone numbers and the site's own name are read without a
 * model. A free model is asked only for what needs reading (the
 * organisation's name in prose, a person and their role), and every value
 * it gives must stand word for word in the text (`kits/forms`), or it is
 * left out. Rows copied from a spreadsheet are handed back for the import.
 */

export type QuickFact = { field: "name" | "town" | "phone" | "email" | "website" | "person" | "role"; value: string; quote?: string };

export type QuickResult =
  | { status: "added"; key: string; name: string; existed: boolean; facts: QuickFact[]; model: string | null }
  | { status: "rows"; rows: string[][] }
  | { status: "nothing"; why: "empty" | "no-name" | "page" };

export type QuickDeps = {
  fetchPage?: (url: string) => Promise<PageResult>;
  /** Fills the "lead" form from text; null when no model may be asked. */
  fillLead?: ((text: string) => Promise<Filled>) | null;
  now?: Date;
  space?: string;
};

const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

export async function quickAdd(run: Run, input: string, segment: string, deps: QuickDeps = {}): Promise<QuickResult> {
  const what = classify(input);
  if (!what) return { status: "nothing", why: "empty" };
  if (what.kind === "rows") return { status: "rows", rows: what.rows };
  const space = deps.space ?? SPACE;
  const seen = (deps.now ?? new Date()).toISOString().slice(0, 10);
  const facts: QuickFact[] = [];
  let name: string | null = null;
  let town: string | undefined;
  let website: string | undefined;
  let text = "";
  let provenance: Provenance = { source: "entered by hand", seen };
  let emails: string[] = [];
  let phones: string[] = [];

  if (what.kind === "name") {
    name = what.name;
  } else if (what.kind === "url") {
    const page = await (deps.fetchPage ?? ((u: string) => fetchPage(u)))(what.url);
    if (!page.ok) return { status: "nothing", why: "page" };
    const read = readPage(page.html, "CH", new URL(page.url).hostname);
    name = read.name;
    text = read.text;
    website = new URL(page.url).origin + "/";
    provenance = { source: hostOf(page.url), url: page.url, seen };
    emails = read.found.emails;
    phones = read.found.phones;
  } else {
    text = what.text;
    const f = found(text);
    emails = f.emails;
    phones = f.phones;
    website = f.websites[0];
  }

  // Only what needs reading goes to a model, and only if there is prose to read.
  let filled: Filled | null = null;
  if (text && deps.fillLead) filled = await deps.fillLead(text).catch(() => null);
  const v = filled?.values ?? {};
  const q = filled?.quotes ?? {};
  if (v.organisation && what.kind !== "url") name = v.organisation;
  if (!name && v.organisation) name = v.organisation;
  if (v.town) town = v.town;
  // No name anywhere: the domain of the site or of an address is written in the text, so it may stand in.
  if (!name && website) name = hostOf(website);
  if (!name && emails[0]) name = emails[0].split("@")[1]!;
  if (!name) return { status: "nothing", why: "no-name" };

  const site = website ? hostOf(website) : null;
  const orgEmail = emails.find((e) => site && e.endsWith(`@${site}`) && /^(info|kontakt|contact|office|mail|empfang|reception|admin|hello|hallo)@/.test(e));
  const personEmail = emails.find((e) => e !== orgEmail);
  const place = town ? { town, country: "CH" } : { country: "CH" };
  const key = accountKey(name, town ? { town } : {}, "site");
  const before = await accountByKey(run, key, space);
  const account: Account = {
    key,
    name,
    level: "site",
    segment: before?.segment ?? segment,
    place: before?.place ?? place,
    ...(phones[0] ? { phone: phones[0] } : {}),
    ...((orgEmail ?? (!v.personName ? emails[0] : undefined)) ? { email: orgEmail ?? emails[0] } : {}),
    ...(website ? { website } : {}),
    tags: [],
    provenance: [provenance],
    status: "working",
  };
  await applyPlan(run, { accounts: [account], contacts: [] }, space);
  await setStatus(run, key, "working", space);

  facts.push({ field: "name", value: name, ...(q.organisation ? { quote: q.organisation } : {}) });
  if (town) facts.push({ field: "town", value: town, ...(q.town ? { quote: q.town } : {}) });
  if (website) facts.push({ field: "website", value: website });
  if (account.phone) facts.push({ field: "phone", value: account.phone });
  if (account.email) facts.push({ field: "email", value: account.email });

  if (v.personName || v.personRole) {
    await addContact(
      run,
      {
        accountKey: key,
        role: v.personRole ?? "",
        ...(v.personName ? { name: v.personName } : {}),
        ...(personEmail ? { email: personEmail } : {}),
        ...(phones[1] ? { phone: phones[1] } : {}),
        provenance: [{ ...provenance, quote: [q.personName, q.personRole].filter(Boolean).join(" … ").slice(0, 300) }],
        state: "unverified",
      },
      space,
    );
    if (v.personName) facts.push({ field: "person", value: v.personName, ...(q.personName ? { quote: q.personName } : {}) });
    if (v.personRole) facts.push({ field: "role", value: v.personRole, ...(q.personRole ? { quote: q.personRole } : {}) });
    if (personEmail) facts.push({ field: "email", value: personEmail });
  }
  return { status: "added", key, name, existed: !!before, facts, model: filled?.model ?? null };
}
