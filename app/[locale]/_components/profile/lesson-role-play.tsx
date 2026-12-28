import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { textIn, type Texts } from "@/lib/i18n/hand-written";

/** A lesson's role-play prompt, folded: the prompt in the reader's language where the course wrote it (`textIn`), the words around it in every language. */
export function LessonRolePlay({ locale, prompt, other, t }: {
  locale: Locale;
  prompt: Texts;
  /** Where the reader's language is not written: the language the course's meanings are in (`course/read-in.ts`). */
  other?: "de" | "en";
  t: Pick<Dictionary["learning"]["path"], "rolePlayTry" | "rolePlayAlone">;
}) {
  const shown = textIn(prompt, locale, other);
  return (
    <details className="mt-2 text-sm">
      <summary className="min-h-11 cursor-pointer py-3">{t.rolePlayTry}</summary>
      <p lang={shown.lang}>{shown.text}</p>
      <p className="mt-2 text-fg-secondary">{t.rolePlayAlone}</p>
    </details>
  );
}
