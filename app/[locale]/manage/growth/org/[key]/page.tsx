import type { Metadata } from "next";
import { kitLang } from "@/lib/i18n/admin-lang";
import { growthKitWords } from "@/lib/i18n/dictionaries/adminkit.ru";
import Link from "next/link";
import type { ReactNode } from "react";
import { manageMetadata } from "@/lib/config/seo-manage";
import { formatDate } from "@/lib/i18n/dates";
import { crmWords, unitAfter } from "@/lib/i18n/dictionaries/crm";
import { wordsLocale } from "@/lib/i18n/dictionaries/operator";
import { fillWords } from "@/lib/i18n/dictionaries/portal-fill";
import { salesWords } from "@/lib/i18n/dictionaries/sales";
import { DEFAULT_LOCALE, isLocale, LOCALE_TAGS } from "@/lib/i18n/locales";
import { phoneLabel } from "@/lib/kits/crm/model";
import { FillFromText } from "../../../fill-from-text";
import { BUTTON, Frame, PRIMARY } from "../../../frame";
import "@bitbaum/adminkit/styles.css";
import { CallGuide } from "@bitbaum/adminkit/growth/react";
import { heidiCallGuide } from "@/lib/config/call-guide";
import { addFactAction, addPersonAction, guideCallAction, statusAction } from "../actions";
import { CallFields, MailWriter, PeopleFinder, PromisedMail, WebsiteFinder, type Who } from "../tools";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return manageMetadata((await params).locale);
}

