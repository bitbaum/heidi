import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shift-handover",
  [
    say("B1", "Comincio dalla camera quattro, è la cosa più importante. Il signor Bianda ha bevuto poco: due bicchieri da stamattina.", "I'll start with room four, that's the most important thing. Mr Bianda has drunk little: two glasses since this morning."),
    hear("B1", "Due in tutto? E lui come sta?", "Two altogether? And how is he?"),
    say("B1", "È sveglio e risponde bene. Alle undici però, quando si è alzato, barcollava, e l'ho fatto sedere subito.", "He's awake and answers clearly. But at eleven, when he got up, he was unsteady, and I had him sit down at once."),
    hear("A2", "È caduto?", "Did he fall?"),
    say("B1", "No, lo tenevo per il braccio. L'infermiera lo sa già e passa da lui alle quattro.", "No, I was holding his arm. The nurse already knows and will look in on him at four."),
    hear("A2", "Va bene. E io intanto che cosa faccio?", "All right. And what do I do in the meantime?"),
    say("B1", "Offrigli da bere ogni mezz'ora e segnalo sul foglio. Il tè freddo lo prende più volentieri dell'acqua. E non farlo alzare senza di te.", "Offer him something to drink every half hour and note it on the sheet. He takes iced tea more readily than water. And don't let him get up without you."),
    hear("A2", "Tè freddo, segnato. E gli altri?", "Iced tea, noted. And the others?"),
    say("A2", "La signora Rossetti, camera sei, aspetta la telefonata del figlio. È agitata, mi chiede l'ora ogni dieci minuti.", "Mrs Rossetti in room six is waiting for her son to call. She's restless, she asks me the time every ten minutes."),
    hear("B1", "Ieri ero libera, non so niente. Gli è successo qualcosa?", "I was off yesterday, I don't know anything. Has something happened to him?"),
    say("B1", "Non lo so. So solo che doveva chiamare a mezzogiorno e non l'ha fatto.", "I don't know. I only know that he was supposed to call at noon and didn't."),
    hear("B1", "E se non chiama più?", "And if he doesn't call at all?"),
    say("B1", "Il numero è nella cartella. Se lei è d'accordo, verso le quattro lo chiamate insieme.", "His number is in the file. If she agrees, you can call him together around four."),
    hear("A2", "Lo faccio. C'è altro da finire?", "I'll do that. Is there anything else to finish?"),
    say("A2", "Solo il letto della camera due, le lenzuola pulite sono sulla sedia. Buon lavoro!", "Just the bed in room two, the clean sheets are on the chair. Have a good shift!"),
  ],
  [
    { id: "how-is-he", heard: 1, right: 2, wrong: [6, 12, 14], lesson: "question-word", listen: { word: "come sta", means: "how is he" } },
    { id: "did-he-fall", heard: 3, right: 4, wrong: [8, 12, 14], lesson: "yes-no", listen: { word: "caduto", means: "fallen" } },
    { id: "meanwhile", heard: 5, right: 6, wrong: [2, 4, 10], lesson: "question-word", listen: { word: "intanto", means: "in the meantime" } },
    { id: "left-to-do", heard: 13, right: 14, wrong: [2, 4, ["relatives-call", 3]], lesson: "yes-no", listen: { word: "da finire", means: "to finish" } },
  ],
);
