import type { CourseText } from "./course-text.ts";
import type { Locale } from "../locales.ts";

/**
 * WHAT A SWISS GERMAN DIALECT COURSE SAYS, AND NO OTHER COURSE CAN.
 *
 * A dialect course is learnt from the German its learner already reads
 * (`entry: "sibling"`, a pack with a `family`): its words run dialect →
 * German, a machine voice can only read their German meaning, speech
 * recognition writes Standard German over the dialect, half of Swiss media is
 * not in dialect, and the people who check its lines grew up with one. Every
 * one of those sentences is false in Swiss French, Swiss Italian, Romansh and
 * Swiss Standard German, which read the shared sentence instead: «{Variety} →
 * meaning», a machine voice «not by a person», programmes to hear.
 *
 * The other half of `course-text-from-zero.ts`: there the courses learnt from
 * nothing, here the ones learnt from a sibling. A course of this kind lays
 * these words under its own (`course-text.ts`), so a second dialect course
 * (Bernese) says them without copying a line. `dialect-text.test.ts` holds
 * that no course without a dialect family reads one of them.
 *
 * Each sentence is the one the shared dictionaries held before they were made
 * true of every course, word for word: the Zurich course reads what it read.
 *
 * THE SENTENCES THAT REST ON GERMAN (2026-12-29). A dialect course is learnt
 * from German, and ten sentences said so to everybody: «this time without the
 * German» after a scene, «your German» in Settings and in the profile's chat
 * question, «how far from German» on Progress, «I listen and answer in
 * Standard German», the word list's «they sound almost like Standard
 * German», «half of them are Standard German» over the podcasts, and the
 * caveat that a Standard German voice is reading dialect. A learner of Swiss
 * French read every one. They are here now, and `other-courses.test.ts`
 * holds that a course with no German in it reads none.
 */
