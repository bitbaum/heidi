import type { CourseText } from "./course-text.ts";
import { LOCALES, type Locale } from "../locales.ts";

/**
 * What every course entered from zero and glossed in English says
 * differently from the Zurich course, whatever the language (Swiss French,
 * Swiss Italian, Romansh):
 *
 *   - the meaning under a heard line is English, not German («In German»
 *     stood over «Hi, you must be Ana!»);
 *   - saying a line aloud has no mark, and the reason given was dialect's;
 *   - recognition writes the language spoken, not Standard German;
 *   - the footer and the landing page name the course, not Swiss German.
 *
 * `{variety}` and its forms are the course's name (`course-words.ts`).
 * French needs the article in front of the name and so is the course's own
 * (`french` below): «le français de Suisse romande», «l’italien de Suisse».
 */
const SHARED: Readonly<Record<Exclude<Locale, "fr">, CourseText>> = {
  en: {
    footer: { tagline: "Understand {variety}, then take part." },
    home: { headline: "Understand {variety}. Then write like someone from here.", eyebrow: "{Variety} · from your first word" },
    situationRun: {
      follow: { german: "In English" },
      turn: {
        speakNote: "You then hear yourself and see the line {varietyIn}. There is no mark.",
        understoodNote: "Sends this one recording to be written down; it is not kept.",
      },
    },
  },
  de: {
    footer: { tagline: "{Variety} verstehen, und dann mitreden." },
    home: { headline: "{Variety} verstehen. Dann schreiben wie jemand von hier.", eyebrow: "{Variety} · ab dem ersten Wort" },
    situationRun: {
      follow: { german: "Auf Englisch" },
      turn: {
        speakNote: "Du hörst dich danach selbst an und siehst den Satz {varietyIn}. Eine Note gibt es nicht.",
        understoodNote: "Schickt diese eine Aufnahme zum Mitschreiben; gespeichert wird sie nicht.",
      },
    },
  },
  gsw: {
    footer: { tagline: "{Variety} verstaa, und dänn mitrede." },
    home: { headline: "{Variety} verstaa. Dänn schriibe wie öpper vo do.", eyebrow: "{Variety} · ab em erschte Wort" },
    situationRun: {
      follow: { german: "Uf Änglisch" },
      turn: {
        speakNote: "Du losisch dich nachher sälber aa und gsehsch de Satz {varietyIn}. E Note gits nöd.",
        understoodNote: "Schickt die eint Uufnahm zum Mitschriibe; gspeicheret wird si nöd.",
      },
    },
  },
  it: {
    footer: { tagline: "Capire {theVariety}, e poi partecipare." },
    home: { headline: "Capire {theVariety}. E poi scrivere come chi è di qui.", eyebrow: "{Variety} · dalla prima parola" },
    situationRun: {
      follow: { german: "In inglese" },
      turn: {
        speakNote: "Poi ti riascolti e vedi la frase {varietyIn}. Non c'è un voto.",
        understoodNote: "Invia questa sola registrazione per essere trascritta; non viene conservata.",
      },
    },
  },
  rm: {
    footer: { tagline: "Chapir il {variety}, e lura far part." },
    home: { headline: "Chapir il {variety}. E lura scriver sco insatgi da qua.", eyebrow: "{Variety} · dal emprim pled" },
    situationRun: {
      follow: { german: "Per englais" },
      turn: {
        speakNote: "Suenter taidlas ti tatez e vesas la frasa {varietyIn}. I na dat nagina nota.",
        understoodNote: "Trametta be questa registraziun per la transcriver; ella na vegn betg conservada.",
      },
    },
  },
  ru: {
    footer: { tagline: "Понимать {variety} — и начать участвовать." },
    home: { headline: "Понимать {variety}. А потом писать как местные.", eyebrow: "{Variety} · с первого слова" },
    situationRun: {
      follow: { german: "По-английски" },
      turn: {
        speakNote: "Потом ты слушаешь себя и видишь фразу {varietyIn}. Оценки нет.",
        understoodNote: "Отправляет эту одну запись на расшифровку; она не сохраняется.",
      },
    },
  },
};

/** The French sentences, with the course's name and its article written out. */
type FrenchNames = { tagline: string; headline: string; eyebrow: string };

