import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shop-return",
  [
    hear("A2", "Questo bollitore perde! Stamattina avevo l'acqua dappertutto.", "This kettle is leaking! I had water everywhere this morning."),
    say("A2", "Che fastidio! Me lo faccia vedere. Quando l'ha comprato?", "How annoying! Let me have a look. When did you buy it?"),
    hear("A2", "Due settimane fa. Lo scontrino l'ho buttato. Chi li tiene, gli scontrini?", "Two weeks ago. I threw the receipt away. Who keeps receipts?"),
    say("B1", "Capita a molti. Senza scontrino, però, da noi i soldi non si possono ridare.", "It happens to a lot of people. But without a receipt we can't give the money back here."),
    hear("B1", "Ma è uno scherzo? Perde acqua, lo vede anche Lei!", "Is this a joke? It's leaking, you can see it yourself!"),
    say("B1", "Sì, lo vedo, e così non lo può usare. Una soluzione la troviamo. Ha pagato in contanti o con la carta?", "Yes, I can see it, and you can't use it like this. We'll find a solution. Did you pay cash or by card?"),
    hear("A2", "Con la carta. Ma perché me lo chiede?", "By card. But why do you ask?"),
    say("B1", "Perché allora trovo l'acquisto nella cassa. Mi dice il giorno, più o meno?", "Because then I can find the purchase in the till. Can you tell me the day, roughly?"),
    hear("A2", "Sabato dodici, verso le undici.", "Saturday the twelfth, around eleven."),
    say("A2", "Eccolo, 49 franchi! Allora può avere un bollitore nuovo adesso, oppure un buono. Che cosa preferisce?", "Here it is, 49 francs! So you can have a new kettle now, or a voucher. Which would you prefer?"),
    hear("B1", "Quello nuovo. Ma se perde anche lui?", "The new one. But what if that one leaks too?"),
    say("B1", "Lo proviamo qui, adesso, con l'acqua. E stavolta lo scontrino lo attacco io alla scatola.", "We'll test it here and now, with water. And this time I'll stick the receipt to the box myself."),
    hear("A2", "Non perde, bene. Mi scusi se ho alzato la voce.", "It isn't leaking, good. I'm sorry I raised my voice."),
    say("A2", "Non fa niente, può succedere. E grazie della pazienza a tutti: chi è il prossimo?", "That's all right, it happens. And thank you all for your patience: who's next?"),
  ],
  [
    { id: "is-it-a-joke", heard: 4, right: 5, wrong: [7, ["shop-advice", 5], ["shop-advice", 13]], lesson: "yes-no", listen: { word: "scherzo", means: "joke" } },
    { id: "why-you-ask", heard: 6, right: 7, wrong: [9, 11, 13], lesson: "question-word", listen: { word: "perché", means: "why" } },
    { id: "new-one-leaks", heard: 10, right: 11, wrong: [7, 13, ["shop-advice", 5]], lesson: "question-word", listen: { word: "perde", means: "leaks" } },
  ],
);
