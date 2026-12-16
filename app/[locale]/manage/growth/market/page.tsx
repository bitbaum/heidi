import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { crmWords } from "@/lib/i18n/dictionaries/crm";
import { wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { fillWords } from "@/lib/i18n/dictionaries/portal-fill";
import { FillFromText } from "../../fill-from-text";
import { BUTTON, Frame, PRIMARY } from "../../frame";
import { phoneLabel } from "@/lib/kits/crm/model";
import { ImportForm } from "./import-form";
import { QuickAdd } from "./quick-add";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const FIELD = "mt-1 block min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
const SHOWN = 40;

/**
 * MARKET: every organisation from the lists the owner imported
 * (`lib/kits/crm`), one unit per group because one decision covers its
 * sites, the focus first. Choosing "work on this" is what hands a unit to
 * the outreach on `/manage/growth`. People are added with the source they
 * were found in; nothing here guesses an address. Admins only.
 */
export default async function Market({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ all?: string; segment?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  const lang = wordsLocale(locale);
  const w = crmWords(lang);

  async function admin() {
    const { caller } = await import("@/lib/domain/admin/access");
    const who = await caller();
    return who && who.role === "admin" ? who : null;
  }

  async function status(form: FormData) {
    "use server";
    if (!(await admin())) return;
    const { run } = await import("@/lib/db/run");
    const { setStatus } = await import("@/lib/domain/growth/accounts");
    const next = String(form.get("status") ?? "");
    if (next !== "listed" && next !== "working" && next !== "parked") return;
    await setStatus(run, String(form.get("key") ?? ""), next);
    revalidatePath(`/${locale}/manage/growth/market`);
  }

  async function person(form: FormData) {
    "use server";
    if (!(await admin())) return;
    const { run } = await import("@/lib/db/run");
    const { accountByKey, addContact } = await import("@/lib/domain/growth/accounts");
    const { emailOf, phoneOf, websiteOf } = await import("@/lib/kits/crm/model");
    const key = String(form.get("key") ?? "");
    if (!(await accountByKey(run, key))) return;
    const text = (n: string) => String(form.get(n) ?? "").trim().slice(0, 120);
    const role = text("role");
    const name = text("name");
    const email = emailOf(text("email"));
    const phone = phoneOf(text("phone")) ?? (text("phone") || null);
    if (!role && !name && !email) return;
    const url = websiteOf(String(form.get("source") ?? ""));
    await addContact(run, {
      accountKey: key,
      role,
      ...(name ? { name } : {}),
      ...(email ? { email } : {}),
      ...(phone ? { phone } : {}),
      provenance: [{ source: url ? new URL(url).hostname : "entered by hand", ...(url ? { url } : {}), seen: new Date().toISOString().slice(0, 10) }],
      state: "unverified",
    });
    revalidatePath(`/${locale}/manage/growth/market`);
  }

  return (
    <Frame locale={locale} current="growth" lead="">
      {async () => {
        const { run } = await import("@/lib/db/run");
        const { accountsIn, contactsByAccount } = await import("@/lib/domain/growth/accounts");
        const { market, marketTotals } = await import("@/lib/kits/crm/market");
        const { CRM_SEGMENTS, crmFocus, crmFocusLabel, prospectIdOf } = await import("@/lib/config/growth");
        const segments = CRM_SEGMENTS.map((s) => ({ id: s.id, label: s.name[lang] }));
        const segment = segments.some((s) => s.id === query.segment) ? query.segment : undefined;
        const [everything, people] = await Promise.all([accountsIn(run).catch(() => []), contactsByAccount(run).catch(() => new Map())]);
        // The filter offers only the groups that hold something, with how much.
        const held = segments.map((s) => ({ ...s, count: market(everything.filter((a) => a.segment === s.id)).length })).filter((s) => s.count > 0 || s.id === segment);
        const accounts = segment ? everything.filter((a) => a.segment === segment) : everything;
        const units = market(accounts, crmFocus);
        const totals = marketTotals(units);
        const shown = query.all ? units : units.slice(0, SHOWN);
        const base = `/${locale}/manage/growth`;
        // Swiss grouping (18’713) in German, a comma in English.
        const n = (v: number) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "de" ? "’" : ",");
        const unit = (u: string) => w.units[u] ?? u;
        const Status = ({ k, to, label, primary }: { k: string; to: string; label: string; primary?: boolean }) => (
          <form action={status}>
            <input type="hidden" name="key" value={k} />
            <input type="hidden" name="status" value={to} />
            <button className={primary ? PRIMARY : BUTTON}>{label}</button>
          </form>
        );
        const chip = (on: boolean) =>
          `inline-flex min-h-11 items-center whitespace-nowrap rounded-control border px-4 text-sm font-medium ${on ? "border-fg-primary bg-fg-primary text-surface-page" : "border-border-subtle text-fg-primary hover:border-border-strong"}`;
        return (
          <div className="max-w-measure" data-market>
            <p className="m-0">
              <Link href={base} prefetch={false} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4">
                ← {w.back}
              </Link>
            </p>
            <h2 className="mb-2 mt-2 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
            <p className="m-0 leading-relaxed text-fg-secondary">{w.lead}</p>

            <div className="mt-6">
              <QuickAdd words={w} segments={segments} locale={locale} primary={PRIMARY} button={BUTTON} />
            </div>

            {/* A whole list is the rarer, bigger step: one line until it is wanted. */}
            <details className="group mt-6 border-y border-border-subtle" data-import>
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 text-sm font-medium text-fg-primary [&::-webkit-details-marker]:hidden">
                {w.importMore}
                <span aria-hidden="true" className="text-lg leading-none text-fg-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="pb-6 pt-1">
                <p className="mb-4 mt-0 text-sm leading-relaxed text-fg-secondary">{w.importLead}</p>
                <ImportForm words={w} segments={segments} primary={PRIMARY} button={BUTTON} />
              </div>
            </details>

            <section className="mt-10" aria-labelledby="market-list">
              <h2 id="market-list" className="kicker">
                {w.title}
              </h2>
              {units.length > 0 ? (
                <dl className="m-0 mt-3 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3" data-market-totals>
                  <div className="min-w-0">
                    <dd className="m-0 font-heading text-3xl font-semibold leading-none text-fg-primary">{n(totals.units)}</dd>
                    <dt className="mt-1 text-sm leading-snug text-fg-secondary">{w.stats.units}</dt>
                    {totals.multi > 0 ? <p className="mb-0 text-caption text-fg-muted">{w.stats.groups.replace("{n}", n(totals.multi))}</p> : null}
                  </div>
                  <div className="min-w-0">
                    <dd className="m-0 font-heading text-3xl font-semibold leading-none text-fg-primary">{n(totals.sites)}</dd>
                    <dt className="mt-1 text-sm leading-snug text-fg-secondary">{w.stats.sites}</dt>
                  </div>
                  {totals.sizes.map((s) => (
                    <div key={s.unit} className="min-w-0">
                      <dd className="m-0 font-heading text-3xl font-semibold leading-none text-fg-primary">{n(s.value)}</dd>
                      <dt className="mt-1 text-sm leading-snug capitalize text-fg-secondary">{unit(s.unit)}</dt>
                    </div>
                  ))}
                </dl>
              ) : null}

              {held.length > 1 || segment ? (
                <nav aria-label={w.segment} className="-mx-5 mt-6 overflow-x-auto px-5 sm:mx-0 sm:px-0">
                  <ul className="m-0 flex w-max list-none gap-2 p-0">
                    <li>
                      <Link href={`${base}/market`} prefetch={false} aria-current={segment ? undefined : "page"} className={chip(!segment)}>
                        {w.all}
                      </Link>
                    </li>
                    {held.map((s) => (
                      <li key={s.id}>
                        <Link href={`${base}/market?segment=${s.id}`} prefetch={false} aria-current={segment === s.id ? "page" : undefined} className={chip(segment === s.id)}>
                          {s.label}
                          <span className={`ml-2 tabular-nums ${segment === s.id ? "opacity-70" : "text-fg-muted"}`}>{n(s.count)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}

              {units.length === 0 ? <p className="mb-0 mt-4 text-fg-secondary">{w.empty}</p> : null}
              <ul className="m-0 mt-4 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                {shown.map((u) => {
                  const unitPeople = [u.key, ...u.sites.map((s) => s.key)].flatMap((k) => people.get(k) ?? []);
                  const where = u.sites.length === 1 ? u.sites[0]!.place.town : u.sites.length > 1 ? w.sites.replace("{n}", n(u.sites.length)) : "";
                  const meta = [
                    where,
                    u.size ? `${n(u.size.value)} ${unit(u.size.unit)}` : "",
                    u.inFocus && u.sites.length > 1 ? `${u.inFocus} ${crmFocusLabel[lang]}` : "",
                    unitPeople.length === 1 ? w.onePerson : unitPeople.length > 1 ? `${unitPeople.length} ${w.people}` : "",
                  ].filter(Boolean);
                  return (
                    <li key={u.key} className="min-w-0" data-unit={u.key}>
                      <details className="group">
                        <summary className="flex min-h-11 cursor-pointer list-none items-start gap-3 py-3 [&::-webkit-details-marker]:hidden">
                          <svg aria-hidden="true" viewBox="0 0 12 12" className="mt-1.5 size-3 shrink-0 text-fg-muted transition-transform group-open:rotate-90">
                            <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span className="min-w-0 flex-1">
                            <span className="block wrap-anywhere font-medium text-fg-primary">{u.name}</span>
                            {meta.length ? <span className="block text-sm text-fg-secondary">{meta.join(" · ")}</span> : null}
                          </span>
                          {u.status !== "listed" ? (
                            <span className={`mt-0.5 shrink-0 rounded-control px-2 py-0.5 text-caption font-medium ring-1 ${u.status === "working" ? "text-link ring-link" : "text-fg-muted ring-border-subtle"}`}>
                              {w.status[u.status]}
                            </span>
                          ) : null}
                        </summary>
                        <div className="grid gap-6 pb-6 pl-6 pt-1">
                          <div className="flex flex-wrap gap-2">
                            {u.status === "working" ? (
                              <Link href={`${base}?open=${encodeURIComponent(prospectIdOf(u.key))}#p-${prospectIdOf(u.key)}`} prefetch={false} className={PRIMARY}>
                                {w.quick.write} →
                              </Link>
                            ) : (
                              <Status k={u.key} to="working" label={w.work} primary />
                            )}
                            {u.status !== "parked" ? <Status k={u.key} to="parked" label={w.park} /> : null}
                            {u.status !== "listed" ? <Status k={u.key} to="listed" label={w.relist} /> : null}
                          </div>

                          <div>
                            <p className="kicker m-0">{w.people}</p>
                            {unitPeople.length === 0 ? (
                              <p className="mb-0 mt-1 text-sm text-fg-secondary">{w.noPeople}</p>
                            ) : (
                              <ul className="m-0 mt-2 grid list-none gap-3 p-0 text-sm">
                                {unitPeople.map((c) => (
                                  <li key={c.id} className="min-w-0 wrap-anywhere">
                                    <span className="font-medium text-fg-primary">{c.name ?? c.role}</span>
                                    {c.name && c.role ? <span className="text-fg-secondary">, {c.role}</span> : null}
                                    {c.email ? (
                                      <a href={`mailto:${c.email}`} className="block text-link underline underline-offset-4">
                                        {c.email}
                                      </a>
                                    ) : null}
                                    {c.phone ? (
                                      <a href={`tel:${c.phone}`} className="block text-link underline underline-offset-4">
                                        {phoneLabel(c.phone)}
                                      </a>
                                    ) : null}
                                    {c.provenance[0] ? (
                                      <span className="block text-caption text-fg-muted">
                                        {w.from}:{" "}
                                        {c.provenance[0].url ? (
                                          <a href={c.provenance[0].url} rel="noreferrer" target="_blank" className="underline">
                                            {c.provenance[0].source}
                                          </a>
                                        ) : (
                                          c.provenance[0].source
                                        )}
                                        {c.provenance[0].quote ? ` · “${c.provenance[0].quote}”` : ""}
                                      </span>
                                    ) : null}
                                  </li>
                                ))}
                              </ul>
                            )}
                            <details className="mt-3">
                              <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-link underline underline-offset-4">+ {w.addPerson}</summary>
                              <form action={person} className="mt-2 grid gap-3">
                                <input type="hidden" name="key" value={u.key} />
                                <FillFromText form="contact" words={fillWords(locale)} />
                                <div className="grid gap-3 sm:grid-cols-2">
                                  {(["role", "name", "email", "phone"] as const).map((f) => (
                                    <label key={f} className="block min-w-0 text-sm text-fg-secondary">
                                      {w[f]}
                                      <input name={f} type={f === "email" ? "email" : f === "phone" ? "tel" : "text"} maxLength={120} autoComplete="off" className={FIELD} />
                                    </label>
                                  ))}
                                </div>
                                <label className="block min-w-0 text-sm text-fg-secondary">
                                  {w.sourceUrl}
                                  <input name="source" type="url" inputMode="url" placeholder="https://" className={FIELD} />
                                </label>
                                <button className={`${PRIMARY} justify-self-start`}>{w.add}</button>
                              </form>
                            </details>
                          </div>

                          {u.sites.length > 0 ? (
                            <div>
                              <p className="kicker m-0">{w.sites.replace("{n}", n(u.sites.length))}</p>
                              <ul className="m-0 mt-2 grid list-none gap-3 p-0 text-sm">
                                {u.sites.map((s) => (
                                  <li key={s.key} className="min-w-0 wrap-anywhere">
                                    <span className="font-medium text-fg-primary">{s.name}</span>
                                    {s.size ? <span className="text-fg-secondary"> · {n(s.size.value)} {unit(s.size.unit)}</span> : null}
                                    <span className="block text-fg-secondary">{[s.place.street, [s.place.postcode, s.place.town].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</span>
                                    {s.phone ? (
                                      <a href={`tel:${s.phone}`} className="text-link underline underline-offset-4">
                                        {w.call} {phoneLabel(s.phone)}
                                      </a>
                                    ) : null}
                                    {s.website ? (
                                      <a href={s.website} rel="noreferrer" target="_blank" className="block text-link underline underline-offset-4">
                                        {s.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                                      </a>
                                    ) : null}
                                    {s.provenance[0] ? (
                                      <span className="block text-caption text-fg-muted">
                                        {w.from}:{" "}
                                        {s.provenance[0].url ? (
                                          <a href={s.provenance[0].url} rel="noreferrer" target="_blank" className="underline">
                                            {s.provenance[0].source}
                                          </a>
                                        ) : (
                                          s.provenance[0].source
                                        )}
                                        {s.provenance[0].row ? `, ${w.row} ${s.provenance[0].row}` : ""} · {s.provenance[0].seen}
                                      </span>
                                    ) : null}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ul>
              {!query.all && units.length > SHOWN ? (
                <p className="mb-0 mt-4">
                  <Link href={`${base}/market?all=1${segment ? `&segment=${segment}` : ""}`} prefetch={false} className={BUTTON}>
                    {w.more.replace("{n}", n(units.length))}
                  </Link>
                </p>
              ) : null}
            </section>
          </div>
        );
      }}
    </Frame>
  );
}
