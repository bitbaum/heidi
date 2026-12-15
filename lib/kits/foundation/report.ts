import { GOEHNER } from "./goehner.ts";

/**
 * THE FOUNDATION FINAL REPORT, in the Göhner form (`goehner.ts`).
 *
 * From docs/product/executive-portal-research-2026-12-14.md: reporting
 * takes grantees 31 hours on average (CEPS Grantee Review 2019), every funder
 * wants "their own custom templates" (Candid), and 41% of German non-profits
 * name extensive reporting duties their biggest challenge (CEPS 2/2026). The
 * Ernst Göhner Stiftung asks for one thing in three A4 pages: the project,
 * the holder, a short description (course, goals reached, difficulties,
 * successes, statistics, sustainability, continuation), up to three media
 * reports, final accounts against the budget with material variances
 * explained, and every funder with its contribution and what happens to a
 * surplus or how a deficit is covered.
 *
 * The kit fills what can be filled from figures (`reach`: each with its
 * status, never guessed), keeps reach and outcomes apart (figures are reach;
 * what changed is the owner's words), computes the accounts and the funding
 * balance, and `checkReport` says what the form asks for that is still
 * missing. It knows no app: Heidi today, Hirnli next (the extraction
 * trigger in docs/product/executive-portal-handoff.md).
 */

export type FigureStatus = "measured" | "few" | "refused" | "not-connected";
/** A figure from the app, as formatted text, with its status; a refused or unconnected one carries why. */
export type Figure = { label: string; value: string; status: FigureStatus; why?: string };

/** Minor units. */
export type BudgetLine = { line: string; budget: number; actual: number; comment?: string };
export type Funder = { name: string; amount: number; confirmed: boolean; /** The funder this report is for. */ addressee?: boolean };

export type FinalReport = {
  funder: string;
  projectNumber: string;
  title: string;
  /** `YYYY-MM-DD`. */
  from: string;
  until: string;
  currency: string;
  holder: { name: string; address: string; contact: string; partners: string };
  description: { course: string; goals: string; difficulties: string; successes: string; statistics: string; sustainability: string; continuation: string };
  /** Figures for "Statistiken": reach, from the app. Outcomes stay in `description.goals`, in words. */
  reach: Figure[];
  /** When the figures were read. */
  reachAsOf?: string;
  media: { title: string; url: string }[];
  budget: BudgetLine[];
  funders: Funder[];
  /** "Verwendung des Überschusses bzw. die Art der Defizitdeckung", in the owner's words. */
  surplus: string;
};

export type Issue =
  | { kind: "missing"; field: string }
  | { kind: "too-many-media"; count: number }
  | { kind: "variance-uncommented"; line: string; variance: number }
  | { kind: "addressee-missing" }
  | { kind: "surplus-unexplained"; balance: number };

export const DESCRIPTION_PARTS = ["course", "goals", "difficulties", "successes", "statistics", "sustainability", "continuation"] as const;

export function emptyReport(currency = "CHF"): FinalReport {
  return {
    funder: GOEHNER.funder,
    projectNumber: "",
    title: "",
    from: "",
    until: "",
    currency,
    holder: { name: "", address: "", contact: "", partners: "" },
    description: { course: "", goals: "", difficulties: "", successes: "", statistics: "", sustainability: "", continuation: "" },
    reach: [],
    media: [],
    budget: [],
    funders: [],
    surplus: "",
  };
}

/** Budget, actual and their difference in all; funding against the actual cost. */
export function totals(r: FinalReport): { budget: number; actual: number; variance: number; funded: number; confirmed: number; balance: number } {
  const budget = r.budget.reduce((s, l) => s + l.budget, 0);
  const actual = r.budget.reduce((s, l) => s + l.actual, 0);
  const funded = r.funders.reduce((s, f) => s + f.amount, 0);
  const confirmed = r.funders.filter((f) => f.confirmed).reduce((s, f) => s + f.amount, 0);
  return { budget, actual, variance: actual - budget, funded, confirmed, balance: funded - actual };
}

/** The day the report is due under the form: six months after the project's end. Null without an end. */
export function dueDay(r: Pick<FinalReport, "until">): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.until)) return null;
  const d = new Date(`${r.until}T00:00:00.000Z`);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + GOEHNER.dueMonthsAfterEnd;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last))).toISOString().slice(0, 10);
}

