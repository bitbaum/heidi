import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-bank",
  [
    hear("B1", "There are plenty of banks in town. Why did you apply to this one?", "Es gibt genug Banken in der Stadt. Warum haben Sie sich bei dieser beworben?"),
    say("B1", "My clients here would be families and small businesses. I'd see them for years, not just once.", "Hier hätte ich Familien und kleine Betriebe als Kunden. Die sehe ich über Jahre und nicht nur einmal."),
    hear("B2", "Every bank says “trust us with your money.” Why should a client trust you?", "«Vertrauen Sie uns Ihr Geld an», das sagt jede Bank. Warum sollte man Ihnen vertrauen?"),
    say("B2", "Because I tell them what I don't know. Last month I sent somebody to a tax adviser instead of guessing.", "Weil ich sage, was ich nicht weiss. Letzten Monat habe ich jemanden an eine Steuerberaterin verwiesen, statt zu raten."),
    hear("B1", "Tell me about a mistake that cost you some sleep.", "Erzählen Sie von einem Fehler, der Sie den Schlaf gekostet hat."),
    say("B2", "I entered a transfer twice, 4,000 francs. I told my boss first thing in the morning and called the client before noon.", "Ich habe eine Überweisung doppelt erfasst, 4000 Franken. Am Morgen ging ich sofort zum Chef, und noch vor dem Mittag rief ich die Kundin an."),
    hear("B1", "How did the client take it?", "Wie hat die Kundin reagiert?"),
    say("B1", "She was annoyed at first. But she heard it from me and not from her statement, and she still asks for me.", "Zuerst war sie verärgert. Aber sie erfuhr es von mir und nicht aus dem Kontoauszug, und sie fragt immer noch nach mir."),
    hear("B2", "Now a hard one. A retired client wants to put all his savings into one stock, because his neighbor told him to.", "Jetzt etwas Schwieriges. Ein Pensionierter will sein ganzes Erspartes in eine einzige Aktie stecken, weil es ihm der Nachbar geraten hat."),
    say("B2", "I'd ask him what he'd live on if it lost half its value, and I'd go through that with his own numbers.", "Ich würde ihn fragen, wovon er lebt, wenn sie die Hälfte verliert, und das mit seinen eigenen Zahlen durchrechnen."),
    hear("B2", "And if he insists? It's his money, after all.", "Und wenn er darauf besteht? Es ist schliesslich sein Geld."),
    say("B2", "Then it's his decision. But first I explain the risk, and I put our talk in writing.", "Dann entscheidet er. Aber vorher erkläre ich ihm das Risiko und halte unser Gespräch schriftlich fest."),
    hear("B1", "Good. You'd have to pass our own exam within a year. Is that a problem?", "Gut. Sie müssten innerhalb eines Jahres unsere interne Prüfung bestehen. Ist das ein Problem?"),
    say("B1", "No, I like learning. Would I get some working hours for it?", "Nein, ich lerne gern. Bekäme ich dafür etwas Arbeitszeit?"),
    hear("B1", "Half a day a week. You'll hear from us by the tenth.", "Einen halben Tag pro Woche. Sie hören bis am Zehnten von uns."),
  ],
  [
    { id: "trust", heard: 2, right: 3, wrong: [9, 11, 13], lesson: "word", listen: { word: "trust", means: "vertrauen" } },
    { id: "mistake", heard: 4, right: 5, wrong: [1, 9, 13], lesson: "word", listen: { word: "mistake", means: "Fehler" } },
    { id: "one-stock", heard: 8, right: 9, wrong: [1, 3, 13], lesson: "word", listen: { word: "stock", means: "Aktie" } },
    { id: "exam", heard: 12, right: 13, wrong: [1, 3, 7], lesson: "yes-no", listen: { word: "pass", means: "bestehen (eine Prüfung)" } },
  ],
);
