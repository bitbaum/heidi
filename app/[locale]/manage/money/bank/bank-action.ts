"use server";

/** One booking, ready to show: the words are the reader's, the amounts formatted. */
export type BankRow = { day: string; who: string; text: string; amount: string; credit: boolean };

export type BankView = {
  accountName: string | null;
  /** In groups of four, the way it is printed. */
  iban: string | null;
  opening: string | null;
  closing: string;
  closingDay: string;
  closingIso: string;
  /** Minor units; negative when overdrawn. */
  closingMinor: number;
  currency: string;
  credits: string;
  debits: string;
  count: number;
  ties: boolean | null;
  rows: BankRow[];
  payments: BankPayment[];
};

/** A payment out that may be a cost (`lib/kits/bank/costs.ts`). */
export type BankPayment = {
  index: number;
  who: string;
  day: string;
  iso: string | null;
  minor: number;
  amount: string;
  guess: string | null;
  known: string | null;
  added?: boolean;
};

export type BankState = { view: BankView | null; error: string | null; saved: boolean };

const MAX_BYTES = 1_000_000;
const ROWS_SHOWN = 30;

async function admin() {
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  return who && who.role === "admin" ? who : null;
}

/**
 * Reads a camt.053 file (`lib/kits/bank/camt.ts`) and returns what it found.
 * Nothing is stored: the bookings are shown and dropped. Admins only.
 */
async function readStatement(_previous: BankState, form: FormData): Promise<BankState> {
  const { bankWords } = await import("@/lib/i18n/dictionaries/portal-bank");
  const { isLocale, DEFAULT_LOCALE, LOCALE_TAGS } = await import("@/lib/i18n/locales");
  const raw = String(form.get("locale") ?? "");
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const w = bankWords(locale);
  if (!(await admin())) return { view: null, error: w.error, saved: false };
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { view: null, error: w.error, saved: false };
  if (file.size > MAX_BYTES) return { view: null, error: w.tooBig, saved: false };
  const { readCamt053 } = await import("@/lib/kits/bank/camt");
  const { formatDate } = await import("@/lib/i18n/dates");
  let parsed;
  try {
    parsed = readCamt053(await file.text());
  } catch (e) {
    // The reader's reasons are written for a person ("This is a notification (camt.054)…"), in English.
    return { view: null, error: `${w.error} ${(e as Error).message}`, saved: false };
  }
  // One account per file in practice (SPS 2026, camt.053 B level); the latest statement is the one shown.
  const s = [...parsed.statements].filter((x) => x.closing).sort((a, b) => (a.closing!.day < b.closing!.day ? 1 : -1))[0];
  if (!s || !s.closing) return { view: null, error: w.error, saved: false };
  const currency = s.closing.currency;
  const money = (minor: number) => new Intl.NumberFormat(LOCALE_TAGS[locale], { style: "currency", currency }).format(minor / 100);
  const day = (iso: string | null) => (iso ? formatDate(iso, locale, "short") : "");
  const booked = s.entries.filter((e) => e.status === "BOOK");
  const { costSuggestions } = await import("@/lib/kits/bank/costs");
  const { run } = await import("@/lib/db/run");
  const { entries } = await import("@/lib/domain/owner/costs");
  const { COST_PRESETS } = await import("@bitbaum/adminkit/metrics");
  const known = await entries(run)
    .then((list) => list.filter((e) => e.kind === "recurring" || e.kind === "once").map((e) => ({ note: e.note, amount: e.amount, recurring: e.kind === "recurring" && !e.endsAt, preset: COST_PRESETS.find((p) => p.category === e.category)?.key ?? null })))
    .catch(() => []);
  // Only CHF costs can be entered (the books are in CHF).
  const payments = currency === "CHF" ? costSuggestions(s.entries, known).slice(0, ROWS_SHOWN) : [];
  const sum = (sign: 1 | -1) => booked.filter((e) => Math.sign(e.amount) === sign).reduce((t, e) => t + e.amount, 0);
  return {
    view: {
      accountName: s.accountName,
      iban: s.iban ? s.iban.replace(/\s+/g, "").replace(/(.{4})(?=.)/g, "$1 ") : null,
      opening: s.opening ? money(s.opening.amount) : null,
      closing: money(s.closing.amount),
      closingDay: day(s.closing.day),
      closingIso: s.closing.day,
      closingMinor: s.closing.amount,
      currency,
      credits: money(sum(1)),
      debits: money(-sum(-1)),
      count: booked.length,
      ties: s.ties,
      payments: payments.map((p) => ({ index: p.index, who: p.party ?? p.text ?? "—", day: day(p.day), iso: p.day, minor: p.amount, amount: money(p.amount), guess: p.guess, known: p.known })),
      rows: booked.slice(0, ROWS_SHOWN).map((e) => ({ day: day(e.booked), who: e.party ?? "", text: e.text ?? "", amount: money(Math.abs(e.amount)), credit: e.amount > 0 })),
    },
    error: null,
    saved: false,
  };
}

