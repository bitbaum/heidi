import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "client-needs",
  [
    hear("A2", "Mini Website isch uralt. Chönd Sie mir e besseri mache?", "Meine Website ist uralt. Können Sie mir eine bessere machen?"),
    say("B1", "Gärn. Zerscht wett ich aber verstah, was söll besser wärde.", "Gern. Zuerst möchte ich aber verstehen, was besser werden soll."),
    hear("B1", "D Lüüt lüted immer no aa zum frage, wänn mir offe händ.", "Die Leute rufen immer noch an, um zu fragen, wann wir offen haben."),
    say("A2", "Wie vill Aarüef sind das öppe am Tag?", "Wie viele Anrufe sind das etwa am Tag?"),
    hear("B1", "Sicher drissg, und s Meischte isch wäge de Ziite oder de Priis.", "Sicher dreissig, und das meiste ist wegen der Zeiten oder der Preise."),
    say("B1", "Und wer bsuecht Ihri Siite, eher Stammchunde oder nöi Lüüt?", "Und wer besucht Ihre Seite, eher Stammkunden oder neue Leute?"),
    hear("B1", "Vor allem Eltere. Mir händ Schwümmkürs für Chind. Worum fraged Sie?", "Vor allem Eltern. Wir haben Schwimmkurse für Kinder. Warum fragen Sie?"),
    say("B1", "Wil dänn d Aamäldig wichtiger isch als schöni Bilder. Chönd sich d Eltere online aamälde?", "Weil dann die Anmeldung wichtiger ist als schöne Bilder. Können sich die Eltern online anmelden?"),
    hear("B1", "Nei, das mach ich alles vo Hand, am Sunntig am Aabig.", "Nein, das mache ich alles von Hand, am Sonntagabend."),
    say("B1", "Das chönnted mir Ihne abneh. Wele Betrag händ Sie sich vorgstellt?", "Das könnten wir Ihnen abnehmen. Welchen Betrag haben Sie sich vorgestellt?"),
    hear("B1", "Meh als achttuusig liit nöd drin, und im Auguscht fanged d Kürs wider aa. Gaht das?", "Mehr als achttausend liegt nicht drin, und im August fangen die Kurse wieder an. Geht das?"),
    say("B2", "Ja, wänn mir s ufteiled: bis im Juli d Aamäldig und d Priis, s Schöne chunt im Herbscht.", "Ja, wenn wir es aufteilen: bis im Juli die Anmeldung und die Preise, das Schöne kommt im Herbst."),
    hear("A2", "Das tönt guet. Was mues ich jetzt mache?", "Das klingt gut. Was muss ich jetzt machen?"),
    say("B1", "Sie schicked mir d Priis und d Kursdate, und bis am Zischtig händ Sie mini Offerte.", "Sie schicken mir die Preise und die Kursdaten, und bis Dienstag haben Sie meine Offerte."),
    hear("A1", "Abgmacht, ich freu mich!", "Abgemacht, ich freue mich!"),
  ],
  [
    { id: "better-site", heard: 0, right: 1, wrong: [3, ["tram", 19], ["small-talk", 18]], lesson: "request", listen: { word: "besseri", means: "bessere" } },
    { id: "why-ask", heard: 6, right: 7, wrong: [13, 3, 11], lesson: "question-word", listen: { word: "Worum", means: "Warum" } },
    { id: "budget", heard: 10, right: 11, wrong: [3, 5, ["office-phone", 6]], lesson: "yes-no", listen: { word: "Gaht das", means: "Geht das" } },
    { id: "next-step", heard: 12, right: 13, wrong: [3, 5, 9], lesson: "question-word", listen: { word: "jetzt", means: "jetzt" } },
  ],
);
