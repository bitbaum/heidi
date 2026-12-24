import { isLocale } from "@/lib/i18n/locales";
import { shareCard } from "@/app/share-card";

/** The share image of every page in this language (`lib/config/seo.ts`). */
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response(null, { status: 404 });
  return shareCard(locale, { headers: { "Cache-Control": "public, max-age=86400" } });
}
