import type { Metadata } from "next";
import { Fragment } from "react";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { CONTACT_EMAIL } from "@/lib/config/site";
import {
  BROUGHT_KEY_VENDORS,
  FLOWS,
  HOSTING,
  MODEL_VENDORS, VENDOR_PLACES,
  NOT_DONE,
  type Flow,
} from "@/lib/config/privacy";
import { PRIVACY_ADDITIONS, PRIVACY_SECTION_ID, legalLang } from "@/lib/config/stammtisch-legal";
import { BandHeader, Section, Shell } from "../_components/shell/page-shell";
import { LegalParts } from "../_components/shared/legal-doc";
import { OtherLanguage } from "../_components/shared/other-language";
import { pageMetadata } from "@/lib/config/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "privacy", { title: dict.privacy.title, description: dict.privacy.lead });
}

/**
 * What happens to a person's words.
 *
 * WHY IT IS A TABLE OF FACTS AND NOT A POLICY. The usual privacy page is prose
 * written once, by somebody who was right at the time, and never true again.
 * This site already produced that exact failure: the settings page told readers
 * their conversation "disappears when you close the tab" — it is in
 * `localStorage` and survives — and that nothing of it was on our servers,
 * which stops being true the moment they sign in.
 *
 * So every fact here is read from `lib/config/privacy.ts`, which is derived in
 * turn from the modules the product actually calls, and a test keeps the
 * unusual claims honest. What the dictionary holds is labels.
 *
 * WHAT IT DELIBERATELY DOES NOT CLAIM. No certification and no "compliant"
 * badge, and nothing about a vendor's contract that was not read: each model
 * vendor processes a message under its own terms, and the page says the
 * consequence, which is that Heidi is not suitable today for data covered by
 * professional confidentiality.
 * An institution finds that out in its first review either way; the only
 * question is whether it hears it from us.
 */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.privacy;
  // The Stammtisch section is legal text in German and English only (`stammtisch-legal.ts`).
  const legal = legalLang(locale);

  /**
   * The translated qualification for a flow, where it has one.
   *
   * Only three flows do — the rest are fully described by an identifier. A
   * lookup rather than a field on `Flow`, for the reason the whole config
   * exists: `privacy.ts` holds what is TRUE and cannot go stale, and a
   * sentence is exactly the thing that goes stale in six languages at once.
   */
  const detail = (id: string): string | undefined =>
    (t.detail as Record<string, string | undefined>)[id];

  return (
    <Shell>
      <div className="legal-headings contents">
        <BandHeader title={t.title} lead={t.lead} caption={t.bindingNote} />
      </div>

      <Section border="top" title={t.flowsTitle} lead={t.flowsLead}>
        {/* THE SHAPE OF THE LIST, BEFORE THE LIST: how many of the rows below
            stay on the device, sit on our server, or go to a vendor. Counted
            from the same rows, so the three numbers cannot disagree with
            them. Fifty rows read one by one never said that most of it never
            leaves the phone. */}
        <ul className="m-0 mt-5 grid list-none grid-cols-safe gap-px overflow-hidden rounded-control border border-border-subtle bg-border-subtle p-0 sm:grid-cols-3" data-privacy-places>
          {(["device", "server", "vendor"] as const).map((place) => {
            const count = FLOWS.filter((flow) => flow.place === place).length;
            return (
              <li key={place} className="min-w-0 bg-surface-page p-4 sm:p-5">
                <p className="mb-0 font-heading text-title font-semibold leading-none tracking-display text-fg-primary tabular-nums">{count}</p>
                <p className="mb-0 mt-2 text-sm leading-snug text-fg-secondary">{t.place[place]}</p>
                <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-sunk">
                  <div className={`h-full rounded-full ${place === "device" ? "bg-action" : place === "server" ? "bg-fg-muted" : "bg-accent"}`} style={{ width: `${Math.round((count / FLOWS.length) * 100)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>

        <ul className="mt-5 flex flex-col gap-2">
          {FLOWS.map((flow) => (
            <li
              key={flow.id}
              id={flow.id}
              className="scroll-mt-anchor grid gap-1 rounded-control border border-border-subtle p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1fr)] sm:gap-4"
            >
              <div>
                <p className="font-mono text-caption uppercase tracking-caps text-fg-muted sm:hidden">{t.col.what}</p>
                <p className="text-base font-medium leading-snug text-fg-primary">
                  {t.flows[flow.id as keyof typeof t.flows]}
                </p>
              </div>

              <div>
                <p className="font-mono text-caption uppercase tracking-caps text-fg-muted sm:hidden">{t.col.where}</p>
                <p className="text-sm leading-snug text-fg-secondary">{t.place[flow.place]}</p>
                {/* The literal key or table, so the claim can be checked in a
                    browser's dev tools rather than taken on trust. */}
                <p className="font-mono text-caption leading-snug text-fg-muted">
                  {/* A path may break after a slash, never inside a segment. */}
                  {flow.where.split("/").map((part, i) => (
                    <Fragment key={i}>
                      {i > 0 && <>/<wbr /></>}
                      {part}
                    </Fragment>
                  ))}
                </p>
                {/* The qualification, translated. It used to be appended to
                    `where` in English and printed as such to every reader who
                    is not English — found by `audit:language`. */}
                {detail(flow.id) && (
                  <p className="mt-0.5 text-caption leading-snug text-fg-secondary">{detail(flow.id)}</p>
                )}
              </div>

              <div>
                <p className="font-mono text-caption uppercase tracking-caps text-fg-muted sm:hidden">{t.col.who}</p>
                <p
                  className={`text-sm leading-snug ${
                    flow.recipients.length > 0 ? "text-accent" : "text-fg-muted"
                  }`}
                >
                  {recipients(flow, t.nobody)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {/* Stammtisch profiles, language exchange, unpaid tutors and the writing
          buttons: the legal adviser's text, word for word, in the language it
          was written in. The row `stammtisch` above says where it sits; this
          says what is collected, why, on what basis and for how long. */}
      <section id={PRIVACY_SECTION_ID} aria-labelledby={`${PRIVACY_SECTION_ID}-heading`} className="scroll-mt-anchor border-t border-border-subtle py-12 sm:py-20">
        <h2 id={`${PRIVACY_SECTION_ID}-heading`} lang={legal} className="subhead">
          {PRIVACY_ADDITIONS[legal].title}
        </h2>
        <div className="mt-5 flex flex-col gap-4">
          <OtherLanguage asked={locale} got={legal} reason="byDesign" t={dict.language} />
          <LegalParts parts={PRIVACY_ADDITIONS[legal].parts} lang={legal} />
        </div>
      </section>

      <Section border="top" title={t.vendorsTitle}>
        <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.vendorsNote}</p>
        {/* One row per company: its name, who it is, and where it is
            established, linked to the page that says so. A column list rather
            than chips: an entity name does not fit in a chip at 320px. */}
        <ul className="mt-4 flex max-w-measure flex-col gap-2">
          {MODEL_VENDORS.map((vendor) => {
            const place = VENDOR_PLACES[vendor];
            return (
              <li key={vendor} className="min-w-0 rounded-control border border-border-strong px-3 py-2">
                <span className="font-mono text-caption uppercase tracking-caps text-fg-primary">{vendor}</span>
                <a
                  href={place.source}
                  rel="noreferrer"
                  lang="en"
                  className="mt-1 flex min-h-11 items-center text-sm leading-snug text-fg-secondary underline underline-offset-4 hover:text-fg-primary"
                >
                  {place.entity} · {place.country}
                </a>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 max-w-measure text-sm leading-relaxed text-fg-muted">{t.vendorsPlaceNote}</p>
        <p className="mt-4 max-w-measure text-sm leading-relaxed text-fg-muted">
          {t.broughtKeyNote} {BROUGHT_KEY_VENDORS.join(" · ")}
        </p>
      </Section>

      <Section border="top" title={t.hostingTitle}>
        <p className="max-w-measure text-base leading-relaxed text-fg-secondary">
          {HOSTING.provider} · {HOSTING.city} · {HOSTING.country}
        </p>
        <p className="mt-2 max-w-measure text-sm leading-relaxed text-fg-muted">{t.hostingNote}</p>
      </Section>

      <Section border="top" title={t.notDoneTitle}>
        <ul className="flex flex-col gap-1.5">
          {NOT_DONE.map((item) => (
            <li key={item} className="flex items-baseline gap-2 text-base leading-relaxed text-fg-primary">
              <span aria-hidden="true" className="text-accent">
                —
              </span>
              {t.notDone[item]}
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-measure text-sm leading-relaxed text-fg-muted">{t.notDoneNote}</p>
      </Section>

      <Section border="top" title={t.rightsTitle}>
        <p className="max-w-measure text-base leading-relaxed text-fg-secondary">{t.rightsBody}</p>
        <p className="mt-4">
          <span className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.contactTitle}</span>{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-link underline underline-offset-4 hover:text-accent"
          >
            {CONTACT_EMAIL}
          </a>
        </p>
      </Section>
    </Shell>
  );
}

/** Who else sees it, or the honest "nobody". */
function recipients(flow: Flow, nobody: string): string {
  return flow.recipients.length > 0 ? flow.recipients.join(" · ") : nobody;
}


