import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { TextField } from "../../../_components/shared/text-field";
import { BUTTON, Frame, PRIMARY } from "../../frame";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const FIELD = "mt-1 block min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
const BLANK_BUDGET = 3;
const BLANK_FUNDERS = 2;

/** Francs as typed ("1'200.50", "1200,5") to rappen; null when not a number. */
function rappen(text: unknown): number | null {
  const t = String(text ?? "").replace(/['’\s]/g, "").replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}
const francs = (minor: number) => (minor / 100).toFixed(2);

/**
 * The foundation final report (`lib/kits/foundation`): one per funded project,
 * in the Ernst Göhner Stiftung's form. The owner writes; the statistics are
 * taken from the board on request, each with its status; the check names
 * what the form still asks for; the print view is the document. Its due day
 * (six months after the project's end) appears in the deadline calendar.
 * Admins only (`Frame`).
 */
export default async function Foundation({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ id?: string; view?: string; saved?: string; new?: string }>;
}) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const here = `/${locale}/manage/money/foundation`;

  async function save(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (!who || who.role !== "admin") return;
    const { run } = await import("@/lib/db/run");
    const { foundationReports, saveFoundationReport } = await import("@/lib/domain/owner/foundation");
    const id = String(form.get("id") ?? "") || undefined;
    const before = id ? (await foundationReports(run)).find((r) => r.id === id)?.report : undefined;
    const get = (k: string) => String(form.get(k) ?? "");
    const rows = (prefix: string) => [...new Set([...form.keys()].filter((k) => k.startsWith(`${prefix}.`)).map((k) => Number(k.split(".")[1])))].sort((a, b) => a - b);
    const addressee = get("addressee");
    let reach = before?.reach ?? [];
    let reachAsOf = before?.reachAsOf;
    if (form.get("how") === "reach") {
      const { heidiFacts } = await import("@/lib/domain/owner/metrics-source");
      const { readout } = await import("@bitbaum/adminkit/metrics");
      const { lensOf } = await import("@bitbaum/adminkit/metrics");
      const { formatValue } = await import("@bitbaum/adminkit/metrics");
      const now = new Date();
      const facts = await heidiFacts(run, now).catch(() => null);
      if (facts) {
        const read = readout(facts, now, 12);
        reach = lensOf("grantor")
          .headline.map((m) => read.readings[m])
          .filter((r) => r !== undefined)
          .map((r) => ({
            label: r.metric.label,
            value: r.metric.value === null ? "" : formatValue(r.metric.value, r.metric.unit, "CHF", locale),
            status: r.status,
            ...(r.metric.why ? { why: r.metric.why } : {}),
          }));
        reachAsOf = now.toISOString().slice(0, 10);
      }
    }
    const raw = {
      funder: before?.funder,
      projectNumber: get("projectNumber"),
      title: get("title"),
      from: get("from"),
      until: get("until"),
      holder: { name: get("holder.name"), address: get("holder.address"), contact: get("holder.contact"), partners: get("holder.partners") },
      description: Object.fromEntries(["course", "goals", "difficulties", "successes", "statistics", "sustainability", "continuation"].map((k) => [k, get(`description.${k}`)])),
      reach,
      reachAsOf,
      media: rows("media").map((i) => ({ title: get(`media.${i}.title`).trim(), url: get(`media.${i}.url`).trim() })),
      budget: rows("budget")
        .map((i) => ({ line: get(`budget.${i}.line`).trim(), budget: rappen(form.get(`budget.${i}.budget`)) ?? 0, actual: rappen(form.get(`budget.${i}.actual`)) ?? 0, comment: get(`budget.${i}.comment`).trim() }))
        .filter((l) => l.line),
      funders: rows("funder")
        .map((i) => ({ name: get(`funder.${i}.name`).trim(), amount: rappen(form.get(`funder.${i}.amount`)) ?? 0, confirmed: form.get(`funder.${i}.confirmed`) === "on", addressee: addressee === String(i) }))
        .filter((f) => f.name),
      surplus: get("surplus"),
    };
    const saved = await saveFoundationReport(run, raw, who.actorId, id);
    revalidatePath(here);
    redirect(`${here}?id=${saved}&saved=1`);
  }

  async function remove(form: FormData) {
    "use server";
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    if (!who || who.role !== "admin") return;
    const { run } = await import("@/lib/db/run");
    const { removeFoundationReport } = await import("@/lib/domain/owner/foundation");
    await removeFoundationReport(run, String(form.get("id") ?? ""));
    revalidatePath(here);
    redirect(here);
  }

  return (
    <Frame locale={locale} sub current="money" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { foundationReports } = await import("@/lib/domain/owner/foundation");
        const { checkReport, descriptionWords, dueDay, emptyReport, totals, DESCRIPTION_PARTS } = await import("@/lib/kits/foundation/report");
        const { FinalReportView } = await import("@/lib/kits/foundation/report-view");
        const { GOEHNER } = await import("@/lib/kits/foundation/goehner");
        const { foundationWords } = await import("@/lib/i18n/dictionaries/portal-foundation");
        const { formatAmount } = await import("@bitbaum/adminkit/metrics");
        const { formatDate } = await import("@/lib/i18n/dates");
        const w = foundationWords(locale);
        const micT = getDictionary(locale).chat;
        const tag = LOCALE_TAGS[locale];
        const day = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? formatDate(iso, locale, "short") : iso);
        const money = (m: number) => formatAmount(m, locale, 2);
        const list = await foundationReports(run).catch(() => null);
        if (!list) return <p role="status" className="text-sm text-fg-secondary">{operatorWords(locale).money.unreadable}</p>;
        const open = query.id ? list.find((r) => r.id === query.id) : undefined;
        const r = open?.report ?? (query.new ? emptyReport() : undefined);
        const back = (
          <p className="m-0 max-md:hidden">
            <Link href={`/${locale}/manage/money`} prefetch={false} className="text-sm text-link underline underline-offset-4">
              ← {operatorWords(locale).screens.money}
            </Link>
          </p>
        );

        if (open && query.view === "print") {
          return (
            <div lang={tag} className="grid gap-4">
              <p className="m-0 text-sm text-fg-secondary print:hidden max-md:hidden">
                <Link href={`${here}?id=${open.id}`} prefetch={false} className="text-link underline underline-offset-4">
                  ← {w.edit}
                </Link>{" "}
                · {w.printHint}
              </p>
              <FinalReportView report={open.report} words={w.kit} money={money} day={day} />
            </div>
          );
        }

        const issues = r ? checkReport(r) : [];
        const field = (k: string) => {
          const [group, key] = k.split(".") as [string, string | undefined];
          if (group === "description" && key) return w.kit.parts[key as keyof typeof w.kit.parts];
          if (group === "holder") return key === "name" ? `${w.kit.holder}: ${w.name}` : key === "address" ? `${w.kit.holder}: ${w.address}` : `${w.kit.holder}: ${w.kit.contact}`;
          return { projectNumber: w.kit.projectNumber, title: w.kit.finalReport, start: w.from, end: w.until, budget: w.kit.accountsTitle, funders: w.kit.fundingTitle }[k] ?? k;
        };
        const issueText = (i: ReturnType<typeof checkReport>[number]) =>
          i.kind === "missing"
            ? w.missing(field(i.field))
            : i.kind === "too-many-media"
              ? w.tooManyMedia(i.count)
              : i.kind === "variance-uncommented"
                ? w.varianceUncommented(i.line, money(i.variance))
                : i.kind === "addressee-missing"
                  ? w.addresseeMissing
                  : w.surplusUnexplained(money(i.balance));

        return (
          <div lang={tag} className="grid max-w-measure gap-10">
            {back}
            <header>
              <h2 className="m-0 font-heading text-2xl font-semibold text-fg-primary">{w.link}</h2>
              <p className="mb-0 mt-2 leading-relaxed text-fg-secondary">{w.lead}</p>
              <p className="mb-0 mt-2 text-sm">
                <a href={GOEHNER.source} rel="noopener noreferrer" className="text-link underline underline-offset-4">
                  {w.formSource}
                </a>{" "}
                <span className="text-fg-secondary">({GOEHNER.version})</span>
              </p>
            </header>

            <section aria-labelledby="reports-title">
              <h3 id="reports-title" className="sr-only">{w.link}</h3>
              {list.length ? (
                <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {list.map(({ id, report }) => {
                    const due = dueDay(report);
                    return (
                      <li key={id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <Link href={`${here}?id=${id}`} prefetch={false} aria-current={id === query.id ? "page" : undefined} className="min-w-0 hover:text-accent">
                          <span className="block font-medium text-fg-primary">{report.title || report.funder}</span>
                          <span className="block text-sm text-fg-secondary">
                            {report.funder}
                            {due ? ` · ${w.dueOn(day(due))}` : ""}
                          </span>
                        </Link>
                        <Link href={`${here}?id=${id}&view=print`} prefetch={false} className={BUTTON}>
                          {w.print}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="m-0 text-sm text-fg-secondary">{w.none}</p>
              )}
              {r ? null : (
                <p className="mb-0 mt-4">
                  <Link href={`${here}?new=1`} prefetch={false} className={PRIMARY}>
                    {w.newReport}
                  </Link>
                </p>
              )}
            </section>

            {r ? (
              <>
                <section aria-labelledby="check-title" className="rounded border border-border-strong p-4">
                  <h3 id="check-title" className="m-0 text-base font-semibold text-fg-primary">{w.checkTitle}</h3>
                  {query.saved ? <p role="status" className="mb-0 mt-2 text-sm font-medium text-fg-primary">✓ {w.saved}</p> : null}
                  {issues.length ? (
                    <ul className="mb-0 mt-2 pl-5 text-sm text-fg-primary">
                      {issues.map((i, n) => (
                        <li key={n}>{issueText(i)}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mb-0 mt-2 text-sm text-fg-primary">✓ {w.complete}</p>
                  )}
                  <p className="mb-0 mt-2 text-xs text-fg-secondary">{w.words(descriptionWords(r))}</p>
                </section>

                <form action={save} className="grid gap-8">
                  <input type="hidden" name="id" value={open?.id ?? ""} />
                  <fieldset className="m-0 grid gap-4 border-0 p-0 sm:grid-cols-2">
                    <legend className="mb-2 text-base font-semibold text-fg-primary">{w.kit.finalReport} · {r.funder}</legend>
                    <div className="sm:col-span-2">
                      <label htmlFor="fr-title" className="block text-sm text-fg-secondary">{w.kit.finalReport}</label>
                      <TextField id="fr-title" name="title" multiline={false} maxLength={200} defaultValue={r.title} micT={micT} locale={locale} className="mt-1" />
                    </div>
                    <div>
                      <label htmlFor="fr-number" className="block text-sm text-fg-secondary">{w.kit.projectNumber}</label>
                      <TextField id="fr-number" name="projectNumber" multiline={false} maxLength={60} defaultValue={r.projectNumber} micT={micT} locale={locale} className="mt-1" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block text-sm text-fg-secondary">
                        {w.from}
                        <input name="from" type="date" defaultValue={r.from} className={FIELD} />
                      </label>
                      <label className="block text-sm text-fg-secondary">
                        {w.until}
                        <input name="until" type="date" defaultValue={r.until} className={FIELD} />
                      </label>
                    </div>
                  </fieldset>

                  <fieldset className="m-0 grid gap-4 border-0 p-0 sm:grid-cols-2">
                    <legend className="mb-2 text-base font-semibold text-fg-primary">{w.kit.holder}</legend>
                    {(
                      [
                        ["name", w.name, 200],
                        ["contact", w.kit.contact, 200],
                        ["address", w.address, 400],
                        ["partners", w.kit.partners, 600],
                      ] as const
                    ).map(([k, label, max]) => (
                      <div key={k}>
                        <label htmlFor={`fr-holder-${k}`} className="block text-sm text-fg-secondary">{label}</label>
                        <TextField id={`fr-holder-${k}`} name={`holder.${k}`} multiline={false} maxLength={max} defaultValue={r.holder[k]} micT={micT} locale={locale} className="mt-1" />
                      </div>
                    ))}
                  </fieldset>

                  <fieldset className="m-0 grid gap-4 border-0 p-0">
                    <legend className="mb-2 text-base font-semibold text-fg-primary">{w.kit.descriptionTitle}</legend>
                    {DESCRIPTION_PARTS.map((k) => (
                      <div key={k}>
                        <label htmlFor={`fr-desc-${k}`} className="block text-sm text-fg-secondary">{w.kit.parts[k]}</label>
                        <TextField id={`fr-desc-${k}`} name={`description.${k}`} rows={k === "course" || k === "goals" ? 5 : 3} maxLength={6000} defaultValue={r.description[k]} micT={micT} locale={locale} className="mt-1" />
                        {k === "statistics" ? (
                          <div className="mt-2 grid gap-2">
                            <p className="m-0 text-xs text-fg-secondary">{w.reachLead}</p>
                            {r.reach.length ? (
                              <ul className="m-0 list-none p-0 text-sm">
                                {r.reach.map((f) => (
                                  <li key={f.label} className="flex flex-wrap justify-between gap-2 border-b border-border-subtle py-1">
                                    <span className="text-fg-primary">{f.label}</span>
                                    <span className="tabular-nums text-fg-primary">
                                      {f.status === "measured" || f.status === "few" ? f.value : "–"} <span className="text-xs text-fg-secondary">({w.kit.status[f.status]})</span>
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                            {r.reachAsOf ? <p className="m-0 text-xs text-fg-secondary">{w.kit.reachAsOf(day(r.reachAsOf))}</p> : null}
                            <div>
                              <button name="how" value="reach" className={BUTTON}>{w.reachTake}</button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </fieldset>

                  <fieldset className="m-0 grid gap-3 border-0 p-0">
                    <legend className="mb-1 text-base font-semibold text-fg-primary">{w.mediaTitle}</legend>
                    <p className="m-0 text-xs text-fg-secondary">{w.mediaHint}</p>
                    {Array.from({ length: Math.max(GOEHNER.maxMedia, r.media.length) }, (_, i) => (
                      <div key={i} className="grid gap-2 sm:grid-cols-2">
                        <TextField id={`fr-media-${i}`} name={`media.${i}.title`} multiline={false} maxLength={200} defaultValue={r.media[i]?.title ?? ""} ariaLabel={`${w.mediaTitleField} ${i + 1}`} micT={micT} locale={locale} />
                        <input name={`media.${i}.url`} type="url" inputMode="url" defaultValue={r.media[i]?.url ?? ""} aria-label={`${w.link2} ${i + 1}`} placeholder="https://" className={FIELD.replace("mt-1 ", "")} />
                      </div>
                    ))}
                  </fieldset>

                  <fieldset className="m-0 grid gap-3 border-0 p-0">
                    <legend className="mb-1 text-base font-semibold text-fg-primary">
                      {w.kit.accountsTitle} ({r.currency})
                    </legend>
                    <p className="m-0 text-xs text-fg-secondary">{w.budgetHint}</p>
                    {[...r.budget, ...Array.from({ length: BLANK_BUDGET }, () => undefined)].map((l, i) => (
                      <div key={i} className="grid gap-2 border-b border-border-subtle pb-3 sm:grid-cols-[2fr_1fr_1fr]">
                        <TextField id={`fr-budget-${i}`} name={`budget.${i}.line`} multiline={false} maxLength={120} defaultValue={l?.line ?? ""} ariaLabel={`${w.kit.line} ${i + 1}`} micT={micT} locale={locale} />
                        <input name={`budget.${i}.budget`} inputMode="decimal" defaultValue={l ? francs(l.budget) : ""} aria-label={`${w.kit.budget} ${i + 1}`} placeholder={w.kit.budget} className={FIELD.replace("mt-1 ", "")} />
                        <input name={`budget.${i}.actual`} inputMode="decimal" defaultValue={l ? francs(l.actual) : ""} aria-label={`${w.kit.actual} ${i + 1}`} placeholder={w.kit.actual} className={FIELD.replace("mt-1 ", "")} />
                        <div className="sm:col-span-3">
                          <TextField id={`fr-budget-${i}-comment`} name={`budget.${i}.comment`} multiline={false} maxLength={600} defaultValue={l?.comment ?? ""} ariaLabel={`${w.kit.comment} ${i + 1}`} placeholder={w.kit.comment} micT={micT} locale={locale} />
                        </div>
                      </div>
                    ))}
                    {r.budget.length ? (
                      <p className="m-0 text-sm text-fg-primary">
                        {w.kit.total}: {w.kit.budget} {money(totals(r).budget)} · {w.kit.actual} {money(totals(r).actual)} · {w.kit.variance} {money(totals(r).variance)}
                      </p>
                    ) : null}
                  </fieldset>

                  <fieldset className="m-0 grid gap-3 border-0 p-0">
                    <legend className="mb-1 text-base font-semibold text-fg-primary">{w.kit.fundingTitle}</legend>
                    <p className="m-0 text-xs text-fg-secondary">{w.fundersHint}</p>
                    {[...r.funders, ...Array.from({ length: BLANK_FUNDERS }, () => undefined)].map((f, i) => (
                      <div key={i} className="grid items-center gap-2 border-b border-border-subtle pb-3 sm:grid-cols-[2fr_1fr]">
                        <TextField id={`fr-funder-${i}`} name={`funder.${i}.name`} multiline={false} maxLength={120} defaultValue={f?.name ?? (i === 0 && !r.funders.length ? r.funder : "")} ariaLabel={`${w.kit.funder} ${i + 1}`} micT={micT} locale={locale} />
                        <input name={`funder.${i}.amount`} inputMode="decimal" defaultValue={f ? francs(f.amount) : ""} aria-label={`${w.kit.amount} ${i + 1}`} placeholder={w.kit.amount} className={FIELD.replace("mt-1 ", "")} />
                        <div className="flex flex-wrap gap-4 text-sm text-fg-secondary sm:col-span-2">
                          <label className="flex min-h-11 items-center gap-2">
                            <input type="checkbox" name={`funder.${i}.confirmed`} defaultChecked={f?.confirmed ?? false} />
                            {w.kit.confirmed}
                          </label>
                          <label className="flex min-h-11 items-center gap-2">
                            <input type="radio" name="addressee" value={String(i)} defaultChecked={f ? f.addressee === true : i === 0 && !r.funders.length} />
                            {w.addressee}
                          </label>
                        </div>
                      </div>
                    ))}
                    <div>
                      <label htmlFor="fr-surplus" className="block text-sm text-fg-secondary">
                        {w.kit.surplusTitle}: {w.surplusHint}
                      </label>
                      <TextField id="fr-surplus" name="surplus" rows={2} maxLength={1200} defaultValue={r.surplus} micT={micT} locale={locale} className="mt-1" />
                    </div>
                  </fieldset>

                  <div className="flex flex-wrap gap-3">
                    <button name="how" value="save" className={PRIMARY}>{w.save}</button>
                    {open ? (
                      <Link href={`${here}?id=${open.id}&view=print`} prefetch={false} className={BUTTON}>
                        {w.print}
                      </Link>
                    ) : null}
                  </div>
                </form>

                {open ? (
                  <form action={remove}>
                    <input type="hidden" name="id" value={open.id} />
                    <button className={BUTTON}>{w.remove}</button>
                  </form>
                ) : null}
              </>
            ) : null}
          </div>
        );
      }}
    </Frame>
  );
}