/** Words in the description, for the owner to judge against three A4 pages (the kit does not claim a page count). */
export const descriptionWords = (r: FinalReport) => DESCRIPTION_PARTS.reduce((s, k) => s + (r.description[k].match(/\S+/g)?.length ?? 0), 0);

/**
 * What the form asks for that the report does not have yet. A variance
 * without a comment is listed whatever its size: the form asks to comment
 * the material ones and does not say what is material, so the owner decides.
 */
export function checkReport(r: FinalReport): Issue[] {
  const out: Issue[] = [];
  const need = (field: string, value: string) => {
    if (!value.trim()) out.push({ kind: "missing", field });
  };
  need("projectNumber", r.projectNumber);
  need("title", r.title);
  need("start", r.from);
  need("end", r.until);
  need("holder.name", r.holder.name);
  need("holder.address", r.holder.address);
  need("holder.contact", r.holder.contact);
  for (const k of DESCRIPTION_PARTS) if (k !== "continuation" && !(k === "statistics" && r.reach.length)) need(`description.${k}`, r.description[k]);
  if (r.media.length > GOEHNER.maxMedia) out.push({ kind: "too-many-media", count: r.media.length });
  if (!r.budget.length) out.push({ kind: "missing", field: "budget" });
  for (const l of r.budget) if (l.actual !== l.budget && !l.comment?.trim()) out.push({ kind: "variance-uncommented", line: l.line, variance: l.actual - l.budget });
  if (!r.funders.length) out.push({ kind: "missing", field: "funders" });
  else if (!r.funders.some((f) => f.addressee)) out.push({ kind: "addressee-missing" });
  const t = totals(r);
  if (r.budget.length && r.funders.length && t.balance !== 0 && !r.surplus.trim()) out.push({ kind: "surplus-unexplained", balance: t.balance });
  return out;
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const money = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : 0);
const STATUSES: readonly FigureStatus[] = ["measured", "few", "refused", "not-connected"];

/** A stored or posted report, read defensively: unknown fields dropped, every text capped, amounts whole minor units. */
export function readReport(raw: unknown, currency = "CHF"): FinalReport {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
  const list = (v: unknown) => (Array.isArray(v) ? v : []);
  const h = obj(o.holder);
  const d = obj(o.description);
  return {
    funder: text(o.funder, 120) || GOEHNER.funder,
    projectNumber: text(o.projectNumber, 60),
    title: text(o.title, 200),
    from: text(o.from, 10),
    until: text(o.until, 10),
    currency: text(o.currency, 3) || currency,
    holder: { name: text(h.name, 200), address: text(h.address, 400), contact: text(h.contact, 200), partners: text(h.partners, 600) },
    description: Object.fromEntries(DESCRIPTION_PARTS.map((k) => [k, text(d[k], 6000)])) as FinalReport["description"],
    reach: list(o.reach)
      .slice(0, 20)
      .map((x) => obj(x))
      .map((x) => ({ label: text(x.label, 120), value: text(x.value, 60), status: (STATUSES.includes(x.status as FigureStatus) ? x.status : "refused") as FigureStatus, ...(x.why ? { why: text(x.why, 300) } : {}) })),
    ...(o.reachAsOf ? { reachAsOf: text(o.reachAsOf, 10) } : {}),
    media: list(o.media)
      .slice(0, 6)
      .map((x) => obj(x))
      .map((x) => ({ title: text(x.title, 200), url: /^https?:\/\/\S+$/.test(text(x.url, 500)) ? text(x.url, 500) : "" }))
      .filter((x) => x.title || x.url),
    budget: list(o.budget)
      .slice(0, 40)
      .map((x) => obj(x))
      .map((x) => ({ line: text(x.line, 120), budget: money(x.budget), actual: money(x.actual), ...(x.comment ? { comment: text(x.comment, 600) } : {}) }))
      .filter((x) => x.line),
    funders: list(o.funders)
      .slice(0, 20)
      .map((x) => obj(x))
      .map((x) => ({ name: text(x.name, 120), amount: money(x.amount), confirmed: x.confirmed === true, ...(x.addressee === true ? { addressee: true } : {}) }))
      .filter((x) => x.name),
    surplus: text(o.surplus, 1200),
  };
}
