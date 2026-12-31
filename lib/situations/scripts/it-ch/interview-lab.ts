import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-lab",
  [
    hear("B1", "Da noi si scrive tutto. Come annota una misurazione?", "Here everything gets written down. How do you record a measurement?"),
    say("B1", "Subito, non a fine turno: valore, ora, numero dell'apparecchio e le mie iniziali. Se aspetto, mi sbaglio.", "Straight away, not at the end of the shift: value, time, number of the device and my initials. If I wait, I make mistakes."),
    hear("B1", "E se si accorge che una riga è sbagliata?", "And if you notice that a line is wrong?"),
    say("B1", "Non la cancello. La barro in modo che si legga ancora, e accanto scrivo il valore giusto, il motivo, la data e la firma.", "I don't erase it. I cross it out so that it can still be read, and next to it I write the right value, the reason, the date and my signature."),
    hear("B1", "Le è capitato davvero, un errore?", "Have you really had a mistake happen to you?"),
    say("B2", "Sì, una volta ho scambiato due campioni. L'ho detto subito alla mia responsabile, abbiamo ripetuto l'analisi, e la merce è partita un giorno dopo.", "Yes, I once mixed up two samples. I told my manager at once, we repeated the analysis, and the goods left a day later."),
    hear("B1", "E la responsabile, come l'ha presa?", "And how did your manager take it?"),
    say("B1", "All'inizio male. Poi però abbiamo cambiato le etichette: adesso ogni campione ha un colore.", "Badly at first. But then we changed the labels: now every sample has a colour."),
    hear("B1", "Qui ci si cambia tre volte al giorno, e niente anelli né trucco. Per Lei è un problema?", "Here you change clothes three times a day, and no rings or make-up. Is that a problem for you?"),
    say("A2", "No, conosco queste regole. Prima lavoravo con i surgelati, e lì era vietato anche l'orologio.", "No, I know those rules. I used to work with frozen food, and there even watches were forbidden."),
    hear("A2", "Lavoriamo su tre turni. Può fare anche la notte?", "We work in three shifts. Can you do nights too?"),
    say("B1", "Sì. Mi aiuta però sapere i turni un mese prima, perché mi occupo di mio padre.", "Yes. But it helps me to know the shifts a month ahead, because I look after my father."),
    hear("A2", "Il piano esce sei settimane prima. Ha ancora domande?", "The schedule comes out six weeks ahead. Do you have any more questions?"),
    say("A2", "Come funziona l'introduzione? Quando posso lavorare senza qualcuno accanto?", "How does the training work? When can I work without somebody beside me?"),
    hear("B1", "Dopo circa due mesi. Prima si lavora sempre in due, e per ogni apparecchio c'è un piccolo esame.", "After about two months. Before that you always work in pairs, and there's a small exam for every device."),
  ],
  [
    { id: "how-you-record", heard: 0, right: 1, wrong: [5, 7, 11], lesson: "question-word", listen: { word: "annota", means: "do you record" } },
    { id: "wrong-line", heard: 2, right: 3, wrong: [7, 9, 13], lesson: "question-word", listen: { word: "sbagliata", means: "wrong, incorrect" } },
    { id: "work-nights", heard: 10, right: 11, wrong: [1, 3, 13], lesson: "yes-no", listen: { word: "la notte", means: "nights" } },
    { id: "more-questions", heard: 12, right: 13, wrong: [1, 3, 7], lesson: "yes-no", listen: { word: "domande", means: "questions" } },
  ],
);