export const DIALECT_TEXT: Readonly<Record<Locale, CourseText>> = {
  en: {
    nav: {
      blurbs: {
        listen: "Podcasts, shows and series in dialect",
        vocabulary: "The words you hear at the lunch table",
        dialect: "Zurich, Bern, Basel, Valais and the others",
      },
    },
    listening: {
      lead: "The Swiss make a great deal of radio, television and film in dialect, most of it free. Nobody tells a learner which of it is dialect at all — so that is the first thing every entry here says.",
    },
    vocabulary: {
      guessableNote: "They sound almost like Standard German, or a sound rule like k → ch gets you there. There is little to learn.",
      guessableShort: "Guessable from German.",
      lead: "The words a sentence snags on — ordered by how often you hear them and whether German lets you guess them. Learn them ten at a time.",
      note: "Direction: dialect → German. This is for understanding what was said, not for writing — what you should write yourself is over in the dialects section.",
      filterPlaceholder: "Type dialect or German …",
      orderNote: "First the ones heard most often in the situations that German does not let you guess.",
    },
    practice: {
      cardRecognise: "Dialect → meaning",
      cardProduce: "Meaning → dialect",
      lessons: {
        "false-friend": "«{word}» looks like a German word you know — but it does not mean «{trap}», it means «{means}». These are the words people misunderstand without ever noticing.",
        "word-close": "«{word}» is «{means}», almost as in German: only one sound or the ending differs. Listen for the German word behind it and you will understand words like this in conversation.",
      },
    },
    nativeReview: {
      shareText: "Do you speak {variety}? One tap per line: check lines for people who are learning the dialect.",
      origin: "To finish, if you like: where is your dialect from?",
    },
    situationRun: {
      replay: { lead: "The whole exchange in order, this time without the German." },
      turnLoop: {
        voicePerson: "Spoken by a person who speaks the dialect.",
        voiceMachine: "Read by a machine voice, in Standard German: this is not how the dialect sounds.",
      },
      turn: {
        speakNote: "You then hear yourself and see the line {varietyIn}. There is no mark: no machine can judge how dialect sounds.",
        understoodNote: "Sends this one recording to be written down; it is not kept. Speech recognition writes Standard German even when you speak {variety}.",
        understoodPart: "You wanted to say: “{meaning}”. A machine often mishears dialect. Listen to your recording and compare for yourself.",
        understoodNone: "The machine recognized no words. With a short line in dialect that happens often and says little about you.",
      },
    },
    stammtisch: {
      nudge: "That was not {variety} yet. Try the next line in dialect.",
      errors: {
        refused: "That was not {variety}. Try it in dialect.",
      },
    },
    settings: {
      learningMoved: "How you learn (your German, your weekly goal, your situations, the difficulty) is set in your profile.",
    },
    progressBy: {
      lead: "Your answers, by what was tested — and by how far the {variety} is from German.",
      byLevel: "How far from German",
    },
    placement: {
      produce: { options: { none: { hint: "I listen and answer in Standard German" } } },
    },
    profile: {
      chat: { help: "So that the answers fit you: with «Yes», a few lines of your profile go with each message to the language model that answers: what you are learning for, your situations and how good your German is. Nothing else, and nothing from your practice record. With «No», the chat knows nothing about you." },
    },
    voice: {
      dialectCaveat: "A machine reading dialect spelling with a Standard German voice. Use it to find the word in the sentence, never to copy how it sounds.",
    },
    channels: {
      suggestedBody: "What is listed under «Listen» and has a feed: podcasts and YouTube channels. Each one says what is spoken — half of them are Standard German, and for a start that is exactly right.",
    },
  },
  de: {
    nav: {
      blurbs: {
        listen: "Podcasts, Sendungen und Serien in Mundart",
        vocabulary: "Die Wörter, die am Mittagstisch fallen",
        dialect: "Zürich, Bern, Basel, Wallis und die anderen",
      },
    },
    listening: {
      lead: "Die Schweiz macht sehr viel Radio, Fernsehen und Film auf Mundart, das meiste davon gratis. Nur sagt niemand einem Lernenden, was davon überhaupt Mundart ist — deshalb steht das hier bei jedem Eintrag zuerst.",
    },
    vocabulary: {
      guessableNote: "Sie klingen fast wie auf Hochdeutsch, oder eine Lautregel wie k → ch führt dich hin. Lernen musst du diese kaum.",
      guessableShort: "Vom Deutschen her zu erraten.",
      lead: "Die Wörter, an denen ein Satz hängen bleibt — geordnet danach, wie oft man sie hört und ob man sie vom Deutschen her erraten kann. Lern sie zehn auf einmal.",
      note: "Richtung: Mundart → Deutsch. Hier geht es ums Verstehen, nicht ums Schreiben — was du selbst schreiben solltest, steht bei den Mundarten.",
      filterPlaceholder: "Mundart oder Deutsch tippen …",
      orderNote: "Zuerst die, die man in den Situationen am häufigsten hört und vom Deutschen her nicht erraten kann.",
    },
    practice: {
      cardRecognise: "Mundart → Bedeutung",
      cardProduce: "Bedeutung → Mundart",
      lessons: {
        "false-friend": "«{word}» sieht aus wie ein Wort, das du kennst — aber es heisst nicht «{trap}», sondern «{means}». Genau solche Wörter versteht man falsch, ohne es zu merken.",
        "word-close": "«{word}» ist «{means}», fast wie im Deutschen: nur ein Laut oder die Endung ist anders. Hör auf das deutsche Wort dahinter, dann verstehst du solche Wörter im Gespräch.",
      },
    },
    nativeReview: {
      shareText: "Sprichst du {variety}? Ein Tipp pro Satz: Lies Sätze gegen für Menschen, die den Dialekt lernen.",
      origin: "Zum Schluss, wenn du magst: Woher kommt dein Dialekt?",
    },
    situationRun: {
      replay: { lead: "Das ganze Gespräch der Reihe nach, diesmal ohne Deutsch." },
      turnLoop: {
        voicePerson: "Gesprochen von einer Person, die den Dialekt spricht.",
        voiceMachine: "Vorgelesen von einer Maschinenstimme, auf Hochdeutsch: so klingt der Dialekt nicht.",
      },
      turn: {
        speakNote: "Du hörst dich danach selbst an und siehst den Satz {varietyIn}. Eine Note gibt es nicht: Keine Maschine kann beurteilen, wie Mundart klingt.",
        understoodNote: "Schickt diese eine Aufnahme zum Mitschreiben; gespeichert wird sie nicht. Spracherkennung schreibt Hochdeutsch, auch wenn du {variety} sprichst.",
        understoodPart: "Du wolltest sagen: «{meaning}». Bei Mundart verhört sich eine Maschine oft. Hör dir deine Aufnahme an und vergleiche selbst.",
        understoodNone: "Die Maschine hat keine Wörter erkannt. Bei einem kurzen Satz in Mundart passiert das oft und sagt wenig über dich.",
      },
    },
    stammtisch: {
      nudge: "Das war noch nicht {variety}. Versuch den nächsten Satz im Dialekt.",
      errors: {
        refused: "Das war nicht {variety}. Versuch es im Dialekt.",
      },
    },
    settings: {
      learningMoved: "Wie du lernst (dein Deutsch, dein Wochenziel, deine Situationen, die Schwierigkeit), stellst du in deinem Profil ein.",
    },
    progressBy: {
      lead: "Deine Antworten, nach dem, was geprüft wurde — und danach, wie weit das {variety} vom Deutschen weg ist.",
      byLevel: "Wie weit vom Deutschen",
    },
    placement: {
      produce: { options: { none: { hint: "Ich höre zu und antworte auf Hochdeutsch" } } },
    },
    profile: {
      chat: { help: "Damit die Antworten zu dir passen: Mit «Ja» gehen mit jeder Nachricht ein paar Zeilen aus deinem Profil an das Sprachmodell, das antwortet: wofür du lernst, deine Situationen und wie gut dein Deutsch ist. Sonst nichts, und nichts aus deinem Übungsverlauf. Mit «Nein» weiss der Chat nichts über dich." },
    },
    voice: {
      dialectCaveat: "Eine Maschine liest Dialektschreibung mit einer Hochdeutsch-Stimme. Gut, um das Wort im Satz zu finden — nie, um die Aussprache zu übernehmen.",
    },
    channels: {
      suggestedBody: "Was unter «Hören» steht und einen Feed hat: Podcasts und YouTube-Kanäle. Bei jedem steht, was gesprochen wird — die Hälfte davon ist Hochdeutsch, und das ist für den Anfang genau richtig.",
    },
  },
  gsw: {
    nav: {
      blurbs: {
        listen: "Podcasts, Sändige und Serie i Mundart",
        vocabulary: "D Wörter, wo am Zmittagstisch fallet",
        dialect: "Züri, Bärn, Basel, Wallis und die andere",
      },
    },
    listening: {
      lead: "D Schwiiz macht sehr vill Radio, Färnseh und Film uf Mundart, s meischte gratis. Nur seit niemert eim, was devo überhaupt Mundart isch — drum staht das da bi jedem Iitrag zerscht.",
    },
    vocabulary: {
      guessableNote: "Si tönd fascht wie uf Hochdüütsch, oder e Lutregel wie k → ch füert dich häre. Lerne muesch du die chuum.",
      guessableShort: "Vom Düütsche här z errate.",
      lead: "D Wörter, wo en Satz dra hänge bliibt — gordnet dernaa, wie vill mer si ghört und öb mer si vom Düütsche här cha errate. Lern si zää mitenand.",
      note: "Richtig: Mundart → Dütsch. Da gaht's ums Verstah, nöd ums Schriibe — was du sälber schriibe söttisch, staht bi de Mundarte.",
      filterPlaceholder: "Mundart oder Düütsch tippe …",
      orderNote: "Zerscht die, wo mer i de Situatione am hüüfigschte ghört und vom Düütsche här nöd cha errate.",
    },
    practice: {
      cardRecognise: "Mundart → Bedütig",
      cardProduce: "Bedütig → Mundart",
      lessons: {
        "false-friend": "«{word}» gseht us wie es dütsches Wort, wo du kännsch — aber es heisst nöd «{trap}», sondern «{means}». Genau settigi Wörter verstaht mer falsch, ohni s z merke.",
        "word-close": "«{word}» isch «{means}», fascht wie im Hochdütsche: nur en Luut oder d Ändig isch anders. Wänn du s hochdütsche Wort drhinder ghörsch, verstaasch du sone Wörter im Gspröch.",
      },
    },
    nativeReview: {
      shareText: "Redsch du {variety}? Ein Tipp pro Satz: Lies Sätz gäge für Lüüt, wo de Dialäkt lerned.",
      origin: "Zum Schluss, wänn du magsch: Vo wo chunnt din Dialäkt?",
    },
    situationRun: {
      replay: { lead: "S ganze Gspräch de Reie naa, das Mal ohni Dütsch." },
      turnLoop: {
        voicePerson: "Gredt vo öpperem, wo de Dialäkt redt.",
        voiceMachine: "Vorgläse vo nere Maschinestimm, uf Hochdütsch: so tönt de Dialäkt nöd.",
      },
      turn: {
        speakNote: "Du losisch dich nachher sälber aa und gsehsch de Satz {varietyIn}. E Note gits nöd: Kei Maschine cha beurteile, wie Mundart tönt.",
        understoodNote: "Schickt die eint Uufnahm zum Mitschriibe; gspeicheret wird si nöd. Sprachärchännig schriibt Hochdütsch, au wänn du {variety} redsch.",
        understoodPart: "Du häsch wele säge: «{meaning}». Bi Mundart verhört sich e Maschine oft. Los dini Uufnahm aa und verglich sälber.",
        understoodNone: "D Maschine hät kei Wörter erchännt. Bi me churze Satz i Mundart passiert das oft und seit wenig über dich.",
      },
    },
    stammtisch: {
      nudge: "Das isch no nöd {variety} gsi. Probier de nächscht Satz im Dialäkt.",
      errors: {
        refused: "Das isch nöd {variety} gsi. Probier s im Dialäkt.",
      },
    },
    settings: {
      learningMoved: "Wie du lernsch (dis Dütsch, dis Wucheziel, dini Situatione, d Schwierigkeit), stellsch du i dim Profil ii.",
    },
    progressBy: {
      lead: "Dini Antworte, nach dem, was prüeft worde isch — und wie wiit s {variety} vom Dütsch ewäg isch.",
      byLevel: "Wie wiit vom Dütsch",
    },
    placement: {
      produce: { options: { none: { hint: "Ich lose zue und antworte uf Hochdütsch" } } },
    },
    profile: {
      chat: { help: "Demit d Antworte zu dir passed: Mit «Ja» gönd mit jedere Nachricht es paar Ziile us dim Profil as Sprachmodäll, wo antwortet: für was du lernsch, dini Situatione und wie guet dis Dütsch isch. Susch nüt, und nüt us dim Üebigsverlauf. Mit «Nei» weiss de Chat nüt über dich." },
    },
    voice: {
      dialectCaveat: "E Maschine list Mundart-Schrift mit ere Hochdütsch-Stimm. Guet, zum s Wort im Satz finde — nie, zum d Uussprach übernäh.",
    },
    channels: {
      suggestedBody: "Was under «Ghöre» staht und en Feed hät: Podcasts und YouTube-Kanäl. Bi jedem staht, was gredt wird — d Hälfti devo isch Hochdütsch, und für de Aafang isch das genau richtig.",
    },
  },
  fr: {
    nav: {
      blurbs: {
        listen: "Podcasts, émissions et séries en dialecte",
        vocabulary: "Les mots qu’on entend à table",
        dialect: "Zurich, Berne, Bâle, Valais et les autres",
      },
    },
    listening: {
      lead: "La Suisse produit énormément de radio, de télévision et de cinéma en dialecte, en grande partie gratuits. Mais personne ne dit à un apprenant ce qui est vraiment du dialecte — c'est donc la première chose indiquée ici pour chaque entrée.",
    },
    vocabulary: {
      guessableNote: "Ils sonnent presque comme en allemand standard, ou une règle de sons comme k → ch t’y mène. Il n'y a guère à apprendre.",
      guessableShort: "Devinable depuis l'allemand.",
      lead: "Les mots sur lesquels une phrase accroche — classés selon la fréquence à laquelle on les entend et selon que l'allemand permet de les deviner. Apprends-les dix par dix.",
      note: "Sens : dialecte → allemand. Il s'agit ici de comprendre, pas d'écrire — ce que tu devrais écrire toi-même se trouve du côté des dialectes.",
      filterPlaceholder: "Tape en dialecte ou en allemand …",
      orderNote: "D'abord ceux qu'on entend le plus souvent dans les situations et que l'allemand ne permet pas de deviner.",
    },
    practice: {
      cardRecognise: "Dialecte → sens",
      cardProduce: "Sens → dialecte",
      lessons: {
        "false-friend": "« {word} » ressemble à un mot allemand que tu connais — mais il ne veut pas dire « {trap} », il veut dire « {means} ». Ce sont les mots qu'on comprend de travers sans jamais s'en apercevoir.",
        "word-close": "«{word}» veut dire «{means}», presque comme en allemand : seul un son ou la terminaison change. Écoute le mot allemand derrière, et tu comprendras ces mots en conversation.",
      },
    },
    nativeReview: {
      shareText: "Tu parles le {variety} ? Un geste par phrase : relis des phrases pour des personnes qui apprennent le dialecte.",
      origin: "Pour finir, si tu veux : d'où vient ton dialecte ?",
    },
    situationRun: {
      replay: { lead: "Tout l’échange dans l’ordre, cette fois sans l’allemand." },
      turnLoop: {
        voicePerson: "Dit par une personne qui parle le dialecte.",
        voiceMachine: "Lu par une voix de synthèse, en allemand standard : le dialecte ne sonne pas ainsi.",
      },
      turn: {
        speakNote: "Tu t'écoutes ensuite et tu vois la phrase {varietyIn}. Il n'y a pas de note : aucune machine ne peut juger comment sonne le dialecte.",
        understoodNote: "Envoie ce seul enregistrement pour être transcrit ; il n'est pas conservé. La reconnaissance vocale écrit en allemand standard, même si tu parles {variety}.",
        understoodPart: "Tu voulais dire : « {meaning} ». Une machine comprend souvent mal le dialecte. Écoute ton enregistrement et compare toi-même.",
        understoodNone: "La machine n'a reconnu aucun mot. Avec une phrase courte en dialecte, cela arrive souvent et en dit peu sur toi.",
      },
    },
    stammtisch: {
      nudge: "Ce n'était pas encore du {variety}. Essaie la prochaine phrase en dialecte.",
      errors: {
        refused: "Ce n'était pas du {variety}. Essaie en dialecte.",
      },
    },
    settings: {
      learningMoved: "Ta façon d’apprendre (ton allemand, ton objectif hebdomadaire, tes situations, la difficulté) se règle dans ton profil.",
    },
    progressBy: {
      lead: "Tes réponses, selon ce qui a été testé — et selon l'écart entre le {variety} et l'allemand.",
      byLevel: "Écart avec l'allemand",
    },
    placement: {
      produce: { options: { none: { hint: "J’écoute et je réponds en allemand standard" } } },
    },
    profile: {
      chat: { help: "Pour que les réponses te correspondent : avec «Oui», quelques lignes de ton profil accompagnent chaque message vers le modèle de langage qui répond : pourquoi tu apprends, tes situations et ton niveau d’allemand. Rien d’autre, et rien de ton historique d’exercices. Avec «Non», le chat ne sait rien de toi." },
    },
    voice: {
      dialectCaveat: "Une machine lit une orthographe dialectale avec une voix d'allemand standard. Utile pour repérer le mot dans la phrase, jamais pour copier la prononciation.",
    },
    channels: {
      suggestedBody: "Ce qui figure sous « Écouter » et possède un flux : podcasts et chaînes YouTube. Chaque entrée dit ce qui est parlé — la moitié est en allemand standard, et pour commencer c’est exactement ce qu’il faut.",
    },
  },
  it: {
    nav: {
      blurbs: {
        listen: "Podcast, programmi e serie in dialetto",
        vocabulary: "Le parole che si sentono a pranzo",
        dialect: "Zurigo, Berna, Basilea, Vallese e gli altri",
      },
    },
    listening: {
      lead: "La Svizzera produce moltissima radio, televisione e cinema in dialetto, in gran parte gratis. Solo che a chi impara nessuno dice che cosa sia davvero dialetto — perciò qui è la prima cosa indicata per ogni voce.",
    },
    vocabulary: {
      guessableNote: "Suonano quasi come in tedesco standard, oppure una regola di suono come k → ch ti porta alla parola. C'è poco da imparare.",
      guessableShort: "Indovinabile dal tedesco.",
      lead: "Le parole su cui una frase si inceppa — ordinate per quanto spesso si sentono e se il tedesco permette di indovinarle. Imparale dieci alla volta.",
      note: "Direzione: dialetto → tedesco. Qui si tratta di capire, non di scrivere — quello che dovresti scrivere tu si trova nella sezione dei dialetti.",
      filterPlaceholder: "Scrivi in dialetto o in tedesco …",
      orderNote: "Prima quelle che si sentono più spesso nelle situazioni e che il tedesco non permette di indovinare.",
    },
    practice: {
      cardRecognise: "Dialetto → significato",
      cardProduce: "Significato → dialetto",
      lessons: {
        "false-friend": "«{word}» sembra una parola tedesca che conosci — ma non vuol dire «{trap}», vuol dire «{means}». Sono proprio le parole che si fraintendono senza accorgersene.",
        "word-close": "«{word}» significa «{means}», quasi come in tedesco: cambia solo un suono o la desinenza. Ascolta la parola tedesca che c’è dietro e capirai parole così in una conversazione.",
      },
    },
    nativeReview: {
      shareText: "Parli {theVariety}? Un tocco per frase: rileggi le frasi per chi sta imparando il dialetto.",
      origin: "Per finire, se vuoi: di dov'è il tuo dialetto?",
    },
    situationRun: {
      replay: { lead: "Tutto lo scambio in ordine, questa volta senza il tedesco." },
      turnLoop: {
        voicePerson: "Detto da una persona che parla il dialetto.",
        voiceMachine: "Letto da una voce sintetica, in tedesco standard: il dialetto non suona così.",
      },
      turn: {
        speakNote: "Poi ti riascolti e vedi la frase {varietyIn}. Non c'è un voto: nessuna macchina può giudicare come suona il dialetto.",
        understoodNote: "Invia questa sola registrazione per essere trascritta; non viene conservata. Il riconoscimento vocale scrive in tedesco standard anche se parli {variety}.",
        understoodPart: "Volevi dire: «{meaning}». Una macchina spesso capisce male il dialetto. Riascolta la tua registrazione e confronta tu.",
        understoodNone: "La macchina non ha riconosciuto parole. Con una frase breve in dialetto succede spesso e dice poco di te.",
      },
    },
    stammtisch: {
      nudge: "Non era ancora {variety}. Prova la prossima frase in dialetto.",
      errors: {
        refused: "Non era {variety}. Prova in dialetto.",
      },
    },
    settings: {
      learningMoved: "Come impari (il tuo tedesco, l’obiettivo settimanale, le situazioni, la difficoltà) si imposta nel tuo profilo.",
    },
    progressBy: {
      lead: "Le tue risposte, per ciò che è stato verificato — e per quanto {theVariety} è lontano dal tedesco.",
      byLevel: "Quanto lontano dal tedesco",
    },
    placement: {
      produce: { options: { none: { hint: "Ascolto e rispondo in tedesco standard" } } },
    },
    profile: {
      chat: { help: "Perché le risposte siano adatte a te: con «Sì», alcune righe del tuo profilo accompagnano ogni messaggio al modello linguistico che risponde: perché stai imparando, le tue situazioni e quanto è buono il tuo tedesco. Nient’altro, e niente della tua cronologia di esercizi. Con «No», la chat non sa nulla di te." },
    },
    voice: {
      dialectCaveat: "Una macchina legge una grafia dialettale con una voce di tedesco standard. Utile per individuare la parola nella frase, mai per copiarne la pronuncia.",
    },
    channels: {
      suggestedBody: "Quello che sta sotto «Ascoltare» e ha un feed: podcast e canali YouTube. Per ognuno è scritto cosa si parla — la metà è tedesco standard, e per cominciare va benissimo.",
    },
  },
  rm: {
    nav: {
      blurbs: {
        listen: "Podcasts, emissiuns e serias en dialect",
        vocabulary: "Ils pleds ch’ins auda a maisa",
        dialect: "Turitg, Berna, Basilea, Vallais e las autras",
      },
    },
    listening: {
      lead: "La Svizra fa fitg bler radio, televisiun e film en dialect, la gronda part gratuitamain. Mo nagin di ad in emprendider tge ch'è propi dialect — perquai è quai qua la emprima chaussa che mintga endataziun di.",
    },
    vocabulary: {
      guessableNote: "Els tunan bunamain sco en tudestg standard, u ina regla da tuns sco k → ch ta maina tar il pled. I dat pauc d'emprender.",
      guessableShort: "Engiavinabel dal tudestg.",
      lead: "Ils pleds, vi dals quals ina frasa resta pendida — ordinads tenor quant savens ch'ins als auda e sch'ins als po engiavinar dal tudestg. Emprenda els diesch a la giada.",
      note: "Direcziun: idiom → tudestg. Qua sa tracti da chapir, betg da scriver — quai che ti duessas scriver stat tar ils idioms.",
      filterPlaceholder: "Tippa en dialect u en tudestg …",
      orderNote: "L'emprim quels ch'ins auda il pli savens en las situaziuns e ch'ins na po betg engiavinar dal tudestg.",
    },
    practice: {
      cardRecognise: "Dialect → senn",
      cardProduce: "Senn → dialect",
      lessons: {
        "false-friend": "«{word}» para in pled tudestg che ti enconuschas — ma el na munta betg «{trap}», el munta «{means}». Quai èn ils pleds ch'ins chapescha fallà senza s'accorscher.",
        "word-close": "«{word}» è «{means}», quasi sco en tudestg: mo in tun u la terminaziun è different. Taidla il pled tudestg davostiers, lura chapeschas ti tals pleds en il discurs.",
      },
    },
    nativeReview: {
      shareText: "Discurras ti {variety}? In tip per frasa: controllescha frasas per persunas che emprendan il dialect.",
      origin: "Per finir, sche ti vuls: danunder vegn tes dialect?",
    },
    situationRun: {
      replay: { lead: "L’entir discurs en l’urden, questa giada senza tudestg." },
      turnLoop: {
        voicePerson: "Ditg d’ina persuna che discurra il dialect.",
        voiceMachine: "Prelegì d’ina vusch sintetica, en tudestg da scrittira: uschia na tuna il dialect betg.",
      },
      turn: {
        speakNote: "Suenter taidlas ti tatez e vesas la frasa {varietyIn}. I na dat nagina nota: nagina maschina po giuditgar co ch'il dialect tuna.",
        understoodNote: "Trametta be questa registraziun per la transcriver; ella na vegn betg conservada. La renconuschientscha da la lingua scriva tudestg da standard, er sche ti discurras {variety}.",
        understoodPart: "Ti vulevas dir: «{meaning}». Ina maschina chapescha savens mal il dialect. Taidla tia registraziun e cumpareglia tez.",
        understoodNone: "La maschina n'ha renconuschì nagins pleds. Cun ina frasa curta en dialect capita quai savens e di pauc davart tai.",
      },
    },
    stammtisch: {
      nudge: "Quai n'era anc betg {variety}. Emprova la proxima frasa en dialect.",
      errors: {
        refused: "Quai n'era betg {variety}. Emprova en dialect.",
      },
    },
    settings: {
      learningMoved: "Co che ti emprendas (tes tudestg, tia finamira da l’emna, tias situaziuns, la difficultad) reglas ti en tes profil.",
    },
    progressBy: {
      lead: "Tias respostas, tenor quai ch'è vegnì controllà — e tenor la distanza tranter {theVariety} ed il tudestg.",
      byLevel: "Distanza dal tudestg",
    },
    placement: {
      produce: { options: { none: { hint: "Jau tadl e respund en tudestg da scrittira" } } },
    },
    profile: {
      chat: { help: "Per che las respostas constettian per tai: cun «Gea» van cun mintga messadi in pèr lingias da tes profil al model linguistic che respunda: per tge che ti emprendas, tias situaziuns e quant bun che tes tudestg è. Nagut auter, e nagut da tes exercizis. Cun «Na» na sa il chat nagut da tai." },
    },
    voice: {
      dialectCaveat: "Ina maschina legia ina ortografia dialectala cun ina vusch da tudestg standard. Bun per chattar il pled en la frasa, mai per surpigliar la pronunzia.",
    },
    channels: {
      suggestedBody: "Quai che stat sut «Tadlar» ed ha in feed: podcasts e chanals da YouTube. Tar mintgin stat tge che vegn discurrì — la mesadad è tudestg da standard, e per cumenzar è quai gist endretg.",
    },
  },
  ru: {
    nav: {
      blurbs: {
        listen: "Подкасты, передачи и сериалы на диалекте",
        vocabulary: "Слова, которые звучат за обедом",
        dialect: "Цюрих, Берн, Базель, Вале и другие",
      },
    },
    listening: {
      lead: "В Швейцарии делают очень много радио, телевидения и кино на диалекте, и почти всё это бесплатно. Только никто не говорит изучающему, что из этого вообще диалект, — поэтому здесь это первое, что сказано о каждой записи.",
    },
    vocabulary: {
      guessableNote: "Они звучат почти как на литературном немецком, или к ним ведёт звуковое правило вроде k → ch. Учить тут почти нечего.",
      guessableShort: "Угадывается по немецкому.",
      lead: "Слова, на которых спотыкается фраза, — по тому, как часто их слышно и можно ли угадать их по немецкому. Учи по десять за раз.",
      note: "Направление: диалект → немецкий. Здесь речь о понимании, а не о письме — что писать самому, сказано в разделе о диалектах.",
      filterPlaceholder: "Введи на диалекте или по-немецки …",
      orderNote: "Сначала те, что чаще всего звучат в ситуациях и которые нельзя угадать по немецкому.",
    },
    practice: {
      cardRecognise: "Диалект → значение",
      cardProduce: "Значение → диалект",
      lessons: {
        "false-friend": "«{word}» похоже на знакомое немецкое слово — но значит не «{trap}», а «{means}». Именно такие слова понимают неправильно, даже не замечая этого.",
        "word-close": "«{word}» — это «{means}», почти как в немецком: отличается только один звук или окончание. Слушай немецкое слово за ним — и такие слова ты поймёшь в разговоре.",
      },
    },
    nativeReview: {
      shareText: "Говоришь на {varietyPrep}? Одно нажатие на фразу: проверь фразы для людей, которые учат диалект.",
      origin: "Напоследок, если хочешь: откуда твой диалект?",
    },
    situationRun: {
      replay: { lead: "Весь разговор по порядку, на этот раз без немецкого." },
      turnLoop: {
        voicePerson: "Говорит человек, который говорит на диалекте.",
        voiceMachine: "Читает синтетический голос, на литературном немецком: диалект звучит не так.",
      },
      turn: {
        speakNote: "Потом ты слушаешь себя и видишь фразу на {varietyPrep}. Оценки нет: ни одна машина не может судить, как звучит диалект.",
        understoodNote: "Отправляет эту одну запись на расшифровку; она не сохраняется. Распознавание речи пишет на литературном немецком, даже если ты говоришь на {varietyPrep}.",
        understoodPart: "Ты имеешь в виду: «{meaning}». Машина часто ослышивается на диалекте. Послушай свою запись и сравни сам.",
        understoodNone: "Машина не распознала слов. С короткой фразой на диалекте это бывает часто и мало говорит о тебе.",
      },
    },
    stammtisch: {
      nudge: "Это ещё не {variety}. Попробуй следующую фразу на диалекте.",
      errors: {
        refused: "Это не {variety}. Попробуй на диалекте.",
      },
    },
    settings: {
      learningMoved: "Как ты учишься (твой немецкий, цель на неделю, ситуации, сложность), настраивается в профиле.",
    },
    progressBy: {
      lead: "Твои ответы — по тому, что проверялось, и по тому, насколько {variety} далёк от немецкого.",
      byLevel: "Насколько далеко от немецкого",
    },
    placement: {
      produce: { options: { none: { hint: "Я слушаю и отвечаю на литературном немецком" } } },
    },
    profile: {
      chat: { help: "Чтобы ответы подходили тебе: с ответом «Да» вместе с каждым сообщением языковой модели, которая отвечает, уходит несколько строк из профиля: для чего ты учишься, твои ситуации и насколько хорош твой немецкий. Больше ничего, и ничего из истории занятий. С ответом «Нет» чат ничего о тебе не знает." },
    },
    voice: {
      dialectCaveat: "Машина читает диалектное написание голосом литературного немецкого. Годится, чтобы найти слово во фразе, и никогда — чтобы перенять произношение.",
    },
    channels: {
      suggestedBody: "То, что есть в разделе «Слушать» и имеет ленту: подкасты и YouTube-каналы. У каждого указано, на чём говорят — половина на литературном немецком, и для начала это как раз то, что нужно.",
    },
  },
};
