import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { AdultOnly } from "../_components/social/adult-only";

/** X01: an adult social surface; closed on a child's profile (`lib/domain/social/child.ts`). */
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  return (
    <AdultOnly locale={locale} t={getDictionary(locale).social}>
      {children}
    </AdultOnly>
  );
}
