import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "negotiation",
  [
    say("B1", "Ho letto la Sua offerta per gli imballaggi. La qualità ci convince, il prezzo no: supera il budget del dodici per cento.", "I've read your quote for the packaging. We're happy with the quality, but not with the price: it's twelve per cent over budget."),
    hear("B2", "Il cartone è aumentato per tutti. Che cosa si aspetta da me?", "Cardboard has gone up for everybody. What do you expect from me?"),
    say("B2", "Un prezzo migliore per una quantità più grande. E se invece di cinquemila scatole ne ordinassimo ottomila?", "A better price for a larger quantity. What if we ordered eight thousand boxes instead of five thousand?"),
    hear("B2", "Con ottomila potrei farle un ribasso del sei per cento. Le basta?", "With eight thousand I could give you a six per cent discount. Is that enough for you?"),
    say("B2", "È la metà di quello che ci serve. Per ottomila scatole mi aspetto il dieci.", "That's half of what we need. For eight thousand boxes I expect ten."),
    hear("B2", "Al dieci ci rimetto, non se ne parla.", "At ten I'd be losing money, that's out of the question."),
    say("B2", "Allora parliamo dei termini. Se paghiamo entro dieci giorni invece di trenta, che cosa mi può offrire?", "Then let's talk about terms. If we pay within ten days instead of thirty, what can you offer me?"),
    hear("B2", "In questo caso arrivo all'otto per cento. Siamo d'accordo?", "In that case I'll go to eight per cent. Do we have an agreement?"),
    say("B2", "Sì, a una condizione: la consegna è compresa, e in due volte. Per ottomila scatole non abbiamo posto.", "Yes, on one condition: delivery is included, and split in two. We don't have room for eight thousand boxes."),
    hear("B2", "Due consegne mi costano di più. Una la pago io, l'altra la paga Lei?", "Two deliveries cost me more. I pay for one, you pay for the other?"),
    say("B2", "Va bene, ma in cambio il prezzo resta fermo fino a dicembre.", "All right, but in return the price stays fixed until December."),
    hear("B1", "Lei è un osso duro… Affare fatto. Quando vuole la prima consegna?", "You drive a hard bargain… It's a deal. When would you like the first delivery?"),
    say("B1", "Nella settimana del dodici marzo, la seconda a settembre.", "In the week of the twelfth of March, the second one in September."),
    hear("B1", "Segnato. Mi ripete tutto, così lo scrivo nella conferma?", "Noted. Will you repeat everything, so that I can put it in the confirmation?"),
    say("B2", "Ottomila scatole, otto per cento di ribasso, due consegne, pagamento a dieci giorni e prezzo fermo fino a dicembre.", "Eight thousand boxes, an eight per cent discount, two deliveries, payment within ten days and a fixed price until December."),
  ],
  [
    { id: "enough", heard: 3, right: 4, wrong: [["unhappy-client", 1], ["present-results", 10], ["present-results", 12]], lesson: "yes-no", listen: { word: "Le basta", means: "is that enough for you" } },
    { id: "agreed", heard: 7, right: 8, wrong: [["cancel-contract", 11], ["present-results", 4], ["salary-offer", 3]], lesson: "yes-no", listen: { word: "d'accordo", means: "agreed" } },
    { id: "split-delivery", heard: 9, right: 10, wrong: [["cancel-contract", 3], ["salary-offer", 3], ["office-phone", 8]], lesson: "yes-no", listen: { word: "paga", means: "pays" } },
    { id: "first-delivery", heard: 11, right: 12, wrong: [["client-needs", 2], ["cancel-contract", 3], ["cancel-contract", 1]], lesson: "question-word", listen: { word: "Quando", means: "when" } },
  ],
);
