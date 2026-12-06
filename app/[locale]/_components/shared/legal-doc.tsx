import { said, type LegalDoc, type LegalLang, type LegalPart } from "@/lib/config/stammtisch-legal";
import { CONTACT_EMAIL } from "@/lib/config/site";

/**
 * A legal text as it was written (`lib/config/stammtisch-legal.ts`): the
 * paragraphs in their order, each opening with its run-in heading, and the
 * one that is a warning in bold.
 *
 * `lang` goes on the wrapper because the text is German or English whatever
 * the page around it is in; the caller says so above it (`OtherLanguage`).
 * The address on the last line is the site's one contact address, not a copy.
 */
export function LegalParts({ parts, lang }: { parts: readonly LegalPart[]; lang: LegalLang }) {
  return (
    <div lang={lang} className="flex max-w-measure flex-col gap-4">
      {parts.flatMap((part, i) =>
        part.body.map((paragraph, j) => (
          <p key={`${i}-${j}`} className={`mb-0 text-base leading-relaxed ${part.strong ? "font-semibold text-fg-primary" : "text-fg-secondary"}`}>
            {j === 0 && part.heading && <strong className="font-semibold text-fg-primary">{part.heading} </strong>}
            {said(paragraph)}
          </p>
        )),
      )}
    </div>
  );
}

export function LegalText({ doc, lang }: { doc: LegalDoc; lang: LegalLang }) {
  return (
    <div lang={lang} className="flex max-w-measure flex-col gap-4">
      {doc.intro.map((paragraph) => (
        <p key={paragraph} className="mb-0 text-base leading-relaxed text-fg-secondary">
          {said(paragraph)}
        </p>
      ))}
      <LegalParts parts={doc.parts} lang={lang} />
      {doc.contactLabel && (
        <p className="mb-0 text-base leading-relaxed text-fg-secondary">
          {doc.contactLabel}:{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-link underline underline-offset-4 hover:text-accent">
            {CONTACT_EMAIL}
          </a>
        </p>
      )}
    </div>
  );
}
