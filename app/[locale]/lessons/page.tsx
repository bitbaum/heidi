import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";

/** «Lessons» is what people type; the lessons are the learner's path. */
export default async function LessonsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`${href(isLocale(locale) ? locale : DEFAULT_LOCALE, "practice")}/path`);
}
