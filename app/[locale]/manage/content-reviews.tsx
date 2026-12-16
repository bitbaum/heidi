import { run } from "@/lib/db/run";
import { contentReviewSummary, readQuestionShown } from "@/lib/domain/review/content";
import { operatorWords } from "@/lib/i18n/dictionaries/operator";

/**
 * Every «Not right?» about a word or a dialect form, and every «I don't
 * agree» under a challenge question (`content_reviews`), from
 * invited readers and from learners alike, newest first, to correct by hand.
 * Lines reported from a situation land with the invited readers' answers
 * above (`line_reviews`), where a line's standing is already counted.
 */
export async function ContentReviews({ locale }: { locale: string }) {
  const w = operatorWords(locale).quality.readers.content;
  const all = await contentReviewSummary(run).catch(() => null);
  return (
    <div className="mb-8 max-w-measure" data-owner-content-reviews>
      <h2 className="kicker">{w.title}</h2>
      {!all ? (
        <p className="mb-0 mt-2 text-sm text-fg-muted">{w.failed}</p>
      ) : all.readers === 0 ? (
        <p className="mb-0 mt-2 text-sm text-fg-muted">{w.none}</p>
      ) : (
        <>
          <p className="mb-0 mt-2 text-sm text-fg-secondary">{w.progress(all.readers, all.learners)}</p>
          {all.findings.length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer text-sm text-link underline underline-offset-4">{w.findings} ({all.findings.length})</summary>
              <ul className="m-0 mt-2 flex list-none flex-col gap-3 p-0">
                {all.findings.map((f, i) => (
                  <li key={`${f.kind}-${f.key}-${i}`} className="min-w-0 text-sm" data-content-finding={f.kind}>
                    <p className="m-0 font-mono text-caption text-fg-muted">{f.kind === "question" ? w.question : f.kind} · {f.key} · {f.verdict} · {f.invited ? w.invited : w.learner}{f.origin ? ` · ${f.origin}` : ""}</p>
                    {f.kind === "question" ? (
                      <>
                        <p className="m-0 wrap-anywhere text-fg-primary">{readQuestionShown(f.shown).question}</p>
                        <p className="m-0 wrap-anywhere text-fg-secondary">{w.counted}: {readQuestionShown(f.shown).right}</p>
                        {f.suggestion && <p className="m-0 wrap-anywhere text-fg-secondary">{w.player}: {f.suggestion}</p>}
                      </>
                    ) : (
                      <>
                        <p className="m-0 wrap-anywhere text-fg-primary">{f.shown}</p>
                        {f.suggestion && <p className="m-0 wrap-anywhere text-fg-secondary">→ {f.suggestion}</p>}
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </div>
  );
}
