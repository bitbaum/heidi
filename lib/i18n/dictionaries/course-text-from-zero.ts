import type { CourseText } from "./course-text.ts";
import { LOCALES, type Locale } from "../locales.ts";
import { merged } from "../course-words.ts";
import { brand } from "../../config/brand.ts";

/**
 * What every course entered from zero and glossed in English says
 * differently from the Zurich course, whatever the language (Swiss French,
 * Swiss Italian, Romansh):
 *
 *   - saying a line aloud has no mark, and the reason given was dialect's;
 *   - recognition writes the language spoken, not Standard German;
 *   - the landing page names the course, not Swiss German (the footer's
 *     tagline already does, with `{variety}`), and says who it is for
 *     without «who already know German»; the tab's title names it too, and
 *     «learn together» speaks of a language, not of a dialect. The page's
 *     sections about the dialect are not drawn at all (`home-view.tsx`);
 *   - «What do you need … for?» names the course, and what works without an
 *     account is practising: such a course has no two-minute check and no
 *     dialect check to list beside it.
 *
 * The product's name is read from the brand (`config/brand.ts`), never typed.
 * `{variety}` and its forms are the course's name (`course-words.ts`).
 * French needs the article in front of the name and so is the course's own
 * (`french` below): «le français de Suisse romande», «l’italien de Suisse».
 */
