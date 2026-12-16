import type { CourseInterface } from "../../../i18n/course-interface.ts";
import { fromZero } from "./from-zero.ts";

/**
 * The Swiss Italian course's own interface words (`i18n/course-interface.ts`).
 *
 * The chat's two example messages are lines of the course's own scenes, with
 * their sources there: the neighbours' party (`neighbours`, line 13) and the
 * meeting on the first day (`at-work`, line 14). The third example is the
 * shared «write it for me» request, repeated because a list is replaced whole.
 */
const NEIGHBOUR = "Sabato facciamo una piccola festa, scusate già da ora per il rumore.";
const COLLEAGUE = "Alle tre abbiamo una breve riunione di squadra.";

export const IT_CH_INTERFACE: CourseInterface = fromZero(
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
        claim: { none: "This device has no Italian voice at all, so Heidi stays quiet rather than reading Italian with an English mouth." },
        settingsBody: "Nothing is ever spoken until you ask for it. Heidi reads with an Italian voice from your device.",
      },
      writing: {
        lead: "How Switzerland writes Italian: times, francs and thousands, quotation marks, letters and the Swiss words. Every rule names its source.",
        lessons: { "writing-forms": "Numbers, francs, times, quotation marks and letters" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Tell them I am running ten minutes late — friendly." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    de: {
      footer: { place: "Italienische Schweiz" },
      situations: { verified: "Jeder Satz ist maschinell auf die Regeln des Kurses für Schweizer Italienisch geprüft, etwa «licenza di condurre», wo Italien «patente di guida» sagt." },
      voice: {
        claim: { none: "Dieses Gerät hat gar keine italienische Stimme. Heidi schweigt lieber, als Italienisch mit englischem Mund zu lesen." },
        settingsBody: "Nichts wird gesprochen, bevor du darum bittest. Heidi liest mit einer italienischen Stimme deines Geräts.",
      },
      writing: {
        lead: "Wie die Schweiz Italienisch schreibt: Uhrzeiten, Franken und Tausender, Anführungszeichen, Briefe und die Schweizer Wörter. Jede Regel nennt ihre Quelle.",
        lessons: { "writing-forms": "Zahlen, Franken, Uhrzeiten, Anführungszeichen und Briefe" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Sag ihnen, dass ich zehn Minuten später komme — freundlich." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    gsw: {
      footer: { place: "Italiänischi Schwiiz" },
      situations: { verified: "Jede Satz isch maschinell uf d Regle vom Kurs für Schwiizer Italiänisch prüeft, zum Biispil «licenza di condurre», wo Italie «patente di guida» seit." },
      voice: {
        claim: { none: "Dä Apparat hät gar kei italiänischi Stimm. D Heidi seit lieber nüt, als dass si Italiänisch mit eme änglische Muul list." },
        settingsBody: "Nüt wird gseit, bevor du drum bittisch. D Heidi list mit ere italiänische Stimm vo dim Grät.",
      },
      writing: {
        lead: "Wie d Schwiiz Italiänisch schriibt: Uhrziite, Franke und Tuusiger, Aafüehrigszeiche, Brief und d Schwiizer Wörter. Jedi Regle seit, wohär si chunnt.",
        lessons: { "writing-forms": "Zahle, Franke, Uhrziite, Aafüehrigszeiche und Brief" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Säg ihne, dass i zäh Minute spööter chum — fründlich." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    fr: {
      footer: { place: "Suisse italienne" },
      situations: { verified: "Chaque phrase est vérifiée automatiquement selon les règles du cours pour l’italien de Suisse, comme « licenza di condurre » là où l’Italie dit « patente di guida »." },
      voice: {
        claim: { none: "Cet appareil n'a aucune voix italienne. Heidi préfère se taire plutôt que de lire de l'italien avec une bouche anglaise." },
        settingsBody: "Rien n'est jamais lu avant que tu le demandes. Heidi lit avec une voix italienne de ton appareil.",
      },
      writing: {
        lead: "Comment la Suisse écrit l’italien : les heures, les francs et les milliers, les guillemets, les lettres et les mots suisses. Chaque règle cite sa source.",
        lessons: { "writing-forms": "Nombres, francs, heures, guillemets et lettres" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Dis-leur que j'arrive dix minutes en retard — gentiment." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    it: {
      footer: { place: "Svizzera italiana" },
      situations: { verified: "Ogni frase è verificata automaticamente secondo le regole del corso per l’italiano svizzero, come «licenza di condurre» dove l’Italia dice «patente di guida»." },
      voice: {
        claim: { none: "Questo apparecchio non ha alcuna voce italiana. Heidi preferisce tacere piuttosto che leggere l’italiano con una bocca inglese." },
        settingsBody: "Nulla viene letto prima che tu lo chieda. Heidi legge con una voce italiana del tuo apparecchio.",
      },
      writing: {
        lead: "Come la Svizzera scrive l’italiano: gli orari, i franchi e le migliaia, le virgolette, le lettere e le parole svizzere. Ogni regola cita la sua fonte.",
        lessons: { "writing-forms": "Numeri, franchi, orari, virgolette e lettere" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Di' loro che arrivo dieci minuti più tardi — gentilmente." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    rm: {
      footer: { place: "Svizra taliana" },
      situations: { verified: "Mintga frasa è controllada automaticamain tenor las reglas dal curs per il talian svizzer, sco «licenza di condurre», nua che l’Italia di «patente di guida»." },
      voice: {
        claim: { none: "Quest apparat n'ha nagina vusch taliana. Heidi taschai plitost che leger talian cun ina bucca englaisa." },
        settingsBody: "Nagut na vegn legì avant che ti al dumondas. Heidi legia cun ina vusch taliana da tes apparat.",
      },
      writing: {
        lead: "Co che la Svizra scriva talian: las uras, ils francs ed ils milli, las virgulettas, las brevs ed ils pleds svizzers. Mintga regla numna sia funtauna.",
        lessons: { "writing-forms": "Dumbers, francs, uras, virgulettas e brevs" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Di ad els che jau arriv diesch minutas pli tard — amiaivlamain." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    ru: {
      footer: { place: "Итальянская Швейцария" },
      situations: { verified: "Каждая фраза автоматически проверена по правилам курса швейцарского итальянского, например «licenza di condurre» там, где в Италии говорят «patente di guida»." },
      voice: {
        claim: { none: "На этом устройстве вообще нет итальянского голоса. Хайди лучше промолчит, чем будет читать итальянский английским ртом." },
        settingsBody: "Ничего не звучит, пока ты не попросишь. Хайди читает итальянским голосом твоего устройства.",
      },
      writing: {
        lead: "Как в Швейцарии пишут по-итальянски: время, франки и тысячи, кавычки, письма и швейцарские слова. У каждого правила указан источник.",
        lessons: { "writing-forms": "Числа, франки, время, кавычки и письма" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Скажи им, что я опоздаю на десять минут — по-дружески." }, { kind: "dialect", text: COLLEAGUE }] },
    },
  },
);
