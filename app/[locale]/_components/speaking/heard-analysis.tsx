"use client";

import type { GrammarFinding, Hesitation } from "@bitbaum/speechkit";
import type { Dictionary } from "@/lib/i18n";
import type { GrammarSkipped } from "@/lib/domain/speaking/varieties";

type T = Dictionary["speaking"];

/** The sentence for each reason the grammar was not checked (`grammarSkipped`). */
function notChecked(t: T, why: GrammarSkipped): string {
  switch (why) {
    case "language":
      return t.grammarNotForLanguage;
    case "unsure":
      return t.grammarUnsure;
    case "down":
      return t.grammarCheckerDown;
  }
}

/**
 * What the server could add about a transcribed take: grammar, and where the
 * long pauses fell.
 *
 * NOT CHECKED IS SHOWN AS NOT CHECKED, AND WHY. `null` renders a sentence
 * saying so, because an empty space where the grammar would be reads as "no
 * mistakes" on exactly the day the checker was down; and the sentence names
 * the reason (`grammarWhy`), because "not checked for this language" and "the
 * checker did not answer" ask different things of the learner.
 *
 * THE LIMIT IS THE LANGUAGE'S. The German «weil» example is shown only
 * beside a German check (`grammarLimitFor`, by the variety's recognition
 * language); every other language reads the general sentence.
 *
 * Findings are shown as what was said and what to say instead, and NOT with
 * the checker's explanation: LanguageTool explains in the language it checked,
 * and a German sentence in a Russian reader's page is the leak `display.ts`
 * exists to prevent. "den Buch → das Buch" needs no translation.
 */
export function HeardAnalysis({
  t,
  num,
  grammar,
  grammarWhy,
  lang,
  hesitated,
}: {
  t: T;
  num: (n: number) => string;
  grammar: { findings: GrammarFinding[]; total: number } | null | undefined;
  grammarWhy: GrammarSkipped;
  /** The checked variety's language (`recognitionLang`), for the limit sentence. */
  lang: string;
  hesitated: Hesitation[] | null | undefined;
}) {
  const limits: Readonly<Record<string, string>> = t.grammarLimitFor;
  return (
    <div className="mt-4 flex flex-col gap-4">
      {grammar !== undefined && (
        <div>
          <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.grammarTitle}</p>
          {grammar === null ? (
            <p className="mt-2 text-sm text-fg-muted" data-grammar-skipped={grammarWhy}>
              {notChecked(t, grammarWhy)}
            </p>
          ) : grammar.findings.length === 0 ? (
            <p className="mt-2 text-sm text-fg-secondary">{t.grammarClean}</p>
          ) : (
            <>
              <ul className="mt-2 flex flex-col gap-1.5">
                {grammar.findings.map((f) => (
                  <li key={`${f.offset}-${f.ruleId}`} className="text-base leading-snug">
                    <span className="text-fg-secondary line-through decoration-danger">{f.text}</span>
                    {/* EVERY alternative, not the first. LanguageTool cannot tell
                        which case the speaker meant: for "Er hat den Buch
                        gelesen" it offered "dem Buch" FIRST and "das Buch"
                        second (measured live). Showing only the first would
                        hand a learner a wrong correction as if it were the
                        answer. With several, the page says so beneath. */}
                    {f.replacements.length > 0 && (
                      <>
                        <span aria-hidden="true" className="mx-2 text-fg-muted">
                          →
                        </span>
                        {f.replacements.map((r, i) => (
                          <span key={r}>
                            {i > 0 && <span className="mx-1.5 text-fg-muted">·</span>}
                            <span className="font-medium text-fg-primary">{r}</span>
                          </span>
                        ))}
                      </>
                    )}
                  </li>
                ))}
              </ul>
              {grammar.findings.some((f) => f.replacements.length > 1) && (
                <p className="mt-1 text-sm text-fg-muted">{t.grammarAlternatives}</p>
              )}
              {grammar.total > grammar.findings.length && (
                <p className="mt-1 text-sm text-fg-muted">
                  {t.grammarMore.replace("{shown}", num(grammar.findings.length)).replace("{total}", num(grammar.total))}
                </p>
              )}
            </>
          )}
          {/* The limit, beside a result — a clean result from a partial
              checker is only honest if the reader knows it is partial. With
              no result there is no checker to describe. */}
          {grammar !== null && <p className="mt-2 max-w-measure text-sm leading-relaxed text-fg-muted">{limits[lang] ?? t.grammarLimit}</p>}
        </div>
      )}

      {hesitated && hesitated.length > 0 && (
        <div>
          <p className="font-mono text-caption uppercase tracking-caps text-fg-muted">{t.hesitationTitle}</p>
          <ul className="mt-2 flex flex-col gap-1">
            {hesitated.map((h) => (
              <li key={h.index} className="text-base text-fg-primary">
                {t.hesitationBefore.replace("{s}", num(Math.round(h.ms / 100) / 10)).replace("{word}", h.before)}
              </li>
            ))}
          </ul>
          <p className="mt-2 max-w-measure text-sm leading-relaxed text-fg-muted">{t.hesitationNote}</p>
        </div>
      )}
    </div>
  );
}
