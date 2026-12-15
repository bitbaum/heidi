import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { BUTTON, Frame, PRIMARY } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const FIELD = "mt-1 block min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";

/**
 * Plan against actual (`lib/kits/metrics/plan.ts`): the owner enters a
 * monthly plan once; every complete month of the report is compared with it.
 * The same table goes into the pack. Works without JavaScript. Admins only.
 */
export default async function Plan({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const here = `/${locale}/manage/money/plan`;

  async function admin() {
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    return who && who.role === "admin" ? who : null;
  }

  async function add(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { parseAmount } = await import("@/lib/kits/metrics/costs");
    const { run } = await import("@/lib/db/run");
    const { addPlanLine } = await import("@/lib/domain/owner/plan");
    // A planned loss is typed with a minus; the amount itself is read as people type it.
    const typed = String(form.get("amount") ?? "").trim();
    const negative = /^[-−–]/.test(typed);
    const digits = typed.replace(/^[-−–]\s*/, "");
    const amount = /^0+([.,]0+)?$/.test(digits) ? 0 : parseAmount(digits);
    const month = (name: string) => String(form.get(name) ?? "").trim().slice(0, 7);
    const id =
      amount === null
        ? null
        : await addPlanLine(run, { figure: String(form.get("figure") ?? ""), amount: negative ? -amount : amount, from: month("from"), until: month("until") || null }, who.actorId);
    if (!id) redirect(`${here}?error=1#add`);
    revalidatePath(here);
    redirect(`${here}?saved=1`);
  }

  async function remove(form: FormData) {
    "use server";
    const who = await admin();
    if (!who) return;
    const { run } = await import("@/lib/db/run");
    const { removePlanLine } = await import("@/lib/domain/owner/plan");
    await removePlanLine(run, String(form.get("id") ?? ""));
    revalidatePath(here);
    redirect(here);
  }

  return (
    <Frame locale={locale} current="money" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { heidiFacts } = await import("@/lib/domain/owner/metrics-source");
        const { planLines } = await import("@/lib/domain/owner/plan");
        const { computeReport } = await import("@/lib/kits/metrics/compute");
        const { planAgainstActual, PLAN_FIGURES } = await import("@/lib/kits/metrics/plan");
        const { PlanTable } = await import("@/lib/kits/metrics/plan-view");
        const { formatValue } = await import("@/lib/kits/metrics/format");
        const { metricsWords } = await import("@/lib/i18n/dictionaries/metrics");
        const { wordsLocale } = await import("@/lib/i18n/dictionaries/operator");
        const { planWords } = await import("@/lib/i18n/dictionaries/portal-plan");
        const { monthNamer } = await import("@/lib/i18n/dictionaries/portal");
        const w = planWords(locale);
        const tag = LOCALE_TAGS[locale];
        const now = new Date();
        const [facts, lines] = await Promise.all([heidiFacts(run, now).catch(() => null), planLines(run).catch(() => null)]);
        if (!facts || !lines) return <p role="status" className="text-sm text-fg-secondary">{operatorWords(locale).money.unreadable}</p>;
        const report = computeReport(facts, now, 12);
        const plan = planAgainstActual(report, lines);
        const monthName = monthNamer(locale);
        const words = { ...metricsWords(wordsLocale(locale), []).words, monthName };
        const thisMonth = now.toISOString().slice(0, 7);
        return (
          <div lang={tag} className="grid max-w-measure gap-10">
            <p className="m-0">
              <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {operatorWords(locale).screens.money}
              </Link>
            </p>
            <header>
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.kit.title}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{w.lead}</p>
              {query.saved ? <p role="status" className="mb-0 mt-3 font-medium text-fg-primary">✓ {w.saved}</p> : null}
              {query.error ? <p role="alert" className="mb-0 mt-3 font-medium text-danger">{w.error}</p> : null}
            </header>

            {lines.length ? <PlanTable plan={plan} currency={report.currency} locale={tag} p={w.kit} words={words} /> : <p className="m-0 text-fg-secondary">{w.none}</p>}

            <section id="add" aria-labelledby="add-title">
              <h3 id="add-title" className="m-0 text-base font-semibold text-fg-primary">{w.addTitle}</h3>
              <form action={add} className="mt-3 grid gap-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm text-fg-secondary">
                    {w.figure}
                    <select name="figure" defaultValue="revenue" className={FIELD}>
                      {PLAN_FIGURES.map((f) => (
                        <option key={f} value={f}>{w.kit.figures[f]}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm text-fg-secondary">
                    {w.amount}
                    <input name="amount" inputMode="decimal" autoComplete="off" required className={FIELD} placeholder="2'000" aria-describedby="plan-amount-hint" />
                    <span id="plan-amount-hint" className="mt-1 block text-xs">{w.amountHint}</span>
                  </label>
                  <label className="block text-sm text-fg-secondary">
                    {w.from}
                    <input name="from" type="month" defaultValue={thisMonth} required pattern="\d{4}-\d{2}" placeholder="2027-01" className={FIELD} />
                  </label>
                  <label className="block text-sm text-fg-secondary">
                    {w.until} <span className="text-xs">({w.optional})</span>
                    <input name="until" type="month" pattern="\d{4}-\d{2}" placeholder="2027-12" className={FIELD} />
                  </label>
                </div>
                <div>
                  <button className={PRIMARY}>{w.save}</button>
                </div>
              </form>
            </section>

            {lines.length ? (
              <section aria-labelledby="lines-title">
                <h3 id="lines-title" className="m-0 text-base font-semibold text-fg-primary">{w.linesTitle}</h3>
                <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {lines.map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <span className="min-w-0">
                        <span className="block font-medium text-fg-primary">
                          {w.kit.figures[l.figure]} · {w.perMonth(formatValue(l.amount, "money", report.currency, tag))}
                        </span>
                        <span className="block text-sm text-fg-secondary">{w.span(monthName(l.from), l.until ? monthName(l.until) : null)}</span>
                      </span>
                      <form action={remove}>
                        <input type="hidden" name="id" value={l.id} />
                        <button className={BUTTON}>{w.remove}</button>
                      </form>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        );
      }}
    </Frame>
  );
}
