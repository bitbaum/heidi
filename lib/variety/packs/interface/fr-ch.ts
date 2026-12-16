import type { CourseInterface } from "../../../i18n/course-interface.ts";
import { fromZero } from "./from-zero.ts";

/**
 * The Swiss French course's own interface words (`i18n/course-interface.ts`).
 *
 * The chat's two example messages are lines of the course's own scenes, with
 * their sources there: the neighbour's invitation (`neighbours`, line 14) and
 * a colleague's question (`team-meeting`, line 2). The third example is the
 * shared «write it for me» request, the same in every course, repeated here
 * because a list is replaced whole.
 */
const NEIGHBOUR = "Au fait, passez donc pour l'apéro samedi, vers dix-huit heures.";
const COLLEAGUE = "Ana, tu peux nous dire où on en est avec le client de Genève ?";

export const FR_CH_INTERFACE: CourseInterface = fromZero(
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
        claim: { none: "This device has no French voice at all, so Heidi stays quiet rather than reading French with an English mouth." },
        settingsBody: "Nothing is ever spoken until you ask for it. Heidi reads with a French voice from your device, a Swiss one where it has one.",
      },
      writing: {
        lead: "How Romandie writes French: numbers, francs, times and the words of Romandie. Every rule names its source.",
        lessons: { "writing-forms": "Numbers, francs and times" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Tell them I am running ten minutes late — friendly." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    de: {
      footer: { place: "Romandie, Schweiz" },
      situations: { verified: "Jeder Satz ist maschinell auf die Regeln des Kurses für Schweizer Französisch geprüft, etwa «septante», wo Frankreich «soixante-dix» sagt." },
      voice: {
        claim: { none: "Dieses Gerät hat gar keine französische Stimme. Heidi schweigt lieber, als Französisch mit englischem Mund zu lesen." },
        settingsBody: "Nichts wird gesprochen, bevor du darum bittest. Heidi liest mit einer französischen Stimme deines Geräts, mit einer schweizerischen, wo es eine hat.",
      },
      writing: {
        lead: "Wie die Romandie Französisch schreibt: Zahlen, Franken, Uhrzeiten und die Wörter der Romandie. Jede Regel nennt ihre Quelle.",
        lessons: { "writing-forms": "Zahlen, Franken und Uhrzeiten" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Sag ihnen, dass ich zehn Minuten später komme — freundlich." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    gsw: {
      footer: { place: "Romandie, Schwiiz" },
      situations: { verified: "Jede Satz isch maschinell uf d Regle vom Kurs für Schwiizer Französisch prüeft, zum Biispil «septante», wo Frankriich «soixante-dix» seit." },
      voice: {
        claim: { none: "Dä Apparat hät gar kei französischi Stimm. D Heidi seit lieber nüt, als dass si Französisch mit eme änglische Muul list." },
        settingsBody: "Nüt wird gseit, bevor du drum bittisch. D Heidi list mit ere französische Stimm vo dim Grät, mit ere schwiizerische, wo s eini hät.",
      },
      writing: {
        lead: "Wie d Romandie Französisch schriibt: Zahle, Franke, Uhrziite und d Wörter vo de Romandie. Jedi Regle seit, wohär si chunnt.",
        lessons: { "writing-forms": "Zahle, Franke und Uhrziite" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Säg ihne, dass i zäh Minute spööter chum — fründlich." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    fr: {
      footer: { place: "Suisse romande" },
      situations: { verified: "Chaque phrase est vérifiée automatiquement selon les règles du cours pour le français de Suisse romande, comme « septante » là où la France dit « soixante-dix »." },
      voice: {
        claim: { none: "Cet appareil n'a aucune voix française. Heidi préfère se taire plutôt que de lire du français avec une bouche anglaise." },
        settingsBody: "Rien n'est jamais lu avant que tu le demandes. Heidi lit avec une voix française de ton appareil, une voix suisse s'il en a une.",
      },
      writing: {
        lead: "Comment la Suisse romande écrit le français : les nombres, les francs, les heures et les mots romands. Chaque règle cite sa source.",
        lessons: { "writing-forms": "Nombres, francs et heures" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Dis-leur que j'arrive dix minutes en retard — gentiment." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    it: {
      footer: { place: "Romandia, Svizzera" },
      situations: { verified: "Ogni frase è verificata automaticamente secondo le regole del corso per il francese svizzero, come «septante» dove la Francia dice «soixante-dix»." },
      voice: {
        claim: { none: "Questo apparecchio non ha alcuna voce francese. Heidi preferisce tacere piuttosto che leggere il francese con una bocca inglese." },
        settingsBody: "Nulla viene letto prima che tu lo chieda. Heidi legge con una voce francese del tuo apparecchio, svizzera se ne ha una.",
      },
      writing: {
        lead: "Come la Romandia scrive il francese: i numeri, i franchi, gli orari e le parole romande. Ogni regola cita la sua fonte.",
        lessons: { "writing-forms": "Numeri, franchi e orari" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Di' loro che arrivo dieci minuti più tardi — gentilmente." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    rm: {
      footer: { place: "Romandia, Svizra" },
      situations: { verified: "Mintga frasa è controllada automaticamain tenor las reglas dal curs per il franzos svizzer, sco «septante», nua che la Frantscha di «soixante-dix»." },
      voice: {
        claim: { none: "Quest apparat n'ha nagina vusch franzosa. Heidi taschai plitost che leger franzos cun ina bucca englaisa." },
        settingsBody: "Nagut na vegn legì avant che ti al dumondas. Heidi legia cun ina vusch franzosa da tes apparat, cun ina svizra, sch'el ha ina.",
      },
      writing: {
        lead: "Co che la Romandia scriva franzos: ils dumbers, ils francs, las uras ed ils pleds romands. Mintga regla numna sia funtauna.",
        lessons: { "writing-forms": "Dumbers, francs ed uras" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Di ad els che jau arriv diesch minutas pli tard — amiaivlamain." }, { kind: "dialect", text: COLLEAGUE }] },
    },
    ru: {
      footer: { place: "Романдия, Швейцария" },
      situations: { verified: "Каждая фраза автоматически проверена по правилам курса швейцарского французского, например «septante» там, где во Франции говорят «soixante-dix»." },
      voice: {
        claim: { none: "На этом устройстве вообще нет французского голоса. Хайди лучше промолчит, чем будет читать французский английским ртом." },
        settingsBody: "Ничего не звучит, пока ты не попросишь. Хайди читает французским голосом твоего устройства, швейцарским, если он есть.",
      },
      writing: {
        lead: "Как в Романдии пишут по-французски: числа, франки, время и романдские слова. У каждого правила указан источник.",
        lessons: { "writing-forms": "Числа, франки и время" },
      },
      chat: { examples: [{ kind: "dialect", text: NEIGHBOUR }, { kind: "compose", text: "Скажи им, что я опоздаю на десять минут — по-дружески." }, { kind: "dialect", text: COLLEAGUE }] },
    },
  },
);
