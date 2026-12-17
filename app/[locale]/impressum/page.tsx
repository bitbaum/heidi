import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { CONTACT_EMAIL, SOURCE_URL } from "@/lib/config/site";
import { BandHeader, Shell } from "../_components/shell/page-shell";
import { pageMetadata } from "@/lib/config/seo";
import { PHOTOS, PHOTO_IDS, type Photo } from "@/lib/config/photos";
import { VOICES_IN_USE } from "@/lib/config/voices";
import { ScenePhoto } from "../_components/shared/scene";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "impressum", { title: dict.impressum.title });
}

const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";

/**
 * Who is behind this.
 *
 * SHORT, AND HONEST ABOUT WHAT IS MISSING. A legal notice is the first page an
 * institution opens to decide whether a project is a real counterparty, and the
 * tempting move is to sound more established than you are. There is no company
 * here yet, so the page says so in one line rather than implying otherwise with
 * careful phrasing — which is also the more useful answer, because the question
 * is going to be asked.
 *
 * The postal address renders only when there is one. A line that says "address:
 * —" is worse than no line, and inventing one would be the exact failure this
 * whole page exists to avoid.
 */
export default async function ImpressumPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.impressum;

  return (
    <Shell>
      <div className="legal-headings contents">
        <BandHeader title={t.title} />
      </div>

      <dl className="flex flex-col gap-6 border-t border-border-subtle py-10">
        <Row label={t.operatorLabel}>{t.operator}</Row>

        <Row label={t.contactLabel}>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className={LINK}
          >
            {CONTACT_EMAIL}
          </a>
        </Row>

        <Row label={t.statusLabel}>
          <span className="text-fg-secondary">{t.statusNote}</span>
          <span className="mt-1 block text-sm text-fg-muted">{t.addressNote}</span>
        </Row>

        <Row label={t.sourceLabel}>
          <a
            href={SOURCE_URL}
            rel="noreferrer"
            className={LINK}
          >
            {SOURCE_URL.replace("https://", "")}
          </a>
        </Row>

        {/* Every photograph the site shows, from the one list a page may take
            a picture from (`lib/config/photos.ts`) — so a credit cannot be
            forgotten here when a picture is added there. */}
        <Row label={dict.photos.title} id="photos">
          <ul className="flex flex-col gap-4">
            {PHOTO_IDS.map((id) => {
              const photo: Photo = PHOTOS[id];
              return (
                <li key={id} className="grid min-w-0 grid-cols-[5rem_minmax(0,1fr)] items-start gap-x-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
                  {/* The picture the credit is for: a list of file names told
                      nobody which photograph was whose. */}
                  <div className="relative row-span-2 aspect-3/2 overflow-hidden rounded-control">
                    <ScenePhoto light={id} dark={id} alt={null} night sizes="7rem" />
                  </div>
                  <a href={photo.page} rel="noreferrer" className={LINK}>
                    <span className="min-w-0 wrap-anywhere">{photo.file}</span>
                  </a>
                  <span className="block text-sm text-fg-secondary">
                    {photo.author}
                    {" · "}
                    {photo.licenceUrl ? (
                      <a href={photo.licenceUrl} rel="noreferrer license" className={LINK}>
                        {photo.licence}
                      </a>
                    ) : (
                      photo.licence
                    )}
                    {photo.changed && ` · ${dict.photos.changed}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </Row>

        {/* Every open voice the course audio is rendered with, from the one
            list the build script takes its voices from (`lib/config/voices.ts`):
            its model, and the recordings it learned from, which CC BY asks
            to be credited. */}
        <Row label={dict.voiceCredits.title} id="voices">
          <ul className="flex flex-col gap-4">
            {VOICES_IN_USE.map((voice) => (
              <li key={voice.id} className="min-w-0">
                <a href={voice.model} rel="noreferrer" className={LINK}>
                  <span className="min-w-0 wrap-anywhere">
                    {voice.name} ({voice.id})
                  </span>
                </a>
                <span className="block text-sm text-fg-secondary">
                  {dict.voiceCredits.model} Piper · {voice.modelLicence}
                </span>
                {voice.data.map((data) => (
                  <span key={data.url} className="block text-sm text-fg-secondary">
                    {dict.voiceCredits.data}{" "}
                    <a href={data.url} rel="noreferrer" className={LINK}>
                      {data.name}
                    </a>
                    {data.by && `, ${data.by}`}
                    {" · "}
                    <a href={data.licenceUrl} rel="noreferrer license" className={LINK}>
                      {data.licence}
                    </a>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </Row>
      </dl>
    </Shell>
  );
}

function Row({ label, id, children }: { label: string; id?: string; children: React.ReactNode }) {
  return (
    <div id={id} className="grid scroll-mt-anchor grid-cols-safe gap-1 sm:grid-cols-[12rem_1fr] sm:gap-6">
      <dt className="font-mono text-caption uppercase tracking-caps text-fg-muted sm:pt-1">{label}</dt>
      <dd className="text-base leading-relaxed text-fg-primary">{children}</dd>
    </div>
  );
}
