import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-tech",
  [
    hear("B1", "Ci spieghi il Suo ultimo progetto, ma con parole semplici: io non programmo.", "Explain your last project to us, but in simple words: I don't write code."),
    say("B1", "Immagini trenta farmacie che si telefonano per sapere chi ha ancora un medicamento. Noi abbiamo fatto una pagina dove tutte lo vedono subito.", "Imagine thirty pharmacies phoning each other to find out who still has a medicine. We built a page where they can all see it at once."),
    hear("B2", "E tecnicamente, qual era la parte difficile?", "And technically, what was the hard part?"),
    say("B2", "Ogni farmacia aveva un programma diverso. Invece di collegarle tutte in tempo reale, leggiamo i dati ogni cinque minuti.", "Every pharmacy had different software. Instead of connecting them all in real time, we read the data every five minutes."),
    hear("B2", "Cinque minuti sono tanti. Perché non in tempo reale?", "Five minutes is a long time. Why not in real time?"),
    say("B2", "Costava il triplo, e a loro non serviva. L'abbiamo chiesto a dieci farmacie prima di decidere.", "It cost three times as much, and they didn't need it. We asked ten pharmacies before we decided."),
    hear("B1", "Che cosa è andato storto?", "What went wrong?"),
    say("B2", "Un lunedì un aggiornamento ha bloccato tutto per due ore. Da allora proviamo ogni novità prima in una farmacia sola.", "One Monday an update brought everything to a halt for two hours. Since then we've tried out everything new in a single pharmacy first."),
    hear("B2", "Una collega Le rimanda il codice con venti commenti. Come reagisce?", "A colleague sends your code back with twenty comments. How do you react?"),
    say("B2", "Sul momento mi dà fastidio, lo ammetto. Poi correggo gli errori subito, e delle questioni di gusto parliamo a voce.", "At first it annoys me, I admit. Then I fix the mistakes straight away, and we talk through the matters of taste."),
    hear("B1", "Quanto usa l'intelligenza artificiale quando programma?", "How much do you use AI when you code?"),
    say("B2", "Ogni giorno, per le bozze e per i test. Ma non consegno niente che non saprei spiegare.", "Every day, for drafts and for tests. But I don't hand in anything I couldn't explain."),
    hear("B1", "Bene. Ha delle domande per noi?", "Good. Do you have any questions for us?"),
    say("B1", "Sì, due: chi decide che cosa si fa prima, e quanti giorni si può lavorare da casa?", "Yes, two: who decides what gets done first, and how many days can people work from home?"),
    hear("B1", "Decide il team, un lunedì su due. Da casa due giorni alla settimana. Adesso Le mandiamo un piccolo esercizio, un'ora al massimo.", "The team decides, every other Monday. Two days a week from home. Now we'll send you a small exercise, an hour at most."),
  ],
  [
    { id: "why-not-real-time", heard: 4, right: 5, wrong: [["salary-offer", 7], ["interview-trade", 11], ["interview-care", 5]], lesson: "question-word", listen: { word: "Perché non", means: "why not" } },
    { id: "went-wrong", heard: 6, right: 7, wrong: [["interview-lead", 1], ["interview-hospitality", 13], ["interview-care", 13]], lesson: "question-word", listen: { word: "storto", means: "wrong" } },
    { id: "twenty-comments", heard: 8, right: 9, wrong: [["interview-lead", 3], ["salary-offer", 1], 1], lesson: "question-word", listen: { word: "reagisce", means: "do you react" } },
    { id: "use-of-ai", heard: 10, right: 11, wrong: [["interview-phone", 9], ["interview-hospitality", 7], ["interview-hospitality", 9]], lesson: "question-word", listen: { word: "Quanto", means: "how much" } },
  ],
);
