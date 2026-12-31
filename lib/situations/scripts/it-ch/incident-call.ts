import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "incident-call",
  [
    hear("B1", "Sono le nove, e da quaranta minuti nessuno riesce a pagare nel mio negozio online. Lo sapete, almeno?", "It's nine o'clock, and for forty minutes nobody has been able to pay in my online shop. Do you at least know about it?"),
    say("B1", "Sì, ci lavoriamo in tre dalle otto e venti. Il negozio si apre, ma il pagamento si ferma all'ultimo passo.", "Yes, three of us have been working on it since twenty past eight. The shop opens, but the payment stops at the last step."),
    hear("A2", "Ma perché? Che cosa si è rotto?", "But why? What has broken?"),
    say("B2", "La causa non la conosciamo ancora. Sabato notte abbiamo cambiato qualcosa proprio lì, quindi adesso torniamo alla versione di prima.", "We don't know the cause yet. On Saturday night we changed something exactly there, so now we're going back to the previous version."),
    hear("B1", "E gli ordini di stamattina sono persi?", "And are this morning's orders lost?"),
    say("B1", "No, i carrelli sono salvati. Abbiamo già una lista: sono trentasette persone, e a tutte si può scrivere.", "No, the baskets have been saved. We already have a list: it's thirty-seven people, and we can write to all of them."),
    hear("B1", "Mi dica un'ora precisa. Alle dieci funziona?", "Give me an exact time. Will it be working at ten?"),
    say("B2", "Non lo so, e non voglio inventare un'ora. La richiamo alle nove e mezza, anche se non ho novità.", "I don't know, and I don't want to make up a time. I'll call you back at half past nine, even if I have no news."),
    hear("A2", "Intanto i clienti mi scrivono. Che cosa rispondo?", "Meanwhile customers are writing to me. What do I answer?"),
    say("B1", "Che il pagamento non funziona, che l'ordine non va perso e che scrivete voi appena si può pagare. Le mando subito due frasi pronte.", "That payment isn't working, that the order won't be lost and that you'll write as soon as people can pay. I'll send you two ready-made sentences right away."),
    hear("A2", "Pronto? Le nove e mezza in punto. Allora?", "Hello? Half past nine on the dot. Well?"),
    say("B1", "Con la versione vecchia i pagamenti passano di nuovo. Ne abbiamo fatti tre di prova. Può provare anche Lei?", "With the old version the payments are going through again. We've made three test ones. Could you try it too?"),
    hear("B1", "Aspetti… Sì, funziona. E come faccio a sapere che non succede di nuovo?", "Wait… Yes, it works. And how do I know it won't happen again?"),
    say("B2", "Oggi non tocchiamo più niente. Entro mercoledì riceve una pagina con la causa e con quello che da noi cambia.", "We won't touch anything else today. By Wednesday you'll get one page with the cause and with what we're changing on our side."),
    hear("B1", "Va bene. E la prossima volta chiamatemi voi per primi.", "All right. And next time, you be the ones to call me first."),
  ],
  [
    { id: "do-you-know", heard: 0, right: 1, wrong: [5, 9, 13], lesson: "yes-no", listen: { word: "sapete", means: "do you know" } },
    { id: "orders-lost", heard: 4, right: 5, wrong: [3, 11, ["user-requirements", 13]], lesson: "yes-no", listen: { word: "persi", means: "lost" } },
    { id: "at-ten", heard: 6, right: 7, wrong: [5, 9, 13], lesson: "yes-no", listen: { word: "Alle dieci", means: "at ten" } },
    { id: "what-to-answer", heard: 8, right: 9, wrong: [1, 13, ["user-requirements", 13]], lesson: "question-word", listen: { word: "rispondo", means: "do I answer" } },
  ],
);
