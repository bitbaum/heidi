import type { AdminLang } from "../admin-lang.ts";
import type { CourseId } from "../../course/registry.ts";
import { CATALOGUE } from "../../course/catalogue.ts";

type Notes = { region: string; open: readonly string[] };

/**
 * Where a course's language is spoken, and what is still open about it, for
 * the back office's «Content» screen. The catalogue says both in English for
 * the docs; here they are in the back office's other languages.
 */
const NOTES: Readonly<Record<Exclude<AdminLang, "en">, Readonly<Record<string, Notes>>>> = {
  de: {
    "gsw-zh": { region: "Kanton Zürich", open: [] },
    "de-ch": { region: "Deutschschweiz", open: [] },
    "it-ch": { region: "Tessin und italienischsprachiges Graubünden", open: ["Welche GER-Stufen die erste Ausgabe umfasst", "Eine Person aus dem Tessin, die die Sätze liest"] },
    "fr-ch": { region: "Romandie", open: ["Welche Pflegebetriebe in der Romandie zuerst gefragt werden", "Wer aus der Romandie die Sätze zuerst liest (noch hat das niemand getan)"] },
    rm: { region: "Rätoromanisches Graubünden", open: ["Ein Kurs je Idiom (Sursilvan, Sutsilvan, Surmiran, Puter, Vallader); der erste Kurs lehrt Rumantsch Grischun", "Jemand mit Rätoromanisch als Muttersprache, der die Sätze liest (offen seit 31.12.2026)"] },
    en: { region: "Überall in der Schweiz, vor allem bei der Arbeit", open: [] },
  },
  ru: {
    "gsw-zh": { region: "Кантон Цюрих", open: [] },
    "de-ch": { region: "Немецкоязычная Швейцария", open: [] },
    "it-ch": { region: "Тичино и италоязычный Граубюнден", open: ["Какие уровни CEFR войдут в первый выпуск", "Нужен житель Тичино, который прочитает фразы"] },
    "fr-ch": { region: "Романдия", open: ["Какие учреждения по уходу в Романдии спросить первыми", "Кто из Романдии первым прочитает фразы (пока никто не читал)"] },
    rm: { region: "Ретороманский Граубюнден", open: ["Отдельный курс для каждого местного варианта (Sursilvan, Sutsilvan, Surmiran, Puter, Vallader); первый курс учит общему Rumantsch Grischun", "Нужен человек с родным ретороманским, который прочитает фразы (открыто с 31.12.2026)"] },
    en: { region: "Вся Швейцария, прежде всего на работе", open: [] },
  },
};

export function courseNotes(lang: AdminLang, id: CourseId): Notes {
  const course = CATALOGUE.find((c) => c.id === id)!;
  return lang === "en" ? course : (NOTES[lang][id] ?? course);
}
