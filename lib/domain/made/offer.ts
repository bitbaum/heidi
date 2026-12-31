import { hostOf, linksIn } from "./source.ts";

/**
 * WHETHER WHAT SOMEBODY PUT IN THE CHAT IS WORK TO MAKE A PATH FROM: a job
 * advertisement, a page about where they work, or the wish for a course said
 * outright. It decides about one quiet line above the box and nothing else:
 * the message is sent and answered as ever.
 *
 * WORDS OF A JOB, IN THE SITE'S LANGUAGES, and at least three different ones:
 * a chat message that mentions a job has one, an advertisement has ten.
 */
const WORK = [
  "aufgaben", "anforderungen", "stelle", "pensum", "bewerbung", "erfahrung", "ausbildung", "team", "verantwort", "kenntnisse", "arbeitsort", "labor", "abteilung", "teilzeit", "vollzeit",
  "responsibilities", "requirements", "experience", "position", "role", "candidate", "skills", "laboratory", "department", "full-time", "part-time", "qualifications", "we offer", "your profile", "job",
  "missions", "exigences", "poste", "expérience", "candidature", "profil", "équipe", "laboratoire", "compétences", "taux d", "formation",
  "mansioni", "requisiti", "esperienza", "candidatura", "profilo", "competenze", "laboratorio", "reparto", "formazione",
  "обязанности", "требования", "опыт", "вакансия", "условия", "навыки", "лаборатори", "отдел",
] as const;
const WISH = /learning path|(?:language )?course for (?:me|my)|lernweg|lernpfad|kurs für (?:mich|meine)|parcours (?:pour|d.apprentissage)|percorso (?:per|di apprendimento)|via d.emprender|учебный (?:путь|план)|курс для (?:меня|моей)|leerwäg|lernwäg/iu;
/** Video and map links are about something to watch or find, not about work. */
const NOT_WORK = /(?:^|\.)(?:youtube\.com|youtu\.be|vimeo\.com|tiktok\.com|instagram\.com|maps\.app\.goo\.gl|goo\.gl|spotify\.com|srf\.ch|fragheidi\.ch)$/;
const LONG = 280;
const WORDS_NEEDED = 3;

export function offersPath(text: string): boolean {
  if (WISH.test(text)) return true;
  if (linksIn(text).some((link) => !NOT_WORK.test(hostOf(link)))) return true;
  if (text.length < LONG) return false;
  const lower = text.toLocaleLowerCase();
  return WORK.filter((word) => lower.includes(word)).length >= WORDS_NEEDED;
}
