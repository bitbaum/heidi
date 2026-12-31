import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "unusual-payment",
  [
    hear("B1", "Senta, sono tre giorni che aspetto! Perché il mio conto è bloccato?", "Listen, I've been waiting for three days! Why is my account blocked?"),
    say("B1", "Il conto funziona. È fermo solo un versamento di novantamila franchi, arrivato lunedì dall'estero.", "The account is working. Only one payment is on hold: ninety thousand francs that arrived from abroad on Monday."),
    hear("B1", "Appunto, sono soldi miei. Pensate che li abbia rubati?", "Exactly, it's my money. Do you think I stole it?"),
    say("B2", "No, non lo pensa nessuno. Quando arriva una somma molto diversa dal solito, dobbiamo chiedere da dove viene. Lo chiediamo a tutti.", "No, nobody thinks that. When an amount comes in that is very different from usual, we have to ask where it's from. We ask everybody."),
    hear("B1", "In vent'anni non mi avete mai chiesto niente!", "In twenty years you've never asked me anything!"),
    say("B1", "È vero, perché finora arrivava solo lo stipendio. Mi aiuti a capire: chi Le ha mandato questi soldi?", "That's true, because until now only your salary came in. Help me understand: who sent you this money?"),
    hear("B1", "Un notaio di Zagabria. Abbiamo venduto la casa dei nostri genitori, mio fratello e io.", "A notary in Zagreb. My brother and I have sold our parents' house."),
    say("A2", "Grazie, adesso è chiaro. Ha il contratto di vendita?", "Thank you, that's clear now. Do you have the contract of sale?"),
    hear("B1", "Sì, ma è in croato, e sono venti pagine.", "Yes, but it's in Croatian, and it's twenty pages long."),
    say("B1", "Per cominciare va bene così. Mi servono le pagine con i nomi, il prezzo e le firme, e una lettera del notaio con la Sua parte.", "That's fine to start with. I need the pages with the names, the price and the signatures, and a letter from the notary stating your share."),
    hear("B1", "La lettera non ce l'ho. E venerdì devo pagare l'acconto per l'appartamento!", "I haven't got the letter. And on Friday I have to pay the deposit on the flat!"),
    say("B2", "Allora chiami il notaio oggi stesso, basta un'email con la cifra. Appena ce l'ho, passo tutto al controllo come urgente.", "Then call the notary today, an email with the figure is enough. As soon as I have it, I'll pass everything on for checking as urgent."),
    hear("A2", "Quindi per venerdì è tutto a posto?", "So it'll all be sorted by Friday?"),
    say("B2", "Non glielo posso promettere, non decido io. Giovedì a mezzogiorno La chiamo in ogni caso e Le dico a che punto siamo.", "I can't promise you that, it's not my decision. On Thursday at noon I'll call you in any case and tell you where we are."),
    hear("A2", "Va bene, telefono subito al notaio. A giovedì, allora.", "All right, I'll ring the notary now. Until Thursday, then."),
  ],
  [
    { id: "why-blocked", heard: 0, right: 1, wrong: [7, 11, ["client-advice", 4]], lesson: "question-word", listen: { word: "bloccato", means: "blocked" } },
    { id: "stolen", heard: 2, right: 3, wrong: [9, 11, ["client-advice", 12]], lesson: "yes-no", listen: { word: "rubati", means: "stolen" } },
    { id: "by-friday", heard: 12, right: 13, wrong: [3, 5, ["client-advice", 10]], lesson: "yes-no", listen: { word: "a posto", means: "sorted, settled" } },
  ],
);