const french = (names: FrenchNames): CourseText => ({
  footer: { tagline: names.tagline },
  home: { headline: names.headline, eyebrow: names.eyebrow },
  situationRun: {
    follow: { german: "En anglais" },
    turn: {
      speakNote: "Tu t'écoutes ensuite et tu vois la phrase {varietyIn}. Il n'y a pas de note.",
      understoodNote: "Envoie ce seul enregistrement pour être transcrit ; il n'est pas conservé.",
    },
  },
});

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** Two sets of a course's words as one: `b`'s over `a`'s, key by key (a list is `b`'s whole). */
function merged(a: CourseText, b: CourseText | undefined): CourseText {
  if (!b) return a;
  const out: Record<string, unknown> = { ...a };
  for (const [key, value] of Object.entries(b)) out[key] = isObject(value) && isObject(out[key]) ? merged(out[key] as CourseText, value as CourseText) : value;
  return out as CourseText;
}

/** A course from zero: the shared replacements, its French, and its own words over both. */
function fromZero(names: FrenchNames, own: Partial<Record<Locale, CourseText>>): Partial<Record<Locale, CourseText>> {
  const out: Partial<Record<Locale, CourseText>> = {};
  for (const locale of LOCALES) out[locale] = merged(locale === "fr" ? french(names) : SHARED[locale], own[locale]);
  return out;
}

/**
 * The Swiss French course's own interface words (`course-text.ts`).
 *
 * The chat's two example messages are lines of the course's own scenes, with
 * their sources there: the neighbour's invitation (`neighbours`, line 14) and
 * a colleague's question (`team-meeting`, line 2).
 */