const SHARED: Readonly<Record<Exclude<Locale, "fr">, CourseText>> = {
  en: {
    meta: { title: `${brand.name} — understand {variety}` },
    mySituations: { title: "What do you need {variety} for?" },
    settings: { accountBody: "For progress on every device, certificates, saved conversations and study groups. Practicing needs no account." },
    auth: { notSignedInBody: "Sign in to save conversations, take your progress to every device and get certificates. Practicing works without an account." },
    home: { headline: "Understand {variety}. Then write like someone from here.", eyebrow: "{Variety} · from your first word", sub: "For people who live here and are starting from scratch.", together: { lead: `A language is something you speak with people. So ${brand.name} is not only for one.` } },
    grammar: { lead: "The patterns {variety} is built from: first the ones a sentence needs to work at all, then the ones that make it sound right.", bands: { blocks: { title: "A sentence needs these", lead: "Without them a sentence does not hold together: who does what, when, and in which order." }, marks: { title: "These make it sound right", lead: "People understand you without them. With them you sound like someone who lives here." } } },
    practice: { lessons: { "small-word": "One word decides the whole sentence, and it is shown above. Listen for it the next time.", "either-or": "A question that offers two things wants one of them back, not a yes or a no.", "yes-no": "A question without a question word wants a yes or a no first, or exactly the thing that was asked for.", "question-word": "The question word decides what the reply has to give: a place, a time, a reason, an amount. Listen for it first." } },
    situationRun: {
      turn: {
        speakNote: "You then hear yourself and see the line {varietyIn}. There is no mark.",
        understoodNote: "Sends this one recording to be written down; it is not kept.",
      },
    },
  },
  de: {
    meta: { title: `${brand.name} — {Variety} verstehen` },
    mySituations: { title: "Wofür brauchst du {variety}?" },
    settings: { accountBody: "Für deinen Fortschritt auf allen Geräten, Nachweise, gespeicherte Gespräche und Lerngruppen. Üben geht ohne Konto." },
    auth: { notSignedInBody: "Melde dich an, um Gespräche zu speichern, deinen Fortschritt auf jedes Gerät mitzunehmen und Nachweise zu holen. Üben geht auch ohne Konto." },
    home: { headline: "{Variety} verstehen. Dann schreiben wie jemand von hier.", eyebrow: "{Variety} · ab dem ersten Wort", sub: "Für alle, die hier leben und bei null anfangen.", together: { lead: `Eine Sprache spricht man mit Menschen. Darum ist ${brand.name} nicht nur für eine Person allein.` } },
    grammar: { lead: "Die Muster, aus denen {variety} gebaut ist: zuerst die, ohne die ein Satz nicht funktioniert, dann die, mit denen er richtig klingt.", bands: { blocks: { title: "Ohne diese geht kein Satz", lead: "Ohne sie hält ein Satz nicht zusammen: wer was tut, wann, und in welcher Reihenfolge." }, marks: { title: "Mit diesen klingt es richtig", lead: "Man versteht dich auch ohne sie. Mit ihnen klingst du wie jemand, der hier lebt." } } },
    practice: { lessons: { "small-word": "Ein Wort entscheidet den ganzen Satz, oben steht, welches. Hör beim nächsten Mal zuerst darauf.", "either-or": "Eine Frage mit zwei Möglichkeiten will eine davon zurück, kein Ja und kein Nein.", "yes-no": "Eine Frage ohne Fragewort will zuerst ein Ja oder ein Nein, oder genau das, wonach gefragt wurde.", "question-word": "Das Fragewort entscheidet, was die Antwort liefern muss: einen Ort, eine Zeit, einen Grund, eine Menge. Achte zuerst darauf." } },
    situationRun: {
      turn: {
        speakNote: "Du hörst dich danach selbst an und siehst den Satz {varietyIn}. Eine Note gibt es nicht.",
        understoodNote: "Schickt diese eine Aufnahme zum Mitschreiben; gespeichert wird sie nicht.",
      },
    },
  },
  gsw: {
    meta: { title: `${brand.name} — {Variety} verstaa` },
    mySituations: { title: "Für was bruuchsch du {variety}?" },
    settings: { accountBody: "Für din Fortschritt uf allne Grät, Nachwiis, gspeichereti Gspräch und Lerngruppe. Üebe gaht ohni Konto." },
    auth: { notSignedInBody: "Mäld dich a, zum Gspräch spichere, din Fortschritt uf jedes Grät mitnää und Nachwiis hole. Üebe gaht au ohni Konto." },
    home: { headline: "{Variety} verstaa. Dänn schriibe wie öpper vo do.", eyebrow: "{Variety} · ab em erschte Wort", sub: "Für alli, wo do läbed und bi null aafanged.", together: { lead: `E Sprach redt me mit Mänsche. Drum isch d ${brand.name} nöd nur für eini Person elei.` } },
    grammar: { lead: "D Muster, us dene {variety} bout isch: zerscht die, ohni die en Satz nöd funktioniert, dänn die, mit dene er richtig tönt.", bands: { blocks: { title: "Ohni die gaht kei Satz", lead: "Ohni si hebt en Satz nöd zäme: wer was macht, wänn, und i wele Reihefolg." }, marks: { title: "Mit dene tönt s richtig", lead: "Mer verstaht dich au ohni si. Mit ine tönsch wie öpper, wo do läbt." } } },
    practice: { lessons: { "small-word": "Eis Wort entscheidet de ganz Satz, obe staht, weles. Los s nächscht Mal zerscht druf.", "either-or": "E Frag mit zwei Möglichkeite wott eini devo zrugg, kei Ja und kei Nei.", "yes-no": "E Frag ohni Fragewort wott zerscht es Ja oder es Nei, oder genau das, wo gfröget worde isch.", "question-word": "S Fragewort entscheidet, was d Antwort mues bringe: en Ort, e Ziit, en Grund, e Mängi. Los zerscht uf das." } },
    situationRun: {
      turn: {
        speakNote: "Du losisch dich nachher sälber aa und gsehsch de Satz {varietyIn}. E Note gits nöd.",
        understoodNote: "Schickt die eint Uufnahm zum Mitschriibe; gspeicheret wird si nöd.",
      },
    },
  },
  it: {
    meta: { title: `${brand.name} — capire {theVariety}` },
    mySituations: { title: "Per che cosa ti serve {theVariety}?" },
    settings: { accountBody: "Per i progressi su tutti i dispositivi, gli attestati, le conversazioni salvate e i gruppi di studio. Gli esercizi non richiedono un account." },
    auth: { notSignedInBody: "Accedi per salvare le conversazioni, portare i progressi su ogni dispositivo e ottenere attestati. Gli esercizi funzionano anche senza account." },
    home: { headline: "Capire {theVariety}. E poi scrivere come chi è di qui.", eyebrow: "{Variety} · dalla prima parola", sub: "Per chi vive qui e parte da zero.", together: { lead: `Una lingua si parla con le persone. Per questo ${brand.name} non è fatta per una persona sola.` } },
    grammar: { lead: "Le strutture di cui è fatto {theVariety}: prima quelle senza cui una frase non funziona, poi quelle che la fanno suonare giusta.", bands: { blocks: { title: "Senza queste la frase non sta in piedi", lead: "Senza di esse una frase non regge: chi fa che cosa, quando, e in quale ordine." }, marks: { title: "Con queste suona giusto", lead: "Ti capiscono anche senza. Con queste parli come chi vive qui." } } },
    practice: { lessons: { "small-word": "Una sola parola decide tutta la frase: è scritta qui sopra. La prossima volta ascolta prima quella.", "either-or": "Una domanda che offre due possibilità ne vuole una, non un sì o un no.", "yes-no": "Una domanda senza parola interrogativa vuole prima un sì o un no, oppure esattamente la cosa richiesta.", "question-word": "La parola interrogativa decide che cosa deve dare la risposta: un luogo, un momento, un motivo, una quantità. Ascolta prima quella." } },
    situationRun: {
      turn: {
        speakNote: "Poi ti riascolti e vedi la frase {varietyIn}. Non c'è un voto.",
        understoodNote: "Invia questa sola registrazione per essere trascritta; non viene conservata.",
      },
    },
  },
  rm: {
    meta: { title: `${brand.name} — chapir {theVariety}` },
    mySituations: { title: "Per tge dovras ti {theVariety}?" },
    settings: { accountBody: "Per il progress sin tut ils apparats, attestats, conversaziuns memorisadas e gruppas da studi. Ils exercizis na dovran nagin conto." },
    auth: { notSignedInBody: "S'annunziar per memorisar conversaziuns, prender tes progress sin mintga apparat e retschaiver attestats. Ils exercizis funcziunan er senza conto." },
    home: { headline: "Chapir {theVariety}. E lura scriver sco insatgi da qua.", eyebrow: "{Variety} · dal emprim pled", sub: "Per tuts che vivan qua e cumenzan dal emprim pled.", together: { lead: `Ina lingua discurr’ins cun umans. Perquai n’è ${brand.name} betg mo per ina persuna suletta.` } },
    grammar: { lead: "Ils musters, or dals quals {variety} è construì: l'emprim quels, senza ils quals ina frasa na funcziuna betg, lura quels che la fan tunar endretg.", bands: { blocks: { title: "Senza quests na va nagina frasa", lead: "Senza els na tegna ina frasa betg ensemen: tgi che fa tge, cura, ed en tge urden." }, marks: { title: "Cun quests tuna quai endretg", lead: "Ins ta chapescha er senza els. Cun els tunas ti sco insatgi che viva qua." } } },
    practice: { lessons: { "small-word": "In sulet pled decida l'entira frasa: el stat sura. Taidla la proxima giada l'emprim quel.", "either-or": "Ina dumonda che porscha duas pussaivladads vul ina da quellas, betg in gea u in na.", "yes-no": "Ina dumonda senza pled interrogativ vul l'emprim in gea u in na, u exactamain quai ch'è vegnì dumandà.", "question-word": "Il pled interrogativ decida tge che la resposta sto dar: in lieu, in temp, in motiv, ina quantitad. Taidla l'emprim sin quel." } },
    situationRun: {
      turn: {
        speakNote: "Suenter taidlas ti tatez e vesas la frasa {varietyIn}. I na dat nagina nota.",
        understoodNote: "Trametta be questa registraziun per la transcriver; ella na vegn betg conservada.",
      },
    },
  },
  ru: {
    meta: { title: `${brand.name} — понимать {variety}` },
    mySituations: { title: "Для чего тебе {variety}?" },
    settings: { accountBody: "Для прогресса на всех устройствах, сертификатов, сохранённых разговоров и учебных групп. Упражнения работают без аккаунта." },
    auth: { notSignedInBody: "Войди, чтобы сохранять разговоры, переносить прогресс на любое устройство и получать сертификаты. Упражнения работают и без аккаунта." },
    home: { headline: "Понимать {variety}. А потом писать как местные.", eyebrow: "{Variety} · с первого слова", sub: "Для тех, кто живёт здесь и начинает с нуля.", together: { lead: `На языке говорят с людьми. Поэтому ${brand.name} не только для одного человека.` } },
    grammar: { lead: "Из чего построен {variety}: сначала то, без чего фраза не работает вовсе, потом то, с чем она звучит правильно.", bands: { blocks: { title: "Без этого фразы нет", lead: "Без них фраза не держится: кто что делает, когда и в каком порядке." }, marks: { title: "С этим звучит правильно", lead: "Вас поймут и без них. С ними вы говорите как человек, который здесь живёт." } } },
    practice: { lessons: { "small-word": "Всё предложение решает одно слово, оно указано выше. В следующий раз слушай сначала его.", "either-or": "Вопрос с двумя вариантами ждёт один из них, а не «да» или «нет».", "yes-no": "Вопрос без вопросительного слова ждёт сначала «да» или «нет» либо именно то, о чём спросили.", "question-word": "Вопросительное слово решает, что должен дать ответ: место, время, причину, количество. Сначала слушай его." } },
    situationRun: {
      turn: {
        speakNote: "Потом ты слушаешь себя и видишь фразу {varietyIn}. Оценки нет.",
        understoodNote: "Отправляет эту одну запись на расшифровку; она не сохраняется.",
      },
    },
  },
};

