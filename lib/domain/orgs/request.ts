import type { Run } from "../../db/run.ts";

/**
 * A pilot asked for on a sector page — the step after "this is my room".
 *
 * WHY A FORM AND NOT A MAIL LINK. Every sector ended in `mailto:`, which on a
 * phone opens whatever mail app is set up (often none at work), and leaves
 * nothing behind when it fails. A form keeps the request even when the mail
 * does not go, and tells the owner which page it came from.
 *
 * Only what is needed to answer: a name, the organisation, an address. The
 * rest is optional. Nothing is sent to anybody but the owner.
 */
export type OrgRequest = {
  sector: string;
  locale: string;
  name: string;
  organisation: string;
  role?: string;
  email: string;
  people?: string;
  message?: string;
};

export const MAX_FIELD = 120;
export const MAX_MESSAGE = 1500;

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

const tidy = (raw: unknown, max: number) => (typeof raw === "string" ? raw.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** What a client sent, as a request — or null. `sectors` is the closed list it may name. */
export function readOrgRequest(raw: unknown, sectors: readonly string[], locales: readonly string[]): OrgRequest | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  if (typeof v.sector !== "string" || !sectors.includes(v.sector)) return null;
  const locale = typeof v.locale === "string" && locales.includes(v.locale) ? v.locale : locales[0]!;
  const name = tidy(v.name, MAX_FIELD);
  const organisation = tidy(v.organisation, MAX_FIELD);
  const email = tidy(v.email, MAX_FIELD).toLowerCase();
  if (!name || !organisation || !EMAIL.test(email)) return null;
  // A message keeps its line breaks: it is the one field written as prose.
  const message = typeof v.message === "string" ? v.message.replace(/\r\n/g, "\n").trim().slice(0, MAX_MESSAGE) : "";
  const role = tidy(v.role, MAX_FIELD);
  const people = tidy(v.people, MAX_FIELD);
  return { sector: v.sector, locale, name, organisation, email, ...(role ? { role } : {}), ...(people ? { people } : {}), ...(message ? { message } : {}) };
}

export async function saveOrgRequest(run: Run, request: OrgRequest): Promise<void> {
  await run(
    `insert into org_requests (sector, locale, name, organisation, role, email, people, message) values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [request.sector, request.locale, request.name, request.organisation, request.role ?? null, request.email, request.people ?? null, request.message ?? null],
  );
}

export type StoredOrgRequest = OrgRequest & { id: string; createdAt: string; handledAt: string | null };

export async function recentOrgRequests(run: Run, limit = 100): Promise<StoredOrgRequest[]> {
  // Open ones first: what still needs somebody leads the inbox.
  const rows = await run(`select * from org_requests order by (handled_at is not null), created_at desc limit $1`, [limit]);
  return rows.map((r) => ({
    id: String(r.id),
    handledAt: r.handled_at ? new Date(String(r.handled_at)).toISOString() : null,
    createdAt: new Date(String(r.created_at)).toISOString(),
    sector: String(r.sector),
    locale: String(r.locale),
    name: String(r.name),
    organisation: String(r.organisation),
    email: String(r.email),
    ...(r.role ? { role: String(r.role) } : {}),
    ...(r.people ? { people: String(r.people) } : {}),
    ...(r.message ? { message: String(r.message) } : {}),
  }));
}

/** The mail to the owner: plain, every field, the address to answer. */
export function ownerMail(request: OrgRequest, sectorName: string): { subject: string; text: string } {
  const lines = [
    `Sector: ${sectorName}`,
    `Name: ${request.name}`,
    `Organisation: ${request.organisation}`,
    ...(request.role ? [`Role: ${request.role}`] : []),
    `Email: ${request.email}`,
    ...(request.people ? [`People: ${request.people}`] : []),
    `Page language: ${request.locale}`,
    ...(request.message ? ["", request.message] : []),
  ];
  return { subject: `Heidi pilot request — ${request.organisation} (${sectorName})`, text: lines.join("\n") };
}

/** Mark a request done, or open again. */
export async function setHandled(run: Run, id: string, handled: boolean, now: Date): Promise<void> {
  await run(`update org_requests set handled_at = $2 where id = $1`, [id, handled ? now.toISOString() : null]);
}

export async function openRequestCount(run: Run): Promise<number> {
  const [row] = await run(`select count(*)::int as n from org_requests where handled_at is null`, []);
  return Number(row?.n ?? 0);
}
