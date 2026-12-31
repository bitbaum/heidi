import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "delivery-late",
  [
    hear("B1", "Sono di nuovo io, della falegnameria. Dov'è il mio legno? Ho tre persone ferme da stamattina!", "It's me again, from the carpenter's workshop. Where's my wood? I've had three people standing idle since this morning!"),
    say("B1", "Ho appena parlato con l'autista: è in coda al San Gottardo. Non arriva prima delle due.", "I've just spoken to the driver: he's stuck in the queue at the Gotthard. He won't be there before two."),
    hear("B1", "Stamattina mi avevate detto alle dieci!", "This morning you told me ten o'clock!"),
    say("B1", "È vero, ed era sbagliato. L'ora di adesso me l'ha data lui, non il computer.", "That's true, and it was wrong. The time I'm giving you now comes from him, not from the computer."),
    hear("A2", "Ma almeno arriva tutto?", "But is everything coming, at least?"),
    say("B1", "No, purtroppo. Oggi arrivano le assi di rovere. I pannelli sono ancora in magazzino e partono domani alle sei.", "No, I'm afraid not. The oak boards are coming today. The panels are still in the warehouse and leave tomorrow at six."),
    hear("B1", "Senza i pannelli non posso montare la cucina! Il cliente la vuole venerdì!", "Without the panels I can't fit the kitchen! The customer wants it on Friday!"),
    say("B1", "Quanti gliene servono per cominciare? Quattro li ha la nostra filiale di Cadenazzo, a un quarto d'ora da Lei.", "How many do you need to get started? Our Cadenazzo branch has four, a quarter of an hour from you."),
    hear("B1", "Per oggi quattro bastano. Ma chi li va a prendere?", "Four are enough for today. But who's going to pick them up?"),
    say("A2", "Li porto io con il furgone piccolo. Alle undici e mezza sono da Lei.", "I'll bring them in the small van. I'll be with you at half past eleven."),
    hear("A2", "E gli altri, domani, a che ora?", "And the others, tomorrow, at what time?"),
    say("A2", "Tra le otto e le nove. Quando il camion parte, Le mando un messaggio.", "Between eight and nine. When the lorry leaves, I'll send you a message."),
    hear("A2", "Questa volta è sicuro?", "Is it definite this time?"),
    say("B1", "La partenza sì, l'ho controllata. Per la strada non posso garantire, ma se c'è coda La chiamo prima io.", "The departure is, I've checked it. I can't answer for the road, but if there's a queue I'll call you first."),
    hear("A2", "D'accordo. Allora dico ai ragazzi di preparare il banco.", "All right. Then I'll tell the lads to get the bench ready."),
  ],
  [
    { id: "where-is-wood", heard: 0, right: 1, wrong: [["interview-warehouse", 3], ["interview-warehouse", 9], ["customs-papers", 1]], lesson: "question-word", listen: { word: "legno", means: "wood" } },
    { id: "is-it-all", heard: 4, right: 5, wrong: [3, 9, 11], lesson: "yes-no", listen: { word: "tutto", means: "everything" } },
    { id: "who-picks-up", heard: 8, right: 9, wrong: [3, 5, 13], lesson: "question-word", listen: { word: "chi", means: "who" } },
    { id: "sure-this-time", heard: 12, right: 13, wrong: [7, 9, ["customs-papers", 5]], lesson: "yes-no", listen: { word: "sicuro", means: "firm, certain" } },
  ],
);
