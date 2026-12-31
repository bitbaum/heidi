import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "dinner-guests",
  [
    say("A2", "Samira, sabato cucino io. Vieni a cena da me?", "Samira, I'm cooking on Saturday. Will you come to dinner at my place?"),
    hear("A2", "Che bello, vengo volentieri! Porto il dolce?", "How lovely, I'd be glad to come! Shall I bring dessert?"),
    say("A2", "Sì, grazie! C'è qualcosa che non mangi?", "Yes, please! Is there anything you don't eat?"),
    hear("A2", "La carne. E le noci mi fanno male. A che ora vengo?", "Meat. And nuts make me ill. What time shall I come?"),
    say("A2", "Alle sette. Faccio un risotto ai funghi, senza noci.", "At seven. I'm making a mushroom risotto, without nuts."),
    hear("A2", "Buonasera! Scusa il ritardo, ho suonato alla porta sbagliata. Dove metto la giacca?", "Good evening! Sorry I'm late, I rang the wrong doorbell. Where shall I put my jacket?"),
    say("A1", "Dammi pure, la metto in camera. Che cosa bevi?", "Give it to me, I'll put it in the bedroom. What would you like to drink?"),
    hear("A1", "Un'acqua frizzante, per favore. Non bevo alcol.", "A sparkling water, please. I don't drink alcohol."),
    say("A2", "Allora brindiamo con l'acqua. Alla salute, e buon appetito!", "Then we'll drink a toast with water. Cheers, and enjoy your meal!"),
    hear("A2", "È buonissimo! Chi ti ha insegnato a cucinare?", "It's delicious! Who taught you to cook?"),
    say("B1", "Mia nonna. A casa nostra eravamo sempre in dieci, e chi arrivava tardi trovava solo il pane.", "My grandmother. There were always ten of us at home, and anyone who came late found only bread."),
    hear("B1", "Che ridere! Noi giocavamo in cortile fino a notte, e mia madre ci chiamava dalla finestra.", "That's funny! We used to play in the courtyard until dark, and my mother would call us from the window."),
    say("A2", "Anche la mia! Ne vuoi ancora un po'?", "Mine did too! Would you like some more?"),
    hear("A2", "Un cucchiaio, poi devo andare. L'ultimo treno parte alle undici e quaranta.", "One spoonful, then I have to go. The last train leaves at eleven forty."),
    say("A2", "Ti accompagno alla stazione. E il dolce che resta lo porti a casa tu.", "I'll walk you to the station. And you're taking the rest of the dessert home."),
    hear("A2", "No, tienilo tu! La prossima volta cucino io.", "No, you keep it! Next time I'll do the cooking."),
  ],
  [
    { id: "bring-dessert", heard: 1, right: 2, wrong: [["difficult-feedback", 6], ["team-meeting", 8], ["coffee-break", 11]], lesson: "yes-no", listen: { word: "dolce", means: "dessert" } },
    { id: "what-time", heard: 3, right: 4, wrong: [["disagree-meeting", 9], ["disagree-meeting", 11], ["join-club", 0]], lesson: "question-word", listen: { word: "A che ora", means: "what time" } },
    { id: "the-jacket", heard: 5, right: 6, wrong: [["join-club", 2], ["join-club", 10], ["team-meeting", 10]], lesson: "question-word", listen: { word: "giacca", means: "jacket" } },
    { id: "taught-you", heard: 9, right: 10, wrong: [["difficult-feedback", 12], ["difficult-feedback", 2], ["join-club", 12]], lesson: "question-word", listen: { word: "Chi", means: "who" } },
  ],
);