const FR_NEIGHBOUR = "Au fait, passez donc pour l'apéro samedi, vers dix-huit heures.";
const FR_COLLEAGUE = "Ana, tu peux nous dire où on en est avec le client de Genève ?";
export const FR_CH_TEXT: Partial<Record<Locale, CourseText>> = fromZero(
  {
    tagline: "Comprendre le français de Suisse romande, puis participer.",
    headline: "Comprendre le français de Suisse romande. Puis écrire comme quelqu'un d'ici.",
    eyebrow: "Français de Suisse romande · dès le premier mot",
  },
  {
    en: {
      footer: { place: "Romandie, Switzerland" },
      situations: { verified: "Every line is checked by machine against the course's rules for Swiss French, such as «septante» where France says «soixante-dix»." },
      voice: {
        settingsBody: "Nothing is ever spoken until you ask for it. Heidi reads with a French voice from your device, a Swiss one where it has one.",
      },
      writing: {
        lead: "How Romandie writes French: numbers, francs, times and the words of Romandie. Every rule names its source.",
        lessons: { "writing-forms": "Numbers, francs and times" },
      },
      chat: { examples: [{ text: FR_NEIGHBOUR }, {}, { text: FR_COLLEAGUE }] },
    },
    de: {
      footer: { place: "Romandie, Schweiz" },
      situations: { verified: "Jeder Satz ist maschinell auf die Regeln des Kurses für Schweizer Französisch geprüft, etwa «septante», wo Frankreich «soixante-dix» sagt." },
      voice: {
        settingsBody: "Nichts wird gesprochen, bevor du darum bittest. Heidi liest mit einer französischen Stimme deines Geräts, mit einer schweizerischen, wo es eine hat.",
      },
      writing: {
        lead: "Wie die Romandie Französisch schreibt: Zahlen, Franken, Uhrzeiten und die Wörter der Romandie. Jede Regel nennt ihre Quelle.",
        lessons: { "writing-forms": "Zahlen, Franken und Uhrzeiten" },
      },
      chat: { examples: [{ text: FR_NEIGHBOUR }, {}, { text: FR_COLLEAGUE }] },
    },
    gsw: {
      footer: { place: "Romandie, Schwiiz" },
      situations: { verified: "Jede Satz isch maschinell uf d Regle vom Kurs für Schwiizer Französisch prüeft, zum Biispil «septante», wo Frankriich «soixante-dix» seit." },
      voice: {
        settingsBody: "Nüt wird gseit, bevor du drum bittisch. D Heidi list mit ere französische Stimm vo dim Grät, mit ere schwiizerische, wo s eini hät.",
      },
      writing: {
        lead: "Wie d Romandie Französisch schriibt: Zahle, Franke, Uhrziite und d Wörter vo de Romandie. Jedi Regle seit, wohär si chunnt.",
        lessons: { "writing-forms": "Zahle, Franke und Uhrziite" },
      },
      chat: { examples: [{ text: FR_NEIGHBOUR }, {}, { text: FR_COLLEAGUE }] },
    },
    fr: {
      footer: { place: "Suisse romande" },
      situations: { verified: "Chaque phrase est vérifiée automatiquement selon les règles du cours pour le français de Suisse romande, comme « septante » là où la France dit « soixante-dix »." },
      voice: {
        settingsBody: "Rien n'est jamais lu avant que tu le demandes. Heidi lit avec une voix française de ton appareil, une voix suisse s'il en a une.",
      },
      writing: {
        lead: "Comment la Suisse romande écrit le français : les nombres, les francs, les heures et les mots romands. Chaque règle cite sa source.",
        lessons: { "writing-forms": "Nombres, francs et heures" },
      },
      chat: { examples: [{ text: FR_NEIGHBOUR }, {}, { text: FR_COLLEAGUE }] },
    },
    it: {
      footer: { place: "Romandia, Svizzera" },
      situations: { verified: "Ogni frase è verificata automaticamente secondo le regole del corso per il francese svizzero, come «septante» dove la Francia dice «soixante-dix»." },
      voice: {
        settingsBody: "Nulla viene letto prima che tu lo chieda. Heidi legge con una voce francese del tuo apparecchio, svizzera se ne ha una.",
      },
      writing: {
        lead: "Come la Romandia scrive il francese: i numeri, i franchi, gli orari e le parole romande. Ogni regola cita la sua fonte.",
        lessons: { "writing-forms": "Numeri, franchi e orari" },
      },
      chat: { examples: [{ text: FR_NEIGHBOUR }, {}, { text: FR_COLLEAGUE }] },
    },
    rm: {
      footer: { place: "Romandia, Svizra" },
      situations: { verified: "Mintga frasa è controllada automaticamain tenor las reglas dal curs per il franzos svizzer, sco «septante», nua che la Frantscha di «soixante-dix»." },
      voice: {
        settingsBody: "Nagut na vegn legì avant che ti al dumondas. Heidi legia cun ina vusch franzosa da tes apparat, cun ina svizra, sch'el ha ina.",
      },
      writing: {
        lead: "Co che la Romandia scriva franzos: ils dumbers, ils francs, las uras ed ils pleds romands. Mintga regla numna sia funtauna.",
        lessons: { "writing-forms": "Dumbers, francs ed uras" },
      },
      chat: { examples: [{ text: FR_NEIGHBOUR }, {}, { text: FR_COLLEAGUE }] },
    },
    ru: {
      footer: { place: "Романдия, Швейцария" },
      situations: { verified: "Каждая фраза автоматически проверена по правилам курса швейцарского французского, например «septante» там, где во Франции говорят «soixante-dix»." },
      voice: {
        settingsBody: "Ничего не звучит, пока ты не попросишь. Хайди читает французским голосом твоего устройства, швейцарским, если он есть.",
      },
      writing: {
        lead: "Как в Романдии пишут по-французски: числа, франки, время и романдские слова. У каждого правила указан источник.",
        lessons: { "writing-forms": "Числа, франки и время" },
      },
      chat: { examples: [{ text: FR_NEIGHBOUR }, {}, { text: FR_COLLEAGUE }] },
    },
  },
);

/**
 * The Swiss Italian course's own interface words (`course-text.ts`).
 *
 * The chat's two example messages are lines of the course's own scenes, with
 * their sources there: the neighbours' party (`neighbours`, line 13) and the
 * meeting on the first day (`at-work`, line 14).
 */
