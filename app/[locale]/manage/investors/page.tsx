import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/config/seo";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { CopyText } from "../copy-text";
import { BUTTON, Frame, PRIMARY } from "../frame";
import { closeLink, makeLink, saveTexts } from "./investor-actions";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return pageMetadata((await params).locale, null, { title: "Manage", noindex: true });
}

const FIELD = "mt-1 block min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 py-2 text-base text-fg-primary";
const CHOICE = "flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-border-subtle px-3 has-[:checked]:border-fg-primary";
const H2 = "m-0 font-heading text-2xl font-semibold text-fg-primary";

/**
 * SENDING THE PRESENTATION, in one place: a name, a button, and a link with a
 * message to go with it. Below: who has one and whether they opened it, the
 * two parts only the owner can write, and the pages themselves to look at.
 */
export default async function Investors({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ made?: string; failed?: string; saved?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const query = await searchParams;
  return (
    <Frame locale={locale} current="investors" lead="">
      {async (who) => {
        const { run } = await import("@/lib/db/run");
        const { INTERESTS, isLive, LINK_DAYS, listInvestorLinks } = await import("@/lib/domain/owner/investor-links");
        const { INVESTOR_TEXT_MAX, investorTexts } = await import("@/lib/domain/owner/investor-texts");
        const { investorWords } = await import("@/lib/i18n/dictionaries/operator-investors");
        const { operatorWords } = await import("@/lib/i18n/dictionaries/operator");
        const { formatDate } = await import("@/lib/i18n/dates");
        const { SITE_URL } = await import("@/lib/config/site");
        const w = investorWords(locale);
        const copy = operatorWords(locale).copy;
        const [links, texts] = await Promise.all([listInvestorLinks(run).catch(() => null), investorTexts()]);
        const now = new Date();
        const date = (d: Date) => formatDate(d.toISOString(), locale, "short");
        const address = (token: string) => `${SITE_URL}/en/investors/${token}`;
        const made = links?.find((l) => l.id === query.made && isLive(l, now));
        const message = made ? w.message(made.label, address(made.token), who.name) : "";
        return (
          <div className="grid max-w-measure gap-14">
            {made && (
              <section id="ready" data-investor-ready className="scroll-mt-anchor rounded-control border border-border-strong p-4 sm:p-6">
                <h2 className={H2}>{w.ready(made.label)}</h2>
                <p className="mb-0 mt-2 text-fg-secondary">{w.readyLead}</p>
                <CopyText text={message} words={copy} />
                <div className="mt-3 flex flex-wrap gap-3">
                  <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className={BUTTON}>
                    WhatsApp
                  </a>
                  <a href={`mailto:?subject=${encodeURIComponent(w.subject)}&body=${encodeURIComponent(message)}`} className={BUTTON}>
                    {w.email}
                  </a>
                  <a href={address(made.token)} target="_blank" rel="noreferrer" className={BUTTON}>
                    {w.look}
                  </a>
                </div>
              </section>
            )}

            <section id="new-link" className="scroll-mt-anchor">
              <h2 className={H2}>{w.sendTitle}</h2>
              <p className="mb-0 mt-2 text-fg-secondary">{w.sendLead}</p>
              <form action={makeLink.bind(null, locale)} className="mt-5 grid gap-5">
                <label className="block text-sm text-fg-secondary">
                  {w.who}
                  <input name="label" required maxLength={80} autoComplete="off" className={FIELD} aria-describedby="who-hint" />
                  <span id="who-hint" className="mt-1 block text-sm">{w.whoHint}</span>
                </label>
                <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
                  <legend className="mb-1 text-sm text-fg-secondary">{w.interest}</legend>
                  {INTERESTS.map((i) => (
                    <label key={i} className={CHOICE}>
                      <input type="radio" name="interest" value={i} defaultChecked={i === "both"} />
                      {w.interests[i]}
                    </label>
                  ))}
                </fieldset>
                <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
                  <legend className="mb-1 text-sm text-fg-secondary">{w.lasts}</legend>
                  {LINK_DAYS.map((d) => (
                    <label key={String(d)} className={CHOICE}>
                      <input type="radio" name="days" value={d ?? "never"} defaultChecked={d === 90} />
                      {d === null ? w.never : w.days(d)}
                    </label>
                  ))}
                </fieldset>
                {query.failed && <p role="alert" className="m-0 text-sm text-danger">{w.failed}</p>}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button className={PRIMARY}>{w.make}</button>
                  <a href="#your-words" className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4">{texts.about || texts.ask ? w.wordsThere : w.wordsMissing}</a>
                </div>
              </form>
            </section>

            <section aria-labelledby="sent-title">
              <h2 id="sent-title" className={H2}>{w.sentTitle}</h2>
              {!links ? (
                <p role="status" className="mb-0 mt-3 text-fg-secondary">{w.unreadable}</p>
              ) : links.length === 0 ? (
                <p className="mb-0 mt-3 text-fg-secondary">{w.none}</p>
              ) : (
                <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                  {links.map((l) => {
                    const live = isLive(l, now);
                    return (
                      <li key={l.id} data-investor-link={live ? "live" : "closed"} className={`py-4 ${live ? "" : "opacity-60"}`}>
                        <p className="m-0 wrap-anywhere font-medium text-fg-primary">{l.label}</p>
                        <p className="m-0 text-sm text-fg-secondary">
                          {[l.opens && l.lastOpenedAt ? w.opened(l.opens, date(l.lastOpenedAt)) : w.unopened, l.revokedAt ? w.closed : live ? (l.expiresAt ? w.until(date(l.expiresAt)) : w.never) : w.expired].join(" · ")}
                        </p>
                        {live && (
                          <div className="mt-2 flex flex-wrap items-center gap-3">
                            <Link href={`/${locale}/manage/investors?made=${l.id}#ready`} prefetch={false} className={BUTTON}>{w.again}</Link>
                            <form action={closeLink.bind(null, locale)}>
                              <input type="hidden" name="id" value={l.id} />
                              <button className={BUTTON}>{w.close}</button>
                            </form>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section id="your-words" className="scroll-mt-anchor">
              <h2 className={H2}>{w.wordsTitle}</h2>
              <p className="mb-0 mt-2 text-fg-secondary">{w.wordsLead}</p>
              <form action={saveTexts.bind(null, locale)} className="mt-5 grid gap-5">
                <label className="block text-sm text-fg-secondary">
                  {w.about}
                  <textarea name="about" rows={5} maxLength={INVESTOR_TEXT_MAX} defaultValue={texts.about} className={FIELD} aria-describedby="about-hint" />
                  <span id="about-hint" className="mt-1 block text-sm">{w.aboutHint}</span>
                </label>
                <label className="block text-sm text-fg-secondary">
                  {w.ask}
                  <textarea name="ask" rows={5} maxLength={INVESTOR_TEXT_MAX} defaultValue={texts.ask} className={FIELD} aria-describedby="ask-hint" />
                  <span id="ask-hint" className="mt-1 block text-sm">{w.askHint}</span>
                </label>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <button className={PRIMARY}>{w.save}</button>
                  {query.saved && <p role="status" className="m-0 text-sm text-fg-primary">{w.saved}</p>}
                </div>
              </form>
            </section>

            <section aria-labelledby="papers-title">
              <h2 id="papers-title" className={H2}>{w.papersTitle}</h2>
              <p className="mb-0 mt-2 text-fg-secondary">{w.papersLead}</p>
              <ul className="m-0 mt-3 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
                {(["presentation", "numbers"] as const).map((key) => (
                  <li key={key} className="py-3">
                    <a href={`/en/investors/room${key === "numbers" ? "/numbers" : ""}`} target="_blank" rel="noreferrer" className="font-medium text-link underline underline-offset-4">{w.papers[key].title}</a>
                    <span className="block text-sm text-fg-secondary">{w.papers[key].body}</span>
                  </li>
                ))}
                <li className="py-3">
                  <Link href={`/${locale}/manage/money/sharing`} prefetch={false} className="font-medium text-link underline underline-offset-4">{w.feed.title}</Link>
                  <span className="block text-sm text-fg-secondary">{w.feed.body}</span>
                </li>
              </ul>
            </section>
          </div>
        );
      }}
    </Frame>
  );
}