/** Saves the statement's closing balance as the day's cash, as the costs page does. CHF and positive only. */
async function takeCash(previous: BankState, form: FormData): Promise<BankState> {
  const { bankWords } = await import("@/lib/i18n/dictionaries/portal-bank");
  const locale = String(form.get("locale") ?? "");
  const w = bankWords(locale);
  const who = await admin();
  const view = previous.view;
  if (!who || !view || view.currency !== "CHF" || view.closingMinor <= 0) return { ...previous, error: w.error };
  try {
    const { run } = await import("@/lib/db/run");
    const { addEntry } = await import("@/lib/domain/owner/costs");
    const { revalidatePath } = await import("next/cache");
    const id = await addEntry(run, { kind: "cash", amount: view.closingMinor, on: new Date(`${view.closingIso}T12:00:00.000Z`) }, who.actorId);
    if (!id) return { ...previous, error: w.error };
    revalidatePath(`/${locale}/manage/money`, "layout");
    return { ...previous, error: null, saved: true };
  } catch {
    return { ...previous, error: w.error };
  }
}

/** Adds one payment out as a cost, once or monthly from its booking day, under the category chosen. */
async function addCost(previous: BankState, form: FormData): Promise<BankState> {
  const { bankWords } = await import("@/lib/i18n/dictionaries/portal-bank");
  const w = bankWords(String(form.get("locale") ?? ""));
  const who = await admin();
  const index = Number(form.get("index"));
  const p = previous.view?.payments.find((x) => x.index === index);
  const preset = String(form.get("preset") ?? "");
  if (!who || !p || !p.iso || !preset || p.added) return { ...previous, error: w.error };
  try {
    const { run } = await import("@/lib/db/run");
    const { addEntry } = await import("@/lib/domain/owner/costs");
    const on = new Date(`${p.iso}T12:00:00.000Z`);
    const note = p.who.slice(0, 120);
    const id =
      form.get("how") === "monthly"
        ? await addEntry(run, { kind: "recurring", preset, note, amount: p.minor, everyMonths: 1, since: on }, who.actorId)
        : await addEntry(run, { kind: "once", preset, note, amount: p.minor, on }, who.actorId);
    if (!id) return { ...previous, error: w.error };
    const view = { ...previous.view!, payments: previous.view!.payments.map((x) => (x.index === index ? { ...x, added: true } : x)) };
    return { view, error: null, saved: previous.saved };
  } catch {
    return { ...previous, error: w.error };
  }
}

/** The page's one action: read a file, or take the shown balance as cash. */
export async function bankAction(previous: BankState, form: FormData): Promise<BankState> {
  const what = form.get("do");
  return what === "take" ? takeCash(previous, form) : what === "cost" ? addCost(previous, form) : readStatement(previous, form);
}
