import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-shop",
  [
    hear("A2", "Come mai vuole lavorare proprio in un negozio di casalinghi?", "Why do you want to work in a housewares shop, of all places?"),
    say("A2", "Perché cucino molto e mi piace consigliare le persone. L'ultima padella l'ho comprata proprio da voi.", "Because I cook a lot and I like giving people advice. I bought my last frying pan right here."),
    hear("A2", "Allora conosce già gli scaffali! Sa usare la cassa?", "Then you already know the shelves! Can you work a till?"),
    say("A2", "Sì, l'ho fatto per due anni in una panetteria. La mattina c'era sempre la fila fino alla porta.", "Yes, I did it for two years in a bakery. In the mornings the queue always went right to the door."),
    hear("B1", "La sera mancano quaranta franchi in cassa. Che cosa fa?", "In the evening forty francs are missing from the till. What do you do?"),
    say("B1", "Conto un'altra volta e controllo gli scontrini annullati. Se mancano ancora, glielo dico la sera stessa. Di tasca mia non metto niente.", "I count again and check the cancelled receipts. If they're still missing, I tell you that same evening. I don't put in anything from my own pocket."),
    hear("A2", "Giusto. Mi serve qualcuno due sabati al mese. Le va bene?", "Right. I need somebody two Saturdays a month. Does that suit you?"),
    say("A2", "Due sabati vanno bene. Il primo del mese però no: suono nella banda del paese.", "Two Saturdays are fine. But not the first of the month: I play in the village band."),
    hear("A2", "Il primo lo copre già un collega. E a dicembre, prima di Natale?", "A colleague already covers the first. And in December, before Christmas?"),
    say("A2", "A dicembre posso fare tutti i sabati, se lo so entro ottobre.", "In December I can do every Saturday, if I know by October."),
    hear("A1", "Perfetto. Ha domande?", "Perfect. Any questions?"),
    say("A2", "Quante persone ci sono in negozio, e come fate con le pause?", "How many people are there in the shop, and how do you do the breaks?"),
    hear("A2", "Siamo in quattro, e a mezzogiorno si va in pausa a turno. Viene mercoledì per la giornata di prova?", "There are four of us, and at midday we take turns going on break. Will you come on Wednesday for the trial day?"),
    say("A2", "Sì, molto volentieri. A che ora, e come mi devo vestire?", "Yes, gladly. What time, and what should I wear?"),
    hear("A2", "Alle otto e mezza, con scarpe comode. E niente anelli: mercoledì arrivano i bicchieri.", "At half past eight, in comfortable shoes. And no rings: the glasses are coming on Wednesday."),
  ],
  [
    { id: "why-here", heard: 0, right: 1, wrong: [5, 7, 13], lesson: "question-word", listen: { word: "Come mai", means: "how come, why" } },
    { id: "money-missing", heard: 4, right: 5, wrong: [1, 3, 9], lesson: "question-word", listen: { word: "mancano", means: "are missing" } },
    { id: "two-saturdays", heard: 6, right: 7, wrong: [3, 5, 11], lesson: "yes-no", listen: { word: "sabati", means: "Saturdays" } },
    { id: "come-wednesday", heard: 12, right: 13, wrong: [1, 5, 11], lesson: "yes-no", listen: { word: "giornata di prova", means: "trial day" } },
  ],
);