const FIELD = "mt-1 block min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
const CHEVRON = (
  <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 shrink-0 text-fg-muted transition-transform group-open:rotate-90">
    <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * ONE ORGANISATION, everything needed to reach it on one screen: how to
 * contact it, who decides there, what to say on the phone, the first mail,
 * and what came of it. The tools ask a free model only when pressed
 * (`../tools.tsx`, `../actions.ts`); what they find is kept with the words
 * and the page it was found on. The section that is the next step is
 * lifted; the rest sit flat, and what is only looked up is folded.
 */
export default async function Organisation({ params, searchParams }: { params: Promise<{ locale: string; key: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const { locale: raw, key: rawKey } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const lang = wordsLocale(locale);
  const key = decodeURIComponent(rawKey);
  const s = salesWords(lang);
  const w = s.org;
  const crm = crmWords(lang);

  return (
    <Frame locale={locale} sub current="growth" lead="">
      {async (me) => {
        const { run } = await import("@/lib/db/run");
        const { bestContact, callerOf, factsOf, organisation, promisedMail } = await import("@/lib/domain/operator/sales");
        const org = await organisation(run, key, lang).catch(() => null);
        const market = `/${locale}/manage/growth/market`;
        if (!org) {
          return (
            <div className="max-w-measure">
              <p className="mb-4 mt-0 text-fg-secondary">{w.notFound}</p>
              <Link href={market} prefetch={false} className={BUTTON}>
                ← {s.type.back}
              </Link>
            </div>
          );
        }
        const { unit, people, state, events } = org;
        const who: Who = { id: unit.key, locale, lang };
        const accounts = [...(unit.group ? [unit.group] : []), ...unit.sites];
        const website = accounts.find((a) => a.website)?.website;
        const phones = [...new Set(accounts.map((a) => a.phone).filter((p): p is string => !!p))].slice(0, 3);
        const email = accounts.find((a) => a.email)?.email;
        const named = people.some((p) => p.name);
        const next: "website" | "people" | "reach" | "wait" | "asked" = state.stage === "contacted" ? "wait" : state.stage !== "new" ? "asked" : phones.length ? "reach" : !website ? "website" : !named ? "people" : "reach";
        const promised = promisedMail(org, me.name);
        const person = bestContact(people, org.profile?.roles);
        const lastCall = state.calls.at(-1);
        const typeName = org.profile?.name ?? org.segment;
        const n = (v: number) => new Intl.NumberFormat(LOCALE_TAGS[lang]).format(v);
        const where = unit.sites.length === 1 ? [unit.sites[0]!.place.street, [unit.sites[0]!.place.postcode, unit.sites[0]!.place.town].filter(Boolean).join(" ")].filter(Boolean).join(", ") : unit.sites.length > 1 ? w.sites.replace("{n}", String(unit.sites.length)) : "";
        const meta = [where, unit.size ? `${n(unit.size.value)} ${unitAfter(unit.size.value, crm.units[unit.size.unit] ?? unit.size.unit)}` : ""].filter(Boolean);
        const known = people.flatMap((p) => [p.name, p.email].filter((v): v is string => !!v).map((v) => v.toLowerCase()));
        const facts = factsOf(unit);
        const history = events.filter((e) => e.kind !== "address").reverse();

        const Card = ({ id, title, lifted, children }: { id: string; title: string; lifted?: boolean; children: ReactNode }) => (
          <section aria-labelledby={`org-${id}`} className={`scroll-mt-anchor rounded-control bg-surface-card p-4 sm:p-5 ${lifted ? "shadow-lift" : "shadow-card"}`} data-org-section={id}>
            <h3 id={`org-${id}`} className="m-0 scroll-mt-anchor font-heading text-lg font-semibold text-fg-primary">
              {title}
            </h3>
            <div className="mt-3 grid gap-4">{children}</div>
          </section>
        );
        const Fold = ({ id, title, count, children }: { id: string; title: string; count?: number; children: ReactNode }) => (
          <details className="group border-b border-border-subtle" data-org-fold={id}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 py-2 text-sm font-semibold text-fg-primary [&::-webkit-details-marker]:hidden">
              {CHEVRON}
              {title}
              {count !== undefined ? <span className="font-normal text-fg-muted">· {count}</span> : null}
            </summary>
            <div className="pb-5 pl-6 pt-1">{children}</div>
          </details>
        );
        const Status = ({ to, label, primary }: { to: string; label: string; primary?: boolean }) => (
          <form action={statusAction}>
            <input type="hidden" name="key" value={unit.key} />
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="status" value={to} />
            <button className={primary ? PRIMARY : BUTTON}>{label}</button>
          </form>
        );
        const Source = ({ source, url }: { source: string; url?: string }) =>
          url ? (
            <a href={url} rel="noreferrer" target="_blank" className="underline">
              {source}
            </a>
          ) : (
            <>{source}</>
          );

        return (
          <div className="max-w-measure" data-org={unit.key}>
            <p className="m-0 max-md:hidden">
              <Link href={`${market}?segment=${encodeURIComponent(org.segment)}`} prefetch={false} className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4">
                ← {w.back.replace("{type}", typeName)}
              </Link>
            </p>
            <p className="m-0 mt-2 font-mono text-caption uppercase tracking-caps text-fg-muted">
              {typeName} · {s.type.status[unit.status]}
            </p>
            <h2 className="mb-1 mt-1 font-heading text-2xl font-semibold text-fg-primary wrap-anywhere">{unit.name}</h2>
            {meta.length ? <p className="m-0 text-fg-secondary">{meta.join(" · ")}</p> : null}
            <p className="mb-0 mt-3 text-sm font-medium text-fg-primary" data-org-next={next}>
              {w.next[next]}
            </p>

            <div className="mt-6 grid gap-5">
              {promised ? (
                <Card id="call" title={w.promisedTitle} lifted>
                  {saved === "call" ? <p role="status" className="m-0 text-sm font-medium text-fg-primary">✓ {s.calls.logged}</p> : null}
                  <PromisedMail who={who} words={w} mail={promised} meeting={promised.outcome === "meeting"} primary={PRIMARY} />
                </Card>
              ) : phones.length ? (
                <Card id="call" title={w.phoneTitle} lifted={next === "reach"}>
                  {saved === "call-failed" ? <p role="alert" className="m-0 text-sm font-medium text-danger">{w.logFailed}</p> : null}
                  <CallGuide
                    key={lastCall?.at ?? "first"}
                    guide={heidiCallGuide(org.segment, { caller: callerOf(me.name), ...(person?.name ? { person: person.name } : {}), avoid: org.profile?.avoid ?? [] })}
                    phone={{ href: `tel:${phones[0]}`, label: phoneLabel(phones[0]!) }}
                    save={guideCallAction}
                    saved={saved === "call"}
                    hidden={{ key: unit.key, locale, lang }}
                    fields={<CallFields words={w} fill={fillWords(locale)} />}
                    lang={kitLang(lang)}
                    words={{ ...growthKitWords(lang), after: w.outcome, outcomes: w.outcomes, until: w.until }}
                  />
                </Card>
              ) : null}

              <Card id="contact" title={w.contact} lifted={next === "website"}>
                {phones.length || website || email ? (
                  <div className="flex flex-wrap gap-2">
                    {phones.map((p) => (
                      <a key={p} href={`tel:${p}`} className={BUTTON}>
                        {w.call} {phoneLabel(p)}
                      </a>
                    ))}
                    {email ? (
                      <a href={`mailto:${email}`} className={BUTTON}>
                        {email}
                      </a>
                    ) : null}
                    {website ? (
                      <a href={website} rel="noreferrer" target="_blank" className={BUTTON}>
                        {website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")} ↗
                      </a>
                    ) : null}
                  </div>
                ) : null}
                {!website ? (
                  <>
                    <p className="m-0 text-sm text-fg-secondary">{w.noWebsite}</p>
                    <WebsiteFinder who={who} words={w} primary={PRIMARY} button={BUTTON} next={next === "website"} />
                  </>
                ) : null}
              </Card>

              <Card id="people" title={`${w.people}${people.length ? ` · ${people.length}` : ""}`} lifted={next === "people"}>
                {people.length === 0 ? (
                  <p className="m-0 text-sm text-fg-secondary">{w.noPeople}</p>
                ) : (
                  <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0 text-sm">
                    {people.map((c) => (
                      <li key={c.id} className="min-w-0 py-3 wrap-anywhere">
                        <span className="font-medium text-fg-primary">{c.name ?? c.role}</span>
                        {c.name && c.role ? <span className="text-fg-secondary">, {c.role}</span> : null}
                        <span className="mt-1 flex flex-wrap gap-x-4">
                          {c.email ? (
                            <a href={`mailto:${c.email}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
                              {c.email}
                            </a>
                          ) : null}
                          {c.phone ? (
                            <a href={`tel:${c.phone}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
                              {phoneLabel(c.phone)}
                            </a>
                          ) : null}
                        </span>
                        {c.provenance[0] ? (
                          <span className="block text-caption text-fg-muted">
                            {crm.from}: <Source source={c.provenance[0].source} url={c.provenance[0].url} />
                            {c.provenance[0].quote ? ` · “${c.provenance[0].quote}”` : ""}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
                {saved === "person" ? <p role="status" className="m-0 text-sm font-medium text-fg-primary" data-person-saved>{w.personSaved}</p> : null}
                {website ? <PeopleFinder who={who} words={w} primary={PRIMARY} button={BUTTON} next={next === "people"} known={known} /> : null}
                <details>
                  <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-link underline underline-offset-4">+ {w.addByHand}</summary>
                  <form action={addPersonAction} className="mt-2 grid gap-3">
                    <input type="hidden" name="key" value={unit.key} />
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="lang" value={lang} />
                    <FillFromText form="contact" words={fillWords(locale)} />
                    <div className="grid gap-3 sm:grid-cols-2">
                      {(["role", "name", "email", "phone"] as const).map((f) => (
                        <label key={f} className="block min-w-0 text-sm text-fg-secondary">
                          {w.person[f]}
                          <input name={f} type={f === "email" ? "email" : f === "phone" ? "tel" : "text"} maxLength={120} autoComplete="off" className={FIELD} />
                        </label>
                      ))}
                    </div>
                    <label className="block min-w-0 text-sm text-fg-secondary">
                      {crm.sourceUrl}
                      <input name="source" type="url" inputMode="url" placeholder="https://" className={FIELD} />
                    </label>
                    <button className={`${BUTTON} justify-self-start`}>{crm.add}</button>
                  </form>
                </details>
              </Card>

              <Card id="mail" title={w.mailTitle} lifted={next === "reach" && phones.length === 0}>
                {state.touches.length > 0 ? (
                  <p className="m-0 text-sm text-fg-secondary">
                    {w.nextMail}{" "}
                    <Link href={`/${locale}/manage/growth?open=${encodeURIComponent(org.prospectId)}#p-${org.prospectId}`} prefetch={false} className="text-link underline underline-offset-4">
                      →
                    </Link>
                  </p>
                ) : (
                  <MailWriter who={who} words={w} primary={phones.length ? BUTTON : PRIMARY} button={BUTTON} />
                )}
              </Card>
            </div>

            <div className="mt-8 border-t border-border-subtle">
              <Fold id="facts" title={w.facts} count={facts.length}>
                <p className="mb-3 mt-0 text-sm text-fg-secondary">{w.factsLead}</p>
                <ul className="m-0 grid list-none gap-3 p-0 text-sm">
                  {facts.map((f, i) => (
                    <li key={f.text} className="min-w-0 wrap-anywhere">
                      <span className="text-fg-primary">{f.text}</span>
                      {f.source ? (
                        <span className="block text-caption text-fg-muted">
                          {i === 0 ? w.fromList : crm.from}: {/^https?:\/\//.test(f.source) ? <Source source={new URL(f.source).hostname.replace(/^www\./, "")} url={f.source} /> : f.source}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
                <form action={addFactAction} className="mt-4 grid gap-3">
                  <input type="hidden" name="key" value={unit.key} />
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="lang" value={lang} />
                  <label className="block min-w-0 text-sm text-fg-secondary">
                    {w.fact}
                    <input name="fact" required maxLength={400} autoComplete="off" className={FIELD} />
                  </label>
                  <label className="block min-w-0 text-sm text-fg-secondary">
                    {w.factSource}
                    <input name="source" type="url" required inputMode="url" placeholder="https://" className={FIELD} />
                  </label>
                  <button className={`${BUTTON} justify-self-start`}>{w.factSave}</button>
                </form>
              </Fold>

              <Fold id="history" title={w.history} count={history.length}>
                {history.length === 0 ? (
                  <p className="m-0 text-sm text-fg-secondary">{w.noHistory}</p>
                ) : (
                  <ol className="m-0 grid list-none gap-3 p-0 text-sm">
                    {history.map((e, i) => {
                      const outcome = typeof e.data?.outcome === "string" ? (w.outcomes as Record<string, string>)[e.data.outcome] : undefined;
                      const said = [e.data?.note, e.data?.quote].find((v): v is string => typeof v === "string" && !!v);
                      return (
                        <li key={`${e.at}-${i}`} className="min-w-0 wrap-anywhere">
                          <span className="tabular-nums text-fg-muted">{formatDate(e.at, lang)}</span> · <span className="font-medium text-fg-primary">{w.kinds[e.kind] ?? e.kind}</span>
                          {outcome && e.kind === "called" ? <span className="text-fg-secondary">: {outcome}</span> : null}
                          {typeof e.data?.subject === "string" ? <span className="text-fg-secondary">: {e.data.subject}</span> : null}
                          {said ? <span className="block italic text-fg-secondary">“{said}”</span> : null}
                        </li>
                      );
                    })}
                  </ol>
                )}
              </Fold>

              {unit.sites.length > 0 ? (
                <Fold id="sites" title={unit.sites.length === 1 ? w.site : w.sites.replace("{n}", String(unit.sites.length))}>
                  <ul className="m-0 grid list-none gap-3 p-0 text-sm">
                    {unit.sites.map((site) => (
                      <li key={site.key} className="min-w-0 wrap-anywhere">
                        <span className="font-medium text-fg-primary">{site.name}</span>
                        {site.size ? <span className="text-fg-secondary"> · {n(site.size.value)} {unitAfter(site.size.value, crm.units[site.size.unit] ?? site.size.unit)}</span> : null}
                        <span className="block text-fg-secondary">{[site.place.street, [site.place.postcode, site.place.town].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</span>
                        {site.phone ? (
                          <a href={`tel:${site.phone}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
                            {w.call} {phoneLabel(site.phone)}
                          </a>
                        ) : null}
                        {site.provenance[0] ? (
                          <span className="block text-caption text-fg-muted">
                            {crm.from}: <Source source={site.provenance[0].source} url={site.provenance[0].url} />
                            {site.provenance[0].row ? `, ${crm.row} ${site.provenance[0].row}` : ""} · {site.provenance[0].seen}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </Fold>
              ) : null}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2" data-org-status>
              {unit.status !== "working" ? <Status to="working" label={w.work} primary={unit.status === "listed" && phones.length === 0} /> : null}
              {unit.status !== "parked" ? <Status to="parked" label={w.park} /> : null}
              {unit.status !== "listed" ? <Status to="listed" label={w.relist} /> : null}
            </div>
          </div>
        );
      }}
    </Frame>
  );
}
