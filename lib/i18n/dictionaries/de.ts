/**
 * German — the source dictionary. Every other locale is typed against this
 * one, so a missing key is a build error rather than an English word showing
 * up in the middle of an Italian page.
 *
 * Swiss Standard German: no ß, ever. The deterministic gate rejects it in
 * dialect, and it would be incoherent for the site around it to use it.
 */
import type { SourceId } from "../../research/sources.ts";

/**
 * The papers a claim rests on.
 *
 * A function rather than a bare array so that `typeof de` — which is the
 * Dictionary type every other locale is checked against — carries `SourceId`
 * instead of widening to `string[]`. That makes a typo in a citation a build
 * error in all seven languages, which is the only way a reference stays
 * attached to the claim it actually supports.
 */
const cite = (...ids: SourceId[]): readonly SourceId[] => ids;

export const de = {
  meta: {
    title: "Heidi — Schweizerdeutsch verstehen",
    description:
      "Verstehen, was um dich herum wirklich gesprochen wird. Heidi übersetzt echte Nachrichten, erklärt die Wörter, die du noch nicht kennst, und prüft jede Antwort auf echte Dialektformen. Wir fangen mit Zürichdeutsch an.",
  },

  /**
   * Gesagt, wenn der Text nicht in der Sprache der Leserin ist.
   *
   * EINE Stelle für alle Seiten, auf denen das vorkommt. Vorher stand es in
   * drei Fassungen an drei Orten — und auf vier Seiten gar nicht.
   */
  language: {
    notYet: "Diesen Text gibt es noch nicht auf Deutsch. Du liest ihn auf",
    byDesign:
      "Dieser Text steht nur auf Deutsch und Englisch: Er richtet sich an Menschen, die hier leben. Du liest ihn auf",
  },

  nav: {
    home: "Start",
    chat: "Chat",
    organisations: "Für Organisationen",
    plans: "Pläne",
    speaking: "Sprechen",
    practice: "Übungen",
    warmup: "Aufwärmen",
    listen: "Hören",
    channels: "Kanäle",
    grammar: "Grammatik",
    dialect: "Mundarten",
    essays: "Blog",
    paper: "Whitepaper",
    roadmap: "Fahrplan",
    changelog: "Änderungen",
    vocabulary: "Wortschatz",
    situations: "Situationen",
    reading: "Lesen",
    method: "Methode",
    technology: "Technik",
    contribute: "Mitmachen",
    about: "Über uns",
    portal: "Mein Bereich",
    progress: "Was du kannst",
    settings: "Einstellungen",
    privacy: "Datenschutz",
    impressum: "Impressum",
    investors: "Investoren",
    pass: "Heidi bezahlen",
    models: "Modelle",
    culture: "Gepflogenheiten",
    languages: "Sprachen der Schweiz",
    groupUse: "Benutzen",
    groupLearn: "Lernen",
    groupPractise: "Üben",
    groupAbout: "Über Heidi",
    skipToContent: "Zum Inhalt springen",
    sections: {
      how: "Wie es funktioniert",
      record: "Was wir sagen",
      who: "Wer dahintersteht",
    },
    contents: "Inhalt",
    menu: "Menü",
    language: "Sprache wählen",
    langNational: "Landessprachen",
    langDialect: "Dialekt",
    langOther: "Weitere Sprachen",
    blurbs: {
      culture: "Was mit einem Satz gemeint ist, und wie man es hier sagt",
      languages: "Was es heute gibt und was geplant ist",
      settings: "Sprache, Darstellung und deine Daten",
      aboutHub: "Methode, Blog, Fahrplan und wer dahintersteht",
      home: "Die Startseite",
      chat: "Nachricht einfügen, erklären lassen, antworten",
      situations: "Echte Sätze aus Alltag, Arbeit und Pflege",
      reading: "Texte, die nichts mischen",
      grammar: "Die Regeln, die man hört, aber nicht kennt",
      dialect: "Zürich, Bern, Basel, Wallis und die anderen",
      vocabulary: "Die Wörter, die am Mittagstisch fallen",
      speaking: "Selber sagen, mit Rückmeldung",
      practice: "Kurze Übungen mit Erklärung",
      listen: "Podcasts, Sendungen und Serien in Mundart",
      essays: "Hintergründe und Geschichten",
      paper: "Wie Heidi gebaut ist, im Detail",
      roadmap: "Was als Nächstes kommt",
      changelog: "Was sich zuletzt geändert hat",
      method: "Worauf das Lernen hier beruht",
      technology: "Modelle, Prüfung und Datenschutz",
      contribute: "Mitbauen und mitreden",
      about: "Wer hinter Heidi steht",
      organisations: "Heidi für Teams, Heime und Spitäler",
    },
    closeMenu: "Menü schliessen",
    quickPractice: "Üben",
  },

  footer: {
    tagline: "Zürichdeutsch verstehen, und dann mitreden.",
    place: "Kanton Zürich, Schweiz",
    builtOn: "Gemacht in Zürich.",
    sections: "Seiten",
    projectTitle: "Projekt",
    languageTitle: "Sprache",
    openSource: "Offen gebaut",
    openSourceNote: "Wir schreiben auf, was wir lernen — auch das, was nicht funktioniert hat.",
    rights: "Heidi, Zürich.",
  },

  home: {
    headline: "Schweizerdeutsch verstehen. Dann schreiben wie jemand von hier.",
    sub: "Für alle, die Deutsch können und trotzdem nicht verstehen, was bei der Arbeit, beim Arzt oder im Schulchat gesagt wird.",
    forTeams: "Für Pflegeheime, Spitäler und Teams",
    dialectTitle: "Wir beginnen mit Zürich",
    dialectBody:
      "Schweizerdeutsch ist keine Sprache, sondern eine Familie. Heidi beherrscht heute Zürichdeutsch richtig gut und sagt dir das lieber, als so zu tun, als könnte es alles. Genau darum weist die Prüfung Berner Formen zurück: nicht weil Berndeutsch falsch wäre, sondern weil wir gerade Zürich unterrichten. Weitere Dialekte kommen dazu — jeder mit eigenen Stimmen und eigener Prüfung.",
    dialectPlanned: "Geplant",
    dialectOthers: "Weitere Mundarten",
    correspondencesTitle: "Ein Dutzend Regeln öffnen Hunderte Wörter",
    eyebrow: "Züridütsch · für alle, die schon Deutsch können",
    ctaSituations: "Entdecke die Situationen",
    ctaTry: "Füg eine Nachricht ein und versteh sie",
    ctaPlans: "Sieh dir die Pläne an",
    trustLine: "Gratis, ohne Konto — jede Zeile auf Zürcher Formen geprüft.",
    dialectLead: "Zürichdeutsch zuerst — und Heidi erkennt schon heute, woher eine Nachricht kommt.",
    orgTitle: "Für Pflegeheime, Spitäler und Arbeitgeber",
    orgCta: "Für Organisationen",
    then: "Heidi erklärt dir jede Nachricht und schreibt deine Antwort so, wie man sie hier schreibt. Danach übst du die Sätze, bis du sie ohne Hilfe verstehst.",
    demo: {
      got: "Du bekommst",
      means: "Heisst:",
      meaning: "Kommst du heute Abend auch noch vorbei?",
    },
    orgPoints: {
      scenes: "{scenes} Pflege-Situationen, {lines} Sätze",
      scenesBody: "Übergabe, Medikamentenrunde, Schmerzen, Visite, Angehörige am Telefon, Unruhe am Abend: was dort wirklich gesagt wird.",
      team: "Eine Gruppe für dein Team",
      teamBody: "Du wählst die Situationen. Jede Person übt auf dem eigenen Handy und bekommt pro Situation ein Zertifikat, das jeder über einen Link prüfen kann.",
      review: "Deine Leute lesen gegen",
      reviewBody: "Wer in deinem Team Zürichdeutsch spricht, prüft die Sätze, ein Tipp pro Satz. Was nicht stimmt, korrigieren wir.",
    },
    trust: {
      title: "Zürichdeutsch, auf das du dich verlassen kannst",
      lead: "Sprachmodelle mischen Dialekte und Hochdeutsch, und wer lernt, merkt es nicht. Darum steht bei Heidi zwischen dem Modell und dir eine Prüfung.",
      checkTitle: "Jede Zeile wird geprüft",
      checkBody: "Eine feste Regelliste, kein Sprachmodell, liest jede Zürcher Zeile, bevor du sie siehst. Hochdeutsche Wörter und Formen aus anderen Dialekten fallen auf und werden ersetzt, wo die Regel eindeutig ist.",
      caught: "Im Chat erkannt und ersetzt",
      checkCta: "Wie die Prüfung funktioniert",
      nativeTitle: "Menschen von hier lesen gegen",
      nativeBody: "Wer Zürichdeutsch spricht, kann jeden Satz der Situationen prüfen, mit einem Tipp pro Satz. Was nicht stimmt, korrigieren wir von Hand, und jede Situation sagt offen, wie viel schon gegengelesen ist.",
      nativeCta: "Lies selbst gegen",
      openTitle: "Offen gemessen",
      openBody: "Welches Modell gerade antwortet und wie oft seine Zeilen die Prüfung beim ersten Mal bestehen, steht auf einer öffentlichen Seite. Du kannst dort auch selbst ein Modell wählen.",
      openCta: "Sieh dir die Modelle an",
    },
    /**
     * «Was Heidi löst»: konkrete Momente, zuerst die einer Person, dann die
     * einer Stadt. Die Struktur (Reihenfolge, Ziel jedes Links) steht in
     * `lib/config/problems.ts`; hier stehen nur die Sätze, nach `id` gepaart.
     * Jede `solution` beschreibt, was heute funktioniert — nichts vom Fahrplan.
     */
    problems: {
      title: "Was Heidi löst",
      sub: "Ganz konkrete Momente, in denen Deutsch in Zürich nicht reicht — zuerst deine, dann die einer ganzen Stadt. Bei jedem steht, was Heidi heute dagegen tut und wo.",
      scales: {
        people: { title: "Für dich", sub: "Momente, in denen du diese Woche stehen könntest." },
        society: { title: "Für alle", sub: "Probleme, die grösser sind als ein einzelner Mensch — und der Teil davon, den Heidi übernehmen kann." },
      },
      items: {
        message: {
          problem: "«Im Gruppenchat schreiben alle Mundart, und ich weiss nicht einmal, was man mich fragt.»",
          solution: "Füg die Nachricht in den Chat ein, oder ein Bildschirmfoto davon. Heidi erklärt, was dasteht — auf Wunsch Wort für Wort — und schreibt deine Antwort mit dir, auf Zürcher Formen geprüft, bevor du sie siehst.",
        },
        lunchTable: {
          problem: "«Am Mittagstisch lachen alle, und ich bin immer einen Satz zu spät.»",
          solution: "Die Situation am Mittagstisch sammelt, was dort wirklich gesagt wird, jede Zeile neben dem Deutsch, aus dem sie kommt. Die Übungen bringen danach zurück, was noch nicht sitzt.",
        },
        kindergarten: {
          problem: "«Im Kindsgi meines Kindes wird Mundart gesprochen, und der Elternabend geht an mir vorbei.»",
          solution: "Lies die Kindsgi-Situation vor dem Abend: was dort zu dir gesagt wird, in der Reihenfolge, in der es kommt — und die wenigen Sätze, die du selbst sagst, markiert.",
        },
        doctor: {
          problem: "«In der Arztpraxis nicke ich und bin nicht sicher, ob ich die Frage verstanden habe.»",
          solution: "Die Situation in der Arztpraxis führt vom Empfang bis ins Sprechzimmer. Lern zuerst, die Fragen dort zu erkennen — dann weisst du, worauf du antwortest.",
        },
        gemeinde: {
          problem: "«Ich muss mich auf der Gemeinde anmelden, und hinter dem Schalter wird schnell gesprochen.»",
          solution: "Die Situation auf der Gemeinde enthält die Fragen, die dort jeden Tag gestellt werden, mit dem Deutsch daneben. Üb sie in ein paar Minuten auf dem Handy, ohne Konto.",
        },
        indirectNo: {
          problem: "«Mein Kollege sagte ‹Das isch ächli schwirig›, und ich habe auf ein Ja gewartet.»",
          solution: "Zürich sagt selten geradeheraus Nein. Diese Situation sammelt die höflichen Wendungen, hinter denen oft eines steckt — damit du hörst, wann die Antwort vielleicht schon gegeben ist.",
        },
        theSwitch: {
          problem: "Menschen leben jahrelang hier und verstehen trotzdem wenig, weil das Gespräch ins Hochdeutsche wechselt, sobald jemand Mühe hat.",
          solution: "Hier wechselt das Züridütsch nicht ins Hochdeutsche, wenn du Mühe hast. Ein kurzes Aufwärmen zeigt, welche Situationen du schon verstehst und wo sich der Anfang lohnt — ohne Niveau, ohne Note.",
        },
        care: {
          problem: "Im Pflegeheim verlieren Bewohnerinnen und Bewohner mit Demenz oft zuerst ihre Zweitsprachen — und viele Pflegende haben nur Hochdeutsch gelernt.",
          solution: "Die Pflege-Situationen decken Übergabe, Morgen, Schmerzen, Essen und unruhige Abende ab: die Sätze, die dort fallen, mit dem Deutsch daneben, in ein paar Minuten zwischen zwei Schichten zu üben.",
        },
        work: {
          problem: "Arbeitgeber stellen Leute ein, die Deutsch können — und dann laufen Gang, Übergabe und Kaffeemaschine in Mundart.",
          solution: "Ein Team wählt die Situationen, die es braucht, und alle üben auf dem eigenen Gerät. Jede Person entscheidet selbst, ob sie ihren Stand zeigt — nie welche Sätze oder Fehler —, und wer eine Situation sicher versteht, kann einen Nachweis erhalten, den man über seinen Link prüft.",
        },
        media: {
          problem: "Die Hälfte der Schweizer Medien ist Hochdeutsch, und niemand sagt Lernenden, welche Hälfte.",
          solution: "Die Seite zum Hören bezeichnet jede Sendung als Mundart oder Hochdeutsch, sagt, worauf die Angabe beruht, und schlägt vor, womit du heute anfängst.",
        },
        trust: {
          problem: "Lernende können nicht prüfen, was man ihnen beibringt: Eine KI, die man um Schweizerdeutsch bittet, liefert bereitwillig Berndeutsch, und wer lernt, merkt es nicht.",
          solution: "Bei Heidi entscheidet eine feste Regelprüfung, nicht das Modell, was als Zürichdeutsch gilt. Die Methode zeigt sie offen, und die Situationen sagen klar, dass sie noch niemand mit Zürichdeutsch als Muttersprache gelesen hat.",
        },
      },
      closing: "Dein Moment ist nicht dabei? Beschreib ihn Heidi, oder füg ein, was gesagt wurde — sie erklärt es dir.",
      closingCta: "Frag Heidi",
    },
  },

  chat: {
    /** «Talk with Heidi» (`/chat?talk=1`, `conversePrompt`): the page, its entry on Home, and the corrections under an answer. */
    talk: {
      title: "Mit Heidi reden",
      lead: "Ein Gespräch auf Züridütsch, auf deinem Niveau. Heidi hält es mit einer Frage am Laufen, korrigiert dich sanft und legt deine Fehler in deine Wiederholung.",
      home: "Mit Heidi reden",
      homeNote: "Ein Gespräch auf Züridütsch auf deinem Niveau, mit sanften Korrekturen.",
      better: "Besser:",
      filed: "In deiner Wiederholung",
      starters: ["Frag mich, wie mein Tag war", "Lass uns übers Wochenende reden", "Lass uns üben, einen Kaffee zu bestellen"],
    },
    learn: {
      breakdownLabel: "Wort für Wort",
      breakdown: "Erklär mir «{text}» Wort für Wort.",
      similarLabel: "Ähnlich und Gegenteil",
      similar: "Welche Wörter sagt man in Zürich ähnlich wie «{word}» — und was ist das Gegenteil?",
      storyLabel: "Kurzer Text damit",
      story: "Schreib mir einen kurzen Text auf Züridütsch mit «{word}», mit Übersetzung.",
      otherWaysLabel: "Anders gesagt",
      otherWays: "Wie kann man «{text}» auf Züridütsch noch sagen?",
      examplesLabel: "In anderen Sätzen",
      examples: "Gib mir drei weitere Sätze auf Züridütsch mit «{word}», jeweils mit Übersetzung.",
      explainLabel: "Frag Heidi, warum",
      explainMine: "Ich übe Züridütsch. Aufgabe: «{question}». Ich habe «{mine}» geantwortet, richtig ist «{expected}». Stimmt meins auch? Erklär mir kurz den Unterschied.",
      explainItem: "Ich übe Züridütsch. Aufgabe: «{question}». Die Antwort ist «{expected}». Erklär mir kurz, warum.",
      aiNote: "Diese Antworten schreibt das Sprachmodell im Chat, geprüft auf Zürcher Formen.",
    },
    /**
     * The dock — Heidi floating over every page that is not already a chat.
     *
     * `prompts` are sent VERBATIM as a message when tapped, so each one has to
     * be a complete question that stands on its own. "What does this word
     * mean?" reads well on a button and arrives at the model with no word
     * attached; these three are answerable exactly as written.
     */
    dock: {
      practise: "Üben",
      open: "Frag Heidi",
      close: "Schliessen",
      title: "Heidi",
    },
    emptyTitle: "Was möchtest du verstehen — oder sagen?",
    /**
     * The conversation you had before, offered as one row on an empty chat — never
     * put back over the box you came to type in (see `useRestoreDraft`).
     */
    earlier: { title: "Dein letztes Gespräch", resume: "Weiter" },
    placeholder: "Füg ein, was du bekommen hast — oder schreib, was du sagen möchtest.",
    composer: "Nachricht an Heidi",
    saveWord: "Wort merken",
    savedWord: "Gemerkt",
    send: "Senden",
    thinking: "Heidi liest mit …",
    you: "Du",
    exampleUnderstand: "Was heisst das?",
    exampleCompose: "Für mich schreiben",
    examples: [
      { kind: "dialect", text: "Chasch du hüt Namittag bi ere verbiluege?" },
      { kind: "compose", text: "Sag ihnen, dass ich zehn Minuten später komme — freundlich." },
      { kind: "dialect", text: "Häsch du am Samschtig scho öppis vor?" },
    ],
    glossTitle: "Wörter, die bleiben sollten",
    suggestionsTitle: "Zum Ausprobieren",
    sendThis: "Das kannst du schicken",
    /**
     * The badge on a sendable line that is the WRITTEN standard rather than
     * dialect. The pair is the point: one to send a landlord, one to send a
     * friend, and no way to tell them apart without this.
     */
    writtenStandard: "Schriftdeutsch",
    /** The tone the model names, from a closed list — never printed as the model spelled it. */
    tones: {
      warm: "herzlich",
      neutral: "neutral",
      formal: "förmlich",
      curt: "knapp",
      playful: "verspielt",
      annoyed: "genervt",
    },
    copy: "Kopieren",
    copied: "Kopiert",
    shareAnswer: "Teilen",
    paste: "Einfügen",
    intentTranslate: "Übersetzen",
    intentTalk: "Gespräch",
    intentTranslateHint: "Heidi übersetzt genau, was du schreibst, und beantwortet es nicht.",
    intentTalkHint: "Frag Heidi etwas oder rede mit ihr.",
    /** Between two messages sent in different modes, and under the last one when the switch was flipped. */
    modeFrom: "Ab hier: {mode}",
    translateInstead: "Nur übersetzen",
    buildOwn: "Selber bauen",
    buildHint: "Dein Satz, in Einzelteilen. Tippe die Wörter in der richtigen Reihenfolge an.",
    buildCheck: "Prüfen",
    buildRight: "Genau so.",
    buildWrong: "Fast. So heisst es:",
    buildAgain: "Nochmals",
    buildClose: "Satz zeigen",
    flagged: "Nicht Zürichdeutsch:",
    /** Under a dialect line whose words the course could not vouch for, after one more try. */
    unvouched: "Diese Wörter kennt der Kurs noch nicht, lieber nachfragen: {words}",
    /** A word whose meaning differs from the source, found by asking once. */
    slip: "«{word}» heisst eher «{means}», gemeint ist «{meant}».",
    weakFallback: "Alle besseren Modelle waren gerade ausgelastet; diese Antwort kommt von einem schwächeren Ersatzmodell. Prüf sie, bevor du sie schickst, oder frag gleich nochmals.",
    checkedFlagged: "Nicht alles ist Zürichdeutsch — markiert",
    notSendable: "Nicht sicher Zürichdeutsch — so nicht schicken",
    mic: "Diktieren",
    micStop: "Aufnahme beenden",
    micListening: "Ich höre …",
    micTranscribing: "Wird geschrieben …",
    micProblem: {
      mic: "Kein Zugriff aufs Mikrofon. Du kannst weiterhin tippen.",
      silence: "Nichts gehört. Drück nochmals aufs Mikrofon und sprich gleich los.",
      unavailable: "Diktieren funktioniert in diesem Browser nicht. Du kannst weiterhin tippen.",
    },
    micCancel: "Aufnahme verwerfen",
    micDone: "Fertig — übernehmen",
    dismiss: "Schliessen",
    removeNamed: "{name} entfernen",
    /** The Camera / Photos / Files sheet the paperclip opens on a phone. */
    attachMenu: {
      title: "Zur Nachricht hinzufügen",
      close: "Schliessen",
      sources: { camera: "Kamera", photos: "Fotos", files: "Dateien" },
    },
    /** Why a file did not attach. {name}, {mb} and {max} are filled in. */
    attachNotes: {
      wrongType: "{name}: bitte PNG, JPEG, GIF oder WebP.",
      imageTooLarge: "{name} ist zu gross (höchstens {mb} MB).",
      textTooLarge: "{name} ist zu lang.",
      unreadable: "{name} liess sich nicht lesen.",
      tooMany: "Höchstens {max} Bilder pro Nachricht.",
    },
    newChat: "Neues Gespräch",
    explanationsIn: "Erklärungen auf Deutsch",
    notConfigured: "Das Sprachmodell ist auf dieser Installation noch nicht eingerichtet.",
    unreachable: "Heidi ist nicht erreichbar. Bitte Verbindung prüfen und nochmals versuchen.",
    stop: "Anhalten",
    stopped: "Angehalten. Die halbe Antwort ist verworfen — sie war noch nicht auf Zürcher Formen geprüft.",
    failed: "Heidi konnte das gerade nicht beantworten. Bitte gleich nochmals versuchen.",
    dailyLimit: "Du hast die kostenlosen Fragen für heute aufgebraucht. Morgen sind sie wieder da; mit einem Pass hast du dreimal so viele, und mit eigenem Schlüssel gibt es keine Tagesgrenze.",
    getPass: "Hol dir einen Pass",
    untranslated: "Übersetzung gerade nicht verfügbar. Versuch es nochmals.",
    translatedLead: "So sagt man es auf Züridütsch.",
    cannotSeePicture:
      "Heidi kann gerade keine Bilder lesen. Schick den Text, oder verbinde ein eigenes Modell, das Bilder liest.",
    retry: "Nochmals",
    /** The thumbs under an answer and the sheet a thumb down opens (chatkit). */
    feedback: {
      good: "Gute Antwort",
      bad: "Schlechte Antwort",
      title: "Was war nicht gut?",
      reasons: {
        wrong: "Es stimmt nicht",
        dead_end: "Hat aufgegeben statt nachzuschauen",
        vague: "Zu vage",
        misread: "Frage falsch verstanden",
        too_long: "Zu lang",
        format: "Schwer zu lesen",
        other: "Etwas anderes",
      },
      more: "Möchtest du etwas ergänzen?",
      send: "Senden",
      thanks: "Danke, notiert.",
    },
    /**
     * The full-screen chat. Its own object so the homepage box — which shares
     * every other string in here — does not have to carry strings it never
     * renders.
     */
    full: {
      expand: "Vollbild öffnen",
      title: "Chat",
      yourChats: "Deine Gespräche",
      noChats: "Noch keine Gespräche.",
      untitled: "Ohne Titel",
      rename: "Umbenennen",
      save: "Speichern",
      cancel: "Abbrechen",
      delete: "Löschen",
      deleteAsk: "Dieses Gespräch löschen?",
      onThisDevice: "Dieses Gespräch liegt nur in diesem Browser.",
      keepIt: "Behalten",
      signInToKeep: "Anmelden, um es zu behalten",
      adoptTitle: "Dieses Gespräch behalten?",
      adoptBody: "Du hast geschrieben, bevor du dich angemeldet hast. Heidi kann das Gespräch in deinem Konto speichern — oder es hier im Browser lassen.",
      adoptKeep: "Ja, speichern",
      adoptDiscard: "Hier lassen",
      menuOpen: "Gespräche",
      menuClose: "Schliessen",
      more: "Mehr zu diesem Gespräch",
      temporary: "Vorübergehendes Gespräch",
      temporaryNote: "Wird nicht gespeichert. Weg, sobald du es verlässt.",
      renameField: "Name dieses Gesprächs",
      search: "Gespräche durchsuchen",
      today: "Heute",
      yesterday: "Gestern",
      older: "Früher",
      noMatch: "Kein Gespräch heisst «{query}».",
      loading: "Deine Gespräche werden geladen …",
      listFailed: "Deine Gespräche wurden nicht geladen.",
      tryAgain: "Nochmals versuchen",
      answering: "Heidi antwortet …",
      chatActions: "«{title}» umbenennen oder löschen",
      queued: "Geht, sobald diese Antwort fertig ist",
      unqueue: "«{text}» nicht senden",
      notSaved: "Das wurde nicht gespeichert. Prüf die Verbindung und versuch es nochmals.",
      notOpened: "Das Gespräch liess sich nicht öffnen. Versuch es nochmals.",
      jump: "Zur neusten Nachricht",
    },
    /**
     * The one-tap follow-ups. `label` is what the chip says; `say` is the
     * message it sends, which lands in the transcript as an ordinary turn —
     * a follow-up you cannot see is a conversation you cannot re-read.
     *
     * The ids come from `lib/domain/chat/moves.ts` and are a CLOSED set. The
     * model chooses which to offer; it never writes these words, because a
     * label the model invented arrives in whatever language it felt like and
     * can promise something pressing it does not do.
     */
    addSituation: { offer: "Das klingt nach «{scene}». Zu deinen Situationen hinzufügen?", add: "Hinzufügen", added: "«{scene}» gehört jetzt zu deinen Situationen." },
    moves: {
      /** The accessible name of the ONE button row under an answer — the
          suggested replies, these moves and the learn chips (`answerRow`). */
      title: "Und jetzt?",
      reply: { label: "Antwort schreiben", say: "Wie antworte ich darauf?" },
      grammar: { label: "Die Grammatik dazu", say: "Erklär mir die Grammatik dahinter." },
      shorter: { label: "Kürzer", say: "Fass das kürzer." },
      warmer: { label: "Wärmer", say: "Sag das etwas herzlicher." },
      firmer: { label: "Bestimmter", say: "Sag das bestimmter — ich habe schon zweimal gefragt." },
      formal: { label: "Förmlicher", say: "Schreib das förmlicher, für eine offizielle Nachricht." },
      casual: { label: "Lockerer", say: "Sag das lockerer, unter Freunden." },
      simpler: { label: "Einfacher", say: "Sag das mit einfacheren Wörtern." },
      decline: { label: "Höflich absagen", say: "Schreib das als höfliche Absage." },
      apologise: { label: "Entschuldigen", say: "Schreib das als Entschuldigung." },
      thank: { label: "Danken", say: "Schreib das als Dank." },
      ask: { label: "Nachfragen", say: "Formuliere eine Rückfrage — ich habe das nicht ganz verstanden." },
      swiss: { label: "Auf Schriftdeutsch", say: "Schreib das auf Schweizer Schriftdeutsch, nicht auf Mundart." },
    },
    // What a learner reads when an answer was work Heidi is not for (`domain/chat/scope.ts`).
    outOfScope: "Dafür bin ich nicht da. Ich helfe dir mit Züridütsch: Sag mir, was du sagen willst, zeig mir eine Nachricht zum Erklären, oder wir üben eine Situation.",
  },

  model: {
    chip: "Modell",
    auto: "Automatisch",
    autoHint: "Das beste erreichbare Gratis-Modell; fällt eines aus, antwortet das nächste.",
    pickTitle: "Welches Modell antwortet",
    pickHint: "Dein gewähltes Modell wird zuerst gefragt. Ist es nicht erreichbar, antwortet das nächste.",
    compare: "Welche Modelle sind gut?",
    answeredBy: "Zuletzt geantwortet:",
    /** The third way in the model sheet: the pass (/pass). Same words as the pass page. */
    planTitle: "Pass",
    planBody: "Mit einem Pass kannst du Heidi im Chat dreimal so viel fragen, und Heidi antwortet mit einem stärkeren Sprachmodell, wann immer eines verfügbar ist. Alles andere bleibt gleich, mit oder ohne Pass.",
    planAction: "Hol dir einen Pass",
    planActive: "Du hast einen Pass: Ein stärkeres Modell antwortet dir, wann immer eines verfügbar ist.",
    page: {
      title: "Modelle",
      reliable: "Antwortet",
      lastFailure: "Zuletzt ausgefallen",
      kinds: {
        timeout: "zu langsam",
        busy: "ausgelastet",
        empty: "leere Antwort",
        error: "Fehler",
      },
      lead: "Welche Modelle Heidi antworten, und wie gut sie hier tatsächlich sind. Gemessen an jeder Antwort, nicht geschätzt.",
      live: "Seit dem letzten Neustart",
      stored: "Gespeicherte Antworten, letzte 30 Tage",
      model: "Modell",
      answers: "Antworten",
      clean: "Dialekt sauber",
      retried: "Nachgebessert",
      speed: "Median",
      none: "Noch nichts gemessen.",
      use: "Verwenden",
      inUse: "Gewählt",
      order: "Ohne Wahl in dieser Reihenfolge gefragt",
      cleanHow: "«Dialekt sauber» heisst: Die Prüfung fand beim ersten Versuch keine fremden Dialektformen. «Nachgebessert»: Heidi musste ein zweites Mal fragen.",
      own: "Mit eigenem Schlüssel wählst du jedes Modell deines Anbieters.",
      ownLink: "Eigenen Schlüssel verbinden",
      bench: {
        title: "Gemessen",
        lead: "Bei jedem Lauf gehen dieselben {n} Nachrichten durch den echten Chat. Die Texte, die auf Züridütsch gesagt werden sollen, gehen zusätzlich an dieselben Modelle ohne Heidi: ohne Anleitung, ohne Prüfung. Beide Antworten laufen danach durch dieselbe Regelprüfung. Ein Lauf wird von Hand gestartet, nicht nach Zeitplan: jeder kostet Anfragen aus demselben kostenlosen Kontingent, von dem der Chat lebt.",
        none: "Noch kein Lauf.",
        answered: "{x} von {y} beantwortet",
        speed: "Median {s}",
        heidi: "Mit Heidi: {x} von {y} Zeilen ohne Fund",
        raw: "Gleiche Modelle ohne Heidi: {x} von {y}",
      },
      understand: {
        title: "Versteht es?",
        lead: "Zehn Sätze, die in Heidis Situationen gesagt werden, aus jeder Situation der, der dem Hochdeutschen am wenigsten gleicht. Heidi erklärt jeden, ohne dass ihr die Bedeutung dieses Satzes mitgegeben wird, und die gleichen Modelle ohne Heidi auch. Danach vergleicht ein Modell beide Erklärungen mit der bekannten Bedeutung, ohne zu wissen, welche von Heidi ist. Die Bedeutungen sind die des Kurses; Muttersprachler prüfen sie. Ein Lauf wird von Hand gestartet.",
        heidi: "Mit Heidi: {x} von {y} richtig, {p} teilweise",
        raw: "Gleiche Modelle ohne Heidi: {x} von {y} richtig, {p} teilweise",
        lines: "Alle Sätze, mit beiden Erklärungen",
        withHeidi: "Mit Heidi",
        without: "Ohne",
        verdict: { same: "richtig", partly: "teilweise", wrong: "falsch", none: "keine Antwort" },
      },
    },
    freeNow: "Ohne eigenen Schlüssel antworten diese kostenlosen Modelle, in dieser Reihenfolge:",
    attach: "Bild anhängen",
    remove: "Entfernen",
    connectTitle: "Dein eigenes Modell verbinden",
    connectLead:
      "Heidi liest Screenshots gratis. Mit einem eigenen API-Schlüssel werden die Antworten schärfer — besonders bei einem dicht beschriebenen Bild — und die Anfragen laufen über deinen Anbieter statt über unseren.",
    whyTitle: "Wozu ein eigener Schlüssel?",
    whyBody:
      "Heidi ist gratis, mit Modellen, die wir auswählen. Mit deinem Schlüssel wählst du selbst — meist das stärkste, das dein Anbieter hat —, und abgerechnet wird direkt bei dir.",
    safetyTitle: "Wohin dein Schlüssel geht",
    safetyBody:
      "Er bleibt in diesem Browser. Bei jeder Nachricht wird er verschlüsselt an uns geschickt, einmal beim Anbieter verwendet und sofort verworfen. Wir speichern ihn nicht, schreiben ihn in kein Log und geben ihn nie zurück.",
    providerLabel: "Anbieter",
    keyLabel: "API-Schlüssel",
    keyPlaceholder: "sk-…",
    modelLabel: "Modell",
    getKey: "Schlüssel holen",
    test: "Dieses Modell verwenden",
    testing: "Wird geprüft …",
    connected: "Verbunden",
    connectedWith: "Verbunden mit",
    failed: "Das hat nicht geklappt",
    pasteHint: "Schlüssel einfügen — Heidi prüft ihn sofort und zeigt, welche Modelle er kann.",
    strongest: "stärkstes",
    vendorSaid: "Der Anbieter meldet:",
    unreachable: "Der Anbieter war gerade nicht erreichbar. Dein Schlüssel kann trotzdem stimmen — bitte gleich nochmals versuchen.",
    disconnect: "Schlüssel entfernen",
    open: "Eigenes Modell",
    close: "Schliessen",
  },


  method: {
    contents: "Auf dieser Seite",
    title: "Die Methode",
    lead: "Heidi ist nach dem gebaut, was die Forschung tatsächlich zeigt — und nicht nach dem, was sich als Sprachkurs gut verkauft. Das führt zu ein paar Entscheidungen, die auf den ersten Blick seltsam wirken.",
    sections: [
      {
        title: "Die Falle, aus der Heidi heraushilft",
        body: "Du lernst Deutsch, ziehst nach Zürich und stellst fest, dass es nicht hilft. Am Tisch wird Dialekt gesprochen, du verstehst fast nichts, und weil man dir das ansieht, wechseln alle höflich auf Hochdeutsch oder Englisch. Genau der Input, der dich besser machen würde, wird dir entzogen, weil du ihn nötig hättest. Heidi ist eine Quelle von Dialekt, die nicht wegschaltet.",
      },
      {
        title: "Kontakt schlägt Regeln",
        body: "In der grössten Untersuchung dazu, wie Menschen nah verwandte Sprachen verstehen, war die blosse Menge an Kontakt wichtiger als jedes Mass für sprachliche Distanz. Nicht die Grammatik entscheidet, sondern wie viel du gehört hast. Deshalb ist Heidi keine Lektionsreihe, sondern ein Ort, an dem ständig echter Dialekt vorbeikommt.",
      },
      {
        title: "Regeln gehören in die Übung, nicht davor",
        body: "Chind, Huus, isch, guet — die Lautregeln sind echt und sie sind nützlich. Aber der einzige saubere Test einer Regelstunde vorab zeigte keine messbare Wirkung. Was dagegen nachweislich wirkt: jemandem sagen, worauf er hören soll, genau bevor er es nochmals hört. Heidi zeigt deshalb immer nur eine Regel, immer neben einem konkreten Wort.",
      },
      {
        title: "Die Prüfung ist immer eine neue Stimme",
        body: "Sich an eine einzelne Sprecherin zu gewöhnen ist leicht und beweist nichts. Was zählt, ist, ob das Gelernte auf eine Stimme übergeht, die du noch nie gehört hast. Deshalb wird bei Heidi mit vielen Sprecherinnen und Sprechern geübt und immer mit einer unbekannten geprüft.",
      },
      {
        title: "Sprechen kommt zuletzt — und das ist kein Mangel",
        body: "Erwachsene erreichen im Zweitdialekt selten muttersprachliche Aussprache, und in der Schweiz ist das weniger schlimm als fast überall sonst: Dialekt verstehen und Hochdeutsch antworten ist normal und wird respektiert. Heidi verkauft dir deshalb nicht, dass Hörtraining dein Sprechen verbessert — die Evidenz dafür ist schwach.",
      },
    ],
    loopTitle: "Die Schleife",
    loopSteps: [
      "Du bekommst etwas, das du nicht verstehst.",
      "Heidi erklärt es sofort — vollständig, nicht als Rätsel.",
      "Ein oder zwei Wörter bleiben hängen, weil sie dir erklärt wurden, als du sie brauchtest.",
      "Dieselben Wörter tauchen später wieder auf, in einem anderen Satz.",
      "Irgendwann begegnest du ihnen draussen, und Heidi war nicht dabei.",
    ],
    loopNote:
      "Das letzte ist das Ziel. Die meisten Programme wollen, dass du wiederkommst. Ein Lernprodukt sollte wollen, dass du es immer weniger brauchst.",
  },

  research: {
    title: "Was die Forschung sagt",
    lead: "Sprachlernprodukte sammeln Pseudowissenschaft an, weil aus «es gibt eine Studie» sehr schnell «das ist bewiesen» wird und daraus ein ganzes Produkt. Wir halten drei Dinge auseinander: was belegt ist, was wir vermuten, und was einfach eine Entscheidung ist.",
    factTitle: "Belegt",
    factNote: "Darauf stützen wir uns.",
    hypothesisTitle: "Vermutung",
    hypothesisNote: "Plausibel, ungetestet — und Heidi ist das Messgerät.",
    decisionTitle: "Entscheidung",
    decisionNote: "Produktentscheide, die auch dann richtig bleiben, wenn sich die Vermutung nicht bestätigt.",
    facts: [
      {
        claim: "Kontakt schlägt sprachliche Distanz.",
        detail:
          "Über 1833 Hörerinnen und 70 Sprachpaare hinweg war Kontakt mit der Testsprache wichtiger als lexikalische, lautliche oder orthografische Distanz.",
        source: cite("gooskens-2018"),
      },
      {
        claim: "Training mit vielen Stimmen ist das, was auf unbekannte Stimmen übergeht.",
        detail:
          "Mit einer einzigen Stimme zu üben kann auf genau dieser Stimme besser abschneiden und überträgt sich nicht. Für regionale Dialekte eigens bestätigt.",
        source: cite("lively-1993", "clopper-2004"),
      },
      {
        claim: "Zu sagen, worauf man hören soll, ist ein Wirkstoff und nicht Dekoration.",
        detail:
          "Gleiches Material, gleiche Rückmeldung: gelernt hat nur die Gruppe, die auf den relevanten Kontrast hingewiesen wurde.",
        source: cite("pederson-2010"),
      },
      {
        claim: "Abrufen mit Rückmeldung schlägt Nachlesen.",
        detail: "222 Studien, 48'478 Lernende; g ≈ 0.50, mit Rückmeldung 0.54 gegenüber 0.37 ohne.",
        source: cite("yang-2021"),
      },
      {
        claim: "Verteiltes Üben schlägt geballtes, und der Vorsprung wächst mit der Zeit.",
        detail: "g ≈ 0.76 sofort, g ≈ 1.15 nach Verzögerung, über 48 Experimente und 3411 Personen.",
        source: cite("kim-webb-2022"),
      },
      {
        claim: "Untertitel helfen — nach dem Hörversuch, nicht währenddessen.",
        detail:
          "Grosser Effekt auf Wortschatz (g ≈ 0.87), offenbar weil Text hilft, den Lautstrom in Wörter zu zerlegen. Dauerhaft eingeblendeter Text wird zur Krücke.",
        source: cite("montero-perez-2013"),
      },
      {
        claim: "Hörtraining verbessert das eigene Sprechen nur schwach.",
        detail: "d ≈ 0.92 für die Wahrnehmung, d ≈ 0.54 für die Produktion, ohne Zusammenhang zwischen beiden.",
        source: cite("sakai-moorman-2018"),
      },
      {
        claim: "Dialekt zu schreiben ist in der Schweiz digital normal, nicht Slang.",
        detail: "Das ist der Grund, warum «schreiben wie jemand von hier» eine echte Kompetenz ist und keine Spielerei.",
        source: cite("whatsup-uzh"),
      },
    ],
    hypotheses: [
      {
        claim: "Konsonantenregeln könnten die Verständlichkeit besser vorhersagen als Vokalregeln.",
        detail:
          "Belegt ist, dass lautliche Distanz die Verständlichkeit besser vorhersagt als lexikalische. Die konkreten Zahlen, mit denen diese Seite früher Konsonanten gegen Vokale stellte, konnten wir in keiner zugänglichen Quelle nachprüfen — also steht die Aussage hier und nicht unter «Gesichert». Zwei unserer vier Regeln auf der Startseite sind Vokalregeln und damit die schwächere Wette.",
        source: cite("gooskens-2007"),
      },
      {
        claim: "Lautregeln wirken als Hinweis in der Übung, obwohl sie als Lektion nicht wirken.",
        detail:
          "Der einzige saubere Test der Lektionsform — 50 Minuten Niederländisch-Friesisch — zeigte keine signifikante Wirkung, und die Autoren selbst warnen davor, das zu verallgemeinern. Die gesamte europäische Interkomprehensions-Didaktik ist nach Aussage der führenden Forschenden praktisch nicht evaluiert. Unsere Variante ist also die ungetestete. Deshalb messen wir sie.",
        source: cite("bergsma-2014"),
      },
      {
        claim: "Eine kurze Eingewöhnung verbessert messbar das Verstehen einer fremden Stimme.",
        detail:
          "Was nach rund einer Minute belegt ist, ist eine höhere Verarbeitungsgeschwindigkeit — nicht mehr verstandene Wörter. Wir behaupten deshalb nicht, dass du nach einer Minute mehr verstehst.",
        source: cite("clarke-garrett-2004"),
      },
    ],
    decisions: [
      "Hören vor Schreiben vor Sprechen — begründet durch die Sprachsituation, nicht nur durch Evidenz.",
      "Gemessen statt vergoldet. Keine Punkte, keine erfundenen Zahlen.",
      "Die Prüfstimme ist immer eine, die du nicht gehört hast.",
      "Echte Zürcher Aufnahmen, weil jedes verfügbare Zürcher Korpus nur für die Forschung lizenziert ist.",
      "Das Modell urteilt nie über den eigenen Dialekt.",
    ],
    honestyTitle: "Wo wir uns korrigiert haben",
    honestyBody:
      "Auf dieser Seite stand einmal, die Lektionsvariante der Lautregeln sei «getestet worden und habe nicht funktioniert». Das trägt eine einzelne 50-Minuten-Studie nicht, und es liess unsere eigene Variante belegt aussehen, obwohl sie die ungetestete ist. Ebenso stand hier, es gebe keine kaufbare Schweizerdeutsch-Sprachsynthese; das stimmt so heute nicht mehr.",
  },

  check: {
    title: "Dialekt-Check",
    intro: "Eine feste Regelliste — kein Sprachmodell. Sie prüft jede Zeile, die Heidi dir zeigt. Hier kannst du die Liste selbst laufen lassen.",
    placeholder: "Ig ha gseit, wosch es Miuch?",
    button: "Prüfen",
    failed: "Die Prüfung war gerade nicht erreichbar. Bitte nochmals versuchen.",
    ok: "Keine fremden Formen gefunden. Das kann als Zürichdeutsch durchgehen.",
    okShort: "Sauber",
    suggests: "besser",
    whyTitle: "Warum das keine Kleinigkeit ist",
    whyBody:
      "Berndeutsch, Baseldeutsch und Ostschweizer Formen sind vollkommen korrekte Wörter — einfach nicht hier. Wer Zürichdeutsch lernt, kann den Unterschied per Definition nicht hören. Genau deshalb darf diese Entscheidung nicht bei einem Sprachmodell liegen.",
    noteBody:
      "Zürichdeutsch hat keine offizielle Rechtschreibung. Diese Prüfung sagt dir nie, dass deine Schreibweise falsch ist — nur, dass eine Form aus einer anderen Region kommt.",
  },

  /**
   * The technology page. Prose only — every hour, speaker count, error rate
   * and licence lives in `lib/research/language-tech.ts`, because a number is
   * not translatable and seven copies of "343 hours" are seven chances for one
   * of them to become 340. Same decision as the dialect area pages.
   */
  technology: {
    title: "Was ein Computer mit Schweizerdeutsch kann",
    lead: "Und was er nicht kann. Diese Seite sammelt, was in diesem Feld wirklich gemessen wurde — mit Zahlen und Quellen, damit du unsere Aussagen daran prüfen kannst.",
    hardTitle: "Warum es schwierig ist",
    hardBody: [
      "Es gibt keine offizielle Rechtschreibung. Es gibt Empfehlungen aus dem Jahr 1938, die in der Dialektforschung benutzt werden — aber selbst geschulte Leute wenden sie unterschiedlich an, und kaum jemand schreibt so, wenn er einer Freundin schreibt.",
      "Gesprochen wird Mundart, geschrieben wird Hochdeutsch. Deshalb ist «aufschreiben, was gesagt wurde» hier keine Transkription, sondern eine Übersetzung — und genau so ist fast jedes System gebaut, das es gibt.",
      "Und es ist eine kleine Sprache im Datensinn: die grössten öffentlichen Sammlungen sind ein paar hundert Stunden, und fast alle sind nur für die Forschung lizenziert.",
    ],
    corporaTitle: "Woher die Daten kommen",
    corporaLead: "Die öffentlichen Sammlungen, auf denen dieses Feld steht. Die Spalte «Richtung» ist die wichtigste: sie zeigt, dass fast alles Mundart hört und Hochdeutsch schreibt.",
    asrTitle: "Verstehen",
    asrLead: "Wortfehlerrate auf demselben Testsatz, damit die Zahlen vergleichbar sind. Alle diese Systeme schreiben Schriftdeutsch — die Zahl sagt, wie gut übersetzt wurde, nicht wie gut Mundart geschrieben wurde.",
    speakingTitle: "Sprechen",
    speakingLead: "Hier ist der Markt irreführend. Was als «Schweizerdeutsche Stimme» verkauft wird, ist meist Schweizer Hochdeutsch — die geschriebene Sprache, vorgelesen. Echte Mundart-Synthese gibt es fast nur in der Forschung.",
    modelsTitle: "Sprachmodelle",
    modelsLead: "Ob ein Modell Mundart wirklich kann, oder ob das nur in der Medienmitteilung steht. «Geprüft» heisst: jemand hat es gemessen und veröffentlicht.",
    heidiTitle: "Was das für Heidi heisst",
    heidiBody: [
      "Das Diktieren schreibt nicht Mundart auf. Es schreibt, was du sagen willst, in der Sprache, die du schon kannst — genau das, was die Forschung kann.",
      "Heidi liest vor, behauptet aber nie, Mundart zu sprechen. Ein Synthesizer, den man um Zürichdeutsch bittet, liefert bestenfalls Schweizer Hochdeutsch — also sagt die Stimme, was sie ist, und schweigt lieber, als dir eine englische Stimme zu geben, die Züridütsch vorliest.",
      "Die Dialektprüfung läuft ohne Modell. Sie ist eine feste Regelliste, kein Sprachmodell — deshalb kann sie nicht anfangen, sich Dinge auszudenken.",
    ],
    engineTitle: "Welches Modell dir antwortet",
    engineLead:
      "Gelesen aus der Kette, die die Anfrage tatsächlich nimmt — nicht aus einem Satz, den jemand einmal aufgeschrieben hat. Darum kann hier kein Modell stehen, das es längst nicht mehr gibt.",
    engineNotes: [
      "Die Reihenfolge ist keine Rangliste. Die Kette ist nach Knappheit geordnet: Wer am wenigsten Kapazität hat, wird zuletzt belastet. Der erste Eintrag ist der mit Platz, nicht der beste.",
      "Keines dieser Modelle ist die Instanz für Zürichdeutsch. Das sind Heidis geprüfte Regeln und Beispiele. Jede erzeugte Zeile läuft durch eine regelbasierte Prüfung, bevor sie jemand sieht — und diese Prüfung ist selbst kein Modell.",
      "Ohne Schlüssel oder ohne Kontingent antwortet die Route mit 503 und sagt das. Sie tut nicht so, als hätte sie eine Antwort.",
    ],
    directions: {
      "speech-to-standard": "Mundart gehört → Hochdeutsch geschrieben",
      "speech-to-dialect": "Mundart gehört → Mundart geschrieben",
      "dialect-text": "Mundart geschrieben",
      "text-to-speech": "Text → Mundart gesprochen",
    },
    hours: "Stunden",
    speakers: "Sprechende",
    regions: "Regionen",
    licence: "Lizenz",
    licences: { research: "nur Forschung", unpublished: "keine Lizenz veröffentlicht", textOnly: "Text; Audio auf Anfrage" },
    wer: "Wortfehlerrate",
    zeroShot: "ohne Training",
    fineTuned: "nachtrainiert",
    speakingNames: {
      swissVendors: "Schweizer Anbieter mit Mundart-Angebot",
      commercial: "Kommerzielle «de-CH»-Stimmen",
      eth: "ETH Zürich, Swiss Voice",
      vits: "T5 und VITS, Forschungspipeline",
      voiceCloning: "Stimmübertragung aus Podcasts",
    },
    weightsOpen: "Gewichte offen",
    weightsClosed: "Gewichte nicht veröffentlicht",
    isDialect: "Mundart",
    isStandard: "Schweizer Hochdeutsch",
    evaluated: "Mundart geprüft",
    notEvaluated: "Mundart nicht geprüft",
    statusResearch: "Forschung",
    statusService: "Dienst",
    statusClosed: "eingestellt",
    evalTitle: "Was Heidi misst, wenn du sprichst",
    evalLead:
      "Die Sprechübung nimmt dich auf und meldet, was sich tatsächlich messen lässt — und sagt dazu, in welcher Sprache gemessen wurde. Keine Note von hundert, nirgends.",
    evalNames: {
      delivery: "Sprechfluss",
      fluency: "Tempo und Läufe",
      words: "Wörter und Formen",
      grammar: "Grammatik",
      pronunciation: "Aussprachenote",
    },
    evalWhat: {
      delivery:
        "Wo Ton war und wo nicht: Pausen, wie lang die längste war, wie viel der Aufnahme du wirklich gesprochen hast. Das braucht kein Transkript und funktioniert deshalb für eine Mundart, die niemand aufschreiben kann.",
      fluency:
        "Silben pro Sekunde, und wie lange du sprichst, bevor du anhältst. Flüssigkeit im Sinne der Forschung — wie ein Gedanke herauskommt, nicht wie gut er klingt.",
      words:
        "Welche Wörter du gewählt hast, geprüft an derselben festen Regelliste wie die Dialektprüfung. Nicht die Meinung eines Modells.",
      grammar:
        "Kongruenz, Fälle, Verbformen. Immer nur aus einem Transkript in der Sprache, die du wirklich gesprochen hast — sonst korrigiert man Wörter, die die Maschine erfunden hat.",
      pronunciation:
        "Wird nicht erstellt. Eine Note gegen ein muttersprachliches Ideal ist ein Urteil über einen Menschen, und keine bessere Erkennung würde sie ehrlich machen.",
    },
    evalVerdicts: {
      target: "im Dialekt",
      bridge: "auf Schweizer Hochdeutsch",
      none: "noch nicht möglich",
      refused: "bewusst nicht angeboten",
    },
    evalRefusedNote:
      "Genau damit wirbt jeder Mitbewerber. Es ist die Zeile, die wir absichtlich leer lassen.",
    evalFormLimit: "keine Formen beurteilt über",
    evalSource: "im Code",
  },

  /**
   * The privacy page. Short LABELS only — every fact it prints (where a thing
   * lives, who receives it, which storage key) comes from
   * `lib/config/privacy.ts`, because a fact is not a translation and seven
   * copies of "Falkenstein" are seven chances for one to say Zurich.
   *
   * `bindingNote` is not boilerplate. A legal text nobody on this project can
   * read is worse than one clearly marked as a courtesy translation, and the
   * repo already refuses to machine-translate claims it cannot check — the
   * dialect area pages carry no prose for the same reason.
   */
  privacy: {
    title: "Was mit deinen Worten passiert",
    lead: "Heidi liest Nachrichten, die Menschen einander geschickt haben. Das ist heikel, deshalb steht hier genau, was wo liegt und wer es sonst noch sieht.",
    bindingNote: "Massgebend ist die deutsche Fassung.",
    flowsTitle: "Was wo liegt",
    flowsLead: "Jede Zeile nennt den Speicherort, damit du es selbst nachprüfen kannst.",
    detail: {
      playTogether: "Sichtbar für alle in derselben Herausforderung oder Runde, sonst für niemanden. Kein Konto, keine Adresse. Eine Herausforderung wird nach 30 Tagen gelöscht, eine Live-Runde 2 Stunden nach dem letzten Zug.",
      stammtisch: "Lesen die Leute an deinem Tisch und unterwegs das Modell, das filtert und ins Züridütsch hilft. Ein Tisch wird mit allen Nachrichten gelöscht, wenn er still geworden ist. Länger bleiben: dass du bestätigt hast, erwachsen zu sein, deine Zähler (Tische, Sätze, gefilterte Nachrichten, eine Sperre), wen du blockiert hast, und bei einer Meldung die letzten Sätze der gemeldeten Person, bis sie entschieden ist. Für die Statistik zählen wir 90 Tage lang Ereignisse ohne Text. Nur wenn du im Profil die Vorschläge einschaltest: dein gewählter Name, deine Interessen und dein Niveau, gezeigt anderen, die sie auch eingeschaltet haben; Ausschalten löscht sie.",
      usageTotals: "Heidi zählt, wie oft eine Situation begonnen und beendet wird und wie oft eine Frage richtig oder falsch beantwortet wird, damit die Übungen besser werden. Gespeichert wird ein Tag, was gezählt wurde und eine Zahl. Kein Konto, keine Kennung, keine Adresse: Zwei Personen lassen sich darin nicht unterscheiden. Ebenso, wie viele Besuche von einer Seite zur nächsten kommen (Startseite geöffnet, Chat ausprobiert, Antwort erhalten, Pilot angefragt), als blosse Zahlen.",
      orgRequests: "Wer auf einer Seite für Organisationen einen Pilot anfragt, schickt Name, Organisation, E-Mail-Adresse und, wenn gewünscht, Rolle, ungefähre Anzahl Leute und eine Nachricht. Das wird auf unserem Server gespeichert und uns per E-Mail zugestellt, sonst niemandem.",
      lineReviews: "Wer Zürichdeutsch spricht, kann die Sätze der Situationen gegenlesen. Gespeichert wird pro Satz die Antwort (stimmt, stimmt nicht, nicht sicher), ein eigener Vorschlag, falls einer geschrieben wurde, die freiwillige Angabe, woher der Dialekt kommt, und eine zufällige Kennung aus dem Browser. Kein Konto, kein Name, keine Adresse. Kam jemand über einen Einladungslink, wird dessen Kürzel mitgespeichert, damit wir wissen, aus welcher Einladung eine Antwort stammt.",
      lineRecordings: "Die Aufnahme, die jemand von einem Satz gemacht und gesendet hat: die Stimme, der Satz, die freiwillige Angabe, woher der Dialekt kommt, und die zufällige Kennung des Browsers. Kein Name, kein Konto. Lernende hören sie erst, nachdem ein Mensch bei Heidi sie angehört und freigegeben hat. Wer sie gesendet hat, nimmt sie auf derselben Seite wieder zurück; dann ist sie gelöscht.",
      progressSync: "Nur mit Konto, dann von Anfang an: Übungsstand, bereits gestellte Fragen, Fragenplan, deine Antworten pro Wort und Satz, Serie und Wochenziel, gemerkte Wörter, Situationen und Profil (wofür du lernst, dein Deutsch, die Schwierigkeit). Die Anmeldeseite sagt das, bevor etwas gesendet wird. Wer schon angemeldet war, bevor das die Voreinstellung wurde, wird einmal gefragt. «Nur auf diesem Gerät behalten» in deinem Bereich löscht die Kopie dieses Geräts; mit dem Konto wird alles gelöscht.",
      languageInterest: "E-Mail-Adresse, Sprache, auf Wunsch die Region, die Sprache der Seite und das Datum. Nur um zu sehen, welche Sprache wir als Nächstes bauen, und um dir einmal zu schreiben, wenn es sie gibt. Wird mit deinem Konto gelöscht, sonst auf eine Mail an uns.",
      passInterest: "Die Adresse, die du hinterlassen hast, um zu erfahren, wann Pässe verkauft werden, und die Sprache der Seite. Wird einmal genutzt und mit deinem Konto gelöscht, sonst auf eine Mail an uns.",
      pictures: "im Browser verkleinert; gespeichert wird nur die Anzahl",
      speakingTranscription: "nur wenn du Hochdeutsch wählst; die Aufnahme bewahren wir nicht auf, die Grammatik wird auf unserem eigenen Server geprüft",
      spokenLineHeard: "nur wenn du nach dem Sprechen in einer Situation auf «Hat mich eine Maschine verstanden?» tippst: diese eine Aufnahme, einmal, zum Mitschreiben; wir bewahren sie nicht auf",
      speakingSuggestion: "nur der Satz, den du bestätigt hast",
      writtenText: "das gewählte Thema und seine Kurswörter oder die Schlagzeile von SRF; der Text wird nicht gespeichert, nur gezählt, ob er die Prüfung bestand",
      pathReview: "nur Zahlen, und nur wenn du einen Rückblick verlangst, höchstens einmal pro Woche: wie oft welches Grammatikthema und welche Situation gefragt und verfehlt wurde, wie viel fällig ist und die Schwierigkeit; mit Konto bleibt bei uns nur gezählt, dass in dieser Woche ein Rückblick gemacht wurde",
      chatProfile: "nur wenn du es im Profil einschaltest: mit einer Chat-Nachricht gehen wofür du lernst, deine gewählten Situationen und wie gut dein Deutsch ist an das Sprachmodell; gespeichert wird davon bei uns nichts",
      account: "nur die Kennung, kein Name und keine Adresse",
      language: "nur die Sprache, sonst nichts",
      channelFollows: "die Kanal-Kennung und wann du gefolgt bist; keine Angabe, was du angeschaut hast",
      pushSubscriptions: "die Adresse, unter der der Push-Dienst deines Browsers dieses Gerät erreicht; die Nachricht nennt nur Kanal und Videotitel",
      videoTranscripts: "der Text des Senders oder der automatischen Untertitel, einmal pro Video und für alle gleich; um die Fragen zu schreiben, geht er an einen Modellanbieter",
      videoEmbed: "YouTube sieht beim Abspielen deine IP-Adresse, wie auf YouTube selbst",
      requestCounts: "Nur mit Konto: pro Funktion (Chat, Vorlesen, Aufnahme …) eine Zahl — wie viele Anfragen in den letzten Minuten. Kein Inhalt, keine Adresse. Nach einem Tag gelöscht, mit deinem Konto sofort.",
    },
    place: { device: "Nur auf deinem Gerät", server: "Auf unserem Server", vendor: "Bei einem Anbieter" },
    col: { what: "Was", where: "Wo", who: "Wer es sonst sieht" },
    nobody: "niemand sonst",
    flows: {
      playTogether: "Zusammen üben: dein Name im Spiel, richtig oder falsch pro Frage, Punkte und Zeit",
      stammtisch: "Stammtisch: was du an einem Tisch schreibst, dein Name dort, deine Punkte",
      playDevice: "Dein Name im Spiel und der Schlüssel zu den Live-Runden, die du leitest oder in denen du mitspielst",
      languageInterest: "«Sag mir Bescheid»: deine Adresse und die Sprache, auf die du wartest",
      passInterest: "«Bald verfügbar»: deine Adresse, damit du erfährst, wann Pässe verkauft werden",
      draftConversation: "Gespräch ohne Konto",
      savedConversation: "Gespräch mit Konto",
      savedWords: "Gemerkte Wörter",
      practiceSeen: "Bereits gestellte Fragen",
      practiceModel: "Woran du noch arbeitest",
      practiceMemory: "Wann welche Frage wiederkommt",
      practiceStats: "Pro Wort und Satz: wie oft gefragt, wie oft richtig, wie oft getippt, wie lange, und die letzte falsche Antwort",
      streak: "Deine Serie, dein Wochenziel und an wie vielen Tagen du in den letzten vier Wochen geübt hast (eine Zahl pro Woche)",
      roadmapFeedback: "Frühere Stimmen, Kommentare und Vorschläge zum Fahrplan",
      syncSetting: "Ob dein Fortschritt mit deinem Konto gespeichert wird",
      syncOthers: "Dein Fortschritt von anderen Geräten",
      progressSync: "Dein Fortschritt und dein Profil beim Konto (mit Konto voreingestellt; ein Tipp, und alles bleibt nur auf dem Gerät)",
      certificates: "Deine Nachweise",
      passPayments: "Dein Pass oder dein Abo Heidi Plus und die Rechnungen dazu (nur mit Konto, nur wenn du eines abschliesst oder einen Code einlöst). Für Plus erhält Stripe die E-Mail-Adresse deines Kontos.",
      focus: "Meine Situationen: welche du zum Üben gewählt hast",
      mailPreferences: "Deine Erinnerungs-Einstellung (an oder aus) und deine Zeitzone",
      mailDelivery: "Der Versand von Konto-Mails und Erinnerungen: deine Adresse und die Nachricht",
      serverVoice: "Vorlesen ohne deutsche Stimme auf dem Gerät: der Satz",
      warmup: "Dein Aufwärmen: welche Sätze du verstanden hast",
      practiceSession: "Eine angefangene Übung, damit du weitermachen kannst",
      language: "Deine gewählte Sprache (nur mit Konto)",
      ownKey: "Dein eigener API-Schlüssel",
      theme: "Helle oder dunkle Darstellung",
      bridgeLevel: "Wie gut dein Deutsch ist (deine Angabe)",
      germanBridge: "Ob Standarddeutsch neben deiner Sprache gezeigt wird (deine Wahl)",
      difficulty: "Wie schwer du üben willst (deine Wahl)",
      habit: "Ob du lieber wählst, antippst oder tippst (deine Wahl)",
      evidence: "An welchen Tagen du jede Situation, jedes Thema und jede Wortgruppe geübt hast, mit deinen Antworten und der schwierigsten Stufe, die du richtig hattest",
      moveOn: "Ob die nächste Frage nach einer richtigen Antwort von selbst kommt (deine Wahl)",
      profile: "Dein Profil: wofür du lernst, was dich interessiert, welche Sprachen du sonst noch kannst, in welcher Sprache du Bedeutungen liest und welche du nebenbei mitnimmst und ob es eingerichtet ist",
      dictationVerdict: "Ob das Diktat in diesem Browser geht",
      deviceConversations: "Gespräche in diesem Browser",
      openChat: "Welches Gespräch zuletzt offen war",
      chatPrefs: "Ob du übersetzen oder reden willst, und welches Modell du gewählt hast",
      usageTotals: "Anonyme Zählungen",
      orgRequests: "Pilot-Anfragen von Organisationen",
      lineReviews: "Gegengelesene Sätze",
      lineRecordings: "Aufgenommene Sätze",
      reviewReader: "Deine Kennung fürs Gegenlesen und welche Sätze du schon beantwortet hast",
      dictation: "Diktieren",
      pictures: "Bilder",
      speakingTakes: "Sprechaufnahmen",
      speakingTranscription: "Aufnahme zum Mitschreiben",
      spokenLineHeard: "Gesprochener Satz, auf Tipp zum Mitschreiben",
      speakingSuggestion: "Satz zum Prüfen",
      writtenText: "Text, den Heidi auf Wunsch schreibt",
      pathReview: "Heidis Rückblick",
      chatProfile: "Dein Profil im Chat",
      account: "Konto",
      groups: "Lerngruppen",
      feedback: "Rückmelde-Fenster",
      channelFollows: "Welchen Kanälen du folgst (nur mit Konto)",
      pushSubscriptions: "Benachrichtigungen (nur wenn eingeschaltet)",
      videoTranscripts: "Untertitel und Fragen zu Videos",
      videoAnswers: "Deine Antworten zu Videos",
      videoEmbed: "Ein eingebettetes Video abspielen",
      requestCounts: "Zähler gegen Missbrauch",
      practiceTest: "Ein angefangener Test, damit du nach dem Neuladen weitermachen kannst",
      situationRun: "Eine angefangene Situation, damit du nach dem Schliessen dort weitermachen kannst",
      readingLog: "Welche Texte du gelesen hast und wie viele Fragen dazu richtig waren",
      readingMine: "Die letzten Texte, die Heidi auf deinen Wunsch geschrieben hat, zum nochmal Lesen",
      voiceSettings: "Deine Einstellungen zum Vorlesen und Korrigieren (an oder aus, Tempo, wie genau)",
    },
    hostingTitle: "Wo der Server steht",
    hostingNote: "Nicht in der Schweiz. Das sagen wir lieber selbst, als dass du es herausfindest.",
    vendorsTitle: "Wer die Nachrichten beantwortet",
    vendorsNote: "Eine Nachricht wird an eines dieser Unternehmen geschickt, um beantwortet zu werden. Wir haben mit keinem davon einen Auftragsverarbeitungsvertrag. Für Personendaten aus einem Beruf mit Schweigepflicht ist Heidi darum heute nicht geeignet.",
    vendorsPlaceNote: "Bei jedem Namen stehen das Unternehmen und das Land seines Sitzes, wie es das Unternehmen selbst angibt. Deine Nachricht wird also ausserhalb der Schweiz verarbeitet.",
    broughtKeyNote: "Mit eigenem Schlüssel geht die Nachricht stattdessen an den Anbieter, den du wählst.",
    notDoneTitle: "Was wir nicht tun",
    notDone: {
      analytics: "Keine Analyse-Werkzeuge",
      advertising: "Keine Werbung",
      profileSale: "Kein Verkauf von Daten",
      trackingCookies: "Keine Tracking-Cookies",
    },
    notDoneNote: "Nachprüfbar: Der Quelltext ist offen, und ein Test hält diese Aussage aktuell.",
    rightsTitle: "Löschen",
    rightsBody: "Was auf deinem Gerät liegt, entfernst du selbst in den Einstellungen. Gespeicherte Gespräche löschst du im Chat; dabei verschwindet der Text wirklich. Für alles andere schreibst du uns.",
    contactTitle: "Kontakt",
  },

  /** The photographs: their credit line, and what each one shows (`lib/config/photos.ts`). */
  photos: {
    title: "Bildnachweis",
    credit: "Foto: {author}, {licence}",
    changed: "zugeschnitten und verkleinert",
    alt: {
      zurichDay: "Zürich an einem Sommertag: die Häuser der Schipfe an der grünen Limmat, darüber die Bäume des Lindenhofs.",
      zurichNight: "Zürich zur blauen Stunde: die Limmat zwischen Fraumünster und Grossmünster, die Lichter der Stadt spiegeln sich im Wasser.",
      luzernDay: "Luzern: die Kapellbrücke mit Blumenkästen und der Wasserturm in der Reuss, dahinter die Türme der Hofkirche.",
      luzernNight: "Luzern am Abend: der Wasserturm und die beleuchtete Kapellbrücke spiegeln sich in der Reuss.",
      lauterbrunnenDay: "Das Lauterbrunnental von Wengen aus: grüner Talboden zwischen hohen Felswänden, dahinter verschneite Gipfel.",
      alpsStars: "Verschneite Alpengipfel in der Nacht unter einem Himmel voller Sterne.",
      limmatNight: "Zürich an einem Winterabend: die beleuchteten Häuser der Altstadt an der Limmat.",
      lakeDay: "Der Zürichsee am Abend, dahinter die Glarner Alpen im letzten Licht, auf dem Wasser Segelboote.",
      silsDay: "Der Silsersee im Engadin: zwei blaue Boote am Ufer, Wolken und Berge spiegeln sich im Wasser.",
      silsDusk: "Der Silsersee in der Abenddämmerung: ein einzelner kahler Baum als Silhouette vor den Bergen.",
      aletschDay: "Der Aletschgletscher vom Eggishorn aus: der Eisstrom zieht in einem Bogen zwischen den Bergen talwärts.",
      alpsNight: "Eine Liege aus Holz bei der Blüemlisalphütte, dahinter Gletscher und Gipfel unter einem Himmel voller Sterne.",
      matterhornDusk: "Das Matterhorn bei Sonnenuntergang, gespiegelt im Stellisee.",
      matterhornNight: "Das Matterhorn in der Nacht: die Milchstrasse über dem Gipfel, beides gespiegelt im Stellisee.",
      stationDay: "Die Haupthalle des Zürcher Hauptbahnhofs auf Augenhöhe: der helle Steinboden, Reisende, am Ende die hohen Bogenfenster.",
      townHallDay: "Die Halle im Zürcher Stadthaus: Säulen und Rundbögen, vorne ein runder Tisch.",
      badiDay: "Das Seebad Utoquai am Zürichsee im Abendlicht: die hölzernen Badehäuser über dem Wasser.",
      bakeryDay: "Frisch gebackene geflochtene Zöpfe, glänzend und goldbraun, in Reihen auf einem Holzbrett.",
      postDay: "Die Fraumünsterpost in Zürich mit ihrem Uhrturm, von der Limmat aus, davor Bäume in Herbstfarben.",
      courtyardDay: "Der Innenhof der Wohnsiedlung Erismannhof in Zürich: Bäume, ein Spielplatz und die Häuser rundherum.",
      stationDim: "Die Haupthalle des Zürcher Hauptbahnhofs im Gegenlicht: dunkle Wände, helle Bogenfenster, das Licht spiegelt sich im Boden.",
      tramEvening: "Ein blau-weisses Tram der Linie 13 auf der Zürcher Bahnhofstrasse zur blauen Stunde: Fahnen an den Häusern, die Strasse nass vom Regen.",
      clubDay: "Das Bootshaus eines Ruderclubs am Zürcher Mythenquai in der Wintersonne: gelbe Mauern, rote Bogentüren, davor eine Bank.",
      guildHousesDay: "Der Limmatquai in Zürich von der Limmat aus: das Rathaus, das Zunfthaus zur Haue und das Haus zum Rüden mit Fahnen, davor Leute am Ufer.",
      guildHousesNight: "Der Limmatquai in Zürich bei Nacht: das Rathaus und die Zunfthäuser hell erleuchtet, ihre Lichter spiegeln sich in der Limmat.",
    },
  },

  impressum: {
    title: "Impressum",
    operatorLabel: "Betrieben von",
    operator: "Das Heidi-Projekt (bitbaum)",
    contactLabel: "Kontakt",
    sourceLabel: "Quelltext",
    statusLabel: "Rechtsform",
    statusNote: "Heidi ist ein Projekt von bitbaum und kein eingetragenes Unternehmen. Der Quelltext ist offen.",
    addressNote: "Für alle Anliegen, auch rechtliche und zum Datenschutz, gilt die Kontaktadresse oben.",
  },

  contribute: {
    title: "Wir suchen Zürcher Stimmen",
    lead: "Die Zürcher Stimmen im Hörlabor kommen von echten Menschen aus Zürich, nicht von einer Computerstimme, die Mundart vorliest.",
    whyTitle: "Warum nicht einfach synthetische Stimmen",
    whyBody:
      "Der ehrliche Grund ist nicht, dass es keine Schweizerdeutsch-Sprachsynthese gäbe — es gibt inzwischen welche. Der Grund ist die Lizenz. Jedes Zürcher Sprachkorpus, das wir gefunden haben, ist für die Forschung freigegeben und nicht für ein Produkt. Wer echtes, sauber lizenziertes Zürichdeutsch mit Einwilligung braucht, muss es selbst aufnehmen. Dazu kommt, was synthetische Stimmen ohnehin schlecht können: Tempo, Nuscheln, Zögern, der Unterschied zwischen zwei Menschen aus demselben Quartier.",
    rolesTitle: "Vier Arten mitzumachen",
    rolesLead:
      "Nach Aufwand geordnet, das Kleinste zuerst — und das Kleinste ist uns am meisten wert. Bei jeder steht, was es dafür heute im Produkt schon gibt.",
    todayLabel: "Stand heute",
    roleCta: "Schreib uns dazu",
    roleSee: "Ansehen",
    learnerTitle: "Und wenn du lernst",
    consentTitle: "Was mit der Aufnahme passiert",
    consentBody:
      "Du behältst die Kontrolle. Wir sagen dir vorher, wofür die Aufnahme verwendet wird, du kannst sie zurückziehen, und die Einwilligung für das Produkt ist nicht dieselbe wie eine Einwilligung für Forschung. Wir gehen davon aus, dass du Letzteres nicht willst, solange du es nicht ausdrücklich sagst.",
    ctaTitle: "Melde dich",
    ctaBody: "Eine kurze Nachricht genügt. Schreib uns, aus welchem Teil des Kantons du kommst.",
    ctaButton: "E-Mail schreiben",
  },

  about: {
    title: "Über Heidi",
    lead: "Heidi wird in Zürich gemacht, von Leuten, die dasselbe Problem hatten. Wir bauen offen — auch die Teile, die nicht funktioniert haben.",
    sections: [
      {
        title: "Warum es das gibt",
        body: "Weil sehr viele Menschen hier den gleichen Weg gehen: Deutsch lernen, herziehen, und dann feststellen, dass der entscheidende Teil der Sprache gar nicht geschrieben wird. Das ist kein Nischenproblem, sondern die Standarderfahrung in dieser Stadt.",
      },
      {
        title: "Wie wir arbeiten",
        body: "Wir haben zuerst gelesen, was die Forschung sagt, und erst danach gebaut. Drei Befunde haben den Plan umgeworfen, den wir sonst umgesetzt hätten. Was wir dabei gelernt haben, steht auf der Forschungsseite — samt den Stellen, an denen wir uns öffentlich korrigieren mussten.",
      },
      {
        title: "Wo es steht",
        body: "Heute: echte Nachrichten verstehen und beantworten, Situationen aus Alltag und Pflege, Übungen, die zurückkommen, bevor du vergisst, und Heidi für Teams. Als Nächstes: ein Zürcher Lexikon, das auch einzelne Bedeutungen prüft. Danach das Hörlabor mit vielen Zürcher Stimmen. Die Reihenfolge steht auf dem Fahrplan.",
      },
    ],
  },

  settings: {
    learningMoved: "Wie du lernst (dein Deutsch, dein Wochenziel, deine Situationen, die Schwierigkeit), stellst du in deinem Profil ein.",
    remindersMoved: "Erinnerungen per E-Mail schaltest du in deinem Profil ein und aus.",
    /**
     * Appearance. The palette existed long before the control did: the dark
     * blocks in globals.css are guarded on `data-theme`, and nothing set it.
     *
     * "System" is named as a real option rather than implied by the absence of
     * the other two, because it is the default and the right answer for most
     * readers — a device that turns dark at dusk should take Heidi with it.
     */
    appearanceTitle: "Darstellung",
    appearanceBody: "Hell, dunkel, oder wie es dein Gerät gerade eingestellt hat. Die Wahl bleibt in diesem Browser.",
    theme: { label: "Darstellung", system: "Gerät", light: "Hell", dark: "Dunkel" },
    title: "Einstellungen",
    lead: "Alles, was Heidi über dich weiss, an einem Ort — und alles davon kannst du wieder entfernen.",
    languageTitle: "Sprache der Seite",
    languageBody: "In welcher Sprache Heidi mit dir spricht. Was du lernst, bleibt Zürichdeutsch. Wenn du angemeldet bist, folgt dir die Wahl auf jedes Gerät.",
    modelTitle: "Sprachmodell",
    modelBody: "Standardmässig benutzt Heidi kostenlose Modelle, die Bilder lesen können. Ein eigener Schlüssel macht die Antworten schärfer.",
    modelNone: "Kein eigenes Modell verbunden",
    accountTitle: "Konto",
    accountBody: "Für deinen Fortschritt auf allen Geräten, Nachweise, gespeicherte Gespräche und Lerngruppen. Zum Übersetzen und Üben brauchst du kein Konto.",
    dataTitle: "Was auf diesem Gerät liegt",
    privacyTitle: "Datenschutz",
    privacyBody: "Mit einem Konto speichert Heidi deinen Fortschritt und dein Profil auf unserem Server, damit sie dir auf jedes Gerät folgen. Du kannst sie stattdessen nur auf diesem Gerät behalten.",
    dataBody:
      "Dein Gespräch bleibt in diesem Browser — auch wenn du den Tab schliesst — bis du «Neues Gespräch» drückst. Angemeldet wird es stattdessen auf unserem Server gespeichert. Um beantwortet zu werden, geht jede Nachricht an einen Modellanbieter. Ein eigener Schlüssel liegt nur hier. Gemerkte Wörter bleiben hier, solange du abgemeldet bist; angemeldet werden sie mit deinem Konto gespeichert, ausser du entscheidest dich, sie nur auf diesem Gerät zu behalten.",
    dataEmpty: "In diesem Browser liegt nichts von dir.",
    dataForget: "Löschen",
    dataExport: "Alles herunterladen",
  },

  investorsGate: {
    password: "Passwort",
    open: "Öffnen",
    notConfigured: "Dieser Raum ist hier nicht eingerichtet. Schreib an",
  },
  auth: {
    sections: {
      groups: "Gruppen",
    },
    /**
     * One line under each entry of the avatar menu, saying what is behind it.
     *
     * Keyed by `AccountMenuKey`, so an entry added to the menu without a
     * description — or a description for a menu entry that no longer exists —
     * is a build error in all seven languages at once.
     */
    menu: {
      portal: "Deine Wörter und Gespräche",
      progress: "Was sitzt und was noch fehlt",
      settings: "Sprache, Modell, Konto",
    },
    signIn: "Anmelden",
    signOut: "Abmelden",
    signInWith: "Anmelden oder Konto erstellen",
    account: "Konto",
    reauth: {
      again: "Bitte melde dich zur Bestätigung noch einmal an.",
      action: "Erneut anmelden",
      back: "Du bist wieder angemeldet. Du kannst dein Konto jetzt oben löschen.",
    },
    portalTitle: "Mein Bereich",
    signedInAs: "Angemeldet als",
    nameAsk: "Wie soll Heidi dich nennen? (freiwillig)",
    nameSave: "Speichern",
    /** The plan badge in the account menu and on the account page (`lib/pay/plan-badge.ts`). */
    plan: {
      caption: "Dein Plan",
      ownKey: "Gratis · eigener Schlüssel",
      org: "Organisation",
      until: "bis {date}",
      upgrade: "Upgrade",
    },
    manage: "Verwalten",
    manageHint: "Zahlen, Anfragen und wer mitverwaltet",
    notSignedInBody:
      "Melde dich an, um Gespräche zu speichern, deinen Fortschritt auf jedes Gerät mitzunehmen und Nachweise zu holen. Übersetzen, Üben und die Dialektprüfung gehen auch ohne Konto.",
    whyTitle: "Dein Konto",
    whyBody:
      "Ein Konto bei Heidi braucht nur eine E-Mail-Adresse und ein Passwort oder einen Passkey — keinen echten Namen und kein anderes Produkt.",
    whyShared: "Wer schon ein OrangeCat-Konto hat, meldet sich mit einem Klick an.",
    emailOnly: "Die Anmeldung per E-Mail funktioniert für sich allein: du brauchst kein OrangeCat-Konto.",
    gainsTitle: "Was du mit einem Konto bekommst",
    gains: ["Deine Gespräche bleiben gespeichert und du kannst sie später wieder öffnen.", "Dein Fortschritt kommt auf jedes Gerät mit: Handy, Laptop, Tablet.", "Wenn du willst, eine Erinnerung am Abend, höchstens jeden zweiten Tag, und nur, wenn wirklich etwas wartet.", "Ein Nachweis für jede Situation, die du beherrschst, mit einem Link, den du weitergeben kannst."],
    unavailable: "Die Anmeldung ist auf dieser Installation noch nicht eingerichtet.",
    errorTitle: "Die Anmeldung hat nicht geklappt",
    errorBody: "Da ist etwas schiefgelaufen. Versuch es nochmals, oder geh zurück zum Start.",
    tryAgain: "Nochmals versuchen",
  },

  vision: {
    title: "Wohin das führt",
    lead: "Schweizerdeutsch ist der Anfang, nicht das Ziel. Die Methode ist nicht auf die Schweiz zugeschnitten.",
    points: [
      {
        title: "Es gibt viele solcher Sprachen",
        body: "Überall auf der Welt gibt es Sprachen und Dialekte, die zu klein sind, als dass sich ein grosser Kursanbieter dafür interessieren würde — und gleichzeitig genau das, was man können muss, um wirklich dazuzugehören. Man kann die Amtssprache perfekt beherrschen und am Tisch trotzdem aussen vor sein.",
      },
      {
        title: "Genau dort versagen die grossen Anbieter",
        body: "Sprachkurse folgen dem Markt, und der Markt folgt der Sprecherzahl. Was übrig bleibt, sind ein paar Wörterbücher, ein paar Forschungskorpora, die man nicht kommerziell nutzen darf, und keine Aufnahmen, mit denen man üben könnte. Heidi ist für genau diese Lücke gebaut.",
      },
      {
        title: "Die Methode ist übertragbar",
        body: "Erwachsene, die eine verwandte Sprache schon können, müssen nicht neu anfangen — sie müssen umlernen, was sie bereits besitzen. Das gilt für Hochdeutsch und Zürichdeutsch genauso wie für viele andere Paare. Deshalb ist in Heidi die unterrichtete Sprache austauschbare Konfiguration und nicht in den Code geschrieben.",
      },
    ],
    closing:
      "Konkret heisst das: zuerst weitere Deutschschweizer Dialekte, danach eine Sprache ausserhalb der Schweiz — dieselbe Maschine, ein anderer Sprachsatz. Die gesprochene Hälfte reist mit: Jede dieser Sprachen wird weit öfter gehört als geschrieben, und für jede gibt es Medien, die niemand nach Mundart und Hochsprache sortiert hat. Was wir dabei lernen, schreiben wir auf.",
  },

  /**
   * How well the learner knows the bridge language, which decides how a
   * meaning is shown (`lib/domain/meaning/meaning.ts`). Asked once beside the
   * exercises and kept in the settings; only offered in an interface
   * language that has glosses.
   */
  meaning: {
    title: "Bedeutungen",
    question: "Wie gut ist dein Deutsch?",
    help: "Davon hängt ab, wie Heidi dir Bedeutungen zeigt: auf Deutsch, auf Deutsch und in deiner Sprache, oder nur in deiner Sprache.",
    levels: { good: "Gut", some: "Etwas", none: "Keins" },
    change: "Das kannst du in deinem Profil ändern.",
    /**
     * The same question as one tap, where reading three levels would stop a
     * sitting: the warm-up comes before the profile asks. It answers «etwas»,
     * so the German stays and the gloss is added. Shown only where the
     * interface language has glosses.
     */
    offer: "Auch Standarddeutsch zeigen",
    offerOff: "Standarddeutsch ausblenden",
  },
  voice: {
    speak: "Vorlesen",
    stop: "Stopp",
    unsupported: "Dieser Browser kann nichts vorlesen.",
    claim: {
      swissStandard: "Schweizer Hochdeutsch-Stimme — nicht Zürichdeutsch.",
      german: "Eine Stimme aus Deutschland. Dein Gerät hat keine schweizerische.",
      none: "Dieses Gerät hat gar keine deutsche Stimme. Heidi schweigt lieber, als Deutsch mit englischem Mund zu lesen.",
    },
    dialectCaveat:
      "Eine Maschine liest Dialektschreibung mit einer Hochdeutsch-Stimme. Gut, um das Wort im Satz zu finden — nie, um die Aussprache zu übernehmen.",
    settingsTitle: "Heidis Stimme",
    settingsBody:
      "Gesprochen wird nur, wenn du darum bittest. Kein Browser bringt eine Zürcher Stimme mit — das Nächste, was ein Gerät anbietet, ist Schweizer Hochdeutsch, und Heidi sagt jedes Mal, was du gerade hörst.",
    speakAnswers: "Antworten vorlesen",
    rate: "Tempo",
    correctionTitle: "Korrekturen",
    correctionBody:
      "Wie viel Heidi zu den Wörtern einer Sprechübung sagt, nachdem du aufgeschrieben hast, was du gesagt hast. Nie zu deiner Schreibweise: Zürichdeutsch hat keine richtige Schreibung, da lässt sich nichts falsch machen — und nie zu dem, was du im Chat tippst, denn eine Nachricht, die dir jemand geschickt hat, sieht genau aus wie eine von dir.",
    correctionLevels: {
      off: "Nichts sagen",
      blocking: "Nur, was gar kein Schweizerdeutsch ist",
      all: "Auch Formen aus anderen Dialekten",
    },
    correctionHelp: {
      off: "Heidi antwortet und lässt deine Wörter in Ruhe.",
      blocking: "Die übliche Einstellung. Dinge, die kein Schweizer schreibt, etwa das scharfe S.",
      all: "Dazu Berndeutsch und andere Regionen — echte Wörter, am falschen Ort.",
    },
    silence: {
      off: "Korrekturen sind ausgeschaltet.",
      spoken:
        "Gesprochenes korrigiert Heidi nicht. Was die Spracherkennung zurückgibt, ist ihre Schreibung und nicht deine — sie schreibt Hochdeutsch, egal was du gesagt hast. Eine Rüge dafür würde die Maschine korrigieren und dir verrechnen.",
      clean: "Nichts zu beanstanden.",
    },
    cannotHear:
      "Ob deine Aussprache stimmt, kann Heidi dir nicht sagen. Das kann heute nichts zuverlässig. Was sie kann: dich verstehen und antworten.",
  },

  listening: {
    title: "Wo du es hörst",
    lead: "Die Schweiz macht sehr viel Radio, Fernsehen und Film auf Mundart, das meiste davon gratis. Nur sagt niemand einem Lernenden, was davon überhaupt Mundart ist — deshalb steht das hier bei jedem Eintrag zuerst.",
    todayTitle: "Wenn du zwanzig Minuten hast",
    todayShort: "Drei für heute",
    todayBody:
      "Drei zum Anfangen, morgen andere. Von jeder Sorte eine, die sanfteste zuerst, und alle laufen auch ausserhalb der Schweiz — ein Verzeichnis sagt dir, was es gibt, und das ist nicht dasselbe wie zu sagen, was du jetzt tun sollst.",
    diglossiaTitle: "Die Hälfte der Schweizer Medien ist nicht Mundart",
    diglossiaBody:
      "Die Tagesschau wird auf Hochdeutsch gelesen, das Magazin direkt danach läuft auf Mundart. Eine Stunde Tagesschau ist eine Stunde in dem Deutsch, das du schon hast.",
    basisNote:
      "Die Angaben stammen aus dem Format der jeweiligen Sendung. Niemand hier hat alle durchgehört und aufgeschrieben, was zu hören war — es sind also sorgfältige Schlüsse und keine Messungen, und das steht hier, bis jemand diese Arbeit macht.",
    spoken: { dialect: "Mundart", standard: "Schweizer Hochdeutsch", mixed: "Beides" },
    voices: { one: "Eine Stimme", few: "Wenige Stimmen", many: "Viele gleichzeitig" },
    subtitles: { standard: "Hochdeutsche Untertitel", auto: "Automatische Untertitel", none: "Keine Untertitel" },
    scripted: "Abgelesen",
    spontaneous: "Frei gesprochen",
    reachCh: "Läuft nur in der Schweiz",
    about: "Worum es geht",
    forYou: {
      title: "Für dich",
      lead: "Passend zu dem, was dich interessiert. Das ganze Verzeichnis steht darunter.",
      because: "Für dich, weil du «{interest}» gewählt hast",
      inviteTitle: "Was interessiert dich?",
      inviteBody: "Sag es Heidi, dann stehen hier zuerst die Sendungen, die du ohnehin gern hören würdest.",
      choose: "Interessen wählen",
      change: "Interessen ändern",
      done: "Fertig",
      all: "Alles anzeigen",
      more: "Alle Vorschläge",
      followNote: "Zum Folgen brauchst du ein Konto. Heidi fragt dich beim ersten Mal danach. Anhören kannst du alles auch ohne Konto.",
      scope: {
        full: "Verlässlicher Text: Heidi kann dazu auch Fragen zu Einzelheiten stellen.",
        gist: "Hier gibt es nur maschinellen Text: Heidi stellt dazu eine Frage zum Ganzen, keine zu Einzelheiten.",
      },
    },
    medium: {
      podcast: "Podcasts",
      radio: "Radio",
      youtube: "YouTube",
      tv: "Fernsehen",
      series: "Serien",
      film: "Filme",
    },
    filmsTitle: "Welchen Dialekt du hörst",
    filmsBody:
      "Der Schweizer Film ist nicht ein Akzent. Bei jedem Eintrag steht, aus welchem Dialektgebiet er kommt — so kannst du zwischen dem wählen, was um dich herum gesprochen wird, und dem, was dir im Zug begegnet. Bern ist stark vertreten, weil dort der meiste Schweizer Film entsteht — und die Zürcher Filme gibt es, und sie stehen hier.",
    commentary: {
      "der-bestatter":
        "Berndeutsch, und die Serie, die hier fast alle gesehen haben — der Dialekt, den eine Schweizerin nachmacht, wenn du um einen Akzent bittest.",
      "wilder":
        "Krimi über mehrere Staffeln und mehrere Dialektgebiete. Gut, um zu hören, dass Schweizerdeutsch nicht eine Sache ist.",
      "tschugger":
        "Walliserdeutsch, für das andere Schweizer Untertitel brauchen. Ein Witz unter Schweizern — und wirklich kein Anfang.",
      "neumatt":
        "Berndeutsch, eine Bauernfamilie. Der Tonfall von Familienstreit, nicht von Fernsehen.",
      "die-schweizermacher":
        "Zürichdeutsch von 1978 und immer noch der Film über das Schweizerwerden. Der Akzent hat sich seither verschoben, was für sich hörenswert ist.",
      "mein-name-ist-eugen":
        "Berndeutsch, und grösstenteils sprechende Kinder — langsamer und deutlicher als Erwachsenendialog.",
      "der-goalie-bin-ig":
        "Dichtes Berndeutsch, nach einem Roman, der darin geschrieben ist. Der Titel ist eine Grammatikstunde: das Verb ist `bin`, das Pronomen kommt zuletzt.",
      "achtung-fertig-charlie":
        "Armeekomödie und die gemeinsame Referenz fast jedes Schweizers unter fünfzig.",
      "bon-schuur-ticino":
        "Eine Komödie, deren Prämisse die Sprachfrage selbst ist — was passiert, wenn das Land sich für eine entscheiden muss.",
      "die-goettliche-ordnung":
        "Appenzell 1971, Frauen kämpfen für das Stimmrecht. Ostschweizer Dialekt, und ein Stück Geschichte, nach dem du gefragt wirst: Appenzell Innerrhoden liess Frauen erst 1990 an die Landsgemeinde, lange nach dem Filmende.",
      "zwingli":
        "Zürichs eigene Reformation, auf Zürichdeutsch. Einer der wenigen Spielfilme in genau der Sprache, die hier unterrichtet wird.",
      "wolkenbruch":
        "Zürichdeutsch mit Jiddisch daneben — eine zweite Lektion darüber, wie nah zwei Sprachen beieinander liegen und trotzdem zwei bleiben.",
      "platzspitzbaby":
        "Zürichdeutsch, die Drogenjahre der Stadt aus der Sicht eines Kindes. Schweres Thema, ungewöhnlich klare Sprache.",
      "heidi-2015":
        "Für Kinder gemacht und entsprechend langsam und deutlich gesprochen. Vermutlich der einfachste Spielfilm auf dieser Liste — und in Graubünden angesiedelt, nicht in dessen Dialekt gesprochen.",
      "seitentriebe":
        "Alltägliches Schweizerdeutsch zwischen Paaren — die halben Sätze und Unterbrechungen, die Sendesprache wegbügelt.",
    },
  },

  /**
   * Kanäle: YouTube-Kanäle, denen jemand folgt, die Videos daraus und die
   * Fragen dazu. Siehe HEIDI.md «Built: your channels».
   */
  channels: {
    title: "Deine Kanäle",
    lead: "Wähle Podcasts und YouTube-Kanäle, die du ohnehin gern hörst. Heidi schaut nach neuen Folgen, sagt dir Bescheid — und stellt danach Fragen zu dem, was gesagt wurde.",
    signInFirst: "Zum Folgen brauchst du ein Konto: Die Liste muss auf unserem Server liegen, damit Heidi auch nachschauen kann, wenn dein Browser zu ist. Was du angeschaut und geantwortet hast, bleibt trotzdem in diesem Browser.",
    notConfigured: "Kanäle sind auf diesem Server nicht eingerichtet.",
    newTitle: "Neu seit deinem letzten Besuch",
    latestTitle: "Das Neueste von deinen Kanälen",
    newBadge: "Neu",
    noneYet: "Du folgst noch keinem Kanal. Unten steht, wie das geht — und ein paar Vorschläge.",
    noVideos: "Von diesen Kanälen liegt noch nichts vor.",
    withTranscript: "Mit Fragen",
    yoursTitle: "Kanäle, denen du folgst",
    videos: { one: "{n} Video", few: "{n} Videos", many: "{n} Videos", other: "{n} Videos" },
    episodes: { one: "{n} Folge", few: "{n} Folgen", many: "{n} Folgen", other: "{n} Folgen" },
    newCount: { one: "{n} neues", few: "{n} neue", many: "{n} neue", other: "{n} neue" },
    readFailed: "Zuletzt liess sich der Kanal nicht lesen; Heidi versucht es weiter.",
    unfollow: "Nicht mehr folgen",
    followTitle: "Einem Kanal folgen",
    followHint: "Ein Link zur Podcast-Seite oder zum YouTube-Kanal, zu einer Folge oder einem Video — oder einfach der @Name.",
    placeholder: "youtube.com/@…",
    follow: "Folgen",
    following: "Wird geprüft …",
    followedAlready: "Du folgst",
    errors: {
      invalid: "Das ist kein YouTube-Kanal und kein Video-Link.",
      notFound: "Diesen Kanal findet YouTube nicht.",
      unreachable: "YouTube hat gerade nicht geantwortet. Versuch es gleich noch einmal.",
      tooMany: "Mehr als {n} Kanäle gehen nicht — einen abbestellen, dann klappt es.",
      failed: "Das hat nicht geklappt.",
      spotify: "Spotify gibt keinen Feed heraus. Nimm den Link zur Seite des Senders oder zu Apple Podcasts.",
    },
    suggestedTitle: "Vorschläge aus dem Verzeichnis",
    suggestedBody: "Was unter «Hören» steht und einen Feed hat: Podcasts und YouTube-Kanäle. Bei jedem steht, was gesprochen wird — die Hälfte davon ist Hochdeutsch, und das ist für den Anfang genau richtig.",
    notifications: {
      title: "Benachrichtigungen",
      body: "Heidi sagt diesem Gerät Bescheid, wenn auf einem deiner Kanäle ein neues Video erscheint. Nur dafür — nie, um dich ans Üben zu mahnen.",
      turnOn: "Auf diesem Gerät einschalten",
      turnOff: "Auf diesem Gerät ausschalten",
      on: "Eingeschaltet auf diesem Gerät.",
      working: "Einen Moment …",
      unsupported: "Dieser Browser kann keine Benachrichtigungen empfangen.",
      ios: "Auf dem iPhone geht das erst, wenn Heidi auf dem Home-Bildschirm liegt: Teilen → «Zum Home-Bildschirm».",
      denied: "Dieser Browser blockiert Benachrichtigungen von Heidi. In den Browser-Einstellungen lässt sich das wieder erlauben.",
      unconfigured: "Benachrichtigungen sind auf diesem Server nicht eingerichtet.",
      signInFirst: "Benachrichtigungen gibt es mit Konto — sie gehören zu deinen Kanälen.",
      failed: "Das hat nicht geklappt.",
      noChannels: "Sobald du einem Kanal folgst, gibt es etwas zu melden.",
    },
    push: { title: "{channel}: neues Video" },
    lesson: {
      eyebrow: "Video",
      eyebrowEpisode: "Folge",
      from: "von {channel}",
      back: "Zu deinen Kanälen",
      openOnYoutube: "Auf YouTube öffnen",
      openAtPublisher: "Beim Sender öffnen",
      start: "Schau es an und beantworte die Fragen",
      preparing: "Heidi holt die Untertitel …",
      writing: "Heidi schreibt die Fragen …",
      transcribing: "Heidi hört die ersten Minuten mit und schreibt auf …",
      source: {
        publisher: "Untertitel des Senders",
        auto: "Automatische Untertitel — maschinell erstellt, bei Mundart oft falsch",
        pasted: "Transkript, von Hand eingefügt",
        rendering: "Auf Hochdeutsch, automatisch: was gesagt wird, sinngemäss — nicht der Dialekt, wie er klingt",
        renderingOpening: "Auf Hochdeutsch, automatisch: die ersten {minutes} Minuten, sinngemäss — nicht der Dialekt, wie er klingt",
        autoOpening: "Von Heidi automatisch mitgeschrieben — nur die ersten {minutes} Minuten; bei Mundart nicht verlässlich",
      },
      noTranscript: "Zu diesem Video gibt es keine Untertitel, die Heidi lesen darf. Anschauen geht trotzdem; Fragen gibt es nur mit Text.",
      noTranscriptEpisode: "Zu dieser Folge gibt es kein Transkript vom Sender, und Heidi kann hier gerade keines mitschreiben. Hören geht trotzdem; Fragen gibt es nur mit Text.",
      noTranscriptDialect: "Zu dieser Folge gibt es kein Transkript vom Sender — und bei Mundart schreibt Heidi keines selbst: Die Spracherkennung übersetzt den Dialekt ins Hochdeutsche, und das wäre nicht, was gesagt wurde. Hören geht trotzdem.",
      blockedTitle: "YouTube gibt Heidi das Transkript nicht heraus",
      blockedBody: "Das passiert bei Servern oft. Du kommst trotzdem in einer Minute dran:",
      pasteSteps: [
        "Öffne das Video auf YouTube.",
        "Unter dem Video: «… mehr», dann «Transkript anzeigen».",
        "Alles markieren, kopieren, hier einfügen.",
      ],
      pasteLabel: "Transkript einfügen",
      pastePlaceholder: "0:00\nErste Zeile …\n0:04\nZweite Zeile …",
      pasteSubmit: "Übernehmen",
      pasteBad: "Das sieht nicht nach einem Transkript mit Zeitangaben aus. Kopiert wird aus «Transkript anzeigen», nicht aus der Beschreibung.",
      gistTitle: "Erstes Hören",
      gistHint: "Hör auf diese eine Frage. Antworte, wenn du so weit bist — das Video muss nicht zu Ende sein.",
      gistOnly: "Hier gibt es nur eine Frage zum Ganzen: Der Text ist maschinell erstellt, einzelne Stellen können falsch sein.",
      playClip: "Ausschnitt abspielen",
      replayClip: "Ausschnitt nochmals",
      clipNote: "Die Fragen betreffen den Ausschnitt {from}–{to}.",
      keyWordsTitle: "Wahrscheinlich zu hören",
      transcriptLater: "Das Transkript öffnet sich nach deinen Antworten.",
      detailTitle: "Zweites Hören",
      detailHint: "Jetzt die Einzelheiten. Zurückspulen ist erlaubt und erwünscht.",
      saidHere: "Hier gesagt:",
      replay: "Stelle abspielen",
      right: "Richtig.",
      wrong: "Nicht ganz.",
      summaryTitle: "Das war's",
      summary: { one: "{n} von {total} Fragen beantwortet, wie es gesagt wurde.", few: "{n} von {total} Fragen beantwortet, wie es gesagt wurde.", many: "{n} von {total} Fragen beantwortet, wie es gesagt wurde.", other: "{n} von {total} Fragen beantwortet, wie es gesagt wurde." },
      replayMissed: "Die Stellen, die durchgerutscht sind:",
      transcriptTitle: "Transkript",
      showTranscript: "Transkript jetzt zeigen",
      hideTranscript: "Transkript ausblenden",
      transcriptHint: "Eine Zeile antippen spielt die Stelle ab.",
      missedMark: "Hier war eine Frage, die du verpasst hast.",
      truncatedNote: "Die Fragen betreffen den Anfang des Videos, nicht alles.",
      questionsFailed: "Heidi konnte zu diesem Video keine brauchbaren Fragen schreiben. Das Transkript kannst du trotzdem lesen.",
      questionsUnconfigured: "Auf diesem Server ist kein Sprachmodell eingerichtet, das Fragen schreiben könnte.",
      writtenBy: "Fragen: von einem Sprachmodell geschrieben, jede geprüft gegen das Transkript.",
      again: "Noch einmal von vorn",
      slower: "Langsamer",
      normalSpeed: "Normales Tempo",
      back5: "5 Sekunden zurück",
      playerLoading: "Der Player lädt …",
    },
    dashboard: {
      title: "Neu auf deinen Kanälen",
      all: "Alle Kanäle",
    },
    invite: {
      title: "Kanälen folgen",
      body: "Wähle Podcasts und YouTube-Kanäle, die du magst. Heidi schaut nach neuen Folgen, sagt dir Bescheid und stellt Fragen zu dem, was gesagt wurde.",
      cta: "Zu deinen Kanälen",
    },
  },

  plans: {
    title: "Pläne",
    metaDescription: "Heidi ist jeden Tag gratis nutzbar. Heidi Plus gibt es monatlich oder jährlich, jederzeit kündbar. Mit eigenem KI-Schlüssel ohne Tageslimit. Organisationen: sprich mit uns.",
    headline: "Wähle deinen Plan",
    lead: "Starte gratis. Hol dir Heidi Plus, wenn du mehr willst.",
    periodLabel: "Dauer des Passes",
    month: "30 Tage",
    year: "1 Jahr",
    save: "{percent} % sparen",
    perMonth: "für 30 Tage",
    perYear: "pro Jahr",
    freeName: "Gratis",
    freeTagline: "Alles, was du zum Start brauchst",
    freeQuestions: "{n} Fragen pro Tag",
    freeNoLimit: "Keine Tagesgrenze für Fragen",
    freeLessons: "Alle Situationen, Üben und die Dialektprüfung",
    freeVoice: "Vorlesen mit der Stimme deines Browsers; Heidis eigene Stimme gibt es mit Plus und Max",
    freeCtaOut: "Erstell dein Gratis-Konto",
    freeCtaIn: "Los geht's",
    passName: "Heidi Pass",
    passBadge: "Empfohlen",
    passTagline: "Einmal zahlen für einen Monat oder ein Jahr. Kein Abo: Der Pass verlängert sich nie von selbst.",
    passQuestions: "{n} Fragen pro Tag mit dem Pass",
    passNoLimit: "Keine Tagesgrenze für Fragen mit dem Pass",
    passModel: "Ein stärkeres Sprachmodell, wann immer eines verfügbar ist",
    passFree: "Alles aus Gratis",
    paidVoice: "Heidis eigene Stimme: {n} Minuten alle 30 Tage",
    paidDictation: "{n} Diktate alle 30 Tage",
    paidReview: "Heidis Rückblick alle {n} Tage",
    paidReviewWeekly: "Heidis Rückblick jede Woche",
    payBitcoin: "Eine Zahlung in Bitcoin (Lightning), keine automatische Verlängerung",
    payCard: "Eine Zahlung per Karte oder TWINT, keine automatische Verlängerung",
    passBuy: "Hol dir den Heidi Pass",
    passFailed: "Die Zahlung konnte nicht gestartet werden. Bitte versuche es noch einmal.",
    passActive: "Dein Pass ist aktiv bis {date}.",
    soonButton: "Bald verfügbar – benachrichtigt werden",
    soonTitle: "Pässe sind noch nicht im Verkauf",
    soonLead: "Hinterlasse deine Adresse, und wir schreiben dir einmal, sobald Pässe verkauft werden.",
    emailLabel: "E-Mail-Adresse",
    notifyButton: "Benachrichtigen",
    notifyDone: "Danke. Wir schreiben dir einmal, sobald Pässe verkauft werden.",
    notifyFailed: "Das hat nicht geklappt. Prüfe die Adresse und versuche es noch einmal.",
    soonFine: "Wir speichern nur deine Adresse und nutzen sie einmal. Die Adresse wird mit deinem Konto gelöscht.",
    orgName: "Organisationen",
    orgTagline: "Für Pflegeheime, Kliniken, Schulen und Arbeitgeber",
    orgPrice: "Sprich mit uns",
    orgPasses: "Pässe für dein ganzes Team",
    orgPilot: "Ein Pilot für deine Branche",
    orgCta: "Kontakt aufnehmen",
    fine: "Preise in Schweizer Franken. Ein Pass ist eine Einmalzahlung: Er endet an seinem Datum und verlängert sich nie von selbst.",
    codeLink: "Du hast einen Code?",
    keyTitle: "Eigener KI-Schlüssel",
    keyTagline: "Heidi mit deinem eigenen KI-Schlüssel",
    keyPer: "an Heidi. Dein KI-Anbieter rechnet direkt mit dir ab.",
    keyNoLimit: "Kein Tageslimit",
    keyVendors: "Ein Anbieter deiner Wahl: {vendors}",
    keyBrowser: "Der Schlüssel bleibt in deinem Browser",
    switchLabel: "Plan",
    onceTitle: "Lieber einmal zahlen?",
    onceLead: "Der Heidi Pass ist eine einzige Zahlung für 30 Tage oder ein Jahr. Er gibt dasselbe wie Plus und verlängert sich nie von selbst.",
    plus: {
      name: "Heidi Plus",
      tagline: "Mehr Fragen und mehr Diktieren, monatlich oder jährlich. Jederzeit kündbar.",
      periodsLabel: "Abrechnung",
      benefitsLabel: "Inbegriffen",
      monthly: "Monatlich",
      yearly: "Jährlich",
      perMonth: "/ Monat",
      perYear: "/ Jahr",
      introOne: "Der erste Monat für {price}",
      introMany: "Die ersten {months} Monate je {price}",
      thenMonth: "danach {price} pro Monat",
      yearDetail: "{price} pro Monat, jährlich bezahlt",
      continue: "Weiter mit Heidi Plus",
      soonPrice: "Bald verfügbar",
      fineRenew: "Neue Monats- und Jahresabos verlängern sich automatisch, bis du kündigst.",
      fineCancel: "Kündigen kannst du jederzeit in den Einstellungen unter «Abo verwalten». Plus bleibt bis zum Ende der bezahlten Zeit aktiv.",
      finePrice: "Preise in Schweizer Franken. Belastet wird genau der angezeigte Betrag.",
      fineIntro: "Nach den ersten {months} Monaten gilt der normale Monatspreis von {price}.",
      couponName: "Erste {months} Monate",
      joinTitle: "Erstelle dein Konto für Heidi Plus",
      paid: "Bezahlt. Heidi Plus ist aktiv bis {date} und verlängert sich dann automatisch.",
      review: {
        step: "Schritt 2 von 2",
        title: "Prüf deinen Plan",
        nameMonth: "Heidi Plus, monatlich",
        nameYear: "Heidi Plus, jährlich",
        perMonth: "pro Monat",
        perYear: "pro Jahr",
        introDetail: "Die ersten {months} Monate je {intro}, danach {price} pro Monat.",
        yearDetail: "Das sind {price} pro Monat, {percent} % weniger als monatlich.",
        tax: "In Schweizer Franken. Belastet wird genau dieser Betrag.",
        renewTitle: "Verlängert sich automatisch",
        renewMonth: "Jeden Monat am gleichen Tag, bis du kündigst.",
        renewYear: "Jedes Jahr am gleichen Tag, bis du kündigst.",
        cancelTitle: "Jederzeit kündbar",
        cancelLine: "In den Einstellungen unter «Abo verwalten».",
        cancelMore: "Nach der Kündigung bleibt Plus bis zum Ende der bezahlten Zeit aktiv. Danach wird nichts mehr belastet.",
        stripeTitle: "Bezahlt wird bei Stripe",
        stripeLine: "Karte oder TWINT, auf der Seite von Stripe.",
        stripeMore: "Heidi sieht keine Kartennummer. Gespeichert werden nur die Nummer deines Abos bei Stripe, sein Stand und das Enddatum.",
        privacyLink: "Mehr im Datenschutz",
        accountLabel: "Dein Konto",
        accountHint: "Plus gilt für dieses Konto, auf jedem Gerät, auf dem du angemeldet bist.",
        termRenew: "Ich habe verstanden, dass sich Heidi Plus automatisch verlängert, bis ich kündige.",
        termReminders: "Schick mir Übungserinnerungen per E-Mail (freiwillig).",
        requiredHint: "Bestätige zuerst das Pflichtfeld oben.",
        confirm: "Weiter zur Zahlung",
        starting: "Zahlung wird vorbereitet …",
        back: "Zurück zu den Plänen",
        overlapPlusTitle: "Du hast Heidi Plus schon",
        overlapPlusBody: "Ein zweites Abo würde sich überschneiden. Ändere oder kündige stattdessen dein bestehendes Abo.",
        overlapPassTitle: "Du hast schon einen Pass bis {date}",
        overlapPassBody: "Ein Abo würde sich mit deinem Pass überschneiden. Komm zurück, wenn er abgelaufen ist.",
      },
      manage: {
        title: "Abo",
        renews: "Heidi Plus verlängert sich am {date}.",
        ends: "Heidi Plus endet am {date}. Danach wird nichts mehr belastet.",
        failed: "Die letzte Zahlung für Heidi Plus hat nicht geklappt. Prüf deine Zahlungsart.",
        failedUntil: "Die letzte Zahlung für Heidi Plus hat nicht geklappt. Prüf deine Zahlungsart; Plus bleibt bis {date} aktiv.",
        ended: "Heidi Plus ist am {date} abgelaufen.",
        button: "Abo verwalten",
        opening: "Wird geöffnet …",
        failedOpen: "Die Verwaltung konnte nicht geöffnet werden. Bitte versuch es noch einmal.",
      },
    },
    testMode: "Testmodus: Es wird kein echtes Geld belastet.",
    payOffTitle: "Bezahlen ist noch nicht eingeschaltet",
    payOffBody: "Die Preise stehen fest, aber Heidi nimmt noch keine Zahlungen an. Es wird nichts belastet.",
    payOffLine: "Bezahlen ist noch nicht eingeschaltet: Es wird nichts belastet.",
    max: {
      name: "Heidi Max",
      tagline: "Das Meiste aus Heidi: rund dreimal so viel wie Plus und jede Woche ein Rückblick.",
      model: "Die besten KI-Modelle",
      recordings: "Aufnahmen von Menschen, die Zürichdeutsch sprechen",
      plusAll: "Alles aus Plus",
      soon: "{line} (bald)",
      continue: "Weiter mit Heidi Max",
      joinTitle: "Erstelle dein Konto für Heidi Max",
      paid: "Bezahlt. Heidi Max ist aktiv bis {date} und verlängert sich dann automatisch.",
      fineCancel: "Kündigen kannst du jederzeit in den Einstellungen unter «Abo verwalten». Max bleibt bis zum Ende der bezahlten Zeit aktiv.",
      switchLine: "Zwischen Plus und Max wechselst du unter «Abo verwalten».",
      overlapTitle: "Du hast Heidi Max schon",
      review: {
        nameMonth: "Heidi Max, monatlich",
        nameYear: "Heidi Max, jährlich",
        accountHint: "Max gilt für dieses Konto, auf jedem Gerät, auf dem du angemeldet bist.",
        cancelMore: "Nach der Kündigung bleibt Max bis zum Ende der bezahlten Zeit aktiv. Danach wird nichts mehr belastet.",
        termRenew: "Ich habe verstanden, dass sich Heidi Max automatisch verlängert, bis ich kündige.",
      },
      manage: {
        renews: "Heidi Max verlängert sich am {date}.",
        ends: "Heidi Max endet am {date}. Danach wird nichts mehr belastet.",
        failed: "Die letzte Zahlung für Heidi Max hat nicht geklappt. Prüf deine Zahlungsart.",
        failedUntil: "Die letzte Zahlung für Heidi Max hat nicht geklappt. Prüf deine Zahlungsart; Max bleibt bis {date} aktiv.",
        ended: "Heidi Max ist am {date} abgelaufen.",
      },
    },
    keyLink: "Schlüssel verbinden",
    joinTitle: "Erstelle dein Konto, um den Heidi Pass zu holen",
    joinLead: "Ein Konto, kein echter Name nötig. Danach kommst du direkt hierher zum Bezahlen zurück.",
    starting: "Zahlung wird vorbereitet …",
    toChat: "Zum Chat",
    welcome: "Dein Heidi Pass ist aktiv bis {date}. Willkommen.",
    dismiss: "Schliessen",
    checkoutChf: "Das sind CHF {price}.",
  },

  pass: {
    title: "Heidi bezahlen",
    lead: "Du bezahlst Heidi in Bitcoin, direkt auf OrangeCat. Das Geld geht von deinem Wallet an Heidi; OrangeCat hält es nie.",
    button: "Auf OrangeCat in Bitcoin bezahlen",
    howTitle: "So geht es",
    how: "Der Knopf öffnet Heidis öffentliche Seite bei OrangeCat. Dort erstellst du eine Bitcoin-Zahlungsanfrage und bezahlst sie mit deinem eigenen Wallet. Ein Konto brauchst du dafür nicht.",
    auto: {
      title: "Pass",
      lead: "Ein Pass ist eine Zahlung für eine feste Anzahl Tage. Er gibt dir ein eigenes Tageskontingent im Chat und mehr Platz zum Diktieren.",
      leadVoice: "Dazu gehört Heidis Vorlesestimme, wo es sie gibt.",
      leadSame: "Alles andere bleibt gleich, mit oder ohne Pass.",
      howTitle: "So wird bezahlt",
      how: "Du zahlst in Bitcoin, direkt auf Heidis Konto bei OrangeCat. Eine Zahlung, eine feste Anzahl Tage. Nichts verlängert sich von selbst.",
      days: "{days} Tage",
      sats: "{sats} sats",
      buy: "Mit Bitcoin bezahlen",
      signIn: "Anmelden, um einen Pass zu kaufen",
      active: "Dein Pass läuft bis {date}.",
      extend: "Wer vorher noch einmal zahlt, hängt die Tage hinten an.",
      payee: "Heidi bei OrangeCat",
      payeeNote: "Eine Zahlung auf der Seite von OrangeCat unterstützt Heidi, startet aber keinen Pass: Nur die Rechnung hier ist mit deinem Konto verknüpft.",
      checkoutTitle: "{sats} sats bezahlen",
      scan: "Scanne den Code mit einem Bitcoin-Wallet, oder öffne ihn im Wallet auf diesem Gerät.",
      openWallet: "Im Wallet öffnen",
      copy: "Rechnung kopieren",
      copied: "Kopiert",
      waiting: "Wir warten auf die Zahlung …",
      paid: "Bezahlt. Dein Pass läuft bis {date}.",
      expired: "Diese Rechnung ist abgelaufen.",
      again: "Neue Rechnung holen",
      failed: "Die Rechnung konnte nicht erstellt werden.",
      back: "Zurück zum Pass",
      qrLabel: "QR-Code der Rechnung",
      off: "Automatische Pässe sind noch nicht eingeschaltet.",
      leadModel: "Heidi antwortet ausserdem mit einem stärkeren Sprachmodell, wann immer eines verfügbar ist.",
      codeTitle: "Code einlösen",
      codeLead: "Hast du von deinem Arbeitgeber, deiner Schule oder jemand anderem einen Pass-Code bekommen? Gib ihn hier ein.",
      codeLabel: "Pass-Code",
      codeRedeem: "Code einlösen",
      codeSignIn: "Anmelden, um einen Code einzulösen",
      codeRedeemed: "Eingelöst. Dein Pass läuft bis {date}.",
      codeUnknown: "Diesen Code kennen wir nicht. Prüf ihn und versuch es noch einmal.",
      codeUsed: "Dieser Code wurde schon eingelöst.",
      codeFailed: "Der Code konnte gerade nicht eingelöst werden. Versuch es gleich noch einmal.",
      codeTooMany: "Zu viele Versuche. Versuch es in ein paar Minuten wieder.",
      notSold: "Pässe gibt es hier noch nicht zu kaufen.",
      cardBuy: "In Franken bezahlen",
      cardHow: "Du bezahlst in Schweizer Franken auf einer Zahlungsseite von Stripe, mit den Zahlungsarten, die sie dir dort anbietet: Karte, und TWINT, wo es eingeschaltet ist. Eine Zahlung, eine feste Anzahl Tage. Nichts verlängert sich von selbst. Heidi sieht deine Kartendaten nie.",
      cardFailed: "Die Zahlung konnte nicht gestartet werden. Versuch es gleich noch einmal.",
      cardCheckoutTitle: "{price} bezahlen",
      cardPending: "Diese Zahlung ist noch nicht abgeschlossen. Wenn du gerade bezahlt hast, warte hier einen Moment.",
      cardContinue: "Weiter zur Zahlungsseite",
      cardExpired: "Diese Zahlungsseite ist abgelaufen.",
      cardAgain: "Neu beginnen",
      supportTitle: "Heidi unterstützen",
      orgNote: "Pässe für ein ganzes Team gibt es als Codes.",
    },
  },

  errors: {
    notFoundTitle: "Diese Seite gibt es nicht",
    notFoundBody: "Vielleicht ist der Link alt, vielleicht haben wir etwas verschoben.",
    backHome: "Zurück zum Start",
    failedTitle: "Das hat nicht geklappt",
    failedBody: "Diese Seite konnte gerade nicht geladen werden. Das liegt an uns. Versuch es noch einmal, oder geh zurück zum Start.",
    retry: "Noch einmal versuchen",
    loading: "Die Seite lädt",
  },
  /**
   * The grammar area. The FORMS live in the variety pack — `Ich bi gange` is
   * Zurich German whoever is reading — and the words that explain them live
   * here, keyed by the pack's topic id, because an explanation has to be
   * translated and a pack is English-source.
   *
   * A topic is small on purpose: one sentence of rule and the thing that
   * actually trips somebody who already reads German. The evidence this repo
   * cites is that these work as cues beside something you are about to meet
   * again, and fail as a lecture you sit through first.
   */
  /**
   * The dialect section. The INDEX explains what Swiss German is, which is
   * worth writing properly and is one page.
   *
   * The AREA pages carry no prose at all — an endonym, the cantons, a town,
   * the forms the gate knows and a source, all of it data. Eleven areas of
   * translated description would be seventy-seven blocks nobody can check, and
   * machine-translated linguistic claims are exactly how a reference page ends
   * up confidently wrong. Forms need no translation; the frame around them is
   * what is written here.
   */
  /**
   * The vocabulary page. The WORDS are in the variety pack — a form and its
   * German equivalent are not in any language — and only the frame is here:
   * a title, the note about which direction the page runs in, and a label per
   * group.
   */
  vocabulary: {
    /**
     * Two things a reader can now DO with a word, instead of only reading it.
     *
     * `askSay` is sent verbatim as a message and must contain `{word}` — see
     * `lib/i18n/fill.ts`, and the test that checks every locale kept it. The
     * placeholder sits mid-sentence because that is where it falls in most of
     * these languages, which is the whole reason a placeholder exists here.
     */
    askLabel: "Im Satz zeigen",
    wordPage: "Eigene Seite des Worts",
    wordTitle: "Was heisst «{word}»? Bedeutung und Beispiel",
    wordDescription: "«{word}» heisst «{meaning}». Mit Beispielsatz, Formen und den Situationen, in denen es gesagt wird.",
    allWords: "Alle {count} Wörter",
    askSay: "Zeig mir «{word}» in zwei kurzen Sätzen aus dem Alltag.",
    title: "Die wichtigsten Wörter",
    lead: "Die Wörter, an denen ein Satz hängen bleibt — geordnet danach, wie oft man sie hört und ob man sie vom Deutschen her erraten kann. Lern sie zehn auf einmal.",
    note: "Richtung: Mundart → Deutsch. Hier geht es ums Verstehen, nicht ums Schreiben — was du selbst schreiben solltest, steht bei den Mundarten.",
    groups: {
      function: "Kleine Wörter, grosse Wirkung",
      verbs: "Verben, die ständig vorkommen",
      everyday: "Alltag",
      greetings: "Begrüssung und Höflichkeit",
      helvetisms: "Wörter, die du schon zu kennen glaubst",
      slang: "Umgangssprache und Derbes",
    },
    register: { casual: "umgangssprachlich", rude: "derb" },
    registerNote: { casual: "Unter Freunden und im Team; in einem Brief wirkt es fehl am Platz.", rude: "Unter Freunden kann es herzlich sein; bei Fremden oder Vorgesetzten ist es eine Beleidigung. Zum Verstehen, nicht zum Nachsagen." },
    mistakenForLabel: "Nicht: {assumed}",
    /** The learner's own record of a word, on its page (`stats.ts`); only shown once it was asked. */
    history: {
      seen: { one: "{n} Mal gesehen", few: "{n} Mal gesehen", many: "{n} Mal gesehen", other: "{n} Mal gesehen" },
      right: { one: "{n} richtig", few: "{n} richtig", many: "{n} richtig", other: "{n} richtig" },
      typed: { one: "{n} Mal getippt", few: "{n} Mal getippt", many: "{n} Mal getippt", other: "{n} Mal getippt" },
      lastWrong: "zuletzt falsch: «{gave}»",
    },
    /**
     * Das Suchfeld, und warum eine Wortliste eines braucht.
     *
     * Achtundvierzig Wörter passen noch auf eine Seite; sobald es mehr werden,
     * ist Scrollen die einzige Navigation — und wer ein bestimmtes Wort sucht,
     * benutzt dann die Suchfunktion des Browsers und findet nur die eine
     * Schreibweise, die er geraten hat. Das Feld sucht Mundart UND Deutsch,
     * weil beide Richtungen vorkommen.
     */
    filterLabel: "Wörter filtern",
    filterPlaceholder: "Mundart oder Deutsch tippen …",
    noMatches: "Dazu passt kein Wort.",
    clearFilter: "Zurücksetzen",
    practiseGroup: "Üb diese Gruppe",
    nextTitle: "Als Nächstes",
    progress: "{known} von {total} Wörtern sitzen, {learning} lernst du gerade.",
    progressNone: "Noch kein Wort geübt. Diese zehn bringen am meisten:",
    allKnown: "Alle Wörter, die sich üben lassen, sitzen. Wiederhole ab und zu, damit es so bleibt.",
    learnNext: {"one": "Dieses Wort lernen", "few": "Diese {n} Wörter lernen", "many": "Diese {n} Wörter lernen", "other": "Diese {n} Wörter lernen"},
    learnNextHint: "Eine kurze Übung nur mit diesen Wörtern. Was du sicher weisst, wird hier als «sitzt» markiert, und die nächsten rücken nach.",
    reviewKept: "Gemerkte wiederholen ({count})",
    allTitle: "Alle {count} Wörter",
    orderNote: "Zuerst die, die man in den Situationen am häufigsten hört und vom Deutschen her nicht erraten kann.",
    groupLabel: "Art",
    statusLabel: "Stand",
    filterAll: "Alle",
    status: {"new": "Neu", "learning": "Am Lernen", "known": "Sitzt"},
    guessableTitle: "Diese verstehst du auch so",
    guessableNote: "Sie klingen fast wie auf Hochdeutsch, oder eine Lautregel wie k → ch führt dich hin. Lernen musst du diese kaum.",
    guessableShort: "Vom Deutschen her zu erraten.",
    sideLine: "Nebenbei auf {language}: «{word}»",
    known: {
      like: "Wie «{word}» ({language}).",
      unlike: "Achtung: «{word}» ({language}) bedeutet etwas anderes.",
      names: { fr: "Französisch", it: "Italienisch", en: "Englisch" },
    },
    showMore: "{count} weitere zeigen",
    heardIn: {"one": "In 1 Satz der Situationen:", "few": "In {n} Sätzen der Situationen:", "many": "In {n} Sätzen der Situationen:", "other": "In {n} Sätzen der Situationen:"},
    heardNowhere: "In den Situationen kommt es noch nicht vor.",
    moreScenes: "und {count} weitere",
    practiseWord: "Üb nur dieses Wort",
    wordsScope: "Wörter: {words}",
  },

  /**
   * Die Übungsseite.
   *
   * ZWEI ARTEN VON FRAGE, und die Wörter dafür dürfen nicht dieselben sein.
   * Bei einer objektiven Frage sagt die Seite «richtig» oder «nicht ganz» —
   * das darf sie, weil die Regel im Pack die Antwort festlegt. Bei einer
   * selbst bewerteten Frage fragt sie «Gewusst?», und das ist keine höfliche
   * Umschreibung: für Züridütsch gibt es keine amtliche Rechtschreibung, und
   * wer eine getippte Antwort bewertet, sagt irgendwann jemandem, er habe
   * falsch geschrieben, was gar nicht falsch war.
   *
   * KEIN PUNKTESTAND. Am Schluss stehen drei Zahlen, die stimmen — gefragt,
   * auf Anhieb, kommt nochmals. Keine Prozente, keine Serie, kein Level.
   */
  mailPrefs: {
    title: "Erinnerungen beenden",
    body: "Mit einem Tipp hören die Erinnerungen per E-Mail auf. Dein Konto und dein Fortschritt bleiben, wie sie sind.",
    button: "Nicht mehr erinnern",
    doneTitle: "Erledigt",
    doneBody: "Du bekommst keine Erinnerungen mehr per E-Mail. Wenn du es dir anders überlegst, schaltest du sie in den Einstellungen wieder ein.",
    invalid: "Dieser Link ist nicht gültig. Erinnerungen schaltest du in den Einstellungen aus.",
    settings: "Zu den Einstellungen",
  },

  sync: {
    title: "Fortschritt auf allen Geräten",
    body: "Mit Konto werden dein Übungsstand, deine Serie, deine gemerkten Wörter, deine Situationen und dein Profil bei uns gespeichert und zwischen deinen angemeldeten Geräten abgeglichen. Das ist die Voreinstellung. Ausgeschaltet bleibt alles nur in diesem Browser, und die Kopie dieses Geräts wird vom Server gelöscht.",
    signInFirst: "Melde dich an, um deinen Fortschritt auf allen Geräten zu haben.",
    turnOn: "Einschalten",
    turnOff: "Ausschalten",
    on: "Eingeschaltet — dieser Browser gleicht mit deinen anderen Geräten ab.",
    deleteAll: "Alles Abgeglichene löschen",
    deleted: "Gelöscht. Auf dem Server liegt nichts mehr von deinem Fortschritt.",
    failed: "Das hat nicht geklappt. Versuch es noch einmal.",
  },
  certificate: {
    title: "Nachweis",
    get: "Nachweis ausstellen",
    getting: "Wird geprüft …",
    view: "Nachweis ansehen",
    syncFirst: "Melde dich an und behalte deinen Fortschritt in den Einstellungen nicht nur auf diesem Gerät. Der Nachweis wird auf dem Server aus dem mit deinem Konto gespeicherten Fortschritt ausgestellt, nicht aus diesem Browser.",
    notYet: "Auf dem Server sind erst {held} von {total} Sätzen sicher — der Abgleich holt gleich auf. Versuch es in einer Minute noch einmal.",
    failed: "Das hat nicht geklappt. Versuch es noch einmal.",
    holder: "Wer diesen Nachweis hält,",
    statement: "hat in der Situation «{scene}» jeden der {total} Sätze, die Heidi dazu abfragt, wiederholt richtig verstanden.",
    measured: "{held} von {total} Sätzen sicher, {stuck} davon nach einer Pause erneut.",
    issued: "Ausgestellt am {date}",
    idLabel: "Nachweis-Nr.",
    method: "So prüft Heidi",
    scope: "Ein Nachweis über Hörverstehen in einer Situation — kein Sprachdiplom.",
    nameLabel: "Name für den Ausdruck (wird nicht gespeichert)",
    print: "Drucken",
    notFound: "Diesen Nachweis gibt es nicht.",
  },
  team: {
    title: "Team",
    lead: "Wähle, woran dein Team arbeitet. Die Mitglieder entscheiden selbst, ob sie dir zeigen, wie weit sie in diesen Situationen sind — nie, welche Sätze oder was sie falsch gemacht haben.",
    focusLabel: "Schwerpunkt",
    none: "Kein Team — eine Lerngruppe",
    overviewEmpty: "Noch niemand im Team zeigt dir den Stand. Jedes Mitglied kann das auf der Gruppenseite einschalten.",
    private: "zeigt den Stand nicht",
    noSync: "teilt, behält den Fortschritt aber nur auf diesem Gerät — noch nichts zu sehen",
    ready: "{n} von {total} Situationen sicher",
    certificates: "Nachweise: {n}",
    new: "neu",
    met: "angefangen",
    steady: "meistens",
    sure: "sicher",
    shareTitle: "Dein Stand im Team",
    shareBody: "Zeigt {name}, wie weit du in den Situationen des Teams bist — nie, welche Sätze oder was du falsch gemacht hast. Dafür muss dein Fortschritt mit deinem Konto gespeichert sein, also in den Einstellungen nicht auf «Nur auf diesem Gerät behalten» stehen.",
    shareOn: "Mit {name} teilen",
    shareOff: "Nicht mehr teilen",
    sharing: "Du teilst deinen Stand.",
    failed: "Das hat nicht geklappt. Versuch es noch einmal.",
  },
  streak: {
    today: "Heute",
    start: "Heute anfangen — ein paar Fragen genügen.",
    doneToday: "Heute schon geübt.",
    weekReached: "Wochenziel erreicht.",
    freezes: "Ein verpasster Tag wird automatisch überbrückt ({n} übrig).",
    practise: "Üben",
    nothingDue: "Heute ist nichts fällig. Üb, worauf du Lust hast — oder frag Heidi.",
    dueWords: {"one": "1 Wort ist zum Wiederholen fällig.", "few": "{n} Wörter sind zum Wiederholen fällig.", "many": "{n} Wörter sind zum Wiederholen fällig.", "other": "{n} Wörter sind zum Wiederholen fällig."},
    days: {"one": "{n} Tag in Folge", "few": "{n} Tage in Folge", "many": "{n} Tage in Folge", "other": "{n} Tage in Folge"},
    best: {"one": "Bestwert: {n} Tag", "few": "Bestwert: {n} Tage", "many": "Bestwert: {n} Tage", "other": "Bestwert: {n} Tage"},
    goalDays: {"one": "{n} Tag pro Woche", "few": "{n} Tage pro Woche", "many": "{n} Tage pro Woche", "other": "{n} Tage pro Woche"},
    week: {"one": "Diese Woche: {n} von {goal} Tag", "few": "Diese Woche: {n} von {goal} Tagen", "many": "Diese Woche: {n} von {goal} Tagen", "other": "Diese Woche: {n} von {goal} Tagen"},
  },
  /**
   * Das Aufwärmen: acht Sätze, die sich dem Tempo anpassen. Ohne Note und ohne
   * Niveau — siehe `lib/domain/warmup/run.ts`.
   */
  warmup: {
    title: "Wie viel Züridütsch verstehst du schon?",
    lead: "Acht Sätze, wie man sie in Zürich hört. Keine Note, kein Niveau — danach weisst du, wo sich der Anfang für dich lohnt.",
    facts: "8 Sätze · 2 Minuten · ohne Konto",
    start: "Los geht\u2019s",
    progress: "Satz {n} von {total}",
    bonus: "Noch ein leichter zum Schluss",
    resultTitle: "So klingt Zürich für dich",
    followedTitle: "Das verstehst du schon",
    followedNone: "Noch klingt alles fremd? Das ist am Anfang ganz normal — genau dafür ist Heidi da.",
    betweenTheLines: "Und du hörst sogar, was zwischen den Zeilen gemeint ist.",
    startTitle: "Hier lohnt sich der Anfang",
    startScene: "Sieh dir die Situation an",
    startPractice: "Üb sie gleich",
    noMissTitle: "Kein einziger Satz hat dich erwischt.",
    noMissBody: "Dann los mit den Übungen — dort warten die Sätze, die dir noch fehlen.",
    practiceAll: "Üben",
    again: "Nochmals, mit anderen Sätzen",
    dialectTitle: "Du verstehst schon richtig viel.",
    dialectBody: "Möchtest du die Seite gleich auf Schwiizerdütsch lesen? Zurückwechseln geht jederzeit.",
    dialectYes: "Ja, auf Schwiizerdütsch",
    dialectNo: "Lieber nicht",
    inviteTitle: "Wie viel verstehst du schon?",
    inviteBody: "Acht Sätze, zwei Minuten, keine Note.",
    inviteCta: "Probier es aus",
    inviteResult: "Sieh dir dein Ergebnis an",
    metaDescription: "Acht Zürcher Sätze, zwei Minuten: Finde heraus, was du schon verstehst und wo sich der Anfang lohnt. Ohne Note, ohne Konto.",
  },

  /** Eine Übung oder ein Gespräch im Vollbild auf dem Handy — siehe `focus-surface.tsx`. */
  focus: {
    minimize: "Verkleinern",
    expand: "Im Vollbild weiter",
  },

  /** Der Übungsbildschirm — siehe `session/frame.tsx`. */
  session: {
    close: "Übung schliessen",
    finish: "Fertig",
    resume: "Weitermachen — Frage {n} von {total}",
    adjust: "Anpassen",
    adjustTitle: "Was und wie du übst",
    moveOn: {
      title: "Von selbst weiter",
      hint: "Nach einer richtigen Antwort kommt die nächste Frage von selbst, sobald du gelesen hast. Ein Antippen der Antwort hält sie an.",
      on: "An",
      off: "Aus",
    },
    what: "Worüber",
    everything: "Alles gemischt",
    challenge: "Fordere jemanden heraus",
  },

  progressBy: {
    title: "Was sitzt",
    lead: "Deine Antworten, nach dem, was geprüft wurde — und danach, wie weit das Züridütsch vom Deutschen weg ist.",
    bySkill: "Was geprüft wurde",
    byLevel: "Wie weit vom Deutschen",
    skills: {"understand": "Verstehen", "words": "Wörter", "sounds": "Lautregeln", "forms": "Verbformen", "articles": "Artikel", "produce": "Selber sagen"},
    levels: {"1": "Wie im Deutschen", "2": "Mit einer Lautregel", "3": "Ganz anders"},
    counts: "{right} richtig · {missed} daneben",
    holds: "sitzt",
    building: "im Aufbau",
    frontier: "Du übst gerade: {level}",
    // The same three steps for a course entered from nothing (`entry: "zero"`),
    // where a step is a declared CEFR band and not a distance from German.
    levelsFromZero: {"1": "Erste Wörter (A1)", "2": "Einfache Sätze (A2)", "3": "Im Alltag (ab B1)"},
  },
  mySituations: {
    welcome: "Willkommen zurück",
    welcomeLead: "Dein Fortschritt liegt in diesem Browser — mit einem Konto auf all deinen Geräten.",
    keep: "Erstell ein Konto",
    title: "Wofür brauchst du Schweizerdeutsch?",
    lead: "Wähle die Situationen, in denen du wirklich stehst. Heidi übt dann zuerst genau diese — nicht irgendwelche Sätze.",
    picked: "{n} gewählt",
    chosenTitle: "Deine Situationen",
    chosenLead: "Jede Übung kommt zuerst aus diesen.",
    cont: "Üben",
    change: "Ändern",
    done: "Fertig",
  },
  /**
   * Das Profil: wofür jemand lernt und wie — `lib/domain/profile/`. Dazu die
   * beiden Antworten auf «Wo stehe ich?» und «Nutze ich Heidi gut?» im Bereich.
   * Keine Note und kein Niveau über die Person (HEIDI.md §8).
   */
  profile: {
    title: "Dein Profil",
    setupTitle: "Dein Profil einrichten",
    progress: "Frage {n} von {total}",
    next: "Weiter",
    skip: "Überspringen",
    back: "Zurück",
    done: "Fertig",
    open: "Einrichten",
    resume: "Weiter einrichten",
    cardLead: "Sag Heidi in zwei Minuten, wofür du lernst. Dann passen die Übungen zu dir.",
    notSet: "Noch offen",
    rows: {
      hears: "Dein Züridütsch",
      about: "Am Stammtisch",
      reason: "Wofür",
      bridge: "Dein Deutsch",
      explain: "Bedeutungen auf",
      side: "Nebenbei",
      rude: "Derbe Wörter",
      chat: "Im Chat",
      known: "Weitere Sprachen",
      rhythm: "Rhythmus",
      reminders: "Erinnerungen",
      situations: "Situationen",
      interests: "Interessen",
      difficulty: "Schwierigkeit",
      warmup: "Einstieg",
      language: "Deine Sprache",
    },
    hears: {
      question: "Wie viel Züridütsch verstehst du schon?",
      help: "Niemand bewertet das. Deine Lesetexte werden danach ausgesucht.",
      options: {
        little: { title: "Kaum ein Wort", hint: "Es klingt noch wie ein einziges langes Wort" },
        some: { title: "Bruchstücke", hint: "Ich verstehe das Thema, nicht die Einzelheiten" },
        most: { title: "Das meiste", hint: "Mir fehlen die letzten Wörter und das Tempo" },
      },
    },
    about: {
      question: "Und am Stammtisch?",
      help: "Am Stammtisch reden Lernende miteinander. Beides ist freiwillig.",
      name: "Vorname oder Spitzname",
      namePlaceholder: "z. B. Sam",
      nameHelp: "Nur das wird gezeigt, nie deine E-Mail oder ein Foto.",
      meet: "Leute vorschlagen, die mögen, was ich mag",
      meetHelp: "Aus: Niemand sieht deine Interessen. Ein: Heidi darf dir Tische und Leute mit deinen Interessen und deinem Niveau vorschlagen, und dich ihnen.",
      meetOn: "Ein: Leute mit deinen Interessen sehen deinen Namen und was ihr teilt. Du kannst das jederzeit ausschalten, dann ist es gelöscht.",
      finish: "Fertig",
      off: "Nicht gezeigt",
      shownAs: "Gezeigt als {name}",
      shownAnon: "Gezeigt ohne Namen",
    },
    rude: {
      question: "Sollen auch derbe Wörter vorkommen?",
      help: "Heidi fragt das, um dein Lernen auf dich zuzuschneiden. Slang lernst du, damit du ihn verstehst. Wörter, die bei Fremden eine Beleidigung sind («Tubel», «huere»), zeigt und fragt Heidi nur, wenn du das hier einschaltest.",
      off: "Ausgeblendet",
      on: "Eingeblendet",
      yes: "Ja, zeigen",
      no: "Nein",
    },
    side: {
      question: "Möchtest du nebenbei eine weitere Sprache mitnehmen?",
      help: "Das fragt Heidi, um dein Lernen auf dich zuzuschneiden. Wählst du eine Sprache, zeigt Heidi dir nach einer Antwort ihr Wort als zusätzliche Zeile, aber erst bei Wörtern, die bei dir schon sitzen. Vorher würde ein zweites neues Wort nur ablenken.",
      none: "Keine",
    },
    chat: {
      question: "Soll Heidi im Chat dein Profil kennen?",
      help: "Damit die Antworten zu dir passen: Mit «Ja» gehen mit jeder Nachricht ein paar Zeilen aus deinem Profil an das Sprachmodell, das antwortet: wofür du lernst, deine Situationen und wie gut dein Deutsch ist. Sonst nichts, und nichts aus deinem Übungsverlauf. Mit «Nein» weiss der Chat nichts über dich.",
      on: "Kennt dein Profil",
      off: "Kennt dich nicht",
      yes: "Ja, Antworten auf mich zuschneiden",
      no: "Nein",
    },
    explain: {
      question: "In welcher Sprache soll Heidi Bedeutungen zeigen?",
      help: "Das ist unabhängig von der Sprache der Seite und dient dazu, dein Lernen auf dich zuzuschneiden. Mit «Wie die Seite» folgen die Bedeutungen der Sprache, in der du Heidi liest. Ob Deutsch daneben stehen bleibt, entscheidet die Zeile «Dein Deutsch».",
      auto: "Wie die Seite",
    },
    known: {
      question: "Welche Sprachen kannst du sonst noch?",
      help: "Das fragt Heidi, um dein Lernen auf dich zuzuschneiden: Ein Wort, das du aus einer dieser Sprachen kennst, gilt für dich als leicht, und Heidi nennt dir das Wort, das du schon hast. Wo eine Sprache in die Irre führt, warnt sie dich. Wähle keine, eine oder mehrere. Ohne Auswahl bleibt alles, wie es ist.",
      none: "Keine",
    },
    reason: {
      question: "Wofür lernst du?",
      help: "Wähl alles, was auf dich zutrifft. Danach zeigt dir Heidi nur die Situationen dazu, und deine Übungen kommen aus ihnen. Ändern kannst du das jederzeit.",
      options: {
        work: { title: "Für die Arbeit", hint: "Büro, Pause, Apéro" },
        care: { title: "Für die Arbeit in Pflege und Spital", hint: "Übergabe, Schmerz, Notaufnahme, Austritt" },
        family: { title: "Für Familie und Freunde", hint: "Schule, Nachbarn, Einladungen" },
        everyday: { title: "Für den Alltag", hint: "Einkaufen, Tram, Arzt, Restaurant" },
        moving: { title: "Ich bin neu hier", hint: "Gemeinde, Waschküche, Nachbarn" },
      },
    },
    rhythm: {
      question: "An wie vielen Tagen pro Woche möchtest du üben?",
      help: "Ein paar Minuten pro Tag genügen. Drei Tage sind ein guter Anfang.",
    },
    reminders: {
      question: "Soll Heidi dich erinnern?",
      help: "Abends eine kurze Mail, nur wenn du hinter deinem eigenen Wochenziel bist und Wiederholungen warten. Höchstens alle zwei Tage.",
      yes: "Ja, per E-Mail",
      no: "Nein, danke",
      on: "Per E-Mail",
      off: "Aus",
      needsSync: "Erinnerungen gehen nur, wenn dein Fortschritt mit deinem Konto gespeichert ist: Nur dann weiss der Server, was fällig ist.",
      failed: "Das hat nicht geklappt. Versuch es noch einmal.",
    },
    situations: {
      question: "In welchen Situationen genau?",
      all: "Alle",
      more: "Weitere Situationen",
      picked: { one: "{n} gewählt", few: "{n} gewählt", many: "{n} gewählt", other: "{n} gewählt" },
    },
    interests: {
      question: "Was interessiert dich?",
      help: "Heidi zeigt dir dann zuerst Sendungen und Kanäle, die du ohnehin gern hören würdest, die Wörter des Kurses zu diesen Themen und, wenn du willst, kurze Texte dazu. Wähl, so viele du willst.",
      options: {
        politics: "Politik und Nachrichten",
        sport: "Sport",
        everyday: "Alltag und Leben",
        comedy: "Humor",
        culture: "Kultur und Musik",
        film: "Filme, Serien und Reportagen",
        science: "Wissen und Technik",
        language: "Sprache und Mundart",
        kids: "Für Kinder",
        food: "Essen und Kochen",
        family: "Familie",
        work: "Arbeit",
        nature: "Natur und Wetter",
        games: "Games und Anime",
      },
    },
    warmup: {
      question: "Wie viel verstehst du schon?",
      help: "Acht Sätze, zwei Minuten, keine Note. Danach weiss Heidi, wo sich der Anfang für dich lohnt.",
      start: "Wärm dich auf",
      again: "Wärm dich nochmals auf",
      startAt: "Bei «{scene}»",
      noMiss: "Aufwärmen gemacht",
      result: "Dein Aufwärmen sagt: Bei «{scene}» lohnt sich der Anfang.",
      resultNoMiss: "Dein Aufwärmen ist gemacht. Kein Satz hat dich erwischt.",
    },
    language: {
      question: "In welcher Sprache soll Heidi erklären?",
    },
    coach: {
      title: "Heidis Rückblick",
      offer: "Soll Heidi sich ansehen, wie es bei dir läuft, und dir sagen, worauf es sich jetzt zu üben lohnt?",
      sent: "Dazu gehen Zahlen aus deinen Übungen an ein Sprachmodell: wie oft welches Thema gefragt und verfehlt wurde. Keine Sätze, nichts, was du geschrieben hast. Mit Heidi Max einmal pro Woche, sonst einmal in 30 Tagen.",
      start: "Rückblick machen",
      working: "Heidi schaut es sich an …",
      notYet: "Nach etwa dreissig Antworten kann Heidi dir hier sagen, worauf es sich zu üben lohnt.",
      nothing: "Im Moment fällt nichts auf: Kein Thema geht dir öfter daneben als die anderen.",
      next: "Nächster Rückblick ab {date}.",
      weakTopic: "Am öftesten daneben ging dieses Thema, {missed} von {asked} Antworten: {topic}.",
      weakScene: "Am öftesten daneben ging die Situation «{scene}»: {missed} von {asked} Antworten.",
      tooHard: "Viele Fragen gingen daneben. Eine Stufe leichter hilft, bis mehr sitzt.",
      tooEasy: "Fast alles sitzt. Eine Stufe schwieriger bringt dich weiter.",
      drillTopic: "Gezielt üben: {topic}",
      drillScene: "«{scene}» nochmals üben",
      easier: "Eine Stufe leichter",
      harder: "Eine Stufe schwieriger",
      applied: "Eingestellt",
    },
    summary: {
      title: "Alles bereit!",
      titleNamed: "Alles bereit, {name}!",
      unlocked: "Das haben deine Antworten gerade freigeschaltet:",
      feed: "Dein Lesestoff",
      feedLine: "Kurze Texte auf Züridütsch über {topics}, auf deinem Niveau, mit Fragen.",
      feedNone: "Kurze Texte auf Züridütsch auf deinem Niveau, mit Fragen. Wähl Interessen, dann passen sie zu dir.",
      people: "Leute am Stammtisch",
      peopleOn: "Heidi schlägt dir Tische und Leute mit deinen Interessen vor.",
      peopleOff: "Schalte unter «Antworten ansehen und ändern» die Vorschläge ein, dann triffst du Leute, die mögen, was du magst.",
      change: "Antworten ansehen und ändern",
      lead: "Alles davon kannst du in deinem Bereich ändern.",
      start: "Mit «{scene}» anfangen",
      startAll: "Starte die erste Runde",
      account: "Mit einem Konto bleibt das auf jedem Gerät.",
    },
    sync: {
      signIn: "Mit einem Konto werden dein Fortschritt und dein Profil bei uns gespeichert, damit sie auf jedem Gerät da sind. In deinem Bereich kannst du mit einem Tipp alles nur auf diesem Gerät behalten.",
      withAccount: "Dein Fortschritt und dein Profil werden mit deinem Konto gespeichert, damit sie auf jedem Gerät da sind: Übungsstand, Serie, gemerkte Wörter, Situationen und Profil. «Nur auf diesem Gerät behalten» löscht die Kopie auf unserem Server; dann hat nur noch dieses Gerät sie.",
      ask: "Sollen dein Fortschritt und dein Profil mit deinem Konto gespeichert werden, damit sie auf jedem Gerät da sind? Das sind Übungsstand, Serie, gemerkte Wörter, Situationen und Profil. «Nur auf diesem Gerät behalten» löscht die Kopie auf unserem Server; dann hat nur noch dieses Gerät sie.",
      keepHere: "Nur auf diesem Gerät behalten",
      ok: "In Ordnung",
      stored: "Gespeichert mit deinem Konto, auf jedem Gerät.",
      onlyHere: "Gespeichert nur auf diesem Gerät.",
      turnOn: "Mit dem Konto speichern",
      signedOut: "Gespeichert nur in diesem Browser.",
      account: "Erstell ein Konto",
      failed: "Das hat nicht geklappt. Versuch es noch einmal.",
      synced: "Zuletzt abgeglichen um {time}.",
      syncFailed: "Der Abgleich hat gerade nicht geklappt. Dein Fortschritt ist auf diesem Gerät sicher, und Heidi versucht es von selbst wieder.",
      syncSignedOut: "Du bist in diesem Browser nicht mehr angemeldet. Bis du dich wieder anmeldest, bleibt neuer Fortschritt nur hier.",
      tryAgain: "Jetzt abgleichen",
      signInAgain: "Wieder anmelden",
    },
    map: {
      title: "Wo stehe ich?",
      empty: "Noch nichts angefangen. Nach deiner ersten Runde siehst du hier, wo du stehst.",
      situations: "{started} von {total} Situationen angefangen",
      words: { one: "{n} Wort geübt", few: "{n} Wörter geübt", many: "{n} Wörter geübt", other: "{n} Wörter geübt" },
      grammar: { one: "{n} Grammatikthema geübt", few: "{n} Grammatikthemen geübt", many: "{n} Grammatikthemen geübt", other: "{n} Grammatikthemen geübt" },
      listening: { one: "{n} Hörlektion gemacht", few: "{n} Hörlektionen gemacht", many: "{n} Hörlektionen gemacht", other: "{n} Hörlektionen gemacht" },
      listeningBegun: { one: "{n} Hörlektion angefangen", few: "{n} Hörlektionen angefangen", many: "{n} Hörlektionen angefangen", other: "{n} Hörlektionen angefangen" },
      speaking: { one: "{n} Sprechaufnahme", few: "{n} Sprechaufnahmen", many: "{n} Sprechaufnahmen", other: "{n} Sprechaufnahmen" },
      holding: { one: "{n} sitzt", few: "{n} sitzen", many: "{n} sitzen", other: "{n} sitzen" },
    },
    usage: {
      title: "Nutze ich Heidi gut?",
      weeks: "Die letzten vier Wochen und diese, an deinem eigenen Ziel gemessen",
      thisWeek: "Diese Woche",
      week: "{days} von {goal}",
      best: { one: "Bestwert: {n} Tag in Folge", few: "Bestwert: {n} Tage in Folge", many: "Bestwert: {n} Tage in Folge", other: "Bestwert: {n} Tage in Folge" },
      goalChanged: { one: "Dein Wochenziel ist jetzt {n} Tag.", few: "Dein Wochenziel ist jetzt {n} Tage.", many: "Dein Wochenziel ist jetzt {n} Tage.", other: "Dein Wochenziel ist jetzt {n} Tage." },
      pauseDays: { one: "{n} Tag Pause.", few: "{n} Tage Pause.", many: "{n} Tage Pause.", other: "{n} Tage Pause." },
      waiting: { one: "{n} Wiederholung wartet auf dich.", few: "{n} Wiederholungen warten auf dich.", many: "{n} Wiederholungen warten auf dich.", other: "{n} Wiederholungen warten auf dich." },
      observations: {
        new: "Noch gibt es nichts zu sagen. Nach deiner ersten Runde steht hier, wie es läuft.",
        pause: "Fang klein an: Eine Runde genügt.",
        piling: "Nimm zuerst diese, dann Neues.",
        goalHigh: "Dein Wochenziel war drei Wochen lang höher als dein Alltag. Ein Ziel, das du erreichst, hilft mehr.",
        listenFirst: "In diesem Kurs kommt das Zuhören zuerst, und eine Hörlektion hast du noch nicht ausprobiert.",
        wordsOnly: "Bisher übst du einzelne Wörter. In einer Situation hörst du sie in ganzen Sätzen.",
        situationsOnly: "Bisher übst du nur Situationen. Eine Hörlektion bringt echte Stimmen dazu.",
        speakNever: "Du verstehst schon einiges. Probier eine Sprechaufgabe: Niemand hört zu, und nichts wird benotet.",
        goalLow: "Du übst seit drei Wochen öfter, als du dir vorgenommen hast.",
        fine: "Das läuft gut: Du bist in deinem Rhythmus, und nichts stapelt sich.",
      },
      actions: {
        review: "Wiederhol jetzt",
        round: "Üb eine Runde",
        scene: "Neu: «{scene}»",
        situations: "Wähl eine Situation",
        listen: "Öffne eine Hörlektion",
        speak: "Probier das Sprechen aus",
        lower: { one: "Ziel auf {n} Tag pro Woche senken", few: "Ziel auf {n} Tage pro Woche senken", many: "Ziel auf {n} Tage pro Woche senken", other: "Ziel auf {n} Tage pro Woche senken" },
        raise: { one: "Ziel auf {n} Tag pro Woche erhöhen", few: "Ziel auf {n} Tage pro Woche erhöhen", many: "Ziel auf {n} Tage pro Woche erhöhen", other: "Ziel auf {n} Tage pro Woche erhöhen" },
      },
    },
  },
  practice: {
    builder: {
      title: "Was willst du üben?",
      lead: "Nur die Wörter, ein Grammatikthema, eine Situation oder einen ganzen Bereich: eine kurze Runde oder bis es sitzt.",
      what: "Was",
      which: "Welches",
      how: "Wie",
      kinds: {
        all: "Alles",
        words: "Wörter",
        grammar: "Formen und Grammatik",
        scene: "Eine Situation",
        module: "Ein Bereich",
        weak: "Meine Schwachstellen",
      },
      allWords: "Alle Wörter",
      allGrammar: "Alle Formen und Grammatik",
      search: "Suchen",
      searchPlaceholder: "Tippe, um die Liste zu filtern",
      noMatch: "Nichts gefunden.",
      showAll: "Alle {n} zeigen",
      states: {
        none: "Noch nicht begonnen",
        some: "Angefangen",
        strong: "Sitzt",
      },
      modes: {
        round: "Kurze Runde (8)",
        nail: "Bis es sitzt",
        test: "Test",
      },
      modeHints: {
        round: "Acht Fragen, gemischt.",
        nail: "Jede Frage, bis du sie zweimal nacheinander richtig hast.",
        test: "Zwanzig Fragen, ausgewertet am Schluss.",
      },
      hardFirst: "Die schwersten zuerst",
      start: "Los",
      weakNone: "Du hast noch nichts falsch beantwortet. Übe zuerst, dann findest du hier, was noch nicht sitzt.",
      weakCount: "{n} Wörter und Sätze, die du falsch beantwortet hast",
      cardOpen: "Auswählen",
    },
    nail: {
      progress: "{n} von {total} sitzen",
      nailed: "sitzen",
      rule: "Jede Frage, bis du sie zweimal nacheinander richtig hast. Du kannst jederzeit aufhören und später weitermachen.",
      capped: "Die {n} schwersten von {total}, die noch nicht sitzen. Der Rest kommt in der nächsten Runde.",
      doneTitle: "{n} von {total} sitzen",
      answers: "{answers} Antworten · auf Anhieb gesessen: {straight}",
      hardest: "Am häufigsten verfehlt",
      again: "Nächste Runde",
      entry: "Üb, bis es sitzt",
    },
    title: "Übungen",
    lead: "Ein kurzer Satz Fragen, in ein paar Minuten. Aus den Regeln, die Heidi selbst anwendet, aus den Sätzen, die wirklich gesagt werden — und aus den Wörtern, die du behalten hast.",
    note: "Was du gemerkt hast, bleibt in deinem Browser, solange du abgemeldet bist. Mit einem Konto wird es mit dem Konto gespeichert, ausser du entscheidest dich in den Einstellungen, es nur auf diesem Gerät zu behalten. Für die Fragen aus dem Wortschatz brauchst du kein Konto.",
    start: "Üben",
    startFocus: "Aus deinen gewählten Situationen.",
    startAll: "Aus allem: Situationen, Grammatik und Wortschatz.",
    restart: "Nochmals",
    progress: "Frage {n} von {total}",
    repeats: {"one": "+{n} Wiederholung", "few": "+{n} Wiederholungen", "many": "+{n} Wiederholungen", "other": "+{n} Wiederholungen"},
    secondTry: "Zweiter Anlauf",
    revealHint: "Sag die Antwort laut oder im Kopf — dann auflösen.",
    skip: "Überspringen",
    show: "Auflösen",
    knew: "Hatte ich",
    missed: "Noch nicht",
    next: "Weiter",
    cheers: ["Richtig!", "Genau.", "Sitzt.", "Perfekt.", "Stark."],
    /** The beat after a right answer, and the control that stops it (`exercises/chrome.tsx`). */
    moveOn: {
      hold: "Anhalten",
      held: "Angehalten",
      holdLabel: "Nicht von selbst weiter",
    },
    /** A typed question answered with tiles or a field (`exercises/translate.tsx`). */
    answerHow: {
      label: "So antworten",
      tap: "Zusammensetzen",
      type: "Schreiben",
    },
    inARow: {"one": "{n} in Folge", "few": "{n} in Folge", "many": "{n} in Folge", "other": "{n} in Folge"},
    buildCheck: "Prüfen",
    buildClear: "Neu anfangen",
    buildSaid: "So sagt man es hier:",
    verifyYes: "Stimmt",
    verifyNo: "Stimmt nicht",
    verifyMeans: "Es heisst: {meaning}",
    spotWhy: "«{wrong}» ist Hochdeutsch. Auf Züridütsch: «{right}».",
    explain: {
      show: "Erklärung",
      ruleTitle: "Die Regel",
      watchTitle: "Wo es hakt",
      contextTitle: "Im Gespräch",
      wordTitle: "Das Wort",
      saidInTitle: "Auch gesagt in",
      askTitle: "Weiter mit Heidi",
      moreOnTopic: "Mehr zu diesem Thema",
      practiseTopic: "Üb genau das",
      openScene: "Ganze Situation",
      practiseScene: "Üb diese Situation",
      practiseWord: "Üb dieses Wort",
      formDiffers: "Anders als bei Heidi: ",
      houseForm: "«{form}» versteht man auch — hier sagt man «{suggest}».",
      alsoInPack: "Bei Heidi steht zusätzlich: {words}",
      lessonTitle: "Warum",
      listenTitle: "Achte auf",
      alsoSame: "Gleich in anderen Sätzen",
      alsoOther: "Anders gemeint",
    },
    right: "Richtig",
    wrong: "Nicht ganz",
    ask: {
      build: "Satz bauen",
      verify: "Stimmt das?",
      pairTarget: "Welches davon ist Züridütsch?",
      pairBridge: "Welches davon schreibt man in der Schweiz?",
      article: "Welcher Artikel gehört dazu?",
      form: "Welche Form passt?",
      cloze: "Welches Wort fehlt?",
      recall: "Was heisst das?",
      match: "Was gehört zusammen?",
      auxiliary: "Welches Hilfsverb?",
      gaptext: "Welche Wörter fehlen?",
      pick: "Welches Wort passt hier?",
      translate: "Wie sagt man das auf Züridütsch?",
      card: "Weisst du das noch?",
      cardNew: "Ein neues Wort. Kennst du es schon?",
      reply: "Was passt als Antwort?",
      gist: "Was ist gemeint?",
      transform: "Welcher Satz sagt genau das?",
      clock: "Welche Zahl ist das?",
      meaning: "Was heisst das Wort hier?",
      meaningAlone: "Was heisst dieses Wort?",
      meaningFromGerman: "Welches Wort sagt man dafür auf Züridütsch?",
      spot: "Welches Wort ist nicht Züridütsch?",
    },
    /**
     * Ein Satz pro Lernpunkt der Vorlagen-Fragen (`LESSON_IDS` in
     * lib/domain/practice/types.ts). `{word}`, `{means}` und `{trap}` kommen
     * aus dem Pack. Ein neuer Schlüssel hier verlangt ihn in allen sieben
     * Wörterbüchern — der Typprüfer nennt jedes, das fehlt.
     */
    lessons: {
      "false-friend": "«{word}» sieht aus wie ein Wort, das du kennst — aber es heisst nicht «{trap}», sondern «{means}». Genau solche Wörter versteht man falsch, ohne es zu merken.",
      "word": "«{word}» heisst «{means}».",
      "word-close": "«{word}» ist «{means}», fast wie im Deutschen: nur ein Laut oder die Endung ist anders. Hör auf das deutsche Wort dahinter, dann verstehst du solche Wörter im Gespräch.",
      "word-rule": "«{word}» ist «{means}» nach einer Lautregel: {rule}, wie bei {example}. Wer die Regel kennt, versteht viele Wörter auf einmal.",
      "clock-half": "«halbi drüü» ist halb drei: die halbe Stunde VOR der genannten Stunde, also 2:30 — nicht halb nach drei wie im Englischen. Die Stundenzahl bekommt oft ein -i: vieri, achti, zwölfi.",
      "clock-quarter": "Bei der Uhrzeit heisst «ab» «nach»: Viertel ab drüü ist 3:15. «vor» bleibt «vor»: Viertel vor drüü ist 2:45.",
      "price": "Erst die Franken, dann die Rappen, ohne «und» dazwischen: drüü Franke zwänzg ist 3.20. Die Zehner enden auf -zg: zwänzg, drissg, vierzg, füfzg.",
      "either-or": "Eine Frage mit «oder» will eine der beiden Möglichkeiten zurück — nicht Ja oder Nein.",
      "yes-no": "Steht das Verb vorn (Händ Sie …? Sind Sie …? Bruuched Sie …?), ist es eine Ja-Nein-Frage. Die passende Antwort beginnt mit Ja oder Nei — oder gibt genau das, wonach gefragt ist.",
      "offer": "«Wänd Sie …?» heisst «Möchten Sie …?», «Dörf s no öppis si?» heisst «Darf es noch etwas sein?» — ein Angebot. Man nimmt es an oder lehnt ab, mit einem merci.",
      "request": "«Chönd Sie …?» und «Chasch du …?» sind der Form nach Fragen und gemeint als Bitten. Die Antwort ist eine Zusage oder eine Absage, keine Auskunft.",
      "question-word": "Das Fragewort entscheidet: Wie (wie), Wie lang (wie lange), Wänn (wann), Wo (wo), Was (was), Wer (wer), Weli (welche). Hör zuerst darauf — die Antwort muss genau diese Lücke füllen.",
      "past": "Züridütsch hat kein Präteritum. «war» heisst «isch gsi», «ging» heisst «isch gange», «sagte» heisst «hät gseit». Wer auf ein «war» wartet, verpasst, dass es schon vorbei ist.",
      "since": "«sit» ist «seit»: gefragt wird, wie lange etwas schon so ist. «für drüü Täg» antwortet auf eine andere Frage — wie lange es dauern soll.",
      "indirect-no": "In Zürich wird selten direkt abgelehnt. «Mer luegt dänn», «Das müesst mer no aaluege» oder «Villicht es anders Mal» sind meist schon die Antwort — höflich verpackt.",
      "mag": "«möge» heisst im Züridütsch oft «die Kraft haben» oder «sich danach fühlen», nicht nur «gern haben». «Ich mag nüme» heisst: Ich kann nicht mehr.",
      "es-haet": "«Es hät» heisst oft «es gibt»: Es hät Lüüs — es gibt Läuse. Wer «es hat» hört, sucht vergeblich nach dem, der etwas hat.",
      "person": "Hör auf die Person: mir = wir, Chömed er = kommt ihr, si = sie, mer = man oder wir, Ihne = Ihnen. Im Plural hat das Verb eine Form für alle drei Personen — die Person steckt nur im Pronomen. Die Höflichkeitsform endet auf -ed mit Sie (Blibed Sie), die du-Form nicht (Blib).",
      "verb-frame": "Die Form um das Verb trägt die Bedeutung: «isch am warte» ist das Jetzt, «go» heisst hingehen, «cho» herkommen, «hät gwartet» ist vorbei.",
      "small-word": "Ein einziges kleines Wort entscheidet den ganzen Satz — oben steht, welches. Genau solche Wörter überhört man, weil sie im Hochdeutschen anders klingen oder gar nicht vorkommen.",
      "whose": "Züridütsch hat keinen Genitiv: «em Herr Meier sis Zimmer» ist Herrn Meiers Zimmer, «de Anna ihri Schwöschter» Annas Schwester. Zuerst, wem es gehört, dann die Sache. Hör, WEM es gehört.",
      "relative": "Züridütsch sagt «wo» für der, die, das im Relativsatz: «De Maa, wo dört staht» ist der Mann, der dort steht. Hier fragt «wo» nicht nach einem Ort. Hör, WER was macht.",
      "thanks-sorry": "Die Antwort reagiert auf das, was passiert ist: auf einen Gefallen folgt ein Dank, auf einen Vorwurf eine Entschuldigung, auf Blumen eine Vase. Das Partizip sagt, was passiert ist: aagnoh, gleert, mitbrocht.",
      "comfort": "Wer Angst hat, Schmerzen hat oder nicht mehr mag, braucht zuerst eine Antwort auf genau das — keine Auskunft über etwas anderes.",
      "wish": "hett, wär, würd, chönnt, sött, wett heissen hätte, wäre, würde, könnte, sollte, möchte: ein Wunsch, eine höfliche Bitte oder etwas, das nicht so ist. Wer «hett» als «hät» hört, macht aus einem Wunsch eine Tatsache.",
      "clitic": "Die unbetonten Pronomen schrumpfen: en = ihn, em = ihm, ere = ihr, s = es, mer = mir, der = dir. Sie sehen aus wie Artikel, aber es folgt kein Nomen. Hör darauf, UM WEN es geht.",
      "modal-past": "Mit einem Modalverb hat die Vergangenheit kein «gekonnt»: «ha nöd chönne cho» heisst «konnte nicht kommen», und das Modalverb steht VOR dem anderen Verb — spiegelverkehrt zum Deutschen. chönne = können, müesse = müssen, dörfe = dürfen, wele = wollen, lah = lassen.",
      "direction": "Ein kleines Wort trägt die Richtung: ine (hinein), use (hinaus), ufe (hinauf), abe (hinunter), ume (hinüber), zrugg (zurück). Züridütsch trennt nicht zwischen hin- und her-: «ine» ist hinein und herein. Hör darauf, WOHIN es geht.",
      "name-role": "Ein Vorname hat einen Artikel, und der Artikel zeigt die Rolle: «d Anna», «de Peter» ist, wer etwas tut oder wen es trifft; «de Anna», «em Peter» ist, WEM etwas gegeben, gesagt oder gezeigt wird. Hör darauf, wer was mit wem macht.",
      "homograph": "«{word}» heisst hier «{means}». In anderen Sätzen heisst dasselbe Wort «{trap}».",
      "homograph-role": "«mir» mit einem Verb in der Mehrzahl ist «wir»: «Mir händ …», «mir mached …», «mir gönd …». Fragt der Satz «wem?», ist es «mir»: «Mir isch chalt.»",
      "homograph-modal": "«si» nach «dörf», «mues», «chönd», «sött» oder «wett» ist das Verb «sein»: «Was dörf s si?». Ist «si» die Person, um die es geht, ist es «sie»: «Trinkt si au gnueg?», «Ich hol si am zwölfi ab.»",
    },
    matchHint: "Tipp ein Wort an, dann seine Bedeutung.",
    auxiliaryHint: "Wähle für jedes Verb das Hilfsverb, dann prüfen.",
    gapHint:
      "Tipp ein Wort an — es rutscht in die nächste Lücke. Auf eine gefüllte Lücke tippen nimmt es zurück.",
    check: "Prüfen",
    typePlaceholder: "Tipp deine Antwort …",
    youWrote: "Du hast geschrieben",
    /**
     * Schreiben und Karten — die beiden Übungsarten, die es vorher nicht gab.
     *
     * `spellingNote` steht bewusst AN der Aufgabe und nicht in einer Fussnote:
     * wer seine Antwort neben der aus dem Pack sieht und einen Buchstaben
     * Unterschied findet, muss genau dort lesen, dass wir das nicht als Fehler
     * werten. §6 — diese Mundart hat keine festgelegte Rechtschreibung.
     */
    translateLabel: "Auf Züridütsch schreiben",
    packSays: "So steht es bei Heidi",
    spellingNote:
      "Züridütsch hat keine festgelegte Rechtschreibung. Anders geschrieben heisst nicht falsch geschrieben — vergleich selbst und entscheide.",
    cardRecognise: "Mundart → Bedeutung",
    cardProduce: "Bedeutung → Mundart",
    cardTurn: "Umdrehen",

    /**
     * Die zwei Entscheidungen vor dem Üben — und es sind wirklich zwei: was
     * tun die Hände, und wann erfahre ich es. Beide stehen in der URL, damit
     * ein Link «Schreiben, Test» weitergeben kann.
     */
    quickTitle: "Für die kurze Runde oben",
    modeTitle: "Was üben?",
    modeMixed: "Gemischt",
    modeMixedNote: "Alles durcheinander — der normale Weg.",
    modeTap: "Nur wählen",
    modeTapNote: "Nur auswählen. Keine Tastatur, eine Hand reicht.",
    modeWrite: "Schreiben",
    modeWriteNote: "Sätze bauen und übersetzen.",
    modeUnderstand: "Verstehen",
    modeUnderstandNote: "Hören oder lesen und den Sinn erfassen.",
    modeWords: "Wörter",
    modeWordsNote: "Einzelne Wörter und was sie heissen.",
    modeGrammar: "Grammatik",
    modeGrammarNote: "Formen, Artikel und Lautregeln.",
    modeCard: "Karten",
    modeCardNote: "Wort vorn, Bedeutung hinten. Am schnellsten.",

    flowTitle: "Üben oder prüfen?",
    flowPractice: "Üben",
    flowPracticeNote: "Antwort und Erklärung sofort nach jeder Frage.",
    flowTest: "Test",
    flowTestNote: "Erst alle Fragen, dann alle Antworten mit Erklärung.",

    /**
     * Der Test. Währenddessen sagt die Seite NICHTS — das ist der Sinn: eine
     * Rückmeldung nach jeder Frage verändert, was die nächste misst.
     *
     * Am Schluss eine Anzahl, keine Prozente, kein Level, keine Note. §8
     * verbietet den Punktestand, nicht das Zählen; und die Anzahl steht neben
     * der Liste der Fragen, weil die Liste das ist, woraus man etwas lernt.
     */
    testLead:
      "{total} Fragen am Stück. Heidi sagt unterwegs nichts dazu — Antworten und Erklärungen kommen am Schluss, alle auf einmal.",
    testOnlyObjective:
      "Im Test kommen nur Fragen vor, die sich eindeutig prüfen lassen. Geschriebenes und Karten bewertest du selbst — das kann man üben, aber nicht messen.",
    testStart: "Starte den Test",
    testProgress: "{n} von {total}",
    testTimerOff: "Ohne Zeit",
    testTimerSet: "{n} Min.",
    testTimerAdd: "+{n} Min.",
    testTimerLabel: "Zeit nehmen?",
    testTimerLeft: "Noch {time}",
    testTimeUp: "Die Zeit ist um. Alles, was du beantwortet hast, steht unten.",
    testResultsTitle: "Deine Antworten",
    testResultsCount: "{right} von {asked} auf Anhieb richtig",
    testResultsLead: "Jede Frage nochmals, mit dem, was du gewählt hast, und dem Weg dorthin, wo es erklärt wird.",
    testYourAnswer: "Deine Antwort",
    testCorrectAnswer: "Richtig wäre",
    testUnanswered: "Nicht beantwortet",
    testAgain: "Neuer Test",
    /**
     * KEINE ZAHL, und das ist die ganze Regel hier. Keine Prozente, keine
     * Trefferquote, kein Level. Die Diagnose zeigt auf den STOFF, nie auf die
     * Person — alles andere wäre ein Punktestand mit anderem Namen.
     */
    focusTitle: "Daran hängst du gerade",
    focusLead: "Das kommt bei dir immer wieder vor. Ein Klick übt nur das.",
    drills: { title: "Eine Sache am Stück üben", lead: "Nur Verbformen, nur Artikel oder nur die Lautregeln, eine Frage nach der anderen, bis das Muster sitzt." },
    /**
     * Eine Übung, die eingegrenzt wurde, sagt das — sonst sieht ein kleiner
     * Fragenpool wie ein kaputtes Produkt aus.
     */
    scopedTo: "Nur zu: {what}",
    scopeAll: "Üb alles",
    scopeEmpty:
      "Dazu gibt es noch keine Fragen. Das heisst nicht, dass das Thema unwichtig wäre — nur, dass Heidi dafür noch keine Beispiele hat.",
    origin: "Das andere ist {origin}.",
    /**
     * Die Personen einer Verbtabelle, in der Sprache der Leserin.
     *
     * Die Schlüssel sind die des Packs und dürfen sich nicht ändern; die
     * Wörter rechts sind Beschriftung. «er» steht für alle drei Formen der
     * dritten Person, weil das Verb sie nicht unterscheidet — eine eigene
     * Zeile für jede wäre dreimal dieselbe Frage.
     */
    persons: {
      ich: "ich",
      du: "du",
      er: "er / sie / es",
      mir: "wir / ihr / sie",
      ihr: "ihr",
      si: "sie",
      plural: "Mehrzahl",
      past: "Vergangenheit",
    },
    /** The conjugation drill's three ways to answer, and the article drill's second step. */
    conjugate: { modes: "Antworten durch", choose: "Wählen", tap: "Zusammensetzen", type: "Schreiben", tapAsk: "Tippe das Pronomen, dann die Form", typeAsk: "Schreib die Form", typeLabel: "Deine Antwort" },
    articleType: { ask: "Schreib es jetzt mit Artikel", label: "Artikel und Wort" },
    grammarLink: "Dazu in der Grammatik",
    wordLink: "Dazu im Wortschatz",
    ruleLink: "Die Regel dahinter",
    situationLink: "Die Situation dazu",
    doneTitle: "Fertig für jetzt.",
    doneAsked: { one: "gefragt", few: "gefragt", many: "gefragt", other: "gefragt" },
    doneRight: "auf Anhieb",
    doneAgain: { one: "kommt nochmals", few: "kommen nochmals", many: "kommen nochmals", other: "kommen nochmals" },
    dueToday: { one: "1 Frage ist heute zum Wiederholen fällig.", few: "{n} Fragen sind heute zum Wiederholen fällig.", many: "{n} Fragen sind heute zum Wiederholen fällig.", other: "{n} Fragen sind heute zum Wiederholen fällig." },
    dueTomorrow: { one: "Morgen wieder fällig: 1 Frage. Heidi fragt, kurz bevor du es vergessen würdest.", few: "Morgen wieder fällig: {n} Fragen. Heidi fragt, kurz bevor du es vergessen würdest.", many: "Morgen wieder fällig: {n} Fragen. Heidi fragt, kurz bevor du es vergessen würdest.", other: "Morgen wieder fällig: {n} Fragen. Heidi fragt, kurz bevor du es vergessen würdest." },
    keptHere: "Was du heute beantwortet hast, ist nur auf diesem Gerät gespeichert. Mit einem kostenlosen Konto bleibt es dir, und Heidi kann dir am Abend schreiben, an dem Fragen fällig sind.",
    keepProgress: "Fortschritt behalten",
    remindOffer: "Heidi kann dir am Abend eine E-Mail schreiben, an dem Fragen fällig sind.",
    goalOffer: "An wie vielen Tagen pro Woche möchtest du üben? Heidi fragt das einmal, damit die Woche zu dir passt. Im Profil änderst du es jederzeit.",
    notNow: "Jetzt nicht",
    remindMe: "Erinnere mich",
    againTitle: "Nochmals anschauen",
    /** The sitting's plan, the difficulty control and the end of a round (`session.ts`, `difficulty.ts`). */
    habit: {
      label: "Antworten",
      choose: "Wählen",
      tap: "Zusammensetzen",
      type: "Schreiben",
      typeHint: "Selbst schreiben bleibt besser hängen. «Zusammensetzen» und «Schreiben» fragen dich das Wort in seinem Satz.",
    },
    /** The difficulty chip on every question (`question-card.tsx`, `docs/difficulty.md`). */
    levelBadge: { label: "Schwierigkeit", easy: "Leicht", medium: "Mittel", hard: "Schwer" },
    /** How Heidi picks the way to answer (`ladder.ts`), said once in the sitting"s settings. */
    ladderHint: "Heidi wählt, wie du jede Frage beantwortest: zuerst erkennen, dann aus Wortkacheln bauen, dann selbst schreiben. Jede Frage zeigt, wie schwer sie ist; ein Thema sitzt erst, wenn du es auf «Schwer» kannst.",
    fresh: {
      difficultyTitle: "Wie schwer?",
      easier: "Leichter",
      fit: "Passend",
      harder: "Schwerer",
      levelNow: "Neue Fragen: {level}",
      tooEasy: "Zu leicht?",
      tooHard: "Zu schwer?",
      nowHarder: "Ab jetzt schwerer: {level}.",
      nowEasier: "Ab jetzt leichter: {level}.",
      autoHarder: "{n} auf Anhieb richtig — ab jetzt etwas schwerer: {level}.",
      autoEasier: "Das war viel auf einmal — ab jetzt etwas leichter: {level}.",
      undo: "Rückgängig",
      aboutNew: "Neu: {n}",
      aboutDue: "Wiederholung: {n}",
      aboutBeyond: "Aus Situationen daneben: {n}",
      nearlyDone: "Du hast fast alles aus «{what}» gesehen — mit allem weiterüben?",
      allSeen: "Du hast alles aus «{what}» gesehen. Die Wiederholungen kommen, sobald sie fällig sind.",
      allSeenPlain: "Hier hast du für heute alles gesehen. Die Wiederholungen kommen, sobald sie fällig sind.",
      widen: "Mit allem weiterüben",
      againAnyway: "Trotzdem nochmals",
      nextRound: "Nächste Runde",
      newTitle: "Neu in dieser Runde",
      learnedTitle: "Zum Mitnehmen",
      learned: "«{dialect}» heisst «{german}».",
      courseTitle: "Dein Weg durch den Kurs",
      courseWords: "Wörter getroffen: {n} von {total}",
      courseScenes: "Situationen angefangen: {n} von {total}",
      more: "Mehr dazu",
      misses: ["Nicht ganz.", "Noch nicht.", "Das war es nicht.", "Diesmal nicht."],
      sameAsHeidi: "Genau so steht es bei Heidi.",
      spellingOnly: "Nur anders geschrieben — das zählt. Züridütsch hat keine feste Rechtschreibung.",
      youDecide: "Vergleich die markierten Wörter und entscheide selbst, ob es zählt.",
      hardMiss: "Auf «Schwer» zählt nur die genaue Form, also zählt das noch nicht. Die richtige steht oben.",
    },
    whyTitle: "Warum die Übungen so gebaut sind",
    whyLead:
      "Jede Entscheidung hier lässt sich nachlesen. Wo die Forschung eine Richtung vorgibt und keine Zahl, steht die Zahl als unser Ermessen da — nicht als Befund.",
    why: [
      {
        claim: "Gefragt werden schlägt nochmals anschauen.",
        detail:
          "Darum verrät keine Übung zuerst die Antwort. Über 222 Studien hinweg liegt der Vorteil des Abfragens gegenüber dem erneuten Lernen bei g ≈ 0,50.",
        source: cite("yang-2021"),
      },
      {
        claim: "Später ist besser als bald — und der Vorteil wächst mit der Zeit.",
        detail:
          "Deshalb kommt ein gemerktes Wort nach 1, 3, 7, 16 und 35 Tagen zurück statt jeden Tag. In einer Meta-Analyse zum Zweitsprachenlernen: g ≈ 0,76 im Soforttest, g ≈ 1,15 im verzögerten.",
        source: cite("kim-webb-2022"),
      },
      {
        claim: "Einmal richtig ist zu wenig; zweimal richtig, mit Abstand, ist der Punkt.",
        detail:
          "Deshalb kommt eine verpasste Frage noch in derselben Sitzung zurück — drei Fragen später, nicht sofort. Der Abstand von drei ist unsere Schätzung: die Studie gibt die Richtung, nicht die Zahl.",
        source: cite("rawson-dunlosky-2011"),
      },
      {
        claim: "Ankreuzen ohne Rückmeldung kann den falschen Begriff einprägen.",
        detail:
          "Deshalb zeigt jede Auswahlfrage sofort die richtige Antwort und fragt später nochmals. Rückmeldung verstärkt den Nutzen solcher Tests und verringert genau diesen Schaden.",
        source: cite("butler-roediger-2008"),
      },
      {
        claim: "Selber hervorbringen prägt sich besser ein als lesen.",
        detail:
          "Deshalb gibt es Lückensätze und offene Fragen und nicht nur Auswahl. Der Effekt ist robust, aber kleiner, als sein Ruf vermuten lässt.",
        source: cite("bertsch-2007"),
      },
      {
        claim: "Mischen hilft — aber nicht immer, und das sagen wir dazu.",
        detail:
          "Deshalb folgen keine zwei gleichen Fragetypen aufeinander. Die Meta-Analyse ist deutlich: der Nutzen hängt davon ab, wie ähnlich sich das Material ist, und bei sehr ähnlichem Material kann Mischen sogar schaden.",
        source: cite("brunmair-richter-2019"),
      },
      {
        claim: "Keine Punkte, keine Prozentzahl — und eine Serie ohne Vorwurf.",
        detail:
          "Punkte messen, wie viel Heidi du konsumiert hast, und sehen dabei aus wie ein Mass fürs Lernen. Die Serie zählt nur Tage, an denen du geübt hast, und endet nie mit einem «verloren». Was hier steht, sind Zahlen über das, was du getan hast.",
        source: cite("yang-2021"),
      },
      {
        claim: "Was du schon kannst, zählt – auch deine anderen Sprachen.",
        detail:
          "Darum kannst du im Profil angeben, welche Sprachen du sonst noch kannst: Ein Wort, das du aus einer davon kennst («Velo», französisch «vélo»), gilt dann als leicht, und Heidi nennt dir das bekannte Wort. In einem Lernexperiment wurden Wörter, die ihrer Übersetzung ähneln, leichter gelernt und weniger vergessen als andere. Die Forschung zu Drittsprachen sagt, dass bereits gelernte Sprachen in eine neue hineinwirken, und streitet darüber, welche; dort geht es um Grammatik. Dass wir es auf einzelne Wörter anwenden, ist unser Ermessen.",
        source: cite("de-groot-keijzer-2000", "rothman-2015", "bardel-falk-2007"),
      },
    ],
    whyMore: "Die ganze Methode",
    savedHint: "Im Chat merkst du dir Wörter mit +. Die kommen dann hier zurück, wenn es Zeit dafür ist.",
  },

  essays: {
    title: "Blog",
    lead: "Warum die Deutschschweiz so spricht, wie sie spricht. Längere Texte mit Quellen — für die Fragen, die auf eine Karte nicht passen.",
    none: "Hier steht noch nichts.",
    backToAll: "Alle Texte",
    sourcesTitle: "Quellen",
  },
  dialect: {
    title: "Schweizerdeutsch",
    lead: "Was es ist, warum du es nicht verstehst, obwohl du Deutsch kannst — und welche Mundart wo gesprochen wird.",
    spokenTitle: "Gesprochen, nicht geschrieben",
    spokenBody: "Schweizerdeutsch ist die gesprochene Sprache des Alltags — und die geschriebene unter Leuten, die sich kennen: SMS, WhatsApp, Notizen. Alles Offizielle wird auf Schweizer Hochdeutsch geschrieben. Beides gehört dazu, und wer nur das eine kann, schickt irgendwann eine Mundart-Nachricht an die Versicherung.",
    noStandardTitle: "Keine richtige Schreibweise",
    noStandardBody: "Es gibt keine offizielle Rechtschreibung. Dasselbe Wort wird von zwei Leuten unterschiedlich geschrieben, und beide haben recht. Deshalb sagt Heidi nie, deine Schreibweise sei falsch — nur, wie wir sie schreiben.",
    notOneTitle: "Nicht eine Sprache",
    notOneBody: "Schweizerdeutsch ist kein einzelner Dialekt, sondern viele. Die Unterschiede fallen Einheimischen sofort auf und Lernenden gar nicht. Heidi bringt dir Zürichdeutsch bei und sagt es, statt so zu tun, als gäbe es nur eines.",
    areasTitle: "Die Mundarten",
    areasLead: "Mundartgrenzen folgen keinen Kantonsgrenzen — deshalb Punkte und keine Flächen. Die Kantone stehen dabei, weil du weisst, in welchem du bist.",
    cantons: "Kantone",
    marksTitle: "Woran man sie erkennt",
    marksLead: "Formen, die Heidis Prüfung tatsächlich unterscheidet. Links die dortige Form, rechts die Zürcher.",
    marksNone: "Heidi kann diese Mundart noch nicht an einzelnen Formen erkennen. Hier steht nichts, statt etwas Plausiblem.",
    taught: "Das lernst du hier",
    sourcesTitle: "Quellen",
    groupsTitle: "Die drei Zweige",
    groupsLead:
      "Die alemannischen Mundarten teilen sich in drei Gruppen. Die Grenzen sind keine Kantonsgrenzen, sondern Lautwandel, die an verschiedenen Stellen stehengeblieben sind.",
    groups: {
      low: {
        name: "Niederalemannisch",
        body: "Der Norden — in der Schweiz praktisch nur Basel. Hier ist das k am Wortanfang k geblieben; überall sonst in der Deutschschweiz ist ch daraus geworden. Das hört man am ersten Tag.",
      },
      high: {
        name: "Hochalemannisch",
        body: "Mittelland und Osten: Zürich, Bern, Aargau, Solothurn, St. Gallen. Die grösste Gruppe — und die, die man meint, wenn man «Schweizerdeutsch» sagt.",
      },
      highest: {
        name: "Höchstalemannisch",
        body: "Die Alpentäler: Wallis, Glarus, Uri und Unterwalden, die Walsersiedlungen. Am konservativsten und für Auswärtige am schwersten, weil hier alte Formen erhalten sind, die im Mittelland längst verschwunden sind.",
      },
    },
    groupLabel: "Zweig",
    groupSpansTitle: "Auf beiden Seiten der Linie",
    groupSpans:
      "Diese Mundartlandschaft liegt auf beiden Seiten der Linie und gehört keinem Zweig allein. Wir nennen deshalb keinen, statt einen zu wählen, der ordentlich aussieht.",
    diagnosticTitle: "Die Linie, die ihn zieht",
    diagnosticInside: "In diesem Zweig",
    diagnosticOutside: "Daneben",
    diagnosticStandard: "Hochdeutsch",
    hearTitle: "So klingt sie",
    hearLead: "Sendungen und Filme, in denen vor allem diese Mundart gesprochen wird. Geprüfte Links — Aufnahmen machen wir keine.",
    hearNone:
      "Für diese Mundart steht noch nichts Geprüftes im Verzeichnis. Lieber nichts als ein Link, den niemand angehört hat.",
    hearAll: "Alle Hörquellen",
    reader: {
      title: "Woher kommt diese Nachricht?",
      lead: "Füg eine Nachricht ein, die du bekommen hast — vom Chef, von der Nachbarin, aus dem Klassenchat. Heidi zeigt, welche Formen woher kommen und was die Wörter heissen.",
      placeholder: "Z. B.: Dr Giel und ds Meitschi hei Miuch gno.",
      button: "Einordnen",
      failed: "Das hat nicht geklappt. Versuch es noch einmal.",
      area: "Die Formen weisen nach {area}.",
      outside: "Das liest sich wie Hochdeutsch aus Deutschland, nicht aus der Schweiz.",
      consistent: "Nichts hier weist aus Zürich weg — die Wörter unten sagt man in Zürich so.",
      unclear: "Zu wenig, um es einzuordnen. Ein, zwei Sätze mehr helfen.",
      fromTitle: "Formen von anderswo",
      knownTitle: "Was die Wörter heissen",
      zurich: "in Zürich: {form}",
      outsideName: "Deutschland",
      note: "Heidi ordnet nur Formen ein, die sie sicher kennt, und die Liste wächst. Dein Text wird nicht gespeichert.",
    },
    whyManyTitle: "Warum so viele?",
    whyManyBody:
      "Die Schweiz hat ihre Mundarten behalten, während Deutschland seine weitgehend verloren hat. Das ist kein Zufall und keine Frage der Berge — es hat mit Staatsbildung, Schule und Rundfunk zu tun.",
    whyManyLink: "Die ganze Geschichte",
    backToAll: "Alle Mundarten",
    aroundTitle: "Wo das hier steht",
    aroundLead:
      "Berechnet aus dem Zweig, den Kantonen und dem Bezugsort — keine neuen Aussagen über die Mundart selbst.",
    nearestTitle: "Am nächsten",
    siblingsTitle: "Gleicher Zweig",
    kmAway: "{km} km",
    marksInstead: "Fang stattdessen bei {area} an, {km} km entfernt — dort kennt Heidi Formen",
  },

  grammar: {
    /**
     * Practising a topic, rather than only reading it.
     *
     * `practiseSay` is sent verbatim and must contain `{word}` — here the
     * topic's own title — for the same reason as `vocabulary.askSay`.
     */
    practiseLabel: "Mehr Beispiele",
    practiseSay: "Gib mir zwei Sätze zum Üben von «{word}» — und frag mich danach einen ab.",
    title: "Grammatik",
    /**
     * KEINE ZAHL IM LEAD. Hier stand «Vier Dinge», und das war ab dem Tag
     * falsch, an dem ein fünftes dazukam — in allen sieben Sprachen
     * gleichzeitig, weil eine Zahl in der Werbezeile eine Tatsache ist, die
     * niemand pflegt. Ein Test verbietet sie jetzt.
     */
    lead: "Was Zürichdeutsch für jemanden schwer verständlich macht, der Deutsch schon liest — zuerst das, woran ein Satz ganz scheitert, danach das, was du zwar verstehst, aber nie selbst sagen würdest.",
    ruleLabel: "Die Regel",
    watchLabel: "Wo es hakt",
    /**
     * Die zwei Bänder — und der Grund, warum die Übersichtsseite überhaupt
     * eine Struktur hat.
     *
     * Der Lead hat diese Unterscheidung von Anfang an behauptet («zuerst das,
     * woran ein Satz ganz scheitert, danach das, was Sie zwar verstehen, aber
     * nie selbst sagen würden»), getragen hat sie aber nur die Reihenfolge der
     * Liste — also nichts, was jemand sehen konnte.
     */
    bands: {
      blocks: {
        title: "Daran scheitert der Satz",
        lead: "Ohne diese fängt das Zuhören gar nicht erst an. Du wartest auf eine Form, die nie kommt, oder liest ein Wort als etwas ganz anderes — und der Rest des Satzes ist weg.",
      },
      marks: {
        title: "Verstehen ja — selbst sagen nie",
        lead: "Diese verstehst du beim Hören problemlos. Wer sie nie selbst benutzt, klingt dauerhaft nach Hochdeutsch mit Zürcher Wörtern drin.",
      },
    },
    allTopics: "Alle Themen",
    practiseTopic: "Üb dieses Thema",
    whereTitle: "Wo das wirklich vorkommt",
    whereLead: "Dieselbe Struktur, in Sätzen, die wirklich so gesagt werden.",
    prevLabel: "Vorheriges",
    nextLabel: "Nächstes",
    topics: {
      "question-words": {
        title: "Fragewörter — und die Falle darin",
        rule: "wänn, wo, was, wie, weer. Die meisten sind erkennbar; eines ist es nicht.",
        watch: "«Wänn» klingt wie das deutsche «wenn». Du hörst eine Bedingung, gestellt wurde aber eine Frage — und deine Antwort passt dann auf etwas, was niemand gefragt hat.",
      },
      "indefinite-article": {
        title: "en, e, es — der unbestimmte Artikel",
        rule: "«en» beim männlichen, «e» beim weiblichen, «es» beim sächlichen Wort.",
        watch: "«es» sieht aus wie das Pronomen «es». «Bruuched Sie es Säckli?» heisst nicht «brauchen Sie es», sondern «brauchen Sie ein Säckchen».",
      },
      imperative: {
        title: "Befehl und Bitte: die Sie-Form endet auf -ed",
        rule: "Beim Du steht der blosse Stamm: «Chumm». Beim Sie kommt -ed dazu: «Chömed Sie».",
        watch: "Verstehen wirst du beides. Wer «Chömen Sie» sagt, wird auch verstanden — und sofort als Nicht-Zürcher erkannt.",
      },
      "no-preterite": {
        title: "Kein Präteritum",
        rule: "Gesprochenes Zürichdeutsch hat keine einfache Vergangenheit: alles Vergangene steht im Perfekt.",
        watch: "Du wartest auf «ging», «war», «sagte» — und es kommt nie. Wenn du «bi», «hät» oder «händ» plus Partizip hörst, ist das die Vergangenheit.",
      },
      articles: {
        title: "de, d, s — mehr Artikel gibt es nicht",
        rule: "Drei Artikel für alles: «de» beim männlichen, «d» beim weiblichen, «s» beim sächlichen Wort. «der», «die» und «das» kommen nicht vor.",
        watch: "Die Artikel sehen aus wie verschluckte deutsche — sind aber die ganze Form, nicht eine bequeme Kurzfassung. Und das Geschlecht stimmt nicht immer mit dem deutschen überein: «s Rüebli» ist sächlich, die Karotte nicht.",
      },
      "wo-relative": {
        title: "«wo» statt der, die, das",
        rule: "Relativsätze werden fast immer mit «wo» eingeleitet, unverändert, egal welches Geschlecht oder welcher Fall.",
        watch: "Du liest «wo» als «wo?» und verlierst den Satz. Es heisst hier «der», «die», «das» oder «den» — nie ein Ort.",
      },
      "unified-plural": {
        title: "Eine Verbform für die ganze Mehrzahl",
        rule: "Wir, ihr und sie bekommen dieselbe Verbform: «mir händ», «ihr händ», «si händ».",
        watch: "Du suchst das «-t» der zweiten Person Mehrzahl und findest es nie. «Chömed er?» heisst «Kommt ihr?» — die Endung sagt nichts über die Person, das tut nur das Pronomen davor.",
      },
      "possessive-dative": {
        title: "Besitz andersherum",
        rule: "Der Genitiv fehlt: Besitz wird mit Dativ plus Possessivpronomen gebildet, oder mit «vo».",
        watch: "«Em Peter sis Auto» ist nicht «dem Peter sein Auto» als Fehler, sondern die normale Form. Die Person kommt zuerst, die Sache danach.",
      },
      "diminutive-li": {
        title: "-li: die Verkleinerung — und Wörter, die einfach so heissen",
        rule: "-li kommt ans Nomen, der Vokal wird wenn möglich umgelautet, und das Wort ist immer sächlich: s Huus → s Hüüsli, s Brot → s Brötli, d Chatz → s Chätzli. In der Mehrzahl bleibt es gleich: zwei Brötli. Es bedeutet «klein» oder macht etwas vertrauter — wie -chen, nur viel häufiger.",
        watch: "Viele -li-Wörter sind keine Verkleinerung, sondern das ganz normale Wort: Rüebli (Karotte), Gipfeli (Croissant), Weggli (Brötchen), Müesli, Zältli (Bonbon), Meitli (Mädchen). Ein Rüebli ist keine kleine Karotte. Und weil -li immer sächlich macht, heisst es s Chätzli, obwohl die Katze d Chatz ist.",
      },
      "am-progressive": {
        title: "«am» plus Verb — gerade dabei",
        rule: "Was jetzt gerade läuft, steht als «bi/isch/sind am» plus Grundform: «Ich bi am schaffe».",
        watch: "Deutsch hat diese Form nicht und behilft sich mit «gerade». Du verstehst den Satz auch ohne — aber wer sie nie benutzt, klingt dauerhaft nach Hochdeutsch mit Zürcher Wörtern.",
      },
      "go-cho-infinitive": {
        title: "«go» und «cho» vor dem zweiten Verb",
        rule: "Wer irgendwohin geht, um etwas zu tun, schiebt ein «go» davor; wer kommt, ein «cho»: «Ich gang go poschte».",
        watch: "Im Deutschen gibt es dieses Wörtchen nicht, also lässt man es weg — und wird verstanden und sofort erkannt. Es ist kein «gehen», sondern gehört zum zweiten Verb.",
      },
      "modal-particles": {
        title: "«gäll», «halt», «äbe» — die Haltung im Satz",
        rule: "Diese Wörtchen ändern keine Tatsache, sondern die Haltung dahinter: «gäll» sucht Zustimmung, «halt» heisst «da ist nichts zu machen», «äbe» bestätigt genau den Punkt.",
        watch: "Deutsch kennt «eben», und im Süden lebt «gell» — neu ist vor allem, wie oft sie kommen, und «dänk», für das es kein deutsches Wort gibt. Den Satz verstehst du auch ohne. Du hörst dann bloss nicht, ob man dir zustimmt oder dich etwas fragt.",
      },
      subjunctive: {
        title: "hett, wär, chönnt — der Konjunktiv lebt",
        rule: "Wünsche, höfliche Bitten und alles Hypothetische stehen im Konjunktiv: hett (hätte), wär (wäre), chönnt (könnte), sött (sollte), wett (möchte, wollte) — oder würd plus Grundform. Oft hört man sie auch mit -i: hetti, wäri.",
        watch: "Ein Vokal trennt «hätte» von «hat»: «Er hett Ziit» heisst «er hätte Zeit», «er hät Ziit» heisst «er hat Zeit». Und «Ich wett» ist keine Wette, sondern «ich möchte».",
      },
      "pronoun-clitics": {
        title: "en, em, ere — Pronomen, die wie Artikel aussehen",
        rule: "Unbetonte Pronomen schrumpfen: ihn → en, ihm → em, ihr (Dativ) → ere, es → s. Sie lehnen sich ans Verb davor: «Ich han en gseh», «Säg em», «Wie gaht s ere?».",
        watch: "«en» ist hier nicht «einen», sondern «ihn», und «em» nicht «dem», sondern «ihm». Wer danach ein Nomen erwartet, wartet vergeblich — das Pronomen ist schon das ganze Objekt.",
      },
      participles: {
        title: "gsi, gha, cho — Partizipien fast ohne ge-",
        rule: "Aus ge- wird g-: gmacht, gseit, gsi (gewesen), gha (gehabt). Vor k/ch, p, t und g fällt es ganz weg: cho (gekommen), kauft (gekauft), trunke (getrunken), gange (gegangen).",
        watch: "Weil es kein Präteritum gibt, hängt jede Vergangenheit an so einem Partizip. «cho» und «gsi» sehen nach keinem deutschen Wort aus — lern die häufigsten als Wörter, nicht als Regel.",
      },
      "perfect-auxiliary": {
        title: "isch gange, hät gmacht — welches Hilfsverb",
        rule: "Die Vergangenheit ist immer Hilfsverb plus Partizip, und das Hilfsverb ist si oder ha. Bewegung und Veränderung nehmen si: isch gange, isch cho, isch gfahre, isch worde. Ebenso sitzen und stehen — isch ghocket, isch gstande —, wo das Deutsche in Deutschland «hat gesessen» sagt. Fast alles andere nimmt ha: hät gmacht, hät gseit, hät gschlafe.",
        watch: "Wer Deutsch in Deutschland gelernt hat, stolpert über Sitzen und Stehen: «Ich bi ghocket», nie «Ich ha ghocket». Im Wortschatz zeigt die Vergangenheitszeile jedes Verbs sein Hilfsverb.",
      },
      "clock-time": {
        title: "am vieri, halbi drüü — die Uhrzeit",
        rule: "«am» heisst «um», «ab» heisst «nach»: am viertel ab achti = um Viertel nach acht. Die volle Stunde bekommt meist ein -i: am vieri, am achti, am zwölfi. «Halbi drüü» ist halb drei, also 2:30 — wie im Deutschen.",
        watch: "Alle drei kleinen Wörter bedeuten im Deutschen etwas anderes: «am» klingt nach «am Montag», «ab» nach «ab acht Uhr». «Viertel ab achti» ist aber 8:15, nicht «ab 7:45».",
      },
      "verb-order": {
        title: "chönne cho — die Verben am Ende andersherum",
        rule: "Stehen am Satzende mehrere Verben, kommt das Hilfs- oder Modalverb zuerst und das Verb mit der Bedeutung zuletzt: «Ich ha nöd chönne cho», wo das Deutsche «… kommen können» sagt. Im Nebensatz ebenso: «…, dass si hät müesse schaffe».",
        watch: "Verstehen ist leicht — die Wörter sind dieselben. Wer die deutsche Reihenfolge nimmt («cho chönne»), wird verstanden, klingt aber nach Hochdeutsch mit Zürcher Wörtern.",
      },
      modals: {
        title: "cha, mues, wott — die Modalverben",
        rule: "Kurz, und ich und er teilen sich eine Form, wie im Deutschen: ich cha, du chasch, er cha, mir chönd (können) · ich mues, du muesch, mir müend (müssen) · ich wott, du wotsch, mir wänd (wollen) · ich darf, mir dörfed (dürfen) · ich söll, mir sölled (sollen). Eine Pluralform gilt für mir, ihr und si. In der Vergangenheit bleibt das Modalverb im Infinitiv: «Ich ha nöd chönne cho».",
        watch: "«wott» und «wänd» heissen wollen — nichts daran erinnert an «will». Und «Ich sött» ist das höfliche «ich sollte», das man ständig hört: «Ich sött no schaffe».",
      },
      directions: {
        title: "ine, use, ufe, abe — ohne hin und her",
        rule: "Richtungen enden auf -e: ine (hinein, herein), use (hinaus, heraus), ufe (hinauf, herauf), abe (hinunter, herunter), ume (hinüber, herum). Ein Wort für beide Richtungen.",
        watch: "Deutsch unterscheidet «hin» (von mir weg) und «her» (zu mir): hinein und herein. Zürichdeutsch nicht: «Chömed Sie ine» und «Gönd Sie ine» brauchen dasselbe ine. Such den Unterschied nicht — er steckt im Verb, nicht im Richtungswort.",
      },
      "names-article": {
        title: "de Peter, d Anna — der Artikel vor dem Namen",
        rule: "Vornamen haben fast immer einen Artikel: de Peter, d Anna, em Luca (dem Luca). Das ist die normale, neutrale Form.",
        watch: "In Norddeutschland klingt «die Anna» salopp oder abschätzig. Hier nicht — eher fällt auf, wer den Artikel weglässt.",
      },
    },
  },

  saved: {
    title: "Deine Wörter",
    lead: "Was du nachgeschlagen hast und behalten wolltest.",
    empty: "Noch keine Wörter gemerkt.",
    emptyHint: "Frag Heidi nach einem Satz. Neben jedem erklärten Wort steht ein Plus — damit merkst du es dir.",
    countLabel: "gemerkt",
    remove: "Entfernen",
    clear: "Alle entfernen",
    clearConfirm: "Wirklich alle entfernen?",
    exportLabel: "Als Datei sichern",
    savedOn: "Gemerkt",
    openChat: "Etwas nachschlagen",
  },

  /**
   * The dashboard: spaced review, and what the learner's own list says about
   * them. No streak, no score, no percentage — HEIDI.md §8 names each of those
   * as the thing this must not become.
   */
  review: {
    title: "Zum Wiederholen",
    lead: "Wörter, die du behalten wolltest, kommen hier zurück — erst nach einem Tag, dann nach drei, dann nach einer Woche. Später zu fragen wirkt besser als öfter zu fragen.",
    due: "fällig",
    tomorrow: "morgen fällig",
    settled: "sitzen",
    prompt: "Was heisst das?",
    show: "Auflösen",
    knew: "Wusste ich",
    missed: "Noch nicht",
    done: "Für heute durch.",
    patternsTitle: "Was dir immer wieder begegnet",
    patternsLead: "Diese Regelmässigkeiten stecken in den Wörtern, die du behalten hast. Keine Note — nur das, was in deiner eigenen Liste steht.",
    patternsCount: "deiner Wörter",
    patternsEmpty:
      "Noch nichts zu zeigen. Sobald du ein paar Wörter behalten hast, steht hier, welche Lautentsprechungen darin immer wieder vorkommen — zum Beispiel, dass aus einem deutschen k ein ch wird. Gelesen aus deiner eigenen Liste; gemessen wird nichts über dich.",
    masteredTitle: "Was du jetzt kannst",
    masteredCount: "{n} Dinge sitzen",
    masteredLead:
      "Nicht gezählt wird, wie oft du hier warst, sondern was du inzwischen richtig machst — mindestens viermal gefragt und fast immer getroffen.",
    masteredTopics: "Grammatik",
    masteredWords: "Wörter",
    masteredGroups: "Wortgruppen",
    masteredScenes: "Situationen",
    masteredNote:
      "Das sagt etwas über das, was Heidi fragt, nicht über Schweizerdeutsch insgesamt. Was hier steht, sitzt — daraus folgt nicht, dass ein Gespräch in Zürich klappt.",
    recentTitle: "Weitermachen",
    recentEmpty: "Noch keine Gespräche.",
  },
  play: {
    title: "Zusammen üben",
    lead: "Fordere jemanden mit zehn Fragen heraus, oder eröffne eine Live-Runde, in der alle am eigenen Handy mitspielen. Ein Konto braucht niemand.",
    challengeTitle: "Fordere jemanden heraus",
    challengeLead: "Zehn Fragen, für alle dieselben in derselben Reihenfolge. Du bekommst einen Link; wer ihn öffnet, spielt die gleichen Fragen und steht auf derselben Rangliste.",
    challengeCreate: "Erstell eine Herausforderung",
    challengeReady: "Deine Herausforderung ist bereit",
    challengeShareLead: "Schick den Link, wem du willst. Er gilt 30 Tage.",
    challengeShareText: "Schaffst du mehr als ich? Zehn Fragen Züridütsch: {subject}",
    challengePlayFirst: "Spiel zuerst selbst",
    challengeOn: "Herausforderung: {subject}",
    challengeIntro: "Zehn Fragen ohne Zeitlimit. Es zählt, wie viele richtig sind; die Zeit entscheidet nur bei Gleichstand.",
    challengeGone: "Diese Herausforderung gibt es nicht mehr. Nach 30 Tagen wird sie gelöscht.",
    challengeNew: "Erstell eine neue Herausforderung",
    challengeAgain: "Fordere noch jemanden heraus",
    resultTitle: "{right} von {total} richtig",
    yourAnswers: "Deine Antworten",
    rightWas: "Richtig: {answer}",
    youChose: "du: {answer}",
    none: "keine Antwort",
    board: "Rangliste",
    boardEmpty: "Noch hat niemand gespielt.",
    colRight: "Richtig",
    colTime: "Zeit",
    colPoints: "Punkte",
    you: "du",
    liveTitle: "Live-Runde",
    liveLead: "Wie ein Quiz im Kurs oder im Team: Jemand zeigt einen Code, alle spielen am Handy mit, jede Frage gleichzeitig, 20 Sekunden lang.",
    liveHost: "Leite eine Runde",
    liveJoin: "Spiel mit einem Code mit",
    hostTitle: "Eine Runde leiten",
    hostLead: "Wähle, worum es geht, und zeig den Code. Bis zu 50 Leute spielen mit, ohne Konto.",
    about: "Worum geht es?",
    everything: "Alles",
    areas: "Bereiche",
    situations: "Situationen",
    size: "Wie viele Fragen?",
    sizeN: "{n} Fragen",
    open: "Eröffne die Runde",
    joinAt: "Mitspielen auf",
    withCode: "mit dem Code",
    qrAlt: "QR-Code zum Mitspielen",
    players: "Dabei: {n} von {max}",
    inRoom: "{n} dabei",
    waiting: "Noch niemand dabei. Den QR-Code scannen oder den Code eintippen.",
    startRound: "Starte die Runde",
    questionOf: "Frage {n} von {total}",
    secondsLeft: "Noch {s} s",
    answered: "{n} von {total} haben geantwortet",
    revealNow: "Auflösen",
    countsLabel: "Wie viele was gewählt haben",
    next: "Nächste Frage",
    toPodium: "Zum Podest",
    podium: "Podest",
    newRound: "Neue Runde",
    joinTitle: "Mitspielen",
    joinLead: "Gib den Code vom Bildschirm ein und einen Namen, den die anderen sehen.",
    code: "Code",
    codeHint: "Die sechs Ziffern auf dem Bildschirm",
    nickname: "Dein Name im Spiel",
    nicknameHint: "Alle in dieser Runde sehen ihn. Höchstens 24 Zeichen.",
    signedInAs: "Du spielst als {name}.",
    join: "Spiel mit",
    joinAnother: "Spiel bei einer anderen Runde mit",
    inLobby: "Du bist dabei. Gleich geht es los.",
    start: "Starten",
    sending: "Wird ausgewertet …",
    retry: "Nochmals senden",
    sent: "Antwort gesendet. Gleich kommt die Auflösung.",
    tooLate: "Die Zeit ist um.",
    right: "Richtig",
    wrong: "Falsch",
    noAnswer: "Keine Antwort",
    plusPoints: "+{n} Punkte",
    standing: "Platz {rank} · {score} Punkte",
    rightAnswer: "Richtig war: {answer}",
    waitNext: "Die nächste Frage kommt, sobald die Leitung weitergeht.",
    practiseOn: "Üb allein weiter",
    share: "Teilen …",
    copy: "Link kopieren",
    copied: "Link kopiert",
    shareLandmark: "Herausforderung teilen",
    linkLabel: "Link zur Herausforderung",
    stored: "Gespeichert werden nur der Name, den du eingibst, und deine Antworten (richtig oder falsch) mit den Punkten: bei einer Herausforderung 30 Tage, bei einer Live-Runde bis 2 Stunden nach dem letzten Zug.",
    privacyLink: "Datenschutz",
    errors: {
      gone: "Diese Runde gibt es nicht mehr.",
      taken: "Diesen Namen hat in dieser Runde schon jemand. Nimm einen anderen.",
      full: "Diese Runde ist voll.",
      over: "Diese Runde ist schon vorbei.",
      nickname: "Gib einen Namen ein.",
      code: "Der Code hat sechs Ziffern.",
      tooMany: "Zu viele Versuche. Warte einen Moment.",
      tooFew: "Dazu gibt es noch nicht genug Fragen. Wähle etwas anderes.",
      network: "Keine Verbindung. Versuch es nochmals.",
      unavailable: "Zusammen üben geht auf dieser Installation nicht: Es gibt keine Datenbank.",
    },
  },

  stammtisch: {
    meet: {
      title: "Leute, die mögen, was du magst",
      off: "Schalte in deinem Profil die Vorschläge ein, dann zeigt dir Heidi hier Leute mit deinen Interessen. Bis dahin sieht niemand deine.",
      turnOn: "Im Profil einschalten",
      noInterests: "Wähl in deinem Profil ein paar Interessen, dann findet Heidi Leute, die sie teilen.",
      choose: "Interessen wählen",
      none: "Noch hat niemand mit deinen Interessen die Vorschläge eingeschaltet. Setz dich trotzdem: Heidi leistet dir Gesellschaft.",
      count: { one: "{n} Person, die auch {topic} mag, ist am Stammtisch.", few: "{n} Leute, die auch {topic} mögen, sind am Stammtisch.", many: "{n} Leute, die auch {topic} mögen, sind am Stammtisch.", other: "{n} Leute, die auch {topic} mögen, sind am Stammtisch." },
      atTables: { one: "{n} sitzt gerade an einem Tisch.", few: "{n} sitzen gerade an einem Tisch.", many: "{n} sitzen gerade an einem Tisch.", other: "{n} sitzen gerade an einem Tisch." },
      someone: "Jemand",
      shares: "mag auch {topics}",
      join: "An den Tisch: {topics}",
      privacy: "Gezeigt werden nur selbst gewählte Namen und gemeinsame Interessen. Nie eine E-Mail-Adresse oder ein Foto.",
    },
    title: "Stammtisch",
    lead: "Red mit anderen, die Züridütsch lernen: zu zweit oder in der Gruppe, über eine Situation oder ein eigenes Thema. Je mehr du lernst, desto mehr kannst du spielen.",
    door: "Setz dich an den Stammtisch",
    doorTitle: "Stammtisch",
    doorLead: "Red mit anderen Lernenden auf Züridütsch. Heidi hilft dir beim Schreiben und setzt sich dazu, wenn gerade niemand da ist.",
    signIn: "Für den Stammtisch brauchst du ein Konto: Du redest mit echten Menschen, und sie sollen sich auf dich verlassen können.",
    unavailable: "Der Stammtisch geht auf dieser Installation nicht: Es gibt keine Datenbank.",
    loading: "Einen Moment …",
    adultTitle: "Bevor du dich setzt",
    adultLead: "Am Stammtisch redest du mit Fremden. Drei Dinge gelten für alle:",
    adultRules: [
      "Der Stammtisch ist für Erwachsene.",
      "Heidi liest mit und filtert, was niemand lesen müssen soll: Beleidigungen, Anzügliches, Drohungen, Hass.",
      "Wer andere belästigt, redet bald nur noch mit Heidi und bleibt dann draussen.",
    ],
    adultConfirm: "Ich bin 18 oder älter",
    suspended: "Du kannst gerade nicht an den Stammtisch. Ab {when} geht es wieder.",
    backTitle: "Du sitzt noch an einem Tisch.",
    backCta: "Zurück an den Tisch",
    today: "Heute noch {n} Nachrichten",
    learned: "Gelernte Situationen: {n}",
    nextMessages: "Die nächste Situation, die du lernst, gibt dir {n} Nachrichten mehr pro Tag.",
    nextOwn: "Damit schaltest du auch eigene Themen frei.",
    nextGroups: "Damit schaltest du auch Gruppentische frei.",
    learnCta: "Lern eine Situation",
    kindLabel: "Mit wie vielen?",
    pair: "Zu zweit",
    group: "In der Gruppe",
    groupLocked: "Gruppentische schaltest du frei, indem du Situationen lernst.",
    topicLabel: "Worüber?",
    random: "Überrasch mich",
    scene: "Eine Situation",
    sceneLabel: "Situation",
    sceneHint: "Du kannst über die Situationen für den Anfang reden und über jede, die du gelernt hast.",
    own: "Eigenes Thema",
    ownLabel: "Dein Thema",
    ownPlaceholder: "z. B. Wandern am Wochenende",
    ownHint: "Höchstens {max} Zeichen. Heidi liest es, bevor der Tisch aufgeht.",
    ownLocked: "Ein eigenes Thema schaltest du frei, indem du Situationen lernst.",
    find: "Such mir einen Tisch",
    finding: "Heidi sucht einen Tisch …",
    friends: "Mach einen Tisch für Freunde auf",
    friendsHint: "An diesen Tisch kommt nur, wem du den Link gibst.",
    waiting: "Tische, an denen gerade jemand wartet: {n}",
    waitingNone: "Gerade wartet niemand. Mach einen Tisch auf: Heidi setzt sich zu dir, bis jemand kommt.",
    totals: "Bisher: {tables} Tische · {own} eigene Sätze · {goals} Tischziele",
    howTitle: "So läuft es",
    how: [
      "Schreib Züridütsch, so gut du kannst. Geht es noch nicht, zeigt dir Heidi deinen Satz auf Züridütsch, bevor du ihn sendest.",
      "Eigene Sätze geben am meisten Punkte. Zusammen füllt ihr das Tischziel.",
      "Heidis Hilfe und den Filter kannst du jederzeit ausschalten. Ungefiltert liest du nur, wer das auch so gewählt hat.",
      "Ein stiller Tisch wird gelöscht, mit allem, was gesagt wurde.",
    ],
    stored: "Gespeichert wird, was am Tisch gesagt wird, bis der Tisch gelöscht ist. Eine Meldung behält die letzten Sätze der gemeldeten Person, bis sie entschieden ist.",
    privacyLink: "Datenschutz",
    topicIs: "Thema: {topic}",
    alone: "Du bist als Erstes da. Gleich kommt jemand, oder Heidi setzt sich zu dir.",
    heidiHere: "Heidi sitzt bei dir, bis jemand kommt.",
    invite: "Link zum Tisch kopieren",
    invited: "Link kopiert",
    people: "Am Tisch",
    you: "du",
    away: "gerade weg",
    heidi: "Heidi",
    someone: "Jemand",
    meter: "Tischziel: {n} von {goal} Sätzen auf Züridütsch",
    goalReached: "Tischziel erreicht! Punkte für alle am Tisch.",
    score: "{points} Punkte · {own} selbst geschrieben · {helped} mit Heidis Hilfe",
    marks: { own: "selbst geschrieben", suggested: "mit Heidis Hilfe", auto: "von Heidi übersetzt", filtered: "von Heidi gefiltert" },
    filteredEmpty: "Heidi hat hier etwas gefiltert.",
    filteredMine: "Heidi hat das nicht weitergegeben.",
    sentAs: "So kam es an: {text}",
    empty: "Noch hat niemand etwas gesagt. Fang an, oder tipp unten auf einen Satz.",
    placeholder: "Schreib auf Züridütsch …",
    starters: "Zum Anfangen",
    suggestTitle: "So sagt man das auf Züridütsch",
    suggestSend: "So senden",
    suggestEdit: "Ändern",
    suggestOwn: "Meine Worte senden",
    nudge: "Das war noch nicht Züridütsch. Versuch den nächsten Satz im Dialekt.",
    mouth: "Heidi hilft mir beim Schreiben",
    mouthHint: "Aus: Deine Sätze gehen hinaus, wie du sie schreibst, in jeder Sprache.",
    ears: "Heidi filtert, was ich lese",
    earsHint: "Aus: Du liest ungefiltert, was andere ohne Heidis Hilfe schreiben. Drohungen und Hass bleiben gefiltert.",
    filtersTitle: "Heidi am Tisch",
    report: "Melden",
    reportTitle: "{name} melden",
    reportReasons: { insult: "Beleidigung", sexual: "Anzügliches", threat: "Drohung", hate: "Hass", other: "Etwas anderes" },
    reportBlock: "Nie mehr mit dieser Person an einen Tisch",
    reportSend: "Meldung senden",
    reportCancel: "Abbrechen",
    reported: "Gemeldet. Danke, wir schauen es an.",
    leave: "Aufstehen",
    newTable: "Neuer Tisch",
    goneTitle: "Diesen Tisch gibt es nicht mehr.",
    toLobby: "Zum Stammtisch",
    offline: "Keine Verbindung. Heidi versucht es weiter.",
    errors: {
      adult: "Bestätige zuerst, dass du 18 oder älter bist.",
      suspended: "Du kannst gerade nicht an den Stammtisch.",
      locked: "Das hast du noch nicht freigeschaltet.",
      topic: "Dieses Thema geht nicht. Versuch ein anderes.",
      unchecked: "Heidi konnte dein Thema gerade nicht lesen. Versuch es gleich nochmals, oder nimm eine Situation.",
      gone: "Diesen Tisch gibt es nicht mehr.",
      full: "Dieser Tisch ist voll.",
      empty: "Schreib zuerst etwas.",
      tooLong: "Das ist zu lang. Höchstens {max} Zeichen.",
      spent: "Deine Nachrichten für heute sind aufgebraucht. Lern eine Situation, dann hast du morgen mehr.",
      retry: "Heidi konnte deinen Satz gerade nicht lesen. Send ihn nochmals.",
      refused: "Das war nicht Züridütsch. Versuch es im Dialekt.",
      muted: "Kurze Pause: In {s} Sekunden kannst du wieder schreiben.",
      tooMany: "Zu schnell. Warte einen Moment.",
      signIn: "Melde dich an, um an den Stammtisch zu kommen.",
      network: "Keine Verbindung. Versuch es nochmals.",
      unavailable: "Der Stammtisch ist gerade nicht erreichbar. Versuch es gleich nochmals.",
    },
  },

  groups: {
    title: "Lerngruppen",
    lead: "Üb mit anderen — Heidi ist dabei. Schreib ihr im Gespräch mit Namen, wenn du etwas wissen möchtest.",
    empty: "Du bist noch in keiner Gruppe.",
    createTitle: "Gruppe eröffnen",
    createHint: "Gib ihr einen Namen. Danach bekommst du einen Link zum Weitergeben.",
    namePlaceholder: "z. B. Mittwoch-Znacht",
    create: "Eröffnen",
    creating: "Wird eröffnet …",
    open: "Öffnen",
    members: "Mitglieder",
    inviteTitle: "Zum Mitmachen einladen",
    inviteHint: "Wer den Link hat, kommt hinein. Gib ihn nur weiter, wenn du das möchtest.",
    qrAlt: "QR-Code zum Einladungslink",
    joinTeam: "{team} lädt dich ein",
    joinTeamLead: "Üb die Sätze, die bei der Arbeit wirklich fallen: ein paar Minuten am Tag, auf deinem Handy. Was du übst, siehst nur du, ausser du zeigst es selbst.",
    startKicker: "Hier fängst du an",
    startLead: "Die erste von {n} Situationen: {focus}. Etwa fünf Minuten.",
    startCta: "Fang an",
    startAll: "Alle Situationen",
    poster: "Plakat zum Aushängen",
    posterTitle: "Üb Züridütsch mit {team}",
    posterLead: "Die Sätze, die bei der Arbeit wirklich fallen. Ein paar Minuten am Tag, auf dem eigenen Handy.",
    posterSteps: ["Code scannen", "Anmelden oder ein Konto anlegen", "Die erste Situation üben"],
    posterFocus: "Im Mittelpunkt: {focus}",
    posterPrint: "Drucken",
    posterFoot: "Kostenlos. Was du übst, sieht nur du, ausser du zeigst es selbst.",
    copyLink: "Link kopieren",
    copied: "Kopiert",
    rotate: "Neuen Link erzeugen",
    rotateHint: "Der alte Link hört sofort auf zu funktionieren.",
    joinTitle: "Du wurdest eingeladen",
    joinBody: "Melde dich an, um mitzumachen.",
    join: "Mitmachen",
    joining: "Einen Moment …",
    joinFailed: "Dieser Link funktioniert nicht mehr.",
    full: "Diese Gruppe ist voll.",
    signInFirst: "Melde dich an, um Lerngruppen zu nutzen.",
    composer: "Nachricht an die Gruppe",
    send: "Senden",
    heidiHint: "Schreib «Heidi», wenn sie antworten soll.",
    notConfigured: "Lerngruppen sind auf dieser Installation noch nicht eingerichtet.",
    failed: "Das hat gerade nicht geklappt. Bitte nochmals versuchen.",
    back: "Zurück zu Mein Bereich",
  },
  speaking: {
    title: "Sprechen",
    lead: "Sprich laut, allein, jetzt — und lass messen, was sich messen lässt. Weiter unten: Webinare und Gesprächsrunden zu Themen, die du selbst vorschlägst.",
    signInFirst: "Melde dich an, um Themen vorzuschlagen und mitzumachen.",
    roundFull: "Diese Runde ist voll.",
    notConfigured: "Sprechrunden sind auf dieser Installation noch nicht eingerichtet.",
    failed: "Das hat gerade nicht geklappt. Bitte nochmals versuchen.",

    roundsTitle: "Nächste Runden",
    roundsEmpty: "Noch keine Runde geplant. Eröffne die erste.",
    webinar: "Webinar",
    circle: "Gesprächsrunde",
    webinarHint: "Eine Person spricht, die anderen hören zu.",
    circleHint: "Alle kommen dran. Höchstens acht Personen.",
    once: "Einmalig",
    weekly: "Jede Woche",
    fortnightly: "Alle zwei Wochen",
    hostedBy: "von",
    attending: "dabei",
    full: "Voll",
    join: "Ich komme",
    leave: "Doch nicht",
    live: "Läuft jetzt",
    joinRoom: "Zum Raum",
    noRoom: "Der Link zum Raum kommt noch.",
    cancelRound: "Runde absagen",
    cancelled: "Abgesagt",

    openTitle: "Runde eröffnen",
    openHint: "Du bist Gastgeberin oder Gastgeber und stehst als Erste in der Liste.",
    roundTitleLabel: "Worum geht es?",
    whenLabel: "Wann",
    durationLabel: "Dauer",
    minutes: "Minuten",
    formatLabel: "Form",
    cadenceLabel: "Wiederholung",
    linkLabel: "Link zum Raum",
    linkHint: "Ein https-Link zu deinem Meeting-Raum. Heidi überträgt selbst kein Video — sie plant die Runde und übt mit dir davor und danach.",
    open: "Eröffnen",
    opening: "Wird eröffnet …",

    boardTitle: "Vorgeschlagene Themen",
    boardLead: "Worüber möchtest du reden? Themen kommen von den Teilnehmenden, nicht von uns.",
    boardEmpty: "Noch keine Vorschläge. Schlag etwas vor, worüber du tatsächlich reden möchtest.",
    proposeTitle: "Thema vorschlagen",
    topicTitleLabel: "Das Thema",
    topicTitlePlaceholder: "z. B. Was am Bahnhof wirklich gesagt wird",
    pitchLabel: "Warum ist das eine Stunde wert?",
    pitchPlaceholder: "Ein Satz genügt.",
    propose: "Vorschlagen",
    proposing: "Einen Moment …",
    wouldCome: "würden kommen",
    imIn: "Ich würde kommen",
    imOut: "Doch nicht",
    scheduled: "Ist geplant",
    scheduleIt: "Runde daraus machen",

    practiceTitle: "Laut üben",
    practiceLead: "Nimm dich auf, wie du über ein Thema sprichst. Eine Minute genügt.",
    record: "Aufnehmen",
    stop: "Fertig",
    recordingNow: "Nimmt auf",
    stopsIn: "Stoppt von selbst in {n} Sek.",
    processingNote: "Dein Browser filtert den Ton trotz unserer Bitte. Pausen können deshalb etwas anders gemessen sein.",
    playbackTitle: "Deine Aufnahme",
    playbackPlay: "Anhören",
    playbackPause: "Anhalten",
    playbackBar: "Stelle in der Aufnahme",
    playbackLegend: "Die hellen Stellen sind deine Pausen. Tippe auf den Balken, um dorthin zu springen.",
    taskSay: "Sag: {meaning}",
    taskIn: "Sag es auf {variety}.",
    taskNext: "Andere Aufgabe",
    taskPick: "Eine Aufgabe nehmen",
    taskFree: "Frei sprechen",
    recordWait: "Einen Moment",
    meaningCheck: "Ist es angekommen?",
    meaningYes: "Angekommen.",
    meaningPartly: "Teilweise angekommen.",
    meaningNo: "Noch nicht angekommen.",
    meaningMissing: "Es fehlte: {point}",
    meaningNeedsText: "Heidi kann Dialekt nicht mitschreiben — tipp, was du gesagt hast.",
    adviceTitle: "Als Nächstes",
    adviceRecordLonger: "Sprich mindestens drei Sekunden.",
    adviceComeCloser: "Geh näher ans Mikrofon.",
    adviceMoveBack: "Geh etwas weiter weg vom Mikrofon.",
    adviceTypeBridge: "Schreib auf, was du gesagt hast, dann kann Heidi es prüfen.",
    adviceSayMissing: "Sag es nochmals, diesmal mit: {point}",
    adviceSayItAgain: "Sag es nochmals, mit deinen eigenen Worten.",
    adviceAgainShorter: "Dasselbe nochmals, in {n} Sekunden.",
    adviceSameAgain: "Dasselbe gleich nochmals.",
    adviceNextTask: "Nimm eine neue Aufgabe.",
    ladderAgain: "Nochmal, kürzer ({n} Sek.)",
    modelTitle: "So steht es im Lernmaterial",
    modelListen: "Anhören (Maschinenstimme)",
    modelMachine: "Das ist eine Maschinenstimme auf Hochdeutsch, kein Mensch.",
    modelNoVoice: "Heidi hat dafür noch keine Zürcher Stimme. Du kannst den Satz lesen, aber hier nicht hören.",
    trendPauses: { fell: "Weniger Pausen als beim ersten Durchgang.", rose: "Mehr Pausen als beim ersten Durchgang.", flat: "Etwa gleich viele Pausen wie beim ersten Durchgang." },
    trendRate: { rose: "Du hast schneller gesprochen als beim ersten Durchgang.", fell: "Du hast langsamer gesprochen als beim ersten Durchgang.", flat: "Du hast etwa gleich schnell gesprochen wie beim ersten Durchgang." },
    again: "Nochmals",
    micDenied: "Ohne Zugriff aufs Mikrofon geht es nicht. Erlaube ihn in der Adressleiste deines Browsers.",
    micUnsupported: "Dieser Browser kann nicht aufnehmen. Versuch es auf dem Handy oder in einem anderen Browser.",
    measured: "Gemessen",

    varietyLabel: "In welcher Sprache übst du?",
    varietyBridge: "Schweizer Hochdeutsch",
    varietyMeasuresOnly: "Heidi misst die Aufnahme auf deinem Gerät. Den Satz tippst du selbst — kein System schreibt Zürichdeutsch zuverlässig auf.",
    varietyTranscribes: "Heidi schreibt mit und kann über deine Wörter reden. Dafür geht die Aufnahme einmal an einen Dienst und wird dort nicht gespeichert.",

    recordedFor: "Aufnahme",
    spokeFor: "gesprochen",
    pauseLabel: "Pausen",
    longestLabel: "längste Pause",
    runLabel: "am Stück",
    rateLabel: "Silben/Sek.",
    wordsLabel: "Wörter",
    seconds: "Sek.",

    saidTitle: "Was hast du gesagt?",
    saidWhy: "Kein System schreibt Zürichdeutsch zuverlässig auf. Die besten übersetzen den Dialekt ins Hochdeutsche und werfen damit genau das weg, was du lernst. Darum tippst du deinen Satz selbst — und das Aufschreiben ist ohnehin die halbe Übung.",
    saidPlaceholder: "Schreib deinen Satz so, wie du ihn gesagt hast.",
    saidCheck: "Prüfen lassen",
    checking: "Wird geprüft …",

    heardTitle: "Das haben wir gehört",
    heardWhy: "Das hat eine Maschine geschrieben, nicht du. Korrigiere, was nicht stimmt — gemessen wird der Text, hinter dem du stehst.",
    heardPlaceholder: "Hier steht, was die Maschine verstanden hat.",
    hearing: "Wird abgehört …",
    heardFailed: "Das Abhören hat nicht geklappt. Schreib deinen Satz selbst — die Messung oben steht ohnehin.",
    grammarTitle: "Grammatik",
    grammarClean: "Nichts gefunden, was einem Zuhörer auffallen würde.",
    grammarNotChecked: "Die Grammatik wurde diesmal nicht geprüft.",
    grammarAlternatives: "Mehrere Möglichkeiten — welche passt, hängt davon ab, was du sagen wolltest.",
    grammarMore: "Die ersten {shown} von {total}.",
    grammarLimit: "Geprüft werden Übereinstimmung, Fälle und Verbformen. Nicht jeder Fehler wird gefunden — etwa die Stellung des Verbs nach «weil».",
    hesitationTitle: "Wo du nach einem Wort gesucht hast",
    hesitationBefore: "{s} s vor «{word}»",
    hesitationNote: "Das Wort nach einer langen Pause ist oft das, nach dem du gesucht hast.",

    feedbackTitle: "Rückmeldung",
    suggestionTitle: "So würde man es hier sagen",
    noSuggestion: "Heidi hat dazu gerade nichts. Die Messung oben steht trotzdem.",
    flaggedSuggestion: "Achtung: in diesem Vorschlag steckt eine Form, die unsere eigene Prüfung beanstandet.",
    foreignForm: "«{form}» ist {origin}. Hier sagt man «{suggest}».",
    foreignFormPlain: "«{form}» kommt aus einer anderen Mundart ({origin}).",
    noScore: "Heidi gibt keine Note. Was hier steht, ist gemessen: wie lange du gesprochen hast und wo die Pausen waren — und welche Wörter aus einer anderen Mundart stammen. Über deine Aussprache steht nichts, weil das niemand ehrlich messen kann.",

    notes: {
      recordingTooShort: "Die Aufnahme ist zu kurz, um etwas darüber zu sagen. Nimm ein paar Sätze auf.",
      recordingTooQuiet: "Wir haben fast nichts gehört. Prüf das Mikrofon und sprich etwas näher heran.",
      recordingClipped: "Das Signal war übersteuert. Geh etwas weiter weg vom Mikrofon — ein Geräteproblem, kein Sprechproblem.",
      longestPause: "Deine längste Pause dauerte {n} Sekunden. Wenn du solche Stellen kürzen möchtest: sag den Satz mit weniger Wörtern, statt nach dem richtigen zu suchen.",
      noLongPauses: "Keine langen Pausen — du bist durchgekommen, ohne stecken zu bleiben.",
      fewerPausesThanBefore: "{n} Pausen weniger als beim letzten Mal.",
      morePausesThanBefore: "{n} Pausen mehr als beim letzten Mal. Das kann am Thema liegen.",
      longerRunsThanBefore: "Du sprachst {n} Sekunden länger am Stück als zuvor.",
      nothingFlagged: "Keine Formen aus einer anderen Mundart gefunden.",
      shareOfRecording: "In {n} % der Aufnahme war Sprache. Der Rest war still — das kann Nachdenken sein oder ein Mikrofon, das zu wenig gehört hat.",
      huntingForWords: "Wenn du sprachst, sprachst du zügig — die Zeit ging in den Pausen verloren. Das ist Wortsuche, nicht Langsamkeit: sag dasselbe gleich noch einmal, dann fällt die Suche weg.",
      cameStraightThrough: "Du bist durchgekommen, ohne lange zu suchen. Nimm beim nächsten Mal ein Thema, das du noch nie laut gesagt hast.",
      filledPauses: "{n} gefüllte Pausen («äh», «ähm»). Das machen Muttersprachler auch — gezählt, nicht beanstandet.",
      spokeTargetInBridge: "Da waren Mundartwörter drin, obwohl du Hochdeutsch geübt hast. In Zürich passiert das dauernd und ist kein Fehler — nur gut zu wissen, wenn du am Schalter bewusst Hochdeutsch sprechen willst.",
    },

    historyTitle: "Deine Aufnahmen",
    historyUnwritten: "Ohne Text — nur gemessen.",
    deleteTake: "Löschen",
    progressDays: "Tage gesprochen",
    progressTakes: "Aufnahmen",
    progressSpoken: "gesprochen",
    progressSeconds: "Sek.",
    progressMinutes: "Min.",
    progressNote: "Gezählt, nicht bewertet. Diese Zahl fällt nie — eine Pause von zwei Wochen kostet nichts.",
    privacy: "Der Ton verlässt dein Gerät nie. Gespeichert werden nur die Messwerte und dein eigener Text — in diesem Browser, nicht bei uns.",
    privacyTranscribed: "In dieser Sprache geht die Aufnahme einmal an einen Dienst, der sie in Text verwandelt, und wird dort nicht gespeichert. Bei uns bleiben nur die Messwerte und der Text — in diesem Browser.",
    checkLimit: "Das waren viele Prüfungen in kurzer Zeit. Warte ein paar Minuten, dann geht es wieder. Deine Messung oben bleibt stehen.",
    checkFailed: "Heidi konnte deinen Satz gerade nicht prüfen. Das liegt an uns, nicht an deinem Satz. Versuch es gleich noch einmal; die Messung oben steht trotzdem.",
  },

  /**
   * Das Whitepaper und die Änderungsliste.
   *
   * Nur das Gerüst steht hier in sieben Sprachen — die Argumentation selbst
   * liegt in `lib/config/paper.ts` und `lib/config/changelog.ts` auf Deutsch
   * und Englisch. Dieselbe Entscheidung wie bei den Branchen und beim
   * Investorenraum, aus demselben Grund: sieben maschinengeprüfte
   * Übersetzungen eines Textes, den hier niemand gegenlesen kann, wären sechs
   * Haftungsrisiken.
   */
  paper: {
    checkLabel: "Selbst nachprüfen",
    sourcesTitle: "Quellen",
  },

  changelog: {
    title: "Änderungen",
    lead: "Was sich geändert hat, mit Datum — und in den Worten von jemandem, der es benutzt.",
    note: "Kein Git-Protokoll. Das Repository ist öffentlich, wer jeden Commit will, findet ihn dort. Hier steht, was jemand gemerkt hätte — Fehler eingeschlossen, denn eine Änderungsliste ohne peinliche Zeilen ist der Beweis, dass das Versprechen «wir zeigen auch, was nicht ging» geschmückt ist.",
    tags: {
      feature: "Neu",
      improvement: "Besser",
      fix: "Behoben",
      platform: "Unterbau",
      breaking: "Bruch",
    },
  },

  organisations: {
    title: "Heidi für Organisationen",
    lead: "Wo Mundart nicht Ihr Problem ist, sondern das Ihrer Leute.",
    stakeLabel: "Was es kostet",
    offerLabel: "Was Heidi tut",
    unknownLabel: "Was wir Sie fragen müssten",
    chooseSector: "Ihr Bereich",
    allSectors: "Alle Bereiche",
    readMore: "Weiterlesen",
    startTitle: "Wie es anfängt, wenn Sie schreiben",
    teamsTitle: "Heidi für Teams",
    teamsBody: "Legen Sie eine Gruppe für Ihr Team an und wählen Sie den Schwerpunkt — etwa die Situationen im Pflegeheim. Ihre Leute üben auf ihren eigenen Geräten und entscheiden selbst, ob sie Ihnen zeigen, in welchen Situationen sie sicher sind. Wer eine Situation beherrscht, erhält dafür einen Nachweis, den Sie über seinen Link prüfen können.",
    teamsCta: "Legen Sie ein Team an",
    passesTitle: "Pässe für Ihre Leute",
    passesBody: "Mit einem Pass kann jemand Heidi im Chat dreimal so viel fragen. Schreiben Sie uns, für wie viele Leute und wie lange. Den Preis und die Zahlungsart vereinbaren wir direkt mit Ihnen, und Sie bekommen einen Code pro Person. Jede Person löst ihren Code im eigenen Konto ein.",
    passesCta: "Fragen Sie Pässe an",
    talk: "Schreiben Sie uns",
  },

  /**
   * Die Situationsseiten.
   *
   * DER MOMENT IST DIE ORDNUNG, nicht die Wortart. Der Wortschatz ist nach
   * Wortarten sortiert und hat dafür ein gutes Argument; für eine Schicht ist
   * es die falsche Ordnung. Niemand betritt eine Übergabe und braucht «die
   * zwölf häufigsten Partikeln» — gebraucht werden vier Sätze darüber, wer
   * schlecht geschlafen hat.
   *
   * «verified» sagt, wie die Sätze geprüft sind: maschinell auf Zürcher Formen.
   * Eine Stärke, als Stärke formuliert — und nichts, was nicht stimmt. Es sagte
   * einmal auch «die Wörter im Idiotikon belegt»; das prüft keine Maschine
   * (Lehnwörter wie «Stress» stehen dort nicht), also steht es hier nicht, bis
   * das Zürcher Lexikon auf dem Fahrplan es prüfen kann.
   */
  situations: {
    title: "Wo du es brauchst",
    lead: "Nicht nach Wortarten geordnet, sondern nach dem Moment: was in dieser Situation wirklich gesagt wird, in der Reihenfolge, in der es kommt.",
    note: "Richtung wie überall hier: zuerst verstehen. Die meisten Sätze hörst du — die wenigen, die du selbst sagst, sind markiert.",
    verified: "Jeder Satz ist maschinell auf Zürcher Formen geprüft: Formen aus anderen Mundarten oder aus Deutschland kommen nicht durch.",
    hear: "Das hörst du",
    say: "Das sagst du",
    /**
     * The button that plays a line said by a person who speaks the variety
     * (`line-voices.tsx`). Only ever on a recorded, approved voice: a line
     * nobody has said has no button.
     */
    voice: "Anhören",
    linesLabel: "Sätze",
    heardLabel: "zum Verstehen",
    grammarLabel: "Was hier immer wieder vorkommt",
    practiseLabel: "Üben",
    backLabel: "Alle Situationen",
    strength: {
      title: "Wie weit du hier bist",
      new: "Noch nicht begonnen",
      met: "Angefangen",
      steady: "Das meiste sitzt",
      sure: "Du verstehst diese Situation",
      claim: "Du verstehst Zürichdeutsch in dieser Situation — geprüft an allen {total} Sätzen, die hier vorkommen.",
      progress: "{held} von {total} Sätzen sitzen",
      stuckNote: "{stuck} davon sind nach einer Pause wiedergekommen und sassen immer noch.",
      remainingTitle: "Diese fehlen noch",
      drill: "Üb diese Situation",
      drillAgain: "Üb weiter",
      noneYet: "Üb diese Situation — dann steht hier, wie weit du bist.",
      localOnly: "Das rechnet dein Browser aus. Es verlässt dieses Gerät nicht.",
      boardTitle: "Wo du stark bist",
      boardLead: "Situation für Situation. Man kann im Pflegeheim sicher sein und im Restaurant nicht — das ist kein Widerspruch, sondern der Punkt.",
      weakest: "Hier lohnt sich das Üben gerade am meisten",
    },
    domains: {
      everyday: {
        title: "Alltag in Zürich",
        lead: "Laden, Tram, Treppenhaus, Telefon, Mittagstisch. Situationen, in denen fast alle jede Woche stehen — und in denen der Raum genau dann ins Hochdeutsche wechselt, wenn er merkt, dass du Mühe hast.",
      },
      care: {
        title: "Alters- und Pflegeheime",
        lead: "Eine Bewohnerin mit Demenz verliert ihre Zweitsprachen zuerst. Was bleibt, ist das Züridütsch ihrer Kindheit — und das ist die Sprache, in der die Schicht läuft.",
      },
      hospitals: {
        title: "Spitäler und Notaufnahmen",
        lead: "Wer in die Notaufnahme kommt, hat Angst und spricht die Sprache von zuhause. Wer am Schalter steht, hat eine Minute.",
      },
      employers: {
        title: "Arbeitgeber mit internationalen Teams",
        lead: "Die Sitzung läuft auf Englisch. Sobald sie informell wird, kippt sie in den Dialekt — und informell ist der Moment, in dem entschieden wird.",
      },
      schools: {
        title: "Schulen und Kindergärten",
        lead: "Der Kindergarten im Kanton Zürich wird auf Mundart geführt. Eltern treffen die Schule an vier Türen: beim Abholen, am Elternabend, am Telefon und auf dem Spielplatz.",
      },
      relocation: {
        title: "Relocation-Dienste für Fachkräfte",
        lead: "In den ersten Wochen trifft man die Schweiz an Türen, die kein Kurs übt: die Wohnungsbesichtigung, die Übergabe, die Krankenkasse, die Suche nach einer Hausärztin.",
      },
    },
    scenes: {
      "apartment-viewing": {
        title: "Die Wohnungsbesichtigung",
        scene: "Die Küche, die Grösse, die Waschküche, Miete und Nebenkosten, ab wann, das Formular und der Betreibungsauszug. Zwanzig Leute im Treppenhaus, zehn Minuten pro Person.",
      },
      "apartment-handover": {
        title: "Die Wohnungsübergabe",
        scene: "Zimmer für Zimmer, ein Riss im Bad, die Schlüssel, die Unterschrift, wo man sich anmeldet. Was nicht im Protokoll steht, gehört beim Auszug dir.",
      },
      "health-insurance": {
        title: "Die Krankenkasse am Telefon",
        scene: "Drei Monate Zeit, die Franchise, die Prämie, der Zahnarzt, eine Offerte per Mail. Schnell gesagt, aus einem Callcenter, mit Wörtern, die niemand erklärt hat.",
      },
      "new-doctor": {
        title: "Eine Hausärztin finden",
        scene: "Eine Praxis, die voll ist, die Warteliste, eine andere Praxis, der erste Termin und das Formular. Zwei Anrufe, und der zweite klappt.",
      },
      "kindergarten-pickup": {
        title: "Abholen im Kindergarten",
        scene: "Wie der Tag war, die Tränen am Morgen, der Waldtag morgen und was mitkommt. Zwei Minuten an der Tür, und der nächste Elternteil wartet.",
      },
      "parents-evening": {
        title: "Am Elternabend",
        scene: "Die Lehrerin, die Hausaufgaben, das Klassenlager und was es kostet, wie man die Schule erreicht. Zwanzig Eltern auf einmal, niemand verlangsamt für einen.",
      },
      "sick-call": {
        title: "Das Kind krank melden",
        scene: "Wie lange, die Hausaufgaben, eine Prüfung am Freitag, die Schulreise, wann es ein Arztzeugnis braucht. Ein Anruf um Viertel vor acht.",
      },
      "playground": {
        title: "Auf dem Spielplatz",
        scene: "Wessen Kind wessen ist, seit wann man hier wohnt, eine Einladung für den Mittwochnachmittag, eine vergessene Jacke. So hört eine Familie auf, neu zu sein.",
      },
      "team-meeting": {
        title: "Die Teamsitzung",
        scene: "Wer was übernimmt, bis wann, ein höflicher Einwand und das Protokoll. Die Sitzung beginnt auf Hochdeutsch und kippt in den Dialekt, sobald es zählt.",
      },
      "coffee-break": {
        title: "In der Kaffeepause",
        scene: "Das Wochenende, ein Kollege, der geht, der schlechte Kaffee, das Mittagessen. Nichts davon ist Arbeit, und genau hier wird die Neue aufgenommen oder nicht.",
      },
      "office-phone": {
        title: "Am Telefon im Büro",
        scene: "Verbinden, jemand ist in der Sitzung, etwas ausrichten, einen Namen buchstabieren. Am Telefon sieht niemand, dass du neu bist.",
      },
      "review-talk": {
        title: "Das Mitarbeitergespräch",
        scene: "Wie es läuft, wo es schwierig ist, Ziele, ein Kurs, Ferien. Freundlich gesagt und entscheidend fürs Jahr.",
      },
      emergency: {
        title: "In der Notaufnahme",
        scene: "Was passiert ist, wo es weh tut, seit wann, die Karte, das Warten. Der Patient hat Angst, und du hast eine Minute.",
      },
      admission: {
        title: "Eintritt auf der Abteilung",
        scene: "Das Zimmer, der Schrank, die Glocke, der Blutdruck und die Frage, die alle vor einer Operation stellen: Darf ich noch essen?",
      },
      discharge: {
        title: "Austritt",
        scene: "Nach Hause, die Tabletten, die Kontrolle, das Arztzeugnis und was tun, wenn es schlimmer wird. Ein Gespräch, an das man sich nachher erinnern muss.",
      },
      "shift-colleagues": {
        title: "Unter Kolleginnen",
        scene: "Einen Tag tauschen, der Dienstplan, ein schneller Kaffee, die Glocke, die wieder läutet. Hier verlangsamt niemand für die Neue.",
      },
      restaurant: {
        title: "Im Restaurant",
        scene: "Vier feste Fragen und eine, die über die Rechnung entscheidet. «Zäme oder separat» wird einmal gefragt, schnell, und wer es falsch versteht, merkt es am ganzen Tisch.",
      },
      "at-work": {
        title: "Bei der Arbeit",
        scene: "Die Sitzung läuft auf Hochdeutsch oder Englisch. Der Gang, die Kaffeemaschine und der Moment, in dem wirklich etwas entschieden wird, tun das nicht.",
      },
      "school-parents": {
        title: "Im Kindsgi",
        scene: "Im Kanton Zürich ist der Kindergarten auf Mundart — das hat die Stimmbevölkerung 2011 so entschieden. Wer Hochdeutsch gelernt hat, merkt das am Elternabend, vor allen anderen.",
      },
      shopping: {
        title: "Im Laden",
        scene: "Vier Fragen, jedes Mal dieselben, an der Kasse mit einer Schlange dahinter — also genau dort, wo Nachfragen am meisten kostet.",
      },
      tram: {
        title: "Im Tram",
        scene: "Durchsagen und Fremde, beide schnell. Die eine Situation, in der Nichtverstehen nicht den Satz kostet, sondern den Nachmittag.",
      },
      neighbours: {
        title: "Im Treppenhaus",
        scene: "Waschküche, Velo im Gang, Abfuhr. Ein Zettel an der Tür ist hier keine Bitte — wer ihn als eine liest, wird zur schwierigen Nachbarin, ohne dass es ihr je jemand sagt.",
      },
      appointment: {
        title: "Am Telefon",
        scene: "Der schwierigste Kanal in jeder Fremdsprache und der, den niemand übt: kein Gesicht, kein Kontext, und jemand, der eine Liste abarbeitet.",
      },
      "small-talk": {
        title: "Am Mittagstisch",
        scene: "Die Szene, wegen der es Heidi gibt. Der Tisch wechselt ins Hochdeutsche, sobald er merkt, dass du kämpfst — und nimmt dir damit genau das weg, was helfen würde.",
      },
      handover: {
        title: "Die Übergabe",
        scene: "Kollegin zu Kollegin, nichts wird verlangsamt, niemand wechselt deinetwegen ins Hochdeutsche. Der schnellste Moment des Tages — und der, der über die ganze Schicht entscheidet.",
      },
      "morning-care": {
        title: "Am Morgen",
        scene: "Kurze Sätze, während beide Hände beschäftigt sind. Hier ist Hochdeutsch nicht die neutrale Variante: Wer mitten in der Pflege die Sprache wechselt, wirkt wie eine andere Person.",
      },
      pain: {
        title: "Wenn etwas weh tut",
        scene: "Schmerz spricht keine Zweitsprache. Wer ihn meldet, formuliert nicht — und wer ihn falsch versteht, hält Schmerz für Unruhe.",
      },
      meals: {
        title: "Essen und Trinken",
        scene: "Die Situation, die am häufigsten vorkommt und auf die sich niemand vorbereitet, weil sie einfach klingt.",
      },
      "evening-unrest": {
        title: "Unruhe am Abend",
        scene: "Jemand will nach Hause, in ein Zuhause, das es seit vierzig Jahren nicht mehr gibt. Was hier hilft, ist kurz, im Präsens und in der Sprache, in der die Person denkt.",
      },
      visitors: {
        title: "Besuch",
        scene: "Plötzlich bist du das Haus. Die Tochter am Sonntagnachmittag beurteilt den Betrieb danach, ob die Person an der Tür ihr folgen konnte.",
      },
      doctor: {
        title: "In der Arztpraxis",
        scene: "Das Telefon hat dir einen Termin verschafft; jetzt kommen Empfang, Wartezimmer und Sprechzimmer. Am Empfang wird schnell gefragt, im Sprechzimmer genau — und bei beidem zählt, dass du die Frage verstanden hast, bevor du antwortest.",
      },
      municipality: {
        title: "Auf der Gemeinde",
        scene: "Wer nach Zürich zieht, meldet sich an — meist in den ersten Wochen und meist, bevor er einem Satz folgen kann. Die Fragen sind jedes Mal dieselben, und die Person hinter dem Glas stellt sie hundertmal am Tag, entsprechend schnell.",
      },
      "laundry-room": {
        title: "In der Waschküche",
        scene: "Der Plan an der Wand ist ein Gesetz, das niemand erklärt. Wer das Sieb nicht putzt oder am falschen Tag wäscht, hört davon — selten direkt, meistens auf einem Zettel.",
      },
      apero: {
        title: "Am Apéro",
        scene: "Ein Glas in der Hand, niemand muss bleiben, alle reden Mundart. Hier beginnt eine Zürcher Bekanntschaft — und «Mer sött emal öppis zäme mache» ist herzlich gemeint, aber keine Einladung.",
      },
      "indirect-no": {
        title: "Wenn Nein nicht Nein heisst",
        scene: "In Zürich wird selten direkt abgelehnt. «Das isch ächli schwirig» oder «Mer chönnt sich das überlegge» ist oft schon die Antwort, höflich verpackt — wer es wörtlich nimmt, wartet auf etwas, das längst gesagt wurde.",
      },
      buenzli: {
        title: "Mit einem Bünzli",
        scene: "«Bünzli» ist das Zürcher Wort für den Nachbarn, der die Hausordnung kennt und sie durchsetzt — Waschtag, Nachtruhe, Karton. Er meint es selten böse. Wer sich rechtfertigt, verliert; wer sich bedankt und fragt, wo es steht, hat Ruhe.",
      },
      "relative-phone": {
        title: "Angehörige am Telefon",
        scene: "Die Tochter ruft an und fragt, wie es der Mutter geht. Kein Gesicht, keine Geste, niemand spricht langsamer — und was sie hört, ist alles, was sie von diesem Tag weiss.",
      },
      "pain-detail": {
        title: "Schmerzen genauer",
        scene: "Wo genau, wie es sich anfühlt, seit wann, wie stark. Das Gespräch nach dem ersten «Es tut weh» — fragen, und die Antwort verstehen.",
      },
      "medication-round": {
        title: "Medikamentenrunde",
        scene: "Am Bett, mit den Tabletten in der Hand: Welche ist das, hatte ich die nicht schon, muss ich alle nehmen? Und der Morgen, an dem jemand keine will.",
      },
      "first-day": {
        title: "Der erste Tag im Heim",
        scene: "Welches Zimmer, wo ist das Bad, wann gibt es Znacht. Kleine Fragen am ersten Tag — und hinter jeder steht die grosse, ob man hier bleiben muss.",
      },
      "washing-dressing": {
        title: "Waschen und Anziehen",
        scene: "Die Sätze, bevor eine Hand jemanden berührt: Darf ich, ist es recht so, wann soll ich aufhören. Und was jemand sagt, der den letzten Knopf selbst zumachen will.",
      },
      "night-check": {
        title: "Der Rundgang in der Nacht",
        scene: "Eine Tür, die um zwei aufgeht, ist zuerst ein Schreck. Darum sagt der erste Satz, wer da ist. Danach das kürzeste Gespräch des Tages: wach, zu warm, etwas gehört, schlecht geträumt.",
      },
      "doctor-rounds": {
        title: "Auf der Visite",
        scene: "Der Arzt fragt schnell und auf Mundart, von Kollege zu Kollegin. Die Antworten sind kurze Tatsachen aus der Nacht: schlecht geschlafen, Schmerzen gehabt, um zehn etwas bekommen.",
      },
      "at-the-door": {
        title: "An der Haustür",
        scene: "Mantel an, Handtasche in der Hand, die Tür ist zu — und sie muss heim, der Zug fährt gleich, die Kinder kommen um vier von der Schule. Am Abend ist es dieselbe Unruhe im Gang — hier ist es Mittag, und die Sätze gehen mit ihr: in den Garten, zu einem Kaffee, und zurück.",
      },
      pharmacy: {
        title: "In der Apotheke",
        scene: "Was hast du, für wen, seit wann — über die Theke, mit Leuten hinter dir. Und dann der Teil, den niemand wiederholt: wie oft, wie lange, und wann doch zum Arzt.",
      },
      "post-office": {
        title: "Auf der Post",
        scene: "Ein Paket aufgeben und eines abholen. Beide Male feste Fragen — wohin, was ist drin, wo ist der Ausweis — im Tempo von jemandem, der sie den ganzen Tag stellt.",
      },
      repair: {
        title: "Etwas ist kaputt",
        scene: "Der Wasserhahn tropft, die Heizung bleibt kalt, und der Abwart muss es erfahren. Erst die Meldung, dann am nächsten Tag die Antwort: was geflickt ist und was noch dauert.",
      },
      bank: {
        title: "Auf der Bank",
        scene: "Ein Konto eröffnen: was sie von dir brauchen, was mit der Post kommt, wo du unterschreibst, was es kostet. Ein Schalter, an dem nichts halb verstanden bleiben darf.",
      },
      coiffeur: {
        title: "Beim Coiffeur",
        scene: "Zwanzig Minuten auf dem Stuhl, und jede Frage geht an den Spiegel. Die Hälfte ist der Schnitt, die andere Hälfte das Gespräch nebenbei — und das ist auf Mundart.",
      },
      bakery: {
        title: "In der Bäckerei",
        scene: "Die kürzesten Sätze der Stadt, und die Schlange hört jeden. Gipfeli, Weggli, Zopf — und Fragen aus zwei Wörtern: am Stück oder geschnitten, hier oder zum Mitnehmen.",
      },
      "asking-the-way": {
        title: "Nach dem Weg fragen",
        scene: "Die Frage ist leicht und geht in jedem Deutsch. Die Antwort kommt auf Mundart, im Gehen, mit einer Hand, die irgendwohin zeigt: geradeaus, bei der Ampel links, über die Brücke.",
      },
      badi: {
        title: "In der Badi",
        scene: "An der Kasse Preise und Kästchen. Auf der Wiese Fremde, die fragen, ob hier noch frei ist — und ein Bademeister, der sagt, was man nicht darf.",
      },
      verein: {
        title: "Ein Abend im Verein",
        scene: "Der erste Abend, und die erste Regel fällt in der ersten Minute: Hier sagen sich alle du. Danach: wann, wie viel, und was du ans Sommerfest mitbringst.",
      },
      "police-stop": {
        title: "Von der Polizei angehalten",
        scene: "Jemand in Uniform spricht dich an: Ausweis, Wohnort, seit wann du hier bist. Der wichtigste Satz ist deiner: dass du es nicht verstanden hast und es bitte langsamer hören möchtest.",
      },
      "emergency-call": {
        title: "144 anrufen",
        scene: "Zuerst wird gefragt, wo, dann was. Ob die Person wach ist, ob sie atmet, und dann bleibst du am Telefon. Im Ernstfall gilt: anrufen und in der Sprache reden, die du hast.",
      },
      "emergency-patient": {
        title: "Als Patientin oder Patient im Notfall",
        scene: "Dasselbe Gespräch wie auf der Notfallstation, von der anderen Seite: Du bist ausgerutscht, du wirst gefragt, wo es weh tut, seit wann, und ob du allergisch bist.",
      },
    },
  },

  /**
   * Der geführte Durchgang durch EINE Situation — `lib/domain/situations/`.
   * Fünf Teile: Auftakt, zuhören, du bist dran, noch einmal das Ganze, Schluss.
   * Dazu die Zustände einer Situation in der Liste und der Grund für die
   * nächste. Kein Punktestand und keine Note zur Aussprache (HEIDI.md §8).
   */
  /** A native speaker reading the situations line by line (`line_reviews`). */
  /**
   * `/culture`: what a line means here and how to put it. The page is built
   * from data that already carries its sources (`lib/situations/conventions.ts`,
   * the scenes, the dialect register); these are only its headings and leads.
   * Nothing here states a custom: a sentence about how people behave belongs
   * in `situationRun.follow.conventions`, where it must name a source.
   */
  culture: {
    eyebrow: "Sprache und Sitten",
    title: "Was hier üblich ist",
    lead: "Manche Sätze versteht man Wort für Wort und trotzdem falsch. Hier steht, was in Zürich mit einem Satz gemeint ist, wie man etwas sagt, ohne anzuecken, und welche Wörter verraten, woher jemand kommt.",
    conventions: { title: "Wie man es hier sagt", lead: "Gepflogenheiten, die an einem Satz hängen. Jede steht mit ihrer Quelle da und mit den Sätzen, an denen du sie übst.", inScene: "Aus «{scene}»", sources: "Quellen:" },
    scenes: { title: "Wenn die Wörter leicht sind und die Bedeutung nicht", lead: "Situationen, in denen nicht die Wörter schwer sind, sondern was mit ihnen gemeint ist.", start: "Anfangen" },
    words: { title: "Ein Wort, viele Orte", lead: "Dieselbe Sache heisst nicht überall gleich. Die Formen sind im Sprachatlas am Ort der jeweiligen Mundart abgelesen.", link: "Zwei Mundarten vergleichen" },
    more: { title: "Weiterlesen" },
    native: { title: "Du bist von hier?", lead: "Was hier steht, ist wenig, und das mit Absicht: Über Gepflogenheiten schreiben wir nur, was sich belegen lässt. Wenn du Zürichdeutsch sprichst, lies die Sätze gegen und sag sie einmal. Daraus wird der Rest.", link: "Sätze gegenlesen" },
  },
  nativeReview: {
    title: "Sagt man das so?",
    lead: "Du sprichst Zürichdeutsch? Dann lies diese Sätze und sag uns, ob man es wirklich so sagt. Eine Situation dauert etwa zehn Minuten. Nimm eine, die du aus deinem eigenen Alltag oder Beruf kennst.",
    kept: "Kein Konto nötig. Deine Antworten gehen an die Menschen, die Heidi schreiben; sie korrigieren die Sätze danach von Hand. Gespeichert wird, was du antwortest, mit einer zufälligen Kennung aus diesem Browser, ohne Namen.",
    origin: "Zum Schluss, wenn du magst: Woher kommt dein Dialekt?",
    originExample: "z. B. Zürcher Oberland",
    progress: "{done} von {total} Sätzen",
    meant: "Gemeint:",
    ok: "So sagt man es",
    wrong: "Das sagt niemand so",
    unsure: "Bin nicht sicher",
    better: "Wie würdest du es sagen? (freiwillig)",
    send: "Senden",
    noted: "Danke, ist notiert.",
    failed: "Das ist nicht angekommen. Tipp noch einmal.",
    done: "Alle Sätze gelesen. Danke!",
    doneLead: "Jede Antwort macht Heidi für die Menschen besser, die damit lernen.",
    next: "Nächste Situation",
    all: "Alle Situationen zum Gegenlesen",
    invite: "Du sprichst Zürichdeutsch? Lies diese Sätze gegen.",
    orgTitle: "Deine eigenen Leute lesen gegen",
    orgBody: "Wer in deinem Team Zürichdeutsch spricht, kann jede Situation Satz für Satz prüfen: ein Tipp pro Satz, ohne Konto, etwa zehn Minuten pro Situation. Was nicht stimmt, korrigieren wir, und die Situation sagt danach offen, wie viele Sätze gegengelesen sind.",
    orgLink: "Sätze gegenlesen",
    hello: "Schön, dass du da bist.",
    intro: "Du hast diesen Link bekommen, weil du Zürichdeutsch sprichst. Mit Heidi lernen Menschen, die neu hier sind, den Dialekt zu verstehen, zum Beispiel für die Arbeit im Pflegeheim. Die Sätze dafür hat noch niemand geprüft, der damit aufgewachsen ist. Das kannst nur du: Es gibt keine falschen Antworten, nur dein Sprachgefühl.",
    partial: "Ein Tipp pro Satz. Du musst nicht alle machen: Jede Antwort ist sofort gespeichert und hilft.",
    other: "Geht, ich sag’s anders",
    originWhy: "Im Oberland sagt man manches anders als in der Stadt. So verstehen wir, warum zwei Menschen verschieden antworten.",
    share: "Kennst du noch jemanden, der Zürichdeutsch spricht?",
    shareButton: "Link weiterschicken",
    shareText: "Sprichst du Zürichdeutsch? Hilf zehn Minuten mit: Lies Sätze gegen für Menschen, die den Dialekt lernen.",
    copied: "Link kopiert.",
    /**
     * Saying a line aloud for learners (`lib/domain/review/recordings.ts`).
     * `consent` stands beside the send button and is what the reader agrees
     * to: change it only together with what the product does with a recording.
     */
    record: {
      offer: "Magst du den Satz einmal sagen? So hören Lernende eine echte Stimme aus Zürich.",
      start: "Aufnehmen",
      stop: "Fertig",
      again: "Nochmal",
      send: "Aufnahme senden",
      consent: "Mit «Aufnahme senden» erlaubst du, dass Heidi sie Lernenden vorspielt. Gespeichert wird sie ohne Namen, und du kannst sie hier jederzeit zurücknehmen.",
      sending: "Wird gesendet …",
      kept: "Danke, angekommen. Wir hören jede Aufnahme an, bevor Lernende sie hören.",
      takeBack: "Aufnahme zurücknehmen",
      takenBack: "Zurückgenommen und gelöscht.",
      failed: "Das ist nicht angekommen. Tipp nochmal.",
      denied: "Das Mikrofon ist für diese Seite gesperrt. Erlaube es in den Einstellungen des Browsers.",
      unsupported: "Dieser Browser kann hier nicht aufnehmen.",
      short: "Das war zu kurz. Sag den ganzen Satz.",
    },
  },
  /** The mastery panel (`mastery-panel.tsx`, `docs/mastery.md`). */
  mastery: {
    title: "Wie gut sitzt es?",
    percent: "{n} %",
    complete: "Alles sitzt: Wörter, Sätze, jede Stufe, ohne Fehler an mehreren Tagen.",
    words: "Wörter: {known} von {total}",
    sentences: "Sätze verstanden: {understood} von {total}",
    grammar: "Grammatik",
    states: {
      new: "neu",
      learning: "am Lernen",
      holds: "sitzt",
    },
    accuracy: "Zuletzt richtig: {right} von {asked}",
    accuracyNone: "In den letzten 14 Tagen noch keine Antworten.",
    clean: "Fehlerfreie Runden an verschiedenen Tagen: {n} von {of}",
    hardest: "Schwierigste Stufe geschafft: {passed} (hier bis {offered})",
    hardestNone: "Noch keine Stufe geschafft (hier bis {offered})",
    tiers: {
      easy: "Leicht",
      medium: "Mittel",
      hard: "Schwer",
    },
    weak: "Noch nicht sicher",
    weakKinds: "{n} Aufgabenarten noch nicht auf der schwierigsten Stufe",
    more: "und {n} weitere",
    less: "Weniger zeigen",
    overall: "Alles zusammen: {n} %",
  },
  situationRun: {
    safety: "Diese Sätze hat noch keine Person gelesen, die Zürichdeutsch als Muttersprache spricht. Hier zählt jedes Wort: Im Ernstfall ruf an und sprich in der Sprache, die du am besten kannst.",
    brief: {
      lines: "{n} Sätze",
      parts: "Die ganze Situation hat {n} Sätze: {hear} verstehst du, {say} sagst du selbst.",
      part: "Teil {n} von {of}",
      minutes: "etwa {n} Min.",
      start: "Los",
      resume: "Weitermachen bei Schritt {n} von {total}",
      again: "Von vorn beginnen",
      allLines: "Alle Sätze ansehen",
    },
    follow: {
      /**
       * NOT «Zuhören». A run's lines are printed, never played: no recording
       * of them exists, and §6 allows dialect audio only from a recorded
       * person, never a device voice. A step labelled «Zuhören» with nothing
       * to hear was reported as broken (2026-12-02).
       */
      title: "Verstehen",
      progress: "Satz {n} von {total}",
      question: "Was ist gemeint?",
      word: "Was heisst «{word}» hier?",
      which: "Welcher Satz ist Züridütsch?",
      back: "Wie sagt man das auf Züridütsch?",
      whyStandard: "«{wrong}» ist Hochdeutsch. Auf Züridütsch: «{right}».",
      whyElsewhere: "«{wrong}» sagt man anderswo ({origin}). Auf Züridütsch: «{right}».",
      close: "Fast. «{wrong}» ist auch Schweizerdeutsch, nur nicht die Zürcher Form.",
      whyArticle: "«{noun}» steht nie mit «{wrong}». Auf Züridütsch: «{right} {noun}».",
      whyOther: "«{wrong}» ist nicht die Zürcher Form. Auf Züridütsch: «{right}».",
      verify: "Stimmt das?",
      claim: "Behauptung",
      yes: "Stimmt",
      no: "Stimmt nicht",
      readOnly: "Zu diesem Satz gibt es keine Frage. Lies ihn einfach.",
      knownToday: "Diesen Satz hast du heute schon richtig beantwortet. Lies ihn noch einmal und mach weiter.",
      german: "Auf Deutsch",
      listen: "«{word}» heisst «{means}»",
      /**
       * What a line does beyond its words (`lib/situations/conventions.ts`):
       * one sentence per convention id, shown after a heard line is answered,
       * above a line the learner builds, and on the scene's list of lines.
       * Each is held to the sources its id names; reword, never widen.
       */
      convention: "Was hier üblich ist",
      conventions: {
        "request-is-instruction": "In der Deutschschweiz ersetzt die höfliche Frage oft die Anweisung und gilt gleich viel: Wer die Arbeit verteilt und so fragt, erwartet, dass es gemacht wird.",
        "order-as-a-wish": "Bestellt wird als Wunsch: «Ich hett gärn …». «Ich krieg …» ist in Deutschland ganz normal und nicht unhöflich gemeint; in der Deutschschweiz klingt es schroff.",
      },
      transfer: "Noch einmal «{word}», in einem anderen Satz.",
      next: "Weiter",
      skip: "Überspringen",
    },
    turn: {
      title: "Jetzt du",
      build: "Setz den Satz zusammen",
      after: "Die Antwort",
      speak: "Sag es laut",
      speakNote: "Du hörst dich danach selbst an und siehst den Satz auf Züridütsch. Eine Note gibt es nicht: Keine Maschine kann beurteilen, wie Mundart klingt.",
      speakIn: "Sag das auf Züridütsch:",
      understoodAsk: "Hat mich eine Maschine verstanden?",
      understoodNote: "Schickt diese eine Aufnahme zum Mitschreiben; gespeichert wird sie nicht. Spracherkennung schreibt Hochdeutsch, auch wenn du Züridütsch sprichst.",
      understoodBusy: "Hört zu …",
      understoodHeard: "Das hat die Maschine verstanden",
      understoodYes: "Das ist, was du sagen wolltest.",
      understoodPart: "Du wolltest sagen: «{meaning}». Bei Mundart verhört sich eine Maschine oft. Hör dir deine Aufnahme an und vergleiche selbst.",
      understoodNone: "Die Maschine hat keine Wörter erkannt. Bei einem kurzen Satz in Mundart passiert das oft und sagt wenig über dich.",
      understoodFailed: "Das Mitschreiben ist gerade nicht erreichbar.",
      understoodStandard: "Die Maschine schreibt Hochdeutsch, nicht was du wörtlich gesagt hast.",
      understoodWhy: "Warum kein Züridütsch?",
      skip: "Jetzt nicht sprechen",
    },
    replay: {
      title: "Noch einmal das Ganze",
      lead: "Das ganze Gespräch der Reihe nach, diesmal ohne Deutsch.",
      done: "Weiter zum Schluss",
      all: "Alles zeigen",
    },
    ending: {
      title: "Das war die Situation",
      followed: "Du bist {x} von {y} Sätzen gefolgt",
      partLeft: "Die Situation geht weiter: Teil {n} von {of} kommt als Nächstes.",
      nextPart: "Weiter mit Teil {n}",
      built: "Zusammengesetzt: {right} von {of}",
      transfer: "Wörter im neuen Satz wiedererkannt: {right} von {of}",
      spoken: "Laut gesagt: {n}",
      revisit: "Diese Sätze lohnen einen zweiten Blick",
      revisitNone: "Kein Satz ist dir entgangen.",
      next: "Als Nächstes",
      nextNone: "Du bist allen Situationen gefolgt, und keine ist gerade wieder dran.",
      comeBack: {
        one: "Komm in {n} Tag wieder: Dann kommen diese Sätze noch einmal.",
        few: "Komm in {n} Tagen wieder: Dann kommen diese Sätze noch einmal.",
        many: "Komm in {n} Tagen wieder: Dann kommen diese Sätze noch einmal.",
        other: "Komm in {n} Tagen wieder: Dann kommen diese Sätze noch einmal.",
      },
      toList: "Alle Situationen",
    },
    review: {
      none: "Diese Sätze sind noch nicht von einer Muttersprachlerin oder einem Muttersprachler gelesen.",
      some: "{reviewed} von {total} Sätzen hat eine Muttersprachlerin oder ein Muttersprachler gelesen.",
      all: "Alle Sätze hat eine Muttersprachlerin oder ein Muttersprachler gelesen.",
    },
    states: { new: "Neu", started: "Angefangen", followed: "Gefolgt", due: "Wieder dran" },
    progress: "{x} von {y} gefolgt",
    continue: "Weiter: {title}",
    why: {
      started: "Du hast sie angefangen.",
      due: "Es ist Zeit, sie wieder zu hören.",
      warmup: "Hier wurde es beim Aufwärmen schwierig.",
      chosen: "Du hast sie selbst ausgewählt.",
      reason: "Das passt zu dem, wofür du lernst.",
      domain: "Das spielt am selben Ort.",
      any: "Das ist die nächste, die du noch nicht kennst.",
    },
    groups: { yours: "Deine Situationen", near: "Am selben Ort", rest: "Alle anderen" },
    speakers: { learner: "Du", other: "Die andere Person" },
    registers: { formal: "mit «Sie»", informal: "mit «du»" },
  },
  /** The shell: the menu, the personal page's summary, small shared labels. */
  shell: {
    feedback: "Rückmeldung geben",
    more: "Mehr",
    moreLead: "Deine Situationen, dein Fortschritt im Einzelnen, deine Wörter, Gespräche und Gruppen",
    dueBoth: "Heute {n} zum Wiederholen: {questions}, {words}",
    questionsShort: {
      one: "1 Frage",
      few: "{n} Fragen",
      many: "{n} Fragen",
      other: "{n} Fragen",
    },
    wordsShort: {
      one: "1 Wort",
      few: "{n} Wörter",
      many: "{n} Wörter",
      other: "{n} Wörter",
    },
    reviewQuestions: {
      one: "1 Frage wiederholen",
      few: "{n} Fragen wiederholen",
      many: "{n} Fragen wiederholen",
      other: "{n} Fragen wiederholen",
    },
    reviewWords: {
      one: "1 Wort wiederholen",
      few: "{n} Wörter wiederholen",
      many: "{n} Wörter wiederholen",
      other: "{n} Wörter wiederholen",
    },
    startRound: "Üb eine Runde",
    courseTitle: "Dein Kurs",
    courseProgress: "{started} von {total} Situationen angefangen",
    courseOpen: "Alle Situationen",
    resumeOpen: "Üb weiter",
    minutes: "{n} Min.",
  },

  /**
   * The languages of Switzerland: the home section, `/languages` and its form.
   * The STATUS of each language is a fact and lives in `lib/config/languages.ts`.
   */
  languages: {
    title: "Die Sprachen der Schweiz",
    tagline: "Heidi. Die Sprache, in der du lebst.",
    lead: "Heidi soll der Ort werden, an dem man die Sprachen der Schweiz lernt — für Menschen, die hier leben. Heute gibt es eine davon: Zürichdeutsch. Die anderen sind geplant. Wann, wissen wir noch nicht; darum steht hier kein Datum.",
    homeLead: "Heute lernst du hier Zürichdeutsch. Die anderen Sprachen des Landes sind geplant.",
    homeCta: "Sieh dir alle Sprachen an",
    builtBy: "Gebaut in Zürich, von jemandem, der selbst hierhergezogen ist.",
    status: {
      available: "Jetzt verfügbar",
      planned: "Geplant",
    },
    items: {
      "gsw-zh": {
        name: "Zürichdeutsch",
        body: "Verstehen, was in Zürich gesprochen wird, und mitreden: Situationen, Grammatik, Wortschatz und Übungen.",
      },
      gsw: {
        name: "Weitere Schweizer Dialekte",
        body: "Bern, Basel, Wallis und die anderen Mundarten der Deutschschweiz.",
      },
      de: {
        name: "Hochdeutsch",
        body: "Die Schriftsprache der Deutschschweiz: für Briefe, Behörden und die Arbeit.",
      },
      fr: {
        name: "Französisch",
        body: "Die Sprache der Romandie.",
      },
      it: {
        name: "Italienisch",
        body: "Die Sprache des Tessins und der Bündner Südtäler.",
      },
      rm: {
        name: "Rätoromanisch",
        body: "Die vierte Landessprache, gesprochen in Graubünden.",
      },
    },
    start: "Fang jetzt an",
    notify: "Sag mir Bescheid",
    more: "Mehr erfahren",
    honest: "Diese Liste zeigt uns, welche Sprache wir als Nächstes bauen sollen. Das ist kein Versprechen und keine Warteliste mit Termin.",
    form: {
      title: "Sag mir Bescheid",
      lead: "Wir schreiben dir einmal, wenn es die Sprache gibt. Sonst nichts.",
      language: "Welche Sprache?",
      email: "Deine E-Mail-Adresse",
      region: "Kanton oder Region (freiwillig)",
      regionHint: "Wo du lebst oder hinziehen möchtest.",
      consent: "Ich bin einverstanden, dass Heidi meine Adresse, die Sprache und die Region speichert — nur um zu sehen, welche Sprache als Nächstes gebaut wird, und um mir einmal zu schreiben, wenn es sie gibt.",
      submit: "Eintragen",
      done: "Eingetragen. Wir schreiben dir, wenn es {language} gibt. Eine Bestätigungs-Mail kommt nicht.",
      privacy: "Was wir speichern",
      errorEmail: "Das sieht nicht nach einer E-Mail-Adresse aus.",
      errorConsent: "Ohne dein Einverständnis speichern wir nichts.",
      errorLater: "Das hat gerade nicht geklappt. Versuch es später nochmals.",
      errorMany: "Zu viele Versuche. Wart einen Moment.",
      // With mail switched on: the wish counts once the link in the one mail was opened.
      doneConfirm: "Fast fertig. Wir haben dir eine Mail geschickt: Öffne den Link darin, damit dein Eintrag für {language} zählt.",
      confirmed: "Bestätigt. Wir schreiben dir, wenn es die Sprache gibt.",
      confirmExpired: "Dieser Link gilt nicht mehr. Trag dich einfach nochmals ein.",
    },
  },
  /**
   * Mail: account mail (`auth`) and the practice reminder (`reminder`).
   * `{site}` is the product's name, `{code}` a sign-in code, `{n}` a count;
   * `**…**` marks the figure a mail client shows in bold.
   */
  mail: {
    auth: {
      subject: {
        verify: "Bestätige deine E-Mail-Adresse für {site}",
        magicLink: "Dein Anmeldelink für {site}",
        reset: "{site}: Passwort zurücksetzen",
      },
      lead: {
        verify: "Dein Konto funktioniert schon. Öffne diesen Link, um die Adresse zu bestätigen — dann erreicht dich {site}, wenn du einmal dein Passwort vergisst:",
        magicLink: "Öffne diesen Link, um dich bei {site} anzumelden:",
        reset: "Öffne diesen Link, um ein neues Passwort festzulegen:",
      },
      code: "Auf einem anderen Gerät? Gib dort diesen Code ein: {code}",
      expires: "Der Link gilt 10 Minuten.",
      ignore: "Wenn du das nicht angefordert hast, kannst du diese E-Mail ignorieren.",
      heading: {
        verify: "Bestätige deine Adresse",
        magicLink: "Dein Link zum Anmelden",
        reset: "Neues Passwort festlegen",
      },
      button: {
        verify: "Adresse bestätigen",
        magicLink: "Bei {site} anmelden",
        reset: "Passwort festlegen",
      },
      reason: {
        verify: "Du hast gerade ein Konto bei {site} erstellt.",
        magicLink: "Du hast diesen Link gerade angefordert.",
        reset: "Du hast gerade ein neues Passwort angefordert.",
      },
    },
    reminder: {
      subject: {
        one: "1 Frage wartet auf dich",
        few: "{n} Fragen warten auf dich",
        many: "{n} Fragen warten auf dich",
        other: "{n} Fragen warten auf dich",
      },
      heading: {
        one: "Heute ist **1 Frage** fällig",
        few: "Heute sind **{n} Fragen** fällig",
        many: "Heute sind **{n} Fragen** fällig",
        other: "Heute sind **{n} Fragen** fällig",
      },
      preheader: "Der beste Zeitpunkt zum Festigen: etwa drei Minuten.",
      lead: "Jetzt ist der richtige Moment, diese Wörter und Sätze zu festigen. Drei Minuten, und du behältst sie ein paar Tage länger.",
      stats: {
        due: "fällig",
        streak: "Tage in Folge",
      },
      recall: "Eines davon — weisst du noch, was es heisst?",
      button: "Üben",
      reason: "Du bekommst diese Mail, weil du in {site} Erinnerungen eingeschaltet hast — höchstens alle zwei Tage und nur, wenn mindestens fünf Fragen fällig sind. Nach drei unbeantworteten hören wir von selbst auf.",
      unsubscribe: "Nicht mehr erinnern",
      preferences: "Einstellungen",
    },
    // The one confirmation mail of a language wish. `{language}` is the language's name, `{site}` the product's.
    interest: {
      subject: "Bestätige deinen Eintrag für {language}",
      heading: "Zählt dein Eintrag für {language}?",
      lead: "Jemand hat diese Adresse bei {site} eingetragen, um einmal zu erfahren, wenn es {language} gibt. Wenn du das warst, bestätige es mit einem Klick:",
      button: "Eintrag bestätigen",
      expires: "Der Link gilt sieben Tage.",
      ignore: "Wenn du das nicht warst, tu nichts: Ohne Bestätigung zählt der Eintrag nicht, und wir schreiben dir nicht wieder.",
      reason: "Diese Adresse wurde bei {site} unter «Sag mir Bescheid» eingetragen.",
    },
  },
  // The dialects and languages area: the map, the comparison, the helper and
  // the three language pages. Every dialect FORM is in `lib/dialects/register.ts`.
  dialects: {
    title: "Sprachen und Mundarten der Schweiz",
    lead: "Tipp auf ein Gebiet: Jede Mundart und jede Landessprache hat ihre Seite. Heidi lehrt heute Zürichdeutsch; die anderen lernst du hier erkennen und verstehen.",
    map: {
      label: "Karte der Schweiz nach Sprachgebieten und Mundarten. Jedes Gebiet führt zu seiner Seite.",
      hint: "Tipp auf ein Gebiet, um seine Seite zu öffnen.",
      taught: "Das lernst du hier",
      kindDialect: "Schweizerdeutsche Mundart",
      kindLanguage: "Landessprache",
      note: "Sprachgebiete nach Gemeinden: BFS-Typologie «Sprachgebiete 2020», Gemeindestand 1. Januar 2025. Die Mundartgebiete folgen hier den Kantonsgrenzen, damit du dich zurechtfindest; die Mundarten selbst tun das nicht. Bern, Freiburg, Wallis und Graubünden haben mehr als ein Sprachgebiet.",
      credit: "Grenzen: ©swisstopo.",
    },
    language: {
      back: "Alle Sprachen und Mundarten",
      todayTitle: "Was Heidi heute bietet",
      todayBody: "Um diese Sprache zu lernen, gibt es noch nichts: keinen Kurs, keine Übungen, keine Aufnahmen.",
      interface: {
        fr: "Was es gibt: Heidi selbst auf Französisch. Die Seite lässt sich auf Französisch umstellen, du kannst Zürichdeutsch also mit französischen Erklärungen lernen.",
        it: "Was es gibt: Heidi selbst auf Italienisch. Die Seite lässt sich auf Italienisch umstellen, du kannst Zürichdeutsch also mit italienischen Erklärungen lernen.",
        rm: "Was es gibt: Heidi selbst auf Rätoromanisch. Die Seite lässt sich auf Rätoromanisch umstellen, du kannst Zürichdeutsch also mit rätoromanischen Erklärungen lernen.",
      },
      interfaceAction: {
        fr: "Heidi auf Französisch",
        it: "Heidi auf Italienisch",
        rm: "Heidi auf Rätoromanisch",
      },
      plannedTitle: "Was geplant ist",
      plannedBody: "Diese Sprache ist geplant — wie alles hier für Menschen, die in der Schweiz leben. Wann, wissen wir noch nicht; darum steht hier kein Datum. Die Liste unten hilft entscheiden, welche Sprache als Nächstes kommt.",
      factsTitle: "In Zahlen",
      factMain: "{share} % der ständigen Wohnbevölkerung nennen sie als Hauptsprache (2023).",
      factRegular: "{share} % der Bevölkerung ab 15 Jahren verwenden sie regelmässig (2024).",
      factRegion: "Zum Sprachgebiet zählt das BFS {communes} Gemeinden. Kantone: {cantons}.",
      extra: {
        fr: "Die Sprachgrenze geht durch drei Kantone: Bern, Freiburg und das Wallis haben Gemeinden auf beiden Seiten.",
        it: "Italienisch ist das Sprachgebiet des Tessins und von fünfzehn Gemeinden in Graubünden: in der Region Moesa, im Bergell, in Poschiavo und Brusio.",
        rm: "Rätoromanisch hat fünf Idiome mit eigener Schriftsprache: {idioms}. Seit {year} gibt es dazu eine gemeinsame Schriftsprache, {standard}. Die Karte zeigt die Gemeinden, die das BFS zum rätoromanischen Sprachgebiet zählt.",
      },
      whereTitle: "Wo man es spricht",
      startTitle: "Heute anfangen",
      startBody: "Du lebst in der Deutschschweiz oder ziehst hin? Dann fang mit dem an, was es gibt.",
      startAction: "Sieh dir Zürichdeutsch an",
    },
    areasKicker: "Erkennen",
    areasTitle: "Die Mundarten, die dir begegnen",
    areasLead: "Du wohnst in Zürich, im Büro spricht jemand Berndeutsch, im Radio läuft Basel, in den Ferien hörst du Walliserdeutsch. Für jede Mundart: wo man sie spricht, woran dein Ohr sie erkennt und was das fürs Verstehen heisst.",
    recognise: "Daran erkennst du sie",
    zurichSays: "Zürich: {form}",
    referenceMark: "Das lernst du hier",
    understand: "Verstehen",
    more: "Mehr zu {area}",
    listen: "Geprüfte Hörquellen",
    areas: {
      zueriduetsch: {
        where: "Im Kanton Zürich, ohne das Weinland und das Rafzerfeld im Norden. Gemessen an der Bevölkerung des Kantons die meistgesprochene Mundart der Schweiz.",
        follow: "Das ist dein Massstab: Was du bei Heidi lernst, hörst du hier. Auch im Kanton gibt es Unterschiede — in Winterthur klingt «nicht» anders als am See.",
      },
      baerndueuetsch: {
        where: "Im Berner Mittelland. Das Berner Oberland spricht anders und gehört zum Höchstalemannischen.",
        follow: "Zwei Gewohnheiten erklären vieles: Ein l vor einem Konsonanten oder am Silbenende wird u, und aus nd wird ng. Das Verb hat im Plural zwei Formen statt einer.",
      },
      baseldytsch: {
        where: "In der Stadt Basel. Baselbiet, Fricktal und Laufental sprechen hochalemannisch wie das übrige Mittelland.",
        follow: "Am Wortanfang steht k, wo Zürich ch sagt, und aus dem langen a ist ein o geworden. Das heutige Baseldeutsch hat sich dem Hochalemannischen der Umgebung angenähert; das k ist geblieben.",
      },
      innerschwyzertuetsch: {
        where: "Typisches Luzerndeutsch hörst du um Luzern, Sempach, Sursee und im Seetal. Das Entlebuch neigt zum Berndeutschen; Uri, Unterwalden und der grösste Teil von Schwyz sind höchstalemannisch.",
        follow: "Achte auf das offene o, wo Zürich ein langes a hat, und auf das i in den Pluralendungen des Verbs.",
      },
      ostschwiizertuetsch: {
        where: "In Schaffhausen, im Thurgau, in beiden Appenzell und in grossen Teilen des Kantons St. Gallen.",
        follow: "Der Wortschatz ist grösstenteils der gemeinschweizerdeutsche. Anders sind die Vokale: ein offenes o für das lange a, oft ein e für das i. Einzelne Wörter überraschen, etwa das für Butter.",
      },
      buendnerdueuetsch: {
        where: "Im Churer Rheintal, von Maienfeld bis Thusis. Die Walser in Davos, im Prättigau und im Rheinwald sprechen höchstalemannisch: eine andere Mundart im selben Kanton.",
        follow: "Chur klingt weich: k am Wortanfang statt ch, und die Endungen tragen ein a. Auf mehreren Atlaskarten liegt Chur genau auf einer Grenze — dort lassen wir Felder leer, statt zu raten.",
      },
      wallisertitsch: {
        where: "Im Oberwallis, östlich von Siders. Die Walserdörfer in Graubünden, im Tessin und in Norditalien gehen auf diese Mundart zurück.",
        follow: "Nicht immer leicht zu verstehen, auch für viele, die mit einer anderen schweizerdeutschen Mundart aufgewachsen sind. Alte volle Endungen sind geblieben, und das Verb hat im Plural drei Formen.",
      },
    },
    compareKicker: "Vergleichen",
    compareTitle: "Dasselbe Wort, zwei Mundarten",
    compareLead: "Wähl zwei Mundarten. Rot ist der Teil des Wortes, der sich ändert — das ist der Laut, auf den du hören musst.",
    pickLeft: "Erste Mundart",
    pickRight: "Zweite Mundart",
    colItem: "Hochdeutsch",
    same: "gleich",
    notAttested: "nicht belegt",
    also: "auch",
    tally: "Verschieden: {different} · gleich: {same} · nicht belegt: {unknown}",
    lesson: "Zürcher Form lernen",
    sourceLabel: "Quelle",
    details: "Quelle und Varianten",
    compareNote: "Jede Form steht so, wie ihre Quelle sie schreibt; eine verbindliche Schreibung gibt es nicht. Die Atlaskarten zeigen die Erhebung von 1939 bis 1958 — seither hat sich vor allem in den Städten manches angeglichen. Angegeben ist die Form am Bezugsort der Mundart.",
    items: {
      nicht: "nicht",
      etwas: "etwas",
      kind: "Kind",
      hund: "Hund",
      milch: "Milch",
      geht: "er geht",
      wir: "wir",
      haben: "wir haben",
      plural: "wir · ihr · sie (Verbendung)",
      abend: "Abend",
      butter: "Butter",
      kartoffel: "Kartoffel",
    },
    notes: {
      boundary: "Auf der Atlaskarte liegt der Bezugsort genau auf einer Grenze. Das Feld bleibt leer, statt dass wir eine Seite wählen.",
      noSource: "Keine der Quellen, die wir geöffnet haben, nennt diese Form.",
      churPlural: "Die Quellen sind sich nicht einig: Wikipedia beschreibt fürs Churer Rheintal eine einzige Pluralform; auf der Atlaskarte liegt Chur auf der Linie zwischen einer Form und zweien.",
      olderForm: "Um St. Gallen zeigt der Atlas «hend». Die Form ohne Umlaut, «hand», ist die ältere ostschweizerische und heute am verbreitetsten im Rheintal.",
      byVillage: "Von Dorf zu Dorf verschieden: Die zwei Textproben aus dem Wallis haben je eine andere Form.",
    },
    hearKicker: "Einordnen",
    hearTitle: "Welche Mundart höre ich?",
    hearLead: "Tipp die Formen an, die dir aufgefallen sind. Heidi grenzt das Gebiet ein und zeigt dir, warum.",
    hearEmpty: "Noch nichts gewählt. Eine Form genügt für den Anfang.",
    hearOne: "Das weist nach {areas}.",
    hearSeveral: "Das passt zu {areas}. Eine weitere Form grenzt es ein.",
    hearConflict: "Keine der Mundarten hier passt zu allem. Vielleicht mischt die Person, oder sie kommt aus einem Gebiet, das hier fehlt. Am meisten spricht für {areas}.",
    hearZurich: "Zürich bleibt möglich: Diese Formen lernst du im Kurs.",
    hearWhy: "Warum",
    hearReason: "«{form}» sagt man in: {areas}",
    hearUnknown: "Nicht belegt für {areas} — das schliesst sie nicht aus.",
    hearReset: "Zurücksetzen",
    hearNoAudio: "Aufnahmen anderer Mundarten macht Heidi keine. Zum Anhören gibt es geprüfte Sendungen und Filme.",
    hearListen: "Zu den Hörquellen",
    courseKicker: "Dein Kurs",
    courseTitle: "Heidi lehrt eine Mundart, nicht alle",
    courseBody: "Du lernst Zürichdeutsch, weil du eine Mundart brauchst, in der du sicher bist. Die anderen sollst du erkennen und verstehen, nicht sprechen.",
    courseMixed: "Darum mischt Heidi nicht: Der Kurs lehrt Zürcher Formen, und seine Prüfung kennzeichnet eine Form aus Bern, Basel oder dem Wallis als eine, die nicht zürcherisch ist.",
    courseAction: "Üb Zürichdeutsch",
    factsTitle: "Drei Dinge vorweg",
    allTitle: "Alle Mundartgebiete",
    inCompare: "Im Vergleich mit Zürich",
    inCompareLead: "Dieselben Wörter hier und in Zürich. Rot ist, was sich ändert.",
    inCompareAll: "Mit einer anderen Mundart vergleichen",
    sourcesNote: "Alle Quellen wurden am {date} geöffnet und gelesen.",
    nav: {
      map: "Karte",
      areas: "Mundarten",
      compare: "Vergleich",
      hear: "Welche Mundart?",
      reader: "Nachricht",
      all: "Alle Gebiete",
    },
  },
  /**
   * Reading and comprehension (`/reading`): the page, a text, its questions
   * and its ending. `texts` holds the two questions written for each sourced
   * passage, the right answer first; the page moves the options.
   */
  reading: {
    written: {
      title: "Zu deinen Themen",
      lead: "Die Wörter des Kurses zu dem, was dich interessiert, und auf Wunsch ein kurzer Text auf Zürichdeutsch: zu deinem Thema oder zur Nachricht des Tages. Heidi schreibt ihn erst, wenn du drückst, und jeder Satz geht durch dieselbe Prüfung wie die Sätze des Kurses.",
      choose: "Worüber?",
      write: "Text dazu schreiben lassen",
      news: "Die Nachricht des Tages nacherzählen",
      writing: "Heidi schreibt …",
      label: "Von Heidi geschrieben, nicht von Menschen gelesen",
      retold: "Nacherzählt nach dieser Meldung:",
      refused: "Dieser Text hat die Prüfung nicht bestanden, deshalb zeigt Heidi ihn nicht. Versuch es noch einmal.",
      failed: "Das hat gerade nicht geklappt. Versuch es später noch einmal.",
      limit: "Für heute sind alle Anfragen aufgebraucht. Morgen geht es wieder.",
      meaning: "Auf Hochdeutsch",
      words: "Wörter aus dem Kurs: {n}",
      thin: "Zu diesem Thema hat der Kurs noch wenige eigene Wörter.",
      practise: "Üb diese Wörter",
      readIt: { one: "Lesen, mit {n} Frage", few: "Lesen, mit {n} Fragen", many: "Lesen, mit {n} Fragen", other: "Lesen, mit {n} Fragen" },
    },
    title: "Züridütsch lesen",
    lead: "Kurze Texte, die nichts mischen. Kein Hochdeutsch, kein anderer Dialekt, eine Schreibweise.",
    note: "Züridütsch hat keine amtliche Rechtschreibung, und im Netz steht vieles durcheinander. Darum prüft Heidi jeden Text Satz für Satz mit einer festen Regel: keine hochdeutschen Wortformen, keine Formen aus Bern, Basel oder dem Wallis, und eine einzige Schreibweise. Die Regel fängt nur, was sie kennt. Noch hat niemand, der Züridütsch spricht, die Texte für Heidi gelesen.",
    listTitle: "Die Texte, die leichtesten zuerst",
    facts: "{words} Wörter · {minutes} Min.",
    state: {
      new: "Neu",
      read: "Gelesen",
      due: "Wieder lesen",
    },
    origin: {
      situation: "Aus Heidis Situationen",
      source: "{work}",
      machine: "Maschinell geschrieben",
    },
    keep: "Zum Wiederholen behalten",
    kept: "Zum Wiederholen behalten",
    article: {
      ownWords: "Heidi erzählt das in eigenen Worten, nach einem Bericht in {source}.",
      ownWordsNote: "Nicht der Originaltext: den ganzen Bericht liest du bei der Quelle.",
      origin: "Nacherzählt aus {source}",
      retold: "Von Heidi auf Züridütsch nacherzählt, aus dem Artikel „{title}“ in {source}.",
      changed: "Gegenüber dem Original verändert: gekürzt und in einfachen Sätzen nacherzählt, unter derselben Lizenz.",
    },
    forYou: {
      all: "Alle",
      noneFor: "Noch nichts zu «{topic}».",
      title: "Für dich",
      noInterests: "Sag Heidi, was dich interessiert, dann stehen deine Themen in dieser Liste zuerst.",
      setup: "Interessen wählen",
      because: "für dich: {topic}",
      levels: { 1: "Leicht", 2: "Mittel", 3: "Alltagssprache" },
      gone: "Dieser Text ist auf diesem Gerät nicht mehr gespeichert. Lass dir auf der Leseseite einen neuen schreiben.",
    },
    hint: "Tippe auf ein Wort.",
    noMeaning: "Noch keine Erklärung",
    vocabulary: "Im Wortschatz",
    wholeLine: "Der ganze Satz",
    you: "Du",
    toQuestions: "Zu den Fragen",
    progress: "Frage {n} von {total}",
    textStep: "Text",
    ask: {
      sentence: "Was sagt dieser Satz?",
      where: "Wo bist du in diesem Text?",
      line: "Was heisst dieser Satz?",
      word: "Was heisst das Wort hier?",
    },
    machineQuestions: "Die Fragen hat eine Maschine geschrieben.",
    next: "Weiter",
    provenance: {
      situation: "Zeilen aus Heidis Situation «{title}».",
      source: "Aus «{page}», {work}, Fassung {revision}.",
      authors: "Autorinnen und Autoren",
      licence: "Lizenz {licence}",
      excerpt: "Auszug: Sätze dazwischen sind weggelassen, keiner ist verändert.",
      verbatim: "Unverändert übernommen.",
      unreviewed: "Noch hat niemand, der Züridütsch spricht, diesen Text für Heidi gelesen.",
    },
    ending: {
      kicker: "Gelesen",
      score: "{right} von {of} Fragen richtig",
      words: {
        one: "{n} Wort Züridütsch gelesen.",
        few: "{n} Wörter Züridütsch gelesen.",
        many: "{n} Wörter Züridütsch gelesen.",
        other: "{n} Wörter Züridütsch gelesen.",
      },
      comeBack: {
        one: "Der Text kommt in {n} Tag wieder.",
        few: "Der Text kommt in {n} Tagen wieder.",
        many: "Der Text kommt in {n} Tagen wieder.",
        other: "Der Text kommt in {n} Tagen wieder.",
      },
      next: "Als Nächstes",
      nextText: "Nächster Text",
      toSituation: "Zur Situation",
      toList: "Alle Texte",
      allRead: "Du hast alle Texte gelesen. Wenn es Zeit ist, kommen sie wieder.",
    },
    home: "Texte lesen",
    map: {
      one: "{n} Text gelesen",
      few: "{n} Texte gelesen",
      many: "{n} Texte gelesen",
      other: "{n} Texte gelesen",
    },
    mapOf: "von {total}",
    mapStart: "{total} kurze Texte, die leichtesten zuerst",
    handover: {
      title: "Zum Lesen",
      body: "Dieselbe Situation als Text, mit Fragen.",
    },
    gate: {
      title: "Woher die Texte kommen",
      harvest: "Am {date} hat Heidi {read} der {pages} Seiten der Alemannischen Wikipedia gelesen, die ihre Schreiberinnen und Schreiber als Züridütsch kennzeichnen: {sentences} Sätze. {clean} davon kamen ohne Befund durch die Prüfung. In {spelling} Sätzen ist mindestens ein Wort anders geschrieben als bei Heidi, etwa «gsii» statt «gsi» – das ist kein Fehler, nur eine andere Schreibweise. In {standard} Sätzen steht eine hochdeutsche Form, in {dialect} die Form eines anderen Dialekts.",
    },
    texts: {
      pfaeffikersee: {
        questions: [
          {
            q: "Worum geht es?",
            options: ["Um einen See im Zürcher Oberland: wo er liegt, wie gross er ist und wie er zugefroren war", "Um den Zürichsee und seine Schiffe", "Um ein neues Dorf am See"],
          },
          {
            q: "Was war im Winter 2006?",
            options: ["Der See war zugefroren, und Tausende gingen aufs Eis", "Der See ist über die Ufer getreten", "Man hat das Baden im See verboten"],
          },
        ],
      },
      luetzelsee: {
        questions: [
          {
            q: "Worum geht es?",
            options: ["Um einen kleinen, sauberen See mit einem Badeplatz", "Um einen grossen See mit vielen Schiffen", "Um einen Fluss, der durch Zürich fliesst"],
          },
          {
            q: "Wie tief ist der See?",
            options: ["Höchstens etwa 6,7 Meter", "Etwa 12 Meter", "Etwa 67 Meter"],
          },
        ],
      },
      lindeplatz: {
        questions: [
          {
            q: "Worum geht es?",
            options: ["Um einen Platz in Zürich-Altstetten, seinen Markt und die Geschäfte rundherum", "Um eine Kirche auf einem Hügel", "Um einen Bahnhof und seine Züge"],
          },
          {
            q: "Wann ist auf dem Lindenplatz Markt?",
            options: ["Am Mittwoch und am Samstag", "Jeden Tag ab sechs Uhr", "Nur am Sonntag"],
          },
        ],
      },
      "villa-liebegg": {
        questions: [
          {
            q: "Worum geht es?",
            options: ["Um eine Schule für Knaben, die es ab 1845 in einer Villa gab", "Um eine Villa, die 1845 abgebrannt ist", "Um eine Familie, die nach England gezogen ist"],
          },
          {
            q: "Woher kamen die Kinder?",
            options: ["Aus vielen Ländern, zum Beispiel aus Italien, England und Russland", "Nur aus dem Dorf", "Nur aus der Stadt Zürich"],
          },
        ],
      },
      "villa-alma": {
        questions: [
          {
            q: "Worum geht es?",
            options: ["Um eine Villa am Zürichsee, die wie ein Schloss aussieht", "Um ein Hotel mit einem grossen Park", "Um eine Fabrik am Zürichsee"],
          },
          {
            q: "Wie ist es heute?",
            options: ["Der Park ist öffentlich, die Villa ist vermietet", "Die Villa ist ein Museum", "Villa und Park sind geschlossen"],
          },
        ],
      },
      "kino-wilde-maa": {
        questions: [
          {
            q: "Worum geht es?",
            options: ["Um ein kleines Kino in Männedorf am Zürichsee", "Um ein Theater in Zürich", "Um ein Restaurant am See"],
          },
          {
            q: "Was gibt es im Spätsommer?",
            options: ["Ein Filmfest", "Einen Filmclub für Kinder", "Ein neues Kino"],
          },
        ],
      },
      "ruedi-haegni": {
        questions: [
          {
            q: "Worum geht es?",
            options: ["Um einen Lehrer vom Zürichsee, der über den See geschrieben hat", "Um einen Maler aus Stäfa", "Um einen Pfarrer in Küsnacht"],
          },
          {
            q: "Worüber schreibt er geschickt?",
            options: ["Über die Stimmung am Wasser, die Seelandschaft", "Über das Leben in der Stadt", "Über Schulen und Lehrer"],
          },
        ],
      },
      "chloschter-eisidle": {
        questions: [
          {
            q: "Worum geht es?",
            options: ["Um ein Kloster, zu dem viele Pilger gehen", "Um einen Wanderweg ohne Ziel", "Um eine Bibliothek in Zürich"],
          },
          {
            q: "Was ist 1798 passiert?",
            options: ["Die Franzosen kamen, und alle Bewohner flohen aus dem Kloster", "Das Kloster wurde gegründet", "Die Bibliothek wurde renoviert"],
          },
        ],
      },
    },
  },
  /** «Was du kannst»: the knowledge map and the card of weak spots (`lib/domain/progress/knowledge.ts`). */
  knowledge: {
    title: "Was du kannst",
    lead: "Was als Nächstes dran ist, wo du in jedem Bereich stehst und was noch wackelt. Alles aus deinen eigenen Antworten.",
    areas: {
      grammar: "Grammatik",
      words: "Wortschatz",
    },
    next: {
      title: "Dein nächster Schritt",
      also: "Oder lieber",
      none: "Alles, was du angefangen hast, sitzt, und gerade ist nichts fällig.",
      noneAct: "Gemischt üben",
      wordsTitle: "Wörter, die dir wegrutschen",
    },
    why: {
      shaky: {
        one: "{n} Satz wackelt noch.",
        few: "{n} Sätze wackeln noch.",
        many: "{n} Sätze wackeln noch.",
        other: "{n} Sätze wackeln noch.",
      },
      started: "Angefangen: {done} von {of} Sätzen verstanden.",
      due: {
        one: "{n} Satz ist wieder fällig.",
        few: "{n} Sätze sind wieder fällig.",
        many: "{n} Sätze sind wieder fällig.",
        other: "{n} Sätze sind wieder fällig.",
      },
      warmup: "Beim Einstieg wurde es hier schwierig für dich.",
      chosen: "Eine deiner Situationen, noch nicht angefangen.",
      reason: "Passt zu dem, wofür du lernst, und ist noch neu.",
      domain: "Im selben Bereich wie deine Situationen, und noch neu.",
      any: "Noch nicht angefangen, und die nächste im Kurs.",
      first: "Hier fängt der Bereich «{area}» an.",
      topic: {
        one: "Grammatik: {n} Antwort war falsch.",
        few: "Grammatik: {n} Antworten waren falsch.",
        many: "Grammatik: {n} Antworten waren falsch.",
        other: "Grammatik: {n} Antworten waren falsch.",
      },
      words: {
        one: "{n} Wort rutscht dir immer wieder weg.",
        few: "{n} Wörter rutschen dir immer wieder weg.",
        many: "{n} Wörter rutschen dir immer wieder weg.",
        other: "{n} Wörter rutschen dir immer wieder weg.",
      },
    },
    act: {
      start: "Starten",
      practise: "Üben",
      nail: "Bis es sitzt",
      area: "Üb den ganzen Bereich",
      page: "Zur Seite",
    },
    status: {
      sits: "Sitzt",
      shaky: "Wackelt",
      started: "Begonnen",
      new: "Neu",
    },
    standing: {
      title: "Wo du stehst",
      show: "Zeigen",
      hide: "Ausblenden",
      more: "Alle zeigen ({n})",
    },
    legend: {
      sits: "sitzt",
      shaky: "wackelt",
      open: "noch nie gefragt",
      note: "Sitzt: verstanden, und seither meistens richtig. Wackelt: zuletzt oder zu oft falsch.",
    },
    unit: {
      situations: "Sätze",
      grammar: "Fragen",
      words: "Wörter",
    },
    tally: "{unit}: sitzt {sits}, wackelt {shaky}, noch nie gefragt {open}",
    part: {
      situations: "Sitzt: {sits} von {of} Sätzen",
      grammar: "Sitzt: {sits} von {of} Fragen",
      words: "Sitzt: {sits} von {of} Wörtern",
    },
    started: {
      situations: "{n} von {of} Situationen begonnen",
      grammar: "{n} von {of} Themen begonnen",
      words: "{n} von {of} Wortgruppen begonnen",
    },
    home: "Dein Bereich",
    untouched: "Noch nicht angefangen: {names}",
    empty: "Hier siehst du bald, was sitzt und was noch wackelt, Bereich für Bereich. Fang mit dem Schritt oben an.",
    card: {
      all: "Wo du stehst",
    },
    practiceLink: {
      title: "Was du kannst",
      body: "Was als Nächstes dran ist, und wo du in jedem Bereich stehst.",
    },
  },
};

/**
 * Deliberately NOT `as const`: the other locales are typed against this, and
 * literal types would demand that the French dictionary contain the German
 * words. Widened strings give exactly the guarantee wanted — same shape, same
 * keys, any text.
 */
export type Dictionary = typeof de;