const IT_NEIGHBOUR = "Sabato facciamo una piccola festa, scusate già da ora per il rumore.";
const IT_COLLEAGUE = "Alle tre abbiamo una breve riunione di squadra.";
export const IT_CH_TEXT: Partial<Record<Locale, CourseText>> = fromZero(
  {
    tagline: "Comprendre l’italien de Suisse, puis participer.",
    headline: "Comprendre l’italien de Suisse. Puis écrire comme quelqu'un d'ici.",
    eyebrow: "Italien de Suisse · dès le premier mot",
  },
  {
    en: {
      footer: { place: "Italian-speaking Switzerland" },
      situations: { verified: "Every line is checked by machine against the course's rules for Swiss Italian, such as «licenza di condurre» where Italy says «patente di guida»." },
      voice: {
        settingsBody: "Nothing is ever spoken until you ask for it. Heidi reads with an Italian voice from your device.",
      },
      writing: {
        lead: "How Switzerland writes Italian: times, francs and thousands, quotation marks, letters and the Swiss words. Every rule names its source.",
        lessons: { "writing-forms": "Numbers, francs, times, quotation marks and letters" },
      },
      chat: { examples: [{ text: IT_NEIGHBOUR }, {}, { text: IT_COLLEAGUE }] },
    },
    de: {
      footer: { place: "Italienische Schweiz" },
      situations: { verified: "Jeder Satz ist maschinell auf die Regeln des Kurses für Schweizer Italienisch geprüft, etwa «licenza di condurre», wo Italien «patente di guida» sagt." },
      voice: {
        settingsBody: "Nichts wird gesprochen, bevor du darum bittest. Heidi liest mit einer italienischen Stimme deines Geräts.",
      },
      writing: {
        lead: "Wie die Schweiz Italienisch schreibt: Uhrzeiten, Franken und Tausender, Anführungszeichen, Briefe und die Schweizer Wörter. Jede Regel nennt ihre Quelle.",
        lessons: { "writing-forms": "Zahlen, Franken, Uhrzeiten, Anführungszeichen und Briefe" },
      },
      chat: { examples: [{ text: IT_NEIGHBOUR }, {}, { text: IT_COLLEAGUE }] },
    },
    gsw: {
      footer: { place: "Italiänischi Schwiiz" },
      situations: { verified: "Jede Satz isch maschinell uf d Regle vom Kurs für Schwiizer Italiänisch prüeft, zum Biispil «licenza di condurre», wo Italie «patente di guida» seit." },
      voice: {
        settingsBody: "Nüt wird gseit, bevor du drum bittisch. D Heidi list mit ere italiänische Stimm vo dim Grät.",
      },
      writing: {
        lead: "Wie d Schwiiz Italiänisch schriibt: Uhrziite, Franke und Tuusiger, Aafüehrigszeiche, Brief und d Schwiizer Wörter. Jedi Regle seit, wohär si chunnt.",
        lessons: { "writing-forms": "Zahle, Franke, Uhrziite, Aafüehrigszeiche und Brief" },
      },
      chat: { examples: [{ text: IT_NEIGHBOUR }, {}, { text: IT_COLLEAGUE }] },
    },
    fr: {
      footer: { place: "Suisse italienne" },
      situations: { verified: "Chaque phrase est vérifiée automatiquement selon les règles du cours pour l’italien de Suisse, comme « licenza di condurre » là où l’Italie dit « patente di guida »." },
      voice: {
        settingsBody: "Rien n'est jamais lu avant que tu le demandes. Heidi lit avec une voix italienne de ton appareil.",
      },
      writing: {
        lead: "Comment la Suisse écrit l’italien : les heures, les francs et les milliers, les guillemets, les lettres et les mots suisses. Chaque règle cite sa source.",
        lessons: { "writing-forms": "Nombres, francs, heures, guillemets et lettres" },
      },
      chat: { examples: [{ text: IT_NEIGHBOUR }, {}, { text: IT_COLLEAGUE }] },
    },
    it: {
      footer: { place: "Svizzera italiana" },
      situations: { verified: "Ogni frase è verificata automaticamente secondo le regole del corso per l’italiano svizzero, come «licenza di condurre» dove l’Italia dice «patente di guida»." },
      voice: {
        settingsBody: "Nulla viene letto prima che tu lo chieda. Heidi legge con una voce italiana del tuo apparecchio.",
      },
      writing: {
        lead: "Come la Svizzera scrive l’italiano: gli orari, i franchi e le migliaia, le virgolette, le lettere e le parole svizzere. Ogni regola cita la sua fonte.",
        lessons: { "writing-forms": "Numeri, franchi, orari, virgolette e lettere" },
      },
      chat: { examples: [{ text: IT_NEIGHBOUR }, {}, { text: IT_COLLEAGUE }] },
    },
    rm: {
      footer: { place: "Svizra taliana" },
      situations: { verified: "Mintga frasa è controllada automaticamain tenor las reglas dal curs per il talian svizzer, sco «licenza di condurre», nua che l’Italia di «patente di guida»." },
      voice: {
        settingsBody: "Nagut na vegn legì avant che ti al dumondas. Heidi legia cun ina vusch taliana da tes apparat.",
      },
      writing: {
        lead: "Co che la Svizra scriva talian: las uras, ils francs ed ils milli, las virgulettas, las brevs ed ils pleds svizzers. Mintga regla numna sia funtauna.",
        lessons: { "writing-forms": "Dumbers, francs, uras, virgulettas e brevs" },
      },
      chat: { examples: [{ text: IT_NEIGHBOUR }, {}, { text: IT_COLLEAGUE }] },
    },
    ru: {
      footer: { place: "Итальянская Швейцария" },
      situations: { verified: "Каждая фраза автоматически проверена по правилам курса швейцарского итальянского, например «licenza di condurre» там, где в Италии говорят «patente di guida»." },
      voice: {
        settingsBody: "Ничего не звучит, пока ты не попросишь. Хайди читает итальянским голосом твоего устройства.",
      },
      writing: {
        lead: "Как в Швейцарии пишут по-итальянски: время, франки и тысячи, кавычки, письма и швейцарские слова. У каждого правила указан источник.",
        lessons: { "writing-forms": "Числа, франки, время, кавычки и письма" },
      },
      chat: { examples: [{ text: IT_NEIGHBOUR }, {}, { text: IT_COLLEAGUE }] },
    },
  },
);

