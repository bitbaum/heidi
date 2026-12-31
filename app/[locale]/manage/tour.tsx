import { Suspense } from "react";
import { MANAGE_GUIDES, guideVoice } from "@/lib/config/manage-guide";
import { adminLang } from "@/lib/i18n/admin-lang";
import { promoteWords } from "@/lib/i18n/dictionaries/promote";
import { Walkthrough } from "./walkthrough";

/** The walkthrough in the reader's language: only that language's words go to the browser. On every screen a step stands on. */
export function Tour({ locale, offer }: { locale: string; offer: boolean }) {
  const lang = adminLang(locale);
  return (
    <Suspense>
      <Walkthrough base={`/${locale}`} guide={MANAGE_GUIDES[lang]} lang={lang} offer={offer} voice={guideVoice(lang)} words={promoteWords(lang).tour} />
    </Suspense>
  );
}
