import { run } from "@/lib/db/run";
import { uiReviewSummary } from "@/lib/domain/review/interface";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";
import { LOCALE_NAMES } from "@/lib/i18n/locales";

/**
 * Heidi's own wording, as people who speak each language judged it
 * (`ui_reviews`): how far each language is, and every sentence somebody
 * would say differently or found wrong, with their wording, to fix by hand.
 */
export async function InterfaceReviews({ locale }: { locale: string }) {
  const w = operatorWords(locale).quality.readers.interface;
  const all = await uiReviewSummary(run).catch(() => null);
  return (
    <div className="mb-8 max-w-measure" data-owner-interface-reviews>
      <h2 className="kicker">{w.title}</h2>
      {!all ? (
        <p className="mb-0 mt-2 text-sm text-fg-muted">{w.failed}</p>
      ) : (
        <ul className="m-0 mt-2 flex list-none flex-col gap-4 p-0">
          {all.map((language) => (
            <li key={language.locale} className="min-w-0 border-l-2 border-border-subtle pl-4">
              <p className="m-0 text-sm font-medium text-fg-primary">{LOCALE_NAMES[language.locale]}</p>
              <p className="m-0 text-sm text-fg-secondary">
                {language.readers === 0 ? w.none : w.progress(language.readers, language.answered, language.total)}
              </p>
              {language.findings.length > 0 && (
                <details className="mt-1">
                  <summary className="cursor-pointer text-sm text-link underline underline-offset-4">{w.findings} ({language.findings.length})</summary>
                  <ul className="m-0 mt-2 flex list-none flex-col gap-3 p-0">
                    {language.findings.map((f, i) => (
                      <li key={`${f.key}-${i}`} className="min-w-0 text-sm">
                        <p className="m-0 font-mono text-caption text-fg-muted">{f.key} · {f.verdict}</p>
                        <p lang={language.locale} className="m-0 wrap-anywhere text-fg-primary">{f.shown}</p>
                        {f.suggestion && <p lang={language.locale} className="m-0 wrap-anywhere text-fg-secondary">→ {f.suggestion}</p>}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
