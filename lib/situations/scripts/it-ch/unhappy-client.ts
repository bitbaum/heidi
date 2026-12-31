import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "unhappy-client",
  [
    hear("B1", "Ho aspettato il letto tre settimane, e adesso manca anche un pezzo! È una vergogna!", "I waited three weeks for the bed, and now there's a piece missing too! It's a disgrace!"),
    say("B1", "Mi dispiace, capisco la Sua rabbia. Che cosa manca di preciso?", "I'm sorry, I understand your anger. What exactly is missing?"),
    hear("B1", "Una barra laterale. E domani sera arrivano i miei ospiti!", "One of the side rails. And my guests arrive tomorrow evening!"),
    say("A2", "Allora è urgente. Mi dà il numero della consegna, per favore?", "Then it's urgent. Could you give me the delivery number, please?"),
    hear("B1", "Quattro sette uno nove. Ieri l'ho già detto a un Suo collega. Perché nessuno mi ha richiamato?", "Four seven one nine. I already told a colleague of yours yesterday. Why did nobody call me back?"),
    say("B1", "Non lo so, e non doveva succedere. Da adesso seguo io il Suo caso, dall'inizio alla fine.", "I don't know, and it shouldn't have happened. I'm handling your case myself from now on, from start to finish."),
    hear("B1", "Belle parole. E se domani il pezzo non c'è, cambio ditta.", "Fine words. And if the part isn't here tomorrow, I'm going to another company."),
    say("B1", "Ha ragione, Le serve una risposta sicura. Resti in linea due minuti, chiamo il magazzino.", "You're right, you need a definite answer. Stay on the line for two minutes, I'll call the warehouse."),
    hear("A2", "Allora, l'avete trovato?", "So, have you found it?"),
    say("B1", "Sì, il pezzo è a Giubiasco. Il corriere passa da Lei domani tra le dieci e mezzogiorno.", "Yes, the part is in Giubiasco. The courier will come to you tomorrow between ten and noon."),
    hear("B1", "E chi lo monta? Io non ho gli attrezzi.", "And who's going to fit it? I don't have the tools."),
    say("B1", "Con il corriere viene un nostro montatore. Per Lei non costa niente.", "One of our fitters will come with the courier. It won't cost you anything."),
    hear("B1", "E per il ritardo? Uno sconto me lo fate?", "And for the delay? Will you give me a discount?"),
    say("B2", "Questo non lo posso decidere io, e non Le prometto cose che non so. Chiedo in direzione e La chiamo oggi entro le cinque.", "That isn't for me to decide, and I won't promise you something I don't know. I'll ask management and call you today by five."),
    hear("B1", "Va bene, aspetto la Sua chiamata. Almeno Lei parla chiaro.", "All right, I'll wait for your call. At least you speak plainly."),
  ],
  [
    { id: "nobody-called", heard: 4, right: 5, wrong: [["networking", 0], ["cancel-contract", 13], ["client-needs", 14]], lesson: "question-word", listen: { word: "Perché nessuno", means: "why nobody" } },
    { id: "found-it", heard: 8, right: 9, wrong: [["salary-offer", 1], ["negotiation", 2], ["negotiation", 14]], lesson: "yes-no", listen: { word: "trovato", means: "found" } },
    { id: "who-fits-it", heard: 10, right: 11, wrong: [7, ["office-phone", 5], ["negotiation", 14]], lesson: "question-word", listen: { word: "chi lo monta", means: "who fits it" } },
    { id: "discount", heard: 12, right: 13, wrong: [["client-needs", 8], ["present-results", 10], ["office-phone", 12]], lesson: "yes-no", listen: { word: "sconto", means: "discount" } },
  ],
);
