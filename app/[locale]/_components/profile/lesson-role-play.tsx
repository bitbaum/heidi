import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { authored, authoredLang, type Authored } from "@/lib/i18n/authored";

/** A lesson's role-play prompt, folded: the prompt is the pack's (`authored`), the words around it in every language. */
export function LessonRolePlay({ locale, prompt, t }: {
  locale: Locale;
  prompt: Authored;
  t: Pick<Dictionary["learning"]["path"], "rolePlayTry" | "rolePlayAlone">;
}) {
  return (
    <details className="mt-2 text-sm">
      <summary className="min-h-11 cursor-pointer py-3">{t.rolePlayTry}</summary>
      <p lang={authoredLang(prompt, locale)}>{authored(prompt, locale)}</p>
      <p className="mt-2 text-fg-secondary">{t.rolePlayAlone}</p>
    </details>
  );
}
