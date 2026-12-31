import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { adminLang } from "@/lib/i18n/admin-lang";
import { toolWords } from "../tool-words";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, null, { title: toolWords(adminLang(locale)).confirmTitle, noindex: true });
}

/** Folded into `/owner`, which says where the caller stands instead of answering 404. Kept so a link already sent still works. */
export default async function ConfirmOwnerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${locale}/owner`);
}
