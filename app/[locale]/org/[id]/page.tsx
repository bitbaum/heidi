import type { Metadata } from "next";
import { pageMetadata } from "@/lib/config/seo";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { OrgView } from "./view";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = getDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.org.eyebrow, noindex: true });
}

/** The team's page, its people first on a phone (`view.tsx`). */
export default async function OrgTeamPage({ params, searchParams }: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ failed?: string }> }) {
  return <OrgView params={params} view="team" failed={(await searchParams).failed === "1"} />;
}
