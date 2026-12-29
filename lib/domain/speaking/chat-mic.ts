import { LOCALE_TAGS, type Locale } from "../../i18n/locales.ts";
import { understoodPlan } from "./understood.ts";

/**
 * WHICH LANGUAGE THE CHAT'S MICROPHONE LISTENS IN.
 *
 * It listened in the language the site is read in, everywhere. That is right
 * for a question asked in one's own language, and wrong for «Talk with
 * Heidi» and a situation's role play, where the learner speaks what they are
 * learning. Tried on the live site on 2026-12-29 with the course's own
 * recordings: a French line heard as Russian came back as «2. Вакансы.
 * Возвращайте мне ваши dates до конца.», a Zurich German one as Russian
 * words that mean nothing; heard as French and as German, both came back as
 * said. Nobody saw it while there was one course and most readers read German.
 *
 * So a conversation in the language being learned is heard in it, the way a
 * lesson's speaking step already is (`understoodPlan`): the course's own
 * language where a recogniser writes it, the language it is written down in
 * where none does (Zurich German is written as German), and the reader's own
 * where no recogniser hears the course at all. Everywhere else the reader's.
 *
 * The tag's first part reaches `/api/transcribe` as `locale` (chatkit's
 * `postAudio`), and that route takes a site language: `chat-mic.test.ts`
 * holds every offered course to it.
 */
export function chatMicTag(page: Locale, practising: boolean, target: Heard | undefined, bridgeTag: string): string {
  return practiceTag(practising, target, bridgeTag) ?? LOCALE_TAGS[page];
}

type Heard = Parameters<typeof understoodPlan>[0];

/**
 * The tag a conversation in the language being learned is heard in, or null
 * where the microphone stays in the reader's own: outside such a
 * conversation, and for a course no recogniser hears.
 */
export function practiceTag(practising: boolean, target: Heard | undefined, bridgeTag: string): string | null {
  const heard = practising && target ? understoodPlan(target, bridgeTag) : null;
  return heard ? heard.language : null;
}
