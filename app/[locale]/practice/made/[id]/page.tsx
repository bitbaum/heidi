import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/config/seo";
import { pageCourseData, pageDictionary } from "@/lib/course/request";
import { isMadeId } from "@/lib/domain/made/made";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { exerciseWords } from "../../../_components/exercises/words-of";
import { MadeConversation } from "../../../_components/made/made-conversation";
import { situationKit } from "../../../_components/situations/situation-kit";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const dict = await pageDictionary(isLocale(raw) ? raw : DEFAULT_LOCALE);
  return pageMetadata(raw, null, { title: dict.learningPath.made.kicker, noindex: true });
}

/**
 * A CONVERSATION OF THE LEARNER'S OWN PATH (`lib/domain/made/`). The page
 * knows only the course and the words around it: the conversation itself is
 * in the learner's record, in the browser, so nothing of it is on a page
 * anybody else could open.
 */
export default async function MadePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  if (!isMadeId(id)) notFound();
  const locale: Locale = isLocale(raw) ? raw : DEFAULT_LOCALE;
  const dict = await pageDictionary(locale);
  const data = await pageCourseData();
  return (
    <MadeConversation
      key={id}
      id={id}
      locale={locale}
      t={dict.learningPath.made}
      caps={dict.reading.written.caps}
      meaningT={dict.meaning}
      kit={situationKit(locale, data)}
      words={exerciseWords(dict, locale)}
      sessionT={dict.session}
      speakingT={dict.speaking}
      freshT={dict.learning.resume}
    />
  );
}