/**
 * The Romansh course's own interface words (`course-text.ts`).
 *
 * `verified` says what is true of the lines: every word was looked up in the
 * Pledari Grond and each line names its entry (`rm-first-steps.ts`). No voice
 * and no writing lessons: the course has neither (`capabilities.tts: false`,
 * no written conventions), so their words are not replaced. The chat's two
 * example messages are lines of the greeting scene (`rm-greetings`, lines 10
 * and 8), each with its Pledari Grond entry there.
 */
const RM_WELCOME = "Bainvegni a Cuira!";
const RM_ASKED = "Discurris Vus rumantsch?";
export const RM_TEXT: Partial<Record<Locale, CourseText>> = fromZero(
  {
    tagline: "Comprendre le romanche, puis participer.",
    headline: "Comprendre le romanche. Puis écrire comme quelqu'un d'ici.",
    eyebrow: "Romanche · dès le premier mot",
  },
  {
    en: {
      footer: { place: "Graubünden, Switzerland" },
      situations: { verified: "Every word of every line was looked up in the Pledari Grond, the dictionary of Rumantsch Grischun, and each line names its entry." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    de: {
      footer: { place: "Graubünden, Schweiz" },
      situations: { verified: "Jedes Wort jedes Satzes wurde im Pledari Grond nachgeschlagen, dem Wörterbuch des Rumantsch Grischun, und jeder Satz nennt seinen Eintrag." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    gsw: {
      footer: { place: "Graubünde, Schwiiz" },
      situations: { verified: "Jedes Wort vo jedem Satz isch im Pledari Grond naagluegt worde, im Wörterbuech vom Rumantsch Grischun, und jede Satz seit, wo s staht." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    fr: {
      footer: { place: "Grisons, Suisse" },
      situations: { verified: "Chaque mot de chaque phrase a été vérifié dans le Pledari Grond, le dictionnaire du rumantsch grischun, et chaque phrase cite son entrée." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    it: {
      footer: { place: "Grigioni, Svizzera" },
      situations: { verified: "Ogni parola di ogni frase è stata cercata nel Pledari Grond, il dizionario del rumantsch grischun, e ogni frase ne cita la voce." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    rm: {
      footer: { place: "Grischun, Svizra" },
      situations: { verified: "Mintga pled da mintga frasa è vegnì tschertgà en il Pledari Grond, il dicziunari dal rumantsch grischun, e mintga frasa numna sia endataziun." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    ru: {
      footer: { place: "Граубюнден, Швейцария" },
      situations: { verified: "Каждое слово каждой фразы проверено по Pledari Grond, словарю rumantsch grischun, и у каждой фразы указана словарная статья." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
  },
);

