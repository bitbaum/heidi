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
import { ImportForm } from "./import-form";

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
        const { CRM_SEGMENTS, crmFocus } = await import("@/lib/config/growth");
        const segments = CRM_SEGMENTS.map((s) => ({ id: s.id, label: s.name[lang] }));
        const segment = segments.some((s) => s.id === query.segment) ? query.segment : undefined;
        const [accounts, people] = await Promise.all([accountsIn(run, undefined, segment).catch(() => []), contactsByAccount(run).catch(() => new Map())]);
        const units = market(accounts, crmFocus);
        const totals = marketTotals(units);
        const shown = query.all ? units : units.slice(0, SHOWN);
        // Swiss grouping (18’713) in German, a comma in English.
        const n = (v: number) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "de" ? "’" : ",");
        const h2 = "mb-3 mt-10 font-heading text-xl font-semibold text-fg-primary";
        const small = "m-0 font-mono text-caption uppercase tracking-caps text-fg-muted";
        const Status = ({ k, to, label }: { k: string; to: string; label: string }) => (
          <form action={status}>
            <input type="hidden" name="key" value={k} />
            <input type="hidden" name="status" value={to} />
            <button className={BUTTON}>{label}</button>
          </form>
        );
        return (
          <div className="max-w-measure" data-market>
            <p className="m-0">
              <Link href={`/${locale}/manage/growth`} prefetch={false} className="text-sm text-link underline underline-offset-4">
                ← {lang === "de" ? "Wachstum" : "Growth"}
              </Link>
            </p>
            <h2 className="mb-2 mt-4 font-heading text-2xl font-semibold text-fg-primary">{w.title}</h2>
            <p className="m-0 leading-relaxed text-fg-secondary">{w.lead}</p>

            <h3 className={h2}>{w.importTitle}</h3>
            <p className="mb-4 mt-0 text-sm text-fg-secondary">{w.importLead}</p>
            <ImportForm words={w} segments={segments} primary={PRIMARY} button={BUTTON} />

            <h3 className={h2}>{w.title}</h3>
            {segments.length > 1 && accounts.length + (segment ? 1 : 0) > 0 ? (
              <p className="mb-3 mt-0 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                <Link href={`/${locale}/manage/growth/market`} prefetch={false} className={segment ? "text-link underline" : "font-medium text-fg-primary"}>
                  {lang === "de" ? "Alle" : "All"}
                </Link>
                {segments.map((s) => (
                  <Link key={s.id} href={`/${locale}/manage/growth/market?segment=${s.id}`} prefetch={false} className={segment === s.id ? "font-medium text-fg-primary" : "text-link underline"}>
                    {s.label}
                  </Link>
                ))}
              </p>
            ) : null}
            {units.length === 0 ? (
              <p className="text-fg-secondary">{w.empty}</p>
            ) : (
              <p className="mb-4 mt-0 text-fg-primary" data-market-totals>
                {w.totals.replace("{units}", n(totals.units)).replace("{groups}", n(totals.groups)).replace("{sites}", n(totals.sites))}
                {totals.sizes.map((s) => ` · ${n(s.value)} ${s.unit}`).join("")}
              </p>
            )}
            <ul className="m-0 grid list-none gap-3 p-0">
              {shown.map((u) => {
                const unitPeople = [u.key, ...u.sites.map((s) => s.key)].flatMap((k) => people.get(k) ?? []);
                return (
                  <li key={u.key} className={`min-w-0 rounded-control border p-3 ${u.status === "working" ? "border-fg-primary" : "border-border-subtle"}`} data-unit={u.key}>
                    <details>
                      <summary className="cursor-pointer">
                        <span className="font-medium text-fg-primary">{u.name}</span>
                        <span className="block text-sm text-fg-secondary">
                          {w.status[u.status]} · {w.sites.replace("{n}", String(u.sites.length))}
                          {u.size ? ` · ${n(u.size.value)} ${u.size.unit}` : ""}
                          {u.inFocus ? ` · ${u.inFocus} ${w.focus}` : ""}
                          {unitPeople.length ? ` · ${unitPeople.length} ${w.people}` : ""}
                        </span>
                      </summary>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {u.status !== "working" ? <Status k={u.key} to="working" label={w.work} /> : null}
                        {u.status !== "parked" ? <Status k={u.key} to="parked" label={w.park} /> : null}
                        {u.status !== "listed" ? <Status k={u.key} to="listed" label={w.relist} /> : null}
                      </div>

                      <p className={`${small} mt-4`}>{w.people}</p>
                      {unitPeople.length === 0 ? (
                        <p className="mb-0 mt-1 text-sm text-fg-secondary">{w.noPeople}</p>
                      ) : (
                        <ul className="m-0 mt-1 grid list-none gap-1 p-0 text-sm">
                          {unitPeople.map((c) => (
                            <li key={c.id} className="min-w-0 break-words">
                              <span className="font-medium text-fg-primary">{c.name ?? c.role}</span>
                              {c.name && c.role ? <span className="text-fg-secondary">, {c.role}</span> : null}
                              {c.email ? <span className="block text-fg-primary">{c.email}</span> : null}
                              {c.phone ? (
                                <a href={`tel:${c.phone}`} className="block text-link underline underline-offset-4">
                                  {c.phone}
                                </a>
                              ) : null}
                              {c.provenance[0]?.url ? (
                                <a href={c.provenance[0].url} rel="noreferrer" target="_blank" className="text-xs text-fg-secondary underline">
                                  {w.from}: {c.provenance[0].source}
                                </a>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      )}
                      <details className="mt-2">
                        <summary className="cursor-pointer text-sm text-link underline underline-offset-4">+ {w.addPerson}</summary>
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

                      <p className={`${small} mt-4`}>{w.sites.replace("{n}", String(u.sites.length))}</p>
                      <ul className="m-0 mt-1 grid list-none gap-2 p-0 text-sm">
                        {u.sites.map((s) => (
                          <li key={s.key} className="min-w-0 break-words">
                            <span className="font-medium text-fg-primary">{s.name}</span>
                            {s.size ? <span className="text-fg-secondary"> · {n(s.size.value)} {s.size.unit}</span> : null}
                            <span className="block text-fg-secondary">{[s.place.street, [s.place.postcode, s.place.town].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</span>
                            {s.phone ? (
                              <a href={`tel:${s.phone}`} className="text-link underline underline-offset-4">
                                {w.call} {s.phone}
                              </a>
                            ) : null}
                            {s.provenance[0] ? (
                              <span className="block text-xs text-fg-muted">
                                {w.from}: {s.provenance[0].url ? <a href={s.provenance[0].url} rel="noreferrer" target="_blank" className="underline">{s.provenance[0].source}</a> : s.provenance[0].source}
                                {s.provenance[0].row ? `, ${lang === "de" ? "Zeile" : "row"} ${s.provenance[0].row}` : ""} · {s.provenance[0].seen}
                              </span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                );
              })}
            </ul>
            {!query.all && units.length > SHOWN ? (
              <p className="mt-4">
                <Link href={`/${locale}/manage/growth/market?all=1${segment ? `&segment=${segment}` : ""}`} prefetch={false} className={BUTTON}>
                  {w.more.replace("{n}", n(units.length))}
                </Link>
              </p>
            ) : null}
          </div>
        );
      }}
    </Frame>
  );
}
