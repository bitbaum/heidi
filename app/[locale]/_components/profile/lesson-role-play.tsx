import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";

/** A lesson's role-play prompt, folded: the prompt is written in German and English, the words around it in every language. */
export function LessonRolePlay({ locale, prompt, t }: {
  locale: Locale;
  prompt: { de: string; en: string };
  t: Pick<Dictionary["learning"]["path"], "rolePlayTry" | "rolePlayAlone">;
}) {
  const language = locale === "de" || locale === "gsw" ? "de" : "en";
  return (
    <details className="mt-2 text-sm">
      <summary className="min-h-11 cursor-pointer py-3">{t.rolePlayTry}</summary>
      <p lang={language}>{prompt[language]}</p>
      <p className="mt-2 text-fg-secondary">{t.rolePlayAlone}</p>
    </details>
  );
}