/** The French sentences, with the course's name and its article written out. */
type FrenchNames = { headline: string; eyebrow: string };

const french = (names: FrenchNames): CourseText => ({
  mySituations: { title: "Où veux-tu te débrouiller {varietyIn} ?" },
  settings: { accountBody: "Pour tes progrès sur tous tes appareils, les attestations, les conversations enregistrées et les groupes d'étude. Les exercices ne demandent aucun compte." },
  auth: { notSignedInBody: "Connecte-toi pour enregistrer tes conversations, retrouver tes progrès sur tous tes appareils et obtenir des attestations. Les exercices fonctionnent sans compte." },
  // The tab's title is the headline's first sentence, as the other languages write theirs: «Heidi — comprendre le français de Suisse romande».
  meta: { title: `${brand.name} — ${names.headline.charAt(0).toLowerCase()}${names.headline.slice(1).split(". ")[0]!.replace(/\.$/, "")}` },
  home: { headline: names.headline, eyebrow: names.eyebrow, sub: "Pour celles et ceux qui vivent ici et partent de zéro.", together: { lead: `Une langue se parle avec des gens. ${brand.name} n’est donc pas faite pour une seule personne.` } },
  grammar: { lead: "Comment la langue fonctionne : d'abord les structures sans lesquelles une phrase ne tient pas, puis celles qui la font sonner juste.", bands: { blocks: { title: "Sans elles, pas de phrase", lead: "Sans elles, une phrase ne tient pas : qui fait quoi, quand, et dans quel ordre." }, marks: { title: "Avec elles, ça sonne juste", lead: "On te comprend sans elles. Avec elles, tu parles comme quelqu'un d'ici." } } },
  practice: { lessons: { "small-word": "Un seul mot décide de toute la phrase : il est écrit ci-dessus. La prochaine fois, écoute-le d'abord.", "either-or": "Une question qui propose deux choses en attend une, pas un oui ou un non.", "yes-no": "Une question sans mot interrogatif attend d'abord un oui ou un non, ou exactement ce qui est demandé.", "question-word": "Le mot interrogatif décide de ce que la réponse doit donner : un lieu, un moment, une raison, une quantité. Écoute-le d'abord." } },
  situationRun: {
    turn: {
      speakNote: "Tu t'écoutes ensuite et tu vois la phrase {varietyIn}. Il n'y a pas de note.",
      understoodNote: "Envoie ce seul enregistrement pour être transcrit ; il n'est pas conservé.",
    },
  },
});

