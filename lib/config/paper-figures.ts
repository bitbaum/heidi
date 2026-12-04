import type { SectorLocale } from "./sectors.ts";

/**
 * The words in the white paper's figures.
 *
 * A figure is an argument drawn, so it says nothing the section beside it does
 * not: every label here restates a sentence of `paper.ts` (or, for the two
 * columns of the data figure, a row of `privacy.ts`). German and English, like
 * the paper itself.
 */
export type PaperFigureCopy = {
  /** «Abb.» / «Fig.», before the number. */
  figure: string;
  stats: {
    topics: string;
    words: string;
    scenes: string;
    questions: string;
    caption: string;
  };
  sentence: { taught: string; said: string; caption: string };
  file: {
    name: string;
    holds: string;
    feeds: readonly string[];
    next: string;
    caption: string;
  };
  gate: {
    steps: readonly { title: string; body: string }[];
    caught: string;
    caption: string;
  };
  refuse: {
    not: string;
    instead: string;
    rows: readonly { not: string; instead: string }[];
    caption: string;
  };
  data: {
    device: string;
    deviceItems: readonly string[];
    account: string;
    accountItems: readonly string[];
    vendor: string;
    vendorItems: readonly string[];
    caption: string;
  };
  check: { steps: readonly { title: string; body: string }[]; caption: string };
};

export const PAPER_FIGURES: Record<SectorLocale, PaperFigureCopy> = {
  en: {
    figure: "Fig.",
    stats: {
      topics: "grammar topics",
      words: "words",
      scenes: "scenes",
      questions: "practice questions",
      caption: "Counted from the course material when this page was built.",
    },
    sentence: {
      taught: "What is usually taught: Standard German",
      said: "What is said at the lunch table: Zurich German",
      caption: "The same sentence, twice. A learner who has the first still cannot read the second.",
    },
    file: {
      name: "The language file for Zurich German",
      holds: "forms · rules · sources",
      feeds: ["Grammar", "Vocabulary", "Situations", "Practice questions", "The gate"],
      next: "A second dialect is a second file",
      caption: "One file feeds every part of the product. No module elsewhere holds a Swiss fact.",
    },
    gate: {
      steps: [
        { title: "The model writes a line", body: "An explanation, an example, a reply." },
        { title: "The gate reads it", body: "Against the file's list of forms that belong to other dialects." },
        { title: "A foreign form is marked", body: "Never quietly removed, so drift stays visible." },
        { title: "You see the checked line", body: "With the mark, if there was one." },
      ],
      caught: "Caught in the chat",
      caption: "The gate is code with a threshold, not a second model. It governs form, not single facts.",
    },
    refuse: {
      not: "Not claimed",
      instead: "What you get instead",
      rows: [
        { not: "Transcribing dialect", instead: "Dictation writes what you want to say, in a language you already have." },
        { not: "A score for pronunciation", instead: "How long you spoke and where the pauses fell." },
      ],
      caption: "The list is held by the test suite: a sentence on this site that makes one of these claims fails the build.",
    },
    data: {
      device: "Only on your device",
      deviceItems: ["A conversation without an account", "Recordings and what they measured", "Kept words and the review plan, without an account"],
      account: "With an account, on our server",
      accountItems: ["Saved conversations", "Your progress, so a second device has it"],
      vendor: "Leaves for a vendor",
      vendorItems: ["A message you paste, to be answered by a model", "Audio, only on your tap, for one purpose named on the same screen"],
      caption: "Every row, with its storage key, is on the privacy page.",
    },
    check: {
      steps: [
        { title: "Read the file", body: "Everything asserted about Zurich German, in one place." },
        { title: "Run the tests", body: "The command is in the readme." },
        { title: "Paste a real message", body: "The measurement we cannot stage." },
      ],
      caption: "Three checks, none of which needs our word for anything.",
    },
  },
  de: {
    figure: "Abb.",
    stats: {
      topics: "Grammatikthemen",
      words: "Wörter",
      scenes: "Szenen",
      questions: "Übungsfragen",
      caption: "Beim Bauen dieser Seite aus dem Kursmaterial gezählt.",
    },
    sentence: {
      taught: "Was meist unterrichtet wird: Hochdeutsch",
      said: "Was am Mittagstisch gesagt wird: Zürichdeutsch",
      caption: "Derselbe Satz, zweimal. Wer den ersten kann, kann den zweiten noch nicht lesen.",
    },
    file: {
      name: "Die Sprachdatei für Zürichdeutsch",
      holds: "Formen · Regeln · Quellen",
      feeds: ["Grammatik", "Wortschatz", "Situationen", "Übungsfragen", "Das Gate"],
      next: "Eine zweite Mundart ist eine zweite Datei",
      caption: "Eine Datei speist jeden Teil des Produkts. Kein anderes Modul kennt eine Schweizer Tatsache.",
    },
    gate: {
      steps: [
        { title: "Das Modell schreibt eine Zeile", body: "Eine Erklärung, ein Beispiel, eine Antwort." },
        { title: "Das Gate liest sie", body: "Gegen die Liste der Formen, die zu anderen Mundarten gehören." },
        { title: "Eine fremde Form wird markiert", body: "Nie stillschweigend entfernt, damit Abdrift sichtbar bleibt." },
        { title: "Du siehst die geprüfte Zeile", body: "Mit der Markierung, falls es eine gab." },
      ],
      caught: "Im Chat erkannt",
      caption: "Das Gate ist Code mit einer Schwelle, kein zweites Modell. Es regelt die Form, nicht einzelne Fakten.",
    },
    refuse: {
      not: "Nicht behauptet",
      instead: "Was du stattdessen bekommst",
      rows: [
        { not: "Mundart transkribieren", instead: "Das Diktat schreibt, was du sagen willst, in einer Sprache, die du schon kannst." },
        { not: "Eine Note für die Aussprache", instead: "Wie lange du gesprochen hast und wo die Pausen lagen." },
      ],
      caption: "Die Liste hält die Testsuite: Ein Satz auf dieser Website, der eine dieser Aussagen macht, lässt den Build scheitern.",
    },
    data: {
      device: "Nur auf deinem Gerät",
      deviceItems: ["Ein Gespräch ohne Konto", "Aufnahmen und ihre Messwerte", "Gemerkte Wörter und der Wiederholungsplan, ohne Konto"],
      account: "Mit Konto, auf unserem Server",
      accountItems: ["Gespeicherte Gespräche", "Dein Lernstand, damit ihn ein zweites Gerät hat"],
      vendor: "Geht an einen Anbieter",
      vendorItems: ["Eine Nachricht, die du einfügst, damit ein Modell sie beantwortet", "Ton, nur auf dein Antippen, zu einem Zweck, der auf demselben Bildschirm steht"],
      caption: "Jede Zeile, mit ihrem Speicherort, steht auf der Datenschutzseite.",
    },
    check: {
      steps: [
        { title: "Die Datei lesen", body: "Alles, was über Zürichdeutsch behauptet wird, an einem Ort." },
        { title: "Die Tests laufen lassen", body: "Der Befehl steht im Readme." },
        { title: "Eine echte Nachricht einfügen", body: "Die Messung, die wir nicht inszenieren können." },
      ],
      caption: "Drei Prüfungen, und für keine braucht es unser Wort.",
    },
  },
};
