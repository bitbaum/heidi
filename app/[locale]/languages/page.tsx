import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { pageMetadata } from "@/lib/config/seo";
import { PLANNED_LANGUAGES, SWISS_LANGUAGES, isPlannedLanguage, type PlannedLanguageId } from "@/lib/config/languages";
import { Shell } from "../_components/shell/page-shell";
import { HeroPhoto } from "../_components/shared/hero-photo";
import { LanguageStatusMark } from "../_components/languages/language-status";
import { NotifyForm } from "../_components/languages/notify-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, "languages", { title: dict.languages.title, description: dict.languages.lead });
}

/**
 * The languages of Switzerland, and what Heidi can honestly say about each.
 *
 * WHAT THIS PAGE MAY CLAIM is decided in `lib/config/languages.ts`: one
 * language is available, the others are planned, and "planned" carries no
 * date. The page adds one thing a reader can DO about a planned language —
 * leave an address to be told — and says what that list is for and what it is
 * not.
 *
 * `?want=fr` preselects the form, so a language's «Sag mir Bescheid» is a
 * plain link that works without JavaScript.
 */
export default async function LanguagesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.languages;
  const want = (await searchParams).want;
  const initial: PlannedLanguageId = isPlannedLanguage(want) ? want : PLANNED_LANGUAGES[0].id;
  const names = Object.fromEntries(PLANNED_LANGUAGES.map((l) => [l.id, t.items[l.id].name])) as Record<PlannedLanguageId, string>;

  return (
    <Shell>
      {/* The same opening as the home page, smaller: the lake, then the sky
          ground the title stands on. No new picture — see `hero-photo.tsx`. */}
      <div className="-mx-5 bg-sky px-5 pb-10 sm:-mx-8 sm:px-8 sm:pb-12">
        <HeroPhoto light="zurichDay" dark="zurichNight" alt={dict.photos.alt} className="-mx-5 h-28 xs:h-32 sm:-mx-8 sm:h-44" />
        <header className="pt-6 sm:pt-8">
          <p className="mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.title}</p>
          <h1 className="mt-3 max-w-[22ch] font-heading text-title font-extrabold leading-[1.05] tracking-display text-fg-primary">{t.tagline}</h1>
          <p className="mb-0 mt-4 max-w-measure text-lead leading-relaxed text-fg-secondary">{t.lead}</p>
        </header>
      </div>

      <ul className="grid grid-cols-safe gap-3 pb-10 sm:grid-cols-2 lg:grid-cols-3">
        {SWISS_LANGUAGES.map((language) => {
          const item = t.items[language.id];
          const available = language.status === "available";
          return (
            <li key={language.id} className={`${available ? "card-lift" : "card"} flex min-w-0 flex-col p-5`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <h2 lang={language.tag} className="font-heading text-xl font-semibold leading-snug tracking-display text-fg-primary">
                  {language.endonym}
                </h2>
                <LanguageStatusMark status={language.status} t={t.status} />
              </div>
              {item.name !== language.endonym && <p className="mb-0 mt-0.5 text-sm text-fg-muted">{item.name}</p>}
              <p className="mb-0 mt-3 flex-1 text-base leading-relaxed text-fg-secondary">{item.body}</p>
              {/* One shape for the action too: a text link at the foot of the
                  card. The page's one filled button is the form's. */}
              <Link
                href={available ? href(locale, language.start) : `${href(locale, "languages")}?want=${language.id}#notify`}
                className="mt-3 inline-flex min-h-11 items-center self-start font-medium text-fg-primary underline underline-offset-4 hover:text-accent"
              >
                {available ? t.start : t.notify} →
              </Link>
            </li>
          );
        })}
      </ul>

      <section id="notify" aria-labelledby="notify-heading" className="scroll-mt-anchor border-t border-border-subtle py-10 sm:py-14">
        <div className="grid grid-cols-safe gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div className="min-w-0">
            <h2 id="notify-heading" className="font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
              {t.form.title}
            </h2>
            <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary sm:text-lg">{t.form.lead}</p>
            <p className="mb-0 mt-3 max-w-measure text-sm leading-relaxed text-fg-muted">{t.honest}</p>
            <p className="mb-0 mt-3 max-w-measure text-sm leading-relaxed text-fg-muted">{t.builtBy}</p>
          </div>
          {/* Keyed by the wish, so following another card's link resets it. */}
          <NotifyForm key={initial} t={t.form} names={names} locale={locale} initial={initial} privacyHref={href(locale, "privacy")} />
        </div>
      </section>
    </Shell>
  );
}