/** A course from zero: the shared replacements, its French, and its own words over both. */
function fromZero(names: FrenchNames, own: Partial<Record<Locale, CourseText>>): Partial<Record<Locale, CourseText>> {
  const out: Partial<Record<Locale, CourseText>> = {};
  for (const locale of LOCALES) out[locale] = merged(locale === "fr" ? french(names) : SHARED[locale], own[locale]);
  return out;
}

/**
 * «The word used in …»: a course's regional word stands beside the form of
 * ANOTHER country, and which one is the course's (France for Swiss French,
 * Italy for Swiss Italian); the shared sentence names Germany.
 */
function withOtherCountry(text: Partial<Record<Locale, CourseText>>, sentences: Record<Locale, string>): Partial<Record<Locale, CourseText>> {
  const out: Partial<Record<Locale, CourseText>> = {};
  for (const locale of LOCALES) out[locale] = merged(text[locale] ?? {}, { practice: { lessons: { "convention-word": sentences[locale] } } });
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
const FR_CH_BASE: Partial<Record<Locale, CourseText>> = fromZero(
  {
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
        other: "Otherwise",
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
        other: "Anders",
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
        other: "Andersch",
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
        other: "Autrement",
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
        other: "Altrimenti",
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
        other: "Autramain",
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
        other: "Иначе",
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
const IT_CH_BASE: Partial<Record<Locale, CourseText>> = fromZero(
  {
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
        other: "Otherwise",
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
        other: "Anders",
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
        other: "Andersch",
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
        other: "Autrement",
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
        other: "Altrimenti",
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
        other: "Autramain",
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
        other: "Иначе",
      },
      chat: { examples: [{ text: IT_NEIGHBOUR }, {}, { text: IT_COLLEAGUE }] },
    },
  },
);

/**
 * The Romansh course's own interface words (`course-text.ts`).
 *
 * `verified` says what is true of the lines: every word of the first steps was
 * looked up in the Pledari Grond (`rm-first-steps.ts`), and the shared
 * conversations (`scripts/rm/`) were written for this course and read by no
 * speaker yet. No voice
 * and no writing lessons: the course has neither (`capabilities.tts: false`,
 * no written conventions), so their words are not replaced. The chat's two
 * example messages are lines of the greeting scene (`rm-greetings`, lines 10
 * and 8), each with its Pledari Grond entry there.
 */
const RM_WELCOME = "Bainvegni a Cuira!";
const RM_ASKED = "Discurris Vus rumantsch?";
export const RM_TEXT: Partial<Record<Locale, CourseText>> = fromZero(
  {
    headline: "Comprendre le romanche. Puis écrire comme quelqu'un d'ici.",
    eyebrow: "Romanche · dès le premier mot",
  },
  {
    en: {
      footer: { place: "Graubünden, Switzerland" },
      situations: { verified: "Every word of the first steps was looked up in the Pledari Grond, the dictionary of Rumantsch Grischun. The other conversations were written for this course; no Romansh speaker has read them yet." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    de: {
      footer: { place: "Graubünden, Schweiz" },
      situations: { verified: "Jedes Wort der ersten Schritte wurde im Pledari Grond nachgeschlagen, dem Wörterbuch des Rumantsch Grischun. Die übrigen Gespräche sind für diesen Kurs geschrieben; gegengelesen hat sie noch niemand, der Rätoromanisch spricht." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    gsw: {
      footer: { place: "Graubünde, Schwiiz" },
      situations: { verified: "Jedes Wort vo de erschte Schritt isch im Pledari Grond naagluegt worde, im Wörterbuech vom Rumantsch Grischun. Di andere Gspröch sind für dä Kurs gschribe; gläse hät si no niemer, wo Rätoromanisch redt." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    fr: {
      footer: { place: "Grisons, Suisse" },
      situations: { verified: "Chaque mot des premiers pas a été vérifié dans le Pledari Grond, le dictionnaire du rumantsch grischun. Les autres conversations ont été écrites pour ce cours ; personne qui parle romanche ne les a encore relues." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    it: {
      footer: { place: "Grigioni, Svizzera" },
      situations: { verified: "Ogni parola dei primi passi è stata cercata nel Pledari Grond, il dizionario del rumantsch grischun. Le altre conversazioni sono scritte per questo corso; nessuno che parla romancio le ha ancora rilette." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    rm: {
      footer: { place: "Grischun, Svizra" },
      situations: { verified: "Mintga pled dals emprims pass è vegnì tschertgà en il Pledari Grond, il dicziunari dal rumantsch grischun. Ils auters discurs èn scrits per quest curs; anc nagin che discurra rumantsch n’als ha legì." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
    ru: {
      footer: { place: "Граубюнден, Швейцария" },
      situations: { verified: "Каждое слово первых шагов проверено по Pledari Grond, словарю rumantsch grischun. Остальные разговоры написаны для этого курса; никто из говорящих по-романшски их пока не читал." },
      chat: { examples: [{ text: RM_WELCOME }, {}, { text: RM_ASKED }] },
    },
  },
);

/**
 * The Swiss Standard German course's own interface words. It had none while it
 * was closed, so its home page read «Understand Swiss German» over Zurich's
 * introduction (seen 2026-12-24, the day it opened). The chat's two example
 * messages are lines of its first scene (`registration-office`).
 */
const DE_CH_CLERK = "Willkommen! Haben Sie Ihren Pass dabei?";
const DE_CH_NAME = "Wie schreibt man Ihren Namen?";
const DE_CH_CHAT: CourseText = { chat: { examples: [{ text: DE_CH_CLERK }, {}, { text: DE_CH_NAME }] } };
export const DE_CH_TEXT: Partial<Record<Locale, CourseText>> = fromZero(
  {
    headline: "Comprendre l'allemand standard suisse. Puis écrire comme quelqu'un d'ici.",
    eyebrow: "Allemand standard suisse · dès le premier mot",
  },
  Object.fromEntries(LOCALES.map((locale) => [locale, DE_CH_CHAT])),
);

export const FR_CH_TEXT: Partial<Record<Locale, CourseText>> = withOtherCountry(FR_CH_BASE, {
  en: "In Switzerland one writes «{right}»; «{other}» is the word used in France. Source: {source}.",
  de: "In der Schweiz schreibt man «{right}»; «{other}» ist das Wort, das man in Frankreich braucht. Quelle: {source}.",
  gsw: "I de Schwiiz schriibt mer «{right}»; «{other}» isch s Wort, wo mer in Frankriich bruucht. Quelle: {source}.",
  fr: "En Suisse, on écrit «{right}» ; «{other}» est le mot employé en France. Source : {source}.",
  it: "In Svizzera si scrive «{right}»; «{other}» è la parola usata in Francia. Fonte: {source}.",
  rm: "En Svizra scriva ins «{right}»; «{other}» è il pled ch’ins dovra en Frantscha. Funtauna: {source}.",
  ru: "В Швейцарии пишут «{right}»; «{other}» — слово, которое используют во Франции. Источник: {source}.",
});

/** What the front page's line means («C'è un'azione sul caffè.», the pack's `showcase`). */
const IT_CH_SHOWN: Readonly<Record<Locale, string>> = {
  de: "Kaffee ist in Aktion.",
  gsw: "De Kafi isch in Aktion.",
  en: "Coffee is on special offer.",
  fr: "Le café est en action.",
  it: "Il caffè è in offerta.",
  rm: "Il café è en acziun.",
  ru: "На кофе сейчас скидка.",
};

const IT_CH_COUNTRY = withOtherCountry(IT_CH_BASE, {
  en: "In Switzerland one writes «{right}»; «{other}» is the word used in Italy. Source: {source}.",
  de: "In der Schweiz schreibt man «{right}»; «{other}» ist das Wort, das man in Italien braucht. Quelle: {source}.",
  gsw: "I de Schwiiz schriibt mer «{right}»; «{other}» isch s Wort, wo mer in Italie bruucht. Quelle: {source}.",
  fr: "En Suisse, on écrit «{right}» ; «{other}» est le mot employé en Italie. Source : {source}.",
  it: "In Svizzera si scrive «{right}»; «{other}» è la parola usata in Italia. Fonte: {source}.",
  rm: "En Svizra scriva ins «{right}»; «{other}» è il pled ch’ins dovra en l’Italia. Funtauna: {source}.",
  ru: "В Швейцарии пишут «{right}»; «{other}» — слово, которое используют в Италии. Источник: {source}.",
});

export const IT_CH_TEXT: Partial<Record<Locale, CourseText>> = Object.fromEntries(
  LOCALES.map((locale) => [locale, merged<CourseText>(IT_CH_COUNTRY[locale] ?? {}, { home: { demo: { meaning: IT_CH_SHOWN[locale] } } })]),
);

/**
 * The English course's own interface words. It is not a language of a place
 * here, so nothing promises «like someone from here», and it says what its
 * explanations are in: the reader's own French or Italian, German for
 * everybody else (`course/read-in.ts`; `read-in.test.ts` holds each eyebrow
 * to it). The chat's two examples are lines of its scenes
 * (`asking-the-way`, `team-meeting`).
 */
const EN_VISITOR = "Excuse me, do you speak English?";
const EN_COLLEAGUE = "Could you follow up with them if you haven't heard back by Friday?";
export const EN_TEXT: Partial<Record<Locale, CourseText>> = fromZero(
  { headline: "Parler anglais quand ça compte.", eyebrow: "Anglais · expliqué en français" },
  {
    en: {
      home: { headline: "Speak English when it counts.", eyebrow: "English · explained in German", sub: "For people in Switzerland who need English at work, on the way and among people." },
      grammar: { bands: { marks: { lead: "People understand you without them. With them it sounds like English and not like translated German." } } },
      practice: { ask: { convention: "Which is written the English way?" }, lessons: { "convention-rule": "In English one writes «{right}». {source}: «{quote}»" }, fresh: { spellingOnly: "Only spelled differently, and that counts: British spelling is right too." } },
      situationRun: { registers: { formal: "formal", informal: "informal" } },
      footer: { place: "English, as spoken in Switzerland's teams" },
      situations: { verified: "The words are general American English, and every line is checked by machine against the course's writing rules." },
      voice: { claim: { none: "This device has no English voice, so nothing is read aloud." }, settingsBody: "Nothing is ever spoken until you ask for it. The voice is American; a line without a recording is read by your device's English voice." },
      writing: { lead: "How American English is written: spelling, numbers, francs, dates, times and letters. Every rule names its source. British spelling is right here too.", lessons: { "writing-forms": "Numbers, dates and times" }, other: "Otherwise" },
      chat: { examples: [{ text: EN_VISITOR }, {}, { text: EN_COLLEAGUE }] },
    },
    de: {
      home: { headline: "Englisch reden, wenn es zählt.", eyebrow: "Englisch · auf Deutsch erklärt", sub: "Für alle in der Schweiz, die Englisch bei der Arbeit, unterwegs und unter Leuten brauchen." },
      grammar: { bands: { marks: { lead: "Man versteht dich auch ohne sie. Mit ihnen klingt es nach Englisch und nicht nach übersetztem Deutsch." } } },
      practice: { ask: { convention: "Wie schreibt man es auf Englisch?" }, lessons: { "convention-rule": "Auf Englisch schreibt man «{right}». {source}: «{quote}»" }, fresh: { spellingOnly: "Nur anders geschrieben, und das zählt: Die britische Schreibweise ist auch richtig." } },
      situationRun: { registers: { formal: "förmlich", informal: "informell" } },
      footer: { place: "Englisch in der Schweiz" },
      situations: { verified: "Die Wörter sind allgemeines amerikanisches Englisch, und jeder Satz ist maschinell auf die Schreibregeln des Kurses geprüft." },
      voice: { claim: { none: "Dieses Gerät hat keine englische Stimme. Darum wird nichts vorgelesen." }, settingsBody: "Nichts wird gesprochen, bevor du darum bittest. Es liest eine amerikanische Stimme; einen Satz ohne Aufnahme liest die englische Stimme deines Geräts." },
      writing: { lead: "Wie man amerikanisches Englisch schreibt: Rechtschreibung, Zahlen, Franken, Daten, Uhrzeiten und Briefe. Jede Regel nennt ihre Quelle. Britische Schreibweisen gelten hier auch.", lessons: { "writing-forms": "Zahlen, Daten und Uhrzeiten" }, other: "Anders" },
      chat: { examples: [{ text: EN_VISITOR }, {}, { text: EN_COLLEAGUE }] },
    },
    gsw: {
      home: { headline: "Änglisch rede, wänn s drufaachunnt.", eyebrow: "Änglisch · uf Dütsch erklärt", sub: "Für alli i de Schwiiz, wo Änglisch bi de Arbet, underwägs und under Lüüt bruuched." },
      grammar: { bands: { marks: { lead: "Mer verstaht dich au ohni si. Mit ine tönt s nach Änglisch und nöd nach übersetztem Dütsch." } } },
      practice: { ask: { convention: "Wie schriibt mer s uf Änglisch?" }, lessons: { "convention-rule": "Uf Änglisch schriibt mer «{right}». {source}: «{quote}»" }, fresh: { spellingOnly: "Nur anders gschribe, und das zellt: Di britisch Schriibwiis isch au richtig." } },
      situationRun: { registers: { formal: "förmlich", informal: "under Kolleginne und Kollege" } },
      footer: { place: "Änglisch i de Schwiiz" },
      situations: { verified: "D Wörter sind allgemeins amerikanischs Änglisch, und jede Satz isch maschinell uf d Schriibregle vom Kurs prüeft." },
      voice: { claim: { none: "Dä Apparat hät kei änglischi Stimm. Drum wird nüt vorgläse." }, settingsBody: "Nüt wird gseit, bevor du drum bittisch. Es list en amerikanischi Stimm; en Satz ohni Uufnahm list di änglisch Stimm vo dim Grät." },
      writing: { lead: "Wie mer amerikanischs Änglisch schriibt: Rächtschriibig, Zahle, Franke, Date, Uhrziite und Brief. Jedi Regle seit, wohär si chunnt. Di britisch Schriibwiis gilt da au.", lessons: { "writing-forms": "Zahle, Date und Uhrziite" }, other: "Andersch" },
      chat: { examples: [{ text: EN_VISITOR }, {}, { text: EN_COLLEAGUE }] },
    },
    fr: {
      home: { headline: "Parler anglais quand ça compte.", eyebrow: "Anglais · expliqué en français", sub: "Pour celles et ceux qui, en Suisse, ont besoin de l'anglais au travail, en route et avec les gens." },
      grammar: { bands: { marks: { lead: "On te comprend sans elles. Avec elles, ça sonne anglais et pas comme une traduction." } } },
      practice: { ask: { convention: "Laquelle s’écrit à la manière anglaise ?" }, lessons: { "convention-rule": "En anglais, on écrit «{right}». {source} : «{quote}»" }, fresh: { spellingOnly: "Seulement écrit autrement, et ça compte : l’orthographe britannique est juste aussi." } },
      situationRun: { registers: { formal: "formel", informal: "familier" } },
      footer: { place: "L'anglais en Suisse" },
      situations: { verified: "Les mots sont de l'anglais américain général, et chaque phrase est vérifiée automatiquement selon les règles d'écriture du cours." },
      voice: { claim: { none: "Cet appareil n'a pas de voix anglaise. Rien n'est donc lu à voix haute." }, settingsBody: "Rien n'est jamais lu avant que tu le demandes. La voix est américaine ; une phrase sans enregistrement est lue par la voix anglaise de ton appareil." },
      writing: { lead: "Comment s'écrit l'anglais américain : l'orthographe, les nombres, les francs, les dates, les heures et les lettres. Chaque règle cite sa source. L'orthographe britannique est juste aussi.", lessons: { "writing-forms": "Nombres, dates et heures" }, other: "Autrement" },
      chat: { examples: [{ text: EN_VISITOR }, {}, { text: EN_COLLEAGUE }] },
    },
    it: {
      home: { headline: "Parlare inglese quando conta.", eyebrow: "Inglese · spiegato in italiano", sub: "Per chi in Svizzera ha bisogno dell'inglese al lavoro, in viaggio e tra la gente." },
      grammar: { bands: { marks: { lead: "Ti capiscono anche senza. Con queste suona inglese e non una traduzione." } } },
      practice: { ask: { convention: "Quale si scrive alla maniera inglese?" }, lessons: { "convention-rule": "In inglese si scrive «{right}». {source}: «{quote}»" }, fresh: { spellingOnly: "Solo scritto in un altro modo, e vale: anche l'ortografia britannica è giusta." } },
      situationRun: { registers: { formal: "formale", informal: "informale" } },
      footer: { place: "L'inglese in Svizzera" },
      situations: { verified: "Le parole sono inglese americano generale, e ogni frase è verificata automaticamente secondo le regole di scrittura del corso." },
      voice: { claim: { none: "Questo apparecchio non ha una voce inglese. Perciò non viene letto nulla." }, settingsBody: "Nulla viene letto prima che tu lo chieda. La voce è americana; una frase senza registrazione è letta dalla voce inglese del tuo apparecchio." },
      writing: { lead: "Come si scrive l'inglese americano: ortografia, numeri, franchi, date, orari e lettere. Ogni regola cita la sua fonte. Anche l'ortografia britannica è giusta.", lessons: { "writing-forms": "Numeri, date e orari" }, other: "Altrimenti" },
      chat: { examples: [{ text: EN_VISITOR }, {}, { text: EN_COLLEAGUE }] },
    },
    rm: {
      home: { headline: "Discurrer englais cura ch'i quinta.", eyebrow: "Englais · explitgà en tudestg", sub: "Per tuts en Svizra che dovran l'englais a la lavur, sin viadi e tranter la glieud." },
      grammar: { bands: { marks: { lead: "Ins ta chapescha er senza els. Cun els tuna quai englais e betg sco ina translaziun." } } },
      practice: { ask: { convention: "Tgenina vegn scritta sin moda englaisa?" }, lessons: { "convention-rule": "Per englais scriva ins «{right}». {source}: «{quote}»" }, fresh: { spellingOnly: "Mo scrit auter, e quai quinta: er l'ortografia britannica è gista." } },
      situationRun: { registers: { formal: "formal", informal: "informal" } },
      footer: { place: "L'englais en Svizra" },
      situations: { verified: "Ils pleds èn englais american general, e mintga frasa vegn controllada automaticamain tenor las reglas da scriver dal curs." },
      voice: { claim: { none: "Quest apparat n'ha nagina vusch englaisa. Perquai na vegn prelegì nagut." }, settingsBody: "Nagut na vegn prelegì avant che ti dumondas. La vusch è americana; ina frasa senza registraziun legia la vusch englaisa da tes apparat." },
      writing: { lead: "Co ch'ins scriva l'englais american: ortografia, numers, francs, datas, uras e brevs. Mintga regla numna sia funtauna. Er l'ortografia britannica è gista.", lessons: { "writing-forms": "Numers, datas ed uras" }, other: "Auter" },
      chat: { examples: [{ text: EN_VISITOR }, {}, { text: EN_COLLEAGUE }] },
    },
    ru: {
      home: { headline: "Говорить по-английски, когда это важно.", eyebrow: "Английский · с объяснениями на русском", sub: "Для тех, кому в Швейцарии нужен английский на работе, в дороге и среди людей." },
      grammar: { bands: { marks: { lead: "Вас поймут и без них. С ними это звучит по-английски, а не как перевод." } } },
      practice: { ask: { convention: "Как это пишут по-английски?" }, lessons: { "convention-rule": "По-английски пишут «{right}». {source}: «{quote}»" }, fresh: { spellingOnly: "Только написано иначе, и это засчитывается: британское правописание тоже верно." } },
      situationRun: { registers: { formal: "официально", informal: "неофициально" } },
      footer: { place: "Английский в Швейцарии" },
      situations: { verified: "Слова общеупотребительные, английский американский, и каждая фраза автоматически проверена по правилам письма курса." },
      voice: { claim: { none: "На этом устройстве нет английского голоса, поэтому вслух ничего не читается." }, settingsBody: "Ничего не звучит, пока ты не попросишь. Голос американский; фразу без записи читает английский голос твоего устройства." },
      writing: { lead: "Как пишут на американском английском: правописание, числа, франки, даты, время и письма. У каждого правила указан источник. Британское правописание здесь тоже верно.", lessons: { "writing-forms": "Числа, даты и время" }, other: "Иначе" },
      chat: { examples: [{ text: EN_VISITOR }, {}, { text: EN_COLLEAGUE }] },
    },
  },
);
