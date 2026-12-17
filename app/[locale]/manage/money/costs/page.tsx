import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { fillWords } from "@/lib/i18n/dictionaries/portal-fill";
import { FillFromText } from "../../fill-from-text";
import { BUTTON, Frame, PRIMARY } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const FIELD = "mt-1 block min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
const ERRORS = new Set(["amount", "preset", "date", "team", "loan"]);

/**
 * «Kosten und Kasse»: the costs no table records by itself and the cash in
 * the bank, entered in plain words (`domain/owner/costs.ts`), for the metrics
 * board. Tap what it is, type one amount, save; a repeating cost counts every
 * month by itself. Works without JavaScript. Admins only (`Frame`).
 */
export default async function Costs({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ preset?: string; error?: string; saved?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const here = `/${locale}/manage/money/costs`;

  async function admin() {
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    return who && who.role === "admin" ? who : null;
  }
  // A date field's value is a day; a month field's (older phones) a month. Either is read as UTC midnight.
  const day = (value: FormDataEntryValue | null) => {
    const text = String(value ?? "");
    const d = new Date(`${/^\d{4}-\d{2}$/.test(text) ? `${text}-01` : text}T00:00:00.000Z`);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  async function add(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { parseAmount } = await import("@/lib/kits/metrics/costs");
    const { run } = await import("@/lib/db/run");
    const { addEntry } = await import("@/lib/domain/owner/costs");
    const amount = parseAmount(String(form.get("amount") ?? ""));
    const when = day(form.get("on"));
    const preset = String(form.get("preset") ?? "");
    const how = String(form.get("how") ?? "monthly");
    const note = String(form.get("note") ?? "");
    const back = (error: string) => redirect(`${here}?error=${error}${preset ? `&preset=${encodeURIComponent(preset)}` : ""}#add`);
    if (!preset) back("preset");
    if (amount === null) back("amount");
    if (!when) back("date");
    const id =
      how === "once"
        ? await addEntry(run, { kind: "once", preset, note, amount: amount!, on: when! }, who.actorId)
        : await addEntry(run, { kind: "recurring", preset, note, amount: amount!, everyMonths: how === "yearly" ? 12 : 1, since: when! }, who.actorId);
    if (!id) back("date");
    revalidatePath(here);
    redirect(`${here}?saved=1#list`);
  }

  async function cash(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { parseAmount } = await import("@/lib/kits/metrics/costs");
    const { run } = await import("@/lib/db/run");
    const { addEntry } = await import("@/lib/domain/owner/costs");
    const amount = parseAmount(String(form.get("amount") ?? ""));
    const when = day(form.get("on"));
    if (amount === null) redirect(`${here}?error=amount#cash`);
    if (!when || !(await addEntry(run, { kind: "cash", amount: amount!, on: when }, who.actorId))) redirect(`${here}?error=date#cash`);
    revalidatePath(here);
    redirect(`${here}?saved=1#cash`);
  }

  async function team(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { addEntry } = await import("@/lib/domain/owner/costs");
    const fte = Number(String(form.get("fte") ?? "").trim().replace(",", "."));
    const when = day(form.get("on"));
    if (!when) redirect(`${here}?error=date#team`);
    if (!Number.isFinite(fte) || !(await addEntry(run, { kind: "team", fte, on: when! }, who.actorId))) redirect(`${here}?error=team#team`);
    revalidatePath(here);
    redirect(`${here}?saved=1#team`);
  }

  async function loan(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { parseAmount } = await import("@/lib/kits/metrics/costs");
    const { run } = await import("@/lib/db/run");
    const { addEntry } = await import("@/lib/domain/owner/costs");
    // An empty optional field is "not in the agreement"; anything typed must read as a number.
    let bad = false;
    const money = (name: string) => {
      const text = String(form.get(name) ?? "").trim();
      if (!text) return undefined;
      const v = text === "0" ? 0 : parseAmount(text);
      if (v === null) bad = true;
      return v ?? undefined;
    };
    const plain = (name: string) => {
      const text = String(form.get(name) ?? "").trim().replace(",", ".");
      if (!text) return undefined;
      const v = Number(text);
      if (!Number.isFinite(v)) bad = true;
      return Number.isFinite(v) ? v : undefined;
    };
    const balance = money("balance");
    // The reporting duty: both fields or neither (`addEntry` refuses half of one).
    const every = String(form.get("reportEvery") ?? "");
    const reportEveryMonths = every ? (Number(every) as 1 | 3 | 6 | 12) : undefined;
    const reportDays = plain("reportDays");
    const detail = { service: money("service"), rate: plain("rate"), minCash: money("minCash"), minRunwayMonths: plain("minRunway"), minMrr: money("minMrr"), reportEveryMonths, reportDays };
    const when = day(form.get("on"));
    if (!when) redirect(`${here}?error=date#loan`);
    if (bad || balance === undefined || !(await addEntry(run, { kind: "loan", lender: String(form.get("lender") ?? ""), balance, on: when!, detail }, who.actorId))) redirect(`${here}?error=loan#loan`);
    revalidatePath(here);
    redirect(`${here}?saved=1#loan`);
  }

  async function change(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { removeEntry, stopEntry } = await import("@/lib/domain/owner/costs");
    const id = String(form.get("id") ?? "");
    if (form.get("do") === "stop") await stopEntry(run, id);
    if (form.get("do") === "remove") await removeEntry(run, id);
    revalidatePath(here);
    redirect(`${here}#list`);
  }

  return (
    <Frame locale={locale} current="money" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { costFacts, entries } = await import("@/lib/domain/owner/costs");
        const { COST_PRESETS, missingCosts } = await import("@/lib/kits/metrics/costs");
        const { LABELS } = await import("@/lib/kits/metrics/compute");
        const { formatValue } = await import("@/lib/kits/metrics/format");
        const { costWords, metricsWords } = await import("@/lib/i18n/dictionaries/metrics");
        const { wordsLocale } = await import("@/lib/i18n/dictionaries/operator");
        const lang = wordsLocale(locale);
        const w = costWords(lang);
        const { deadlineWords } = await import("@/lib/i18n/dictionaries/portal-deadlines");
        const dw = deadlineWords(locale);
        const labels = metricsWords(lang, []).labels as Partial<Record<keyof typeof LABELS, string>>;
        const { LOCALE_TAGS } = await import("@/lib/i18n/locales");
        const { formatDate } = await import("@/lib/i18n/dates");
        const numberLocale = LOCALE_TAGS[locale];
        const chf = (rappen: number) => formatValue(rappen, "money", "CHF", numberLocale);
        const date = (d: Date) => formatDate(d.toISOString(), locale, "short");
        const now = new Date();
        const list = await entries(run).catch(() => null);
        if (!list) return <p role="status" className="text-sm text-fg-secondary">{w.errors.date}</p>;
        const missing = missingCosts(costFacts(list, now), now);
        const presetOf = (key: string) => COST_PRESETS.find((p) => p.key === key);
        const named = (key: string) => w.presets[key] ?? { label: presetOf(key)?.label ?? key, hint: presetOf(key)?.hint ?? "" };
        const presetKeyOf = (category: string | null) => COST_PRESETS.find((p) => p.category === category)?.key ?? "other";
        const chosen = presetOf(query.preset ?? "");
        const usually = chosen?.usually ?? "monthly";
        const running = list
          .filter((e) => e.kind === "recurring" && (!e.endsAt || e.endsAt > now) && e.startsAt <= now)
          .reduce((sum, e) => sum + e.amount / (e.everyMonths ?? 1), 0);
        const today = now.toISOString().slice(0, 10);
        const firstOfMonth = `${today.slice(0, 7)}-01`;
        const error = query.error && ERRORS.has(query.error) ? w.errors[query.error as keyof typeof w.errors] : null;
        const missingLink: Record<string, string> = { cash: "#cash", "cash-stale": "#cash", hosting: "?preset=hosting#add", marketing: "?preset=marketing#add" };
        return (
          <div className="grid max-w-measure gap-10">
            <p className="m-0">
              <Link href={`/${locale}/manage/money/metrics`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {w.back}
              </Link>
            </p>
            <header>
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{w.lead}</p>
              {query.saved ? (
                <p role="status" className="mb-0 mt-3 font-medium text-fg-primary">
                  ✓ {w.saved}
                </p>
              ) : null}
              {error ? (
                <p role="alert" className="mb-0 mt-3 font-medium text-danger">
                  {error}
                </p>
              ) : null}
            </header>

            {missing.length ? (
              <section aria-labelledby="missing">
                <h3 id="missing" className="m-0 text-base font-semibold text-fg-primary">
                  {w.missingTitle}
                </h3>
                <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {missing.map((m) => (
                    <li key={m.need}>
                      <a href={missingLink[m.need]} className="block py-3 hover:text-accent">
                        <span className="font-medium text-fg-primary">{w.missing[m.need](m.daysOld)} →</span>
                        <span className="block text-sm text-fg-secondary">
                          {w.unlocks} {m.unlocks.map((id) => labels[id as keyof typeof LABELS] ?? LABELS[id as keyof typeof LABELS]).join(", ")}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section id="cash" aria-labelledby="cash-title">
              <h3 id="cash-title" className="m-0 text-base font-semibold text-fg-primary">
                {w.cashTitle}
              </h3>
              <form action={cash} className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                <label className="block text-sm text-fg-secondary">
                  {w.cashLabel}
                  <input name="amount" inputMode="decimal" autoComplete="off" required className={FIELD} placeholder="25'000" />
                </label>
                <label className="block text-sm text-fg-secondary">
                  {w.cashOn}
                  <input name="on" type="date" defaultValue={today} max={today} required className={FIELD} />
                </label>
                <button className={PRIMARY}>{w.save}</button>
              </form>
            </section>

            <section id="team" aria-labelledby="team-title">
              <h3 id="team-title" className="m-0 text-base font-semibold text-fg-primary">
                {w.teamTitle}
              </h3>
              <p className="mb-0 mt-1 text-sm text-fg-secondary">{w.teamLead}</p>
              <form action={team} className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                <label className="block text-sm text-fg-secondary">
                  {w.teamLabel}
                  <input name="fte" inputMode="decimal" autoComplete="off" required className={FIELD} placeholder="1.5" />
                </label>
                <label className="block text-sm text-fg-secondary">
                  {w.cashOn}
                  <input name="on" type="date" defaultValue={today} max={today} required className={FIELD} />
                </label>
                <button className={PRIMARY}>{w.save}</button>
              </form>
            </section>

            <section id="add" aria-labelledby="add-title">
              <h3 id="add-title" className="m-0 text-base font-semibold text-fg-primary">
                {w.addTitle}
              </h3>
              <form action={add} className="mt-3 grid gap-5">
                <FillFromText form="cost" words={fillWords(locale)} />
                <fieldset className="m-0 grid gap-2 border-0 p-0">
                  <legend className="mb-1 text-sm text-fg-secondary">{w.what}</legend>
                  {COST_PRESETS.map((p) => (
                    <label key={p.key} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-control border border-border-subtle px-3 py-2 has-[:checked]:border-fg-primary">
                      <input type="radio" name="preset" value={p.key} defaultChecked={chosen?.key === p.key} className="mt-1" required />
                      <span>
                        <span className="block font-medium text-fg-primary">{named(p.key).label}</span>
                        <span className="block text-sm text-fg-secondary">{named(p.key).hint}</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
                <label className="block text-sm text-fg-secondary">
                  {w.amount}
                  <input name="amount" inputMode="decimal" autoComplete="off" required className={FIELD} placeholder="20" aria-describedby="amount-hint" />
                  <span id="amount-hint" className="mt-1 block text-xs">
                    {w.amountHint}
                  </span>
                </label>
                <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
                  <legend className="mb-1 text-sm text-fg-secondary">{w.how}</legend>
                  {(["monthly", "yearly", "once"] as const).map((h) => (
                    <label key={h} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-border-subtle px-3 has-[:checked]:border-fg-primary">
                      <input type="radio" name="how" value={h} defaultChecked={usually === h} />
                      {w[h]}
                    </label>
                  ))}
                </fieldset>
                <label className="block text-sm text-fg-secondary">
                  {w.from}
                  <input name="on" type="date" defaultValue={usually === "once" ? today : firstOfMonth} max={today} required className={FIELD} />
                </label>
                <label className="block text-sm text-fg-secondary">
                  {w.note}
                  <input name="note" maxLength={120} autoComplete="off" className={FIELD} placeholder={w.notePlaceholder} />
                </label>
                <div>
                  <button className={PRIMARY}>{w.save}</button>
                </div>
              </form>
            </section>

            <section id="loan" aria-labelledby="loan-title">
              <h3 id="loan-title" className="m-0 text-base font-semibold text-fg-primary">
                {w.loanTitle}
              </h3>
              <p className="mb-0 mt-1 text-sm text-fg-secondary">{w.loanLead}</p>
              <form action={loan} className="mt-3 grid gap-4">
                <FillFromText form="loan" words={fillWords(locale)} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm text-fg-secondary">
                    {w.lender}
                    <input name="lender" maxLength={80} autoComplete="off" required className={FIELD} />
                  </label>
                  <label className="block text-sm text-fg-secondary">
                    {w.balance}
                    <input name="balance" inputMode="decimal" autoComplete="off" required className={FIELD} placeholder="250'000" />
                  </label>
                  <label className="block text-sm text-fg-secondary">
                    {w.service} <span className="text-xs">({w.optional})</span>
                    <input name="service" inputMode="decimal" autoComplete="off" className={FIELD} />
                  </label>
                  <label className="block text-sm text-fg-secondary">
                    {w.rate} <span className="text-xs">({w.optional})</span>
                    <input name="rate" inputMode="decimal" autoComplete="off" className={FIELD} />
                  </label>
                </div>
                <fieldset className="m-0 grid gap-3 rounded-control border border-border-subtle p-4">
                  <legend className="px-1 text-sm font-medium text-fg-primary">{w.covenants}</legend>
                  <p className="m-0 text-xs text-fg-secondary">{w.covenantsLead}</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block text-sm text-fg-secondary">
                      {w.minCash}
                      <input name="minCash" inputMode="decimal" autoComplete="off" className={FIELD} />
                    </label>
                    <label className="block text-sm text-fg-secondary">
                      {w.minRunway}
                      <input name="minRunway" inputMode="decimal" autoComplete="off" className={FIELD} />
                    </label>
                    <label className="block text-sm text-fg-secondary">
                      {w.minMrr}
                      <input name="minMrr" inputMode="decimal" autoComplete="off" className={FIELD} />
                    </label>
                  </div>
                </fieldset>
                <fieldset className="m-0 grid gap-3 rounded-control border border-border-subtle p-4">
                  <legend className="px-1 text-sm font-medium text-fg-primary">{dw.loanDutyTitle}</legend>
                  <p className="m-0 text-xs text-fg-secondary">{dw.loanDutyLead}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block text-sm text-fg-secondary">
                      {dw.loanEvery}
                      <select name="reportEvery" defaultValue="" className={FIELD}>
                        <option value="">–</option>
                        {([1, 3, 6, 12] as const).map((m) => (
                          <option key={m} value={m}>
                            {dw.repeats[m]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-sm text-fg-secondary">
                      {dw.loanDays}
                      <input name="reportDays" inputMode="numeric" autoComplete="off" className={FIELD} />
                    </label>
                  </div>
                </fieldset>
                <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <label className="block text-sm text-fg-secondary">
                    {w.cashOn}
                    <input name="on" type="date" defaultValue={today} max={today} required className={FIELD} />
                  </label>
                  <button className={PRIMARY}>{w.save}</button>
                </div>
              </form>
            </section>

            <section id="list" aria-labelledby="list-title">
              <h3 id="list-title" className="m-0 text-base font-semibold text-fg-primary">
                {w.listTitle}
              </h3>
              {running > 0 ? <p className="mb-0 mt-2 text-sm text-fg-secondary">{w.running(chf(running))}</p> : null}
              {list.length === 0 ? (
                <p className="mb-0 mt-3 text-fg-secondary">{w.none}</p>
              ) : (
                <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {list.map((e) => {
                    const ended = e.endsAt && e.endsAt <= now;
                    const what = e.kind === "cash" ? w.cash : e.kind === "team" ? w.team : e.kind === "loan" ? `${w.loan}: ${e.note}` : e.note || named(presetKeyOf(e.category)).label;
                    const how =
                      e.kind === "cash" || e.kind === "team" || e.kind === "loan"
                        ? w.on(date(e.startsAt))
                        : e.kind === "once"
                          ? w.on(date(e.startsAt))
                          : `${e.everyMonths === 12 ? w.perYear : w.perMonth}, ${w.since(date(e.startsAt))}${e.endsAt ? `, ${w.until(date(e.endsAt))}` : ""}`;
                    return (
                      <li key={e.id} className={`flex flex-wrap items-center justify-between gap-3 py-3 ${ended ? "opacity-60" : ""}`}>
                        <span>
                          <span className="block font-medium text-fg-primary">
                            {what} · {e.kind === "team" ? w.fte(formatValue(e.amount / 100, "count", "CHF", numberLocale)) : chf(e.amount)}
                          </span>
                          <span className="block text-sm text-fg-secondary">
                            {(e.kind === "recurring" || e.kind === "once") && e.note ? `${named(presetKeyOf(e.category)).label} · ` : ""}
                            {how}
                          </span>
                        </span>
                        <form action={change} className="flex gap-2">
                          <input type="hidden" name="id" value={e.id} />
                          {e.kind === "recurring" && !e.endsAt ? (
                            <button name="do" value="stop" className={BUTTON}>
                              {w.stop}
                            </button>
                          ) : null}
                          <button name="do" value="remove" className={BUTTON}>
                            {w.remove}
                          </button>
                        </form>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        );
      }}
    </Frame>
  );
}
