import type { Locale } from "@/lib/i18n/locales";

export function LessonRolePlay({ locale, prompt }: {
  locale: Locale;
  prompt: { de: string; en: string };
}) {
  const language = locale === "de" ? "de" : "en";
  return (
    <details lang={language} className="mt-2 text-sm">
      <summary className="min-h-11 cursor-pointer py-3">
        {language === "de" ? "Rollenspiel üben" : "Try a role-play"}
      </summary>
      <p>{prompt[language]}</p>
      <p className="mt-2 text-fg-secondary">
        {language === "de" ? "Allein? Sprich beide Rollen laut." : "On your own? Say both parts aloud."}
      </p>
    </details>
  );
}
