import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { SWISS_LANGUAGES } from "@/lib/config/languages";
import { LanguageStatusMark } from "./language-status";

/**
 * The home page's quiet answer to "is my language here?".
 *
 * A list, not a pitch: each language by the name its speakers give it, and
 * what is true of it today. One is available; the rest are planned, with no
 * date, because there is none (`lib/config/languages.ts`). One link leads to
 * the page where a reader can ask to be told.
 */
export function LanguagesSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.languages;
  return (
    <section id="languages" aria-labelledby="languages-heading" className="scroll-mt-anchor border-t border-border-subtle py-10 sm:py-14">
      <div className="grid grid-cols-safe gap-x-16 gap-y-6 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div className="min-w-0">
          <p className="mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.title}</p>
          <h2 id="languages-heading" className="mt-3 font-heading text-section font-semibold leading-tight tracking-display text-fg-primary">
            {t.tagline}
          </h2>
          <p className="mb-0 mt-3 max-w-measure text-base leading-relaxed text-fg-secondary sm:text-lg">{t.homeLead}</p>
          <Link href={href(locale, "languages")} className="mt-3 inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
            {t.homeCta} →
          </Link>
        </div>
        <ul className="card divide-y divide-border-subtle">
          {SWISS_LANGUAGES.map((language) => (
            /* The row wraps before it cuts: at 320px a long endonym and its
               status do not share a line, and a name is never clipped. */
            <li key={language.id} className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-0.5 px-4 py-2.5">
              <span>
                {/* The endonym is in its own language; the gloss is in the reader's. */}
                <span lang={language.tag} className="block font-heading text-lg font-semibold tracking-display text-fg-primary">
                  {language.endonym}
                </span>
                {/* Only when it says something the endonym does not. */}
                {t.items[language.id].name !== language.endonym && <span className="block text-sm text-fg-muted">{t.items[language.id].name}</span>}
              </span>
              <LanguageStatusMark status={language.status} t={t.status} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
