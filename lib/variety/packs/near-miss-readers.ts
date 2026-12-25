import type { NearMissTables } from "../pack.ts";
import { HEARD_MISSES_FR, HEARD_MISSES_IT, HEARD_MISSES_RU } from "./heard-misses-readers.ts";

/**
 * FRENCH, ITALIAN AND RUSSIAN, where they only EXPLAIN a course: no course is
 * bridged through them, so there is no `Bridge` to hang them on, but a reader
 * whose meanings are in them is asked «Is that right?» like everybody else
 * (`near-miss-tables.ts`).
 *
 * The rule is the one of `english-gloss.ts`: one thing turned, and what comes
 * out is a sentence somebody could have said. These three languages agree
 * and decline, so a word is here only with others of its own gender and case.
 * Left out or guarded, each after reading every sentence the tables make
 * (2026-12-24):
 *
 *   fr  neuf         also «new» («tout est neuf»): only before what is counted
 *   fr  quatre       «quatre-vingts»
 *   fr  train        «en train de»
 *   it  domenica     the one day that is feminine
 *   it  sei          «six», and also «you are»
 *   it  treno/bus    «il treno», «l'autobus»: the article gives it away
 *   ru  days         only after «в», where Monday and Thursday share a form
 *                    and so do Friday and Saturday
 *   ru  три          «три недели» but «две недели»: only before a noun that
 *                    takes «два»
 *   ru  могу/должен  the speaker's gender would have to be known
 *   ru  дочь         the accusative looks the same («ждёт дочь»), «сестра» not
 *   this morning/this evening, later/earlier: the tense gives them away
 */
const FRENCH: NearMissTables = {
  days: ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"],
  numbers: [["deux", "trois"], ["six", "sept"], ["dix", "douze"]],
  pairs: [["gauche", "droite"], ["fille", "sœur"], ["fils", "frère"]],
  guarded: [
    ["(?<=(?<!que )(?:je|tu) )peux(?= [\\p{L}'’]+(?:er|ir|re)(?![\\p{L}]))", "dois", "cased"],
    ["(?<=(?<!que )(?:je|tu) )dois(?= [\\p{L}'’]+(?:er|ir|re)(?![\\p{L}]))", "peux", "cased"],
    ["(?<=vous )pouvez(?= [\\p{L}'’]+(?:er|ir|re)(?![\\p{L}]))", "devez", "cased"],
    ["(?<=vous )devez(?= [\\p{L}'’]+(?:er|ir|re)(?![\\p{L}]))", "pouvez", "cased"],
    ["quatre(?!-)", "cinq"], ["cinq", "quatre"],
    ["huit(?= (?:heures|francs))", "neuf"], ["neuf(?= (?:heures|francs))", "huit"],
    ["(?<=(?:demain|hier|le) )matin", "soir"],
    ["(?<=(?:demain|hier|le) )soir", "matin"],
    ["(?<=(?:deux|trois|quatre|cinq|dix) )minutes", "heures"],
    ["(?<=(?:un|le|du) )café", "thé"], ["(?<=(?:un|le|du) )thé", "café"],
    ["(?<=(?:un|le|du|mon) )train(?! de)", "bus"],
  ],
  written: HEARD_MISSES_FR,
};

const ITALIAN: NearMissTables = {
  days: ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"],
  numbers: [["due", "tre"], ["quattro", "cinque"], ["dieci", "dodici"]],
  pairs: [["destra", "sinistra"], ["figlia", "sorella"], ["mattina", "sera"]],
  guarded: [
    ["(?<!(?:cosa|come|dove|cui|non) )posso(?= [\\p{L}]+(?:are|ere|ire|arla|arle|arsi)(?![\\p{L}]))", "devo", "cased"],
    ["(?<!(?:cosa|come|dove|cui|non) )devo(?= [\\p{L}]+(?:are|ere|ire|arla|arle|arsi)(?![\\p{L}]))", "posso", "cased"],
    ["(?<!(?:cosa|come|dove|cui|non) )può(?= (?!succedere)[\\p{L}]+(?:are|ere|ire|arla|arle|arsi)(?![\\p{L}]))", "deve", "cased"],
    ["(?<!(?:cosa|come|dove|cui|non) )deve(?= [\\p{L}]+(?:are|ere|ire|arla|arle|arsi)(?![\\p{L}]))", "può", "cased"],
    ["(?<=(?:due|tre|quattro|cinque|dieci) )minuti", "ore"],
    ["(?<=(?:mio|suo|tuo) )figlio", "fratello"], ["(?<=(?:mio|suo|tuo) )fratello", "figlio"],
    ["(?<=(?:un|il) )caffè", "tè"], ["(?<=(?:un|il) )tè", "caffè"],
  ],
  written: HEARD_MISSES_IT,
};

const RUSSIAN: NearMissTables = {
  days: [],
  numbers: [["пять", "шесть"], ["семь", "восемь"], ["десять", "двенадцать"], ["двух", "трёх"]],
  pairs: [["утром", "вечером"], ["слева", "справа"]],
  guarded: [
    ["(?<!-)два(?!-)", "три"],
    ["(?<!-)три(?= (?:с половиной|(?:часа|раза|франка|дня|месяца|пункта|ключа|поступления|градуса)(?![\\p{L}])))", "два"],
    ["(?<=в )понедельник", "четверг"], ["(?<=в )четверг", "понедельник"],
    ["(?<=в )пятницу", "субботу"], ["(?<=в )субботу", "пятницу"], ["(?<=в )среду", "пятницу"],
    ["(?<=(?:мой|твой|ваш) )сын", "брат"], ["(?<=(?:мой|твой|ваш) )брат", "сын"],
    ["(?<=(?:^|(?:я|моя|твоя|ваша) ))дочь", "сестра"], ["сестра", "дочь"],
    ["(?<=(?:пять|десять|двадцать) )минут", "часов"],
    ["(?<=(?:две|три|четыре) )минуты", "часа"],
    ["(?<!не )можно(?= [\\p{L}]+(?:ть|ться)(?![\\p{L}]))", "нужно", "cased"],
    ["(?<!(?:не|ещё) )нужно(?= [\\p{L}]+(?:ть|ться)(?![\\p{L}]))", "можно", "cased"],
  ],
  written: HEARD_MISSES_RU,
};

export const READER_TABLES: Readonly<Record<string, NearMissTables>> = { fr: FRENCH, it: ITALIAN, ru: RUSSIAN };
