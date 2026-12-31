import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "guest-complaint",
  [
    hear("A2", "Scusi, sopra la mia camera fanno festa. Non riesco a dormire!", "Excuse me, there's a party going on above my room. I can't sleep!"),
    say("A2", "Mi dispiace molto. Mi dice il numero della camera?", "I'm very sorry. Could you tell me your room number?"),
    hear("A2", "La 214. E domani mi devo alzare alle cinque.", "214. And I have to get up at five tomorrow."),
    say("A2", "Salgo subito e chiedo di smettere. Mi dà cinque minuti?", "I'll go straight up and ask them to stop. Can you give me five minutes?"),
    hear("B1", "Il Suo collega l'ha già fatto un'ora fa. Dieci minuti di silenzio, e poi come prima!", "Your colleague already did that an hour ago. Ten minutes of quiet, and then the same as before!"),
    say("B1", "Allora non basta, ha ragione. Ho ancora una camera al primo piano, verso il giardino. È tranquilla, ma più piccola.", "Then that's not enough, you're right. I still have a room on the first floor, facing the garden. It's quiet, but smaller."),
    hear("B1", "Quanto più piccola? Ho due valigie e un violoncello.", "How much smaller? I have two suitcases and a cello."),
    say("B1", "C'è un letto solo, ma il violoncello ci sta. Se invece preferisce restare, torno su io e resto lì finché smettono. Scelga Lei.", "There's only a single bed, but the cello will fit. If you'd rather stay, I'll go back up and wait there until they stop. It's up to you."),
    hear("A2", "Prendo quella tranquilla. Ma devo rifare le valigie adesso, alle undici?", "I'll take the quiet one. But do I have to pack my cases now, at eleven?"),
    say("A2", "No, prenda solo quello che Le serve per la notte. Il resto lo portiamo giù noi domani.", "No, just take what you need for the night. We'll bring the rest down tomorrow."),
    hear("A2", "Domani parto alle cinque e mezza! A quell'ora c'è già qualcuno?", "I'm leaving at half past five tomorrow! Will there be anybody here at that time?"),
    say("A2", "Ha ragione, allora porto giù tutto adesso. E per la colazione Le preparo un sacchetto.", "You're right, so I'll bring everything down now. And I'll make you up a breakfast bag."),
    hear("B1", "Grazie. E pago lo stesso prezzo per la camera piccola?", "Thank you. And do I pay the same price for the small room?"),
    say("B1", "No, paga quello della camera piccola. Tra un quarto d'ora La chiamo e sento se va tutto bene.", "No, you pay the price of the small room. In a quarter of an hour I'll call you to check that everything's all right."),
    hear("A2", "No, non chiami! Tra un quarto d'ora dormo già.", "No, don't call! In a quarter of an hour I'll be asleep."),
  ],
  [
    { id: "how-much-smaller", heard: 6, right: 7, wrong: [1, 3, 13], lesson: "question-word", listen: { word: "Quanto più piccola", means: "how much smaller" } },
    { id: "pack-now", heard: 8, right: 9, wrong: [1, 3, 13], lesson: "yes-no", listen: { word: "valigie", means: "suitcases" } },
    { id: "anybody-at-five", heard: 10, right: 11, wrong: [1, 7, 13], lesson: "yes-no", listen: { word: "qualcuno", means: "anybody" } },
    { id: "same-price", heard: 12, right: 13, wrong: [3, 5, 11], lesson: "yes-no", listen: { word: "prezzo", means: "price" } },
  ],
);
