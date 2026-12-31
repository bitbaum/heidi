import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "present-results",
  [
    say("B1", "Comincio dalla cifra più importante: il fatturato è salito dell'otto per cento, l'utile invece è rimasto fermo.", "I'll start with the most important figure: sales are up eight per cent, but profit hasn't moved."),
    hear("B1", "Come si spiega? Vendiamo di più e non guadagniamo di più?", "How do you explain that? We sell more and don't earn more?"),
    say("B2", "I trasporti ci sono costati il venti per cento in più dell'anno scorso. Lo vedete qui, nella colonna arancione.", "Transport cost us twenty per cent more than last year. You can see it here, in the orange column."),
    hear("B2", "È stato solo un brutto trimestre, o continuerà così?", "Was it just a bad quarter, or will it go on like this?"),
    say("B2", "Una parte resta. Ma due terzi dell'aumento vengono dalle consegne urgenti di novembre, e quelle non si ripetono.", "Part of it will stay. But two thirds of the increase come from the urgent deliveries in November, and those won't happen again."),
    hear("B1", "E quanto abbiamo perso con i resi?", "And how much did we lose on returned goods?"),
    say("B1", "Questa cifra oggi non ce l'ho. La chiedo alla contabilità e ve la mando entro domani a mezzogiorno.", "I don't have that figure today. I'll ask accounts and send it to you by noon tomorrow."),
    hear("B2", "Mi aspettavo di averla oggi.", "I was expecting to have it today."),
    say("B2", "Capisco. Preferisco darvi un numero esatto domani che uno sbagliato adesso.", "I understand. I'd rather give you an exact number tomorrow than a wrong one now."),
    hear("B1", "Va bene. Quale filiale va meglio?", "All right. Which branch is doing best?"),
    say("B1", "Locarno: più quindici per cento, soprattutto grazie ai turisti di ottobre.", "Locarno: up fifteen per cent, mainly thanks to the tourists in October."),
    hear("B2", "Tre settimane buone non fanno una tendenza.", "Three good weeks don't make a trend."),
    say("B2", "È vero. Per questo guardo anche i clienti abituali: sono aumentati del quattro per cento, e sono loro che contano.", "That's true. That's why I also look at our regular customers: they're up four per cent, and they're the ones who count."),
    hear("B1", "E Lei che cosa ci consiglia?", "And what do you advise us to do?"),
    say("B2", "Di consegnare solo due giorni alla settimana. Secondo i miei calcoli risparmiamo circa 40\u00a0000 franchi all'anno.", "To deliver on only two days a week. By my calculations we'd save around 40,000 francs a year."),
    hear("B1", "Ne discutiamo ad aprile. Lo metto come prima trattanda.", "We'll discuss it in April. I'll make it the first item on the agenda."),
  ],
  [
    { id: "explain-profit", heard: 1, right: 2, wrong: [["unhappy-client", 9], ["client-needs", 12], ["negotiation", 0]], lesson: "question-word", listen: { word: "Come si spiega", means: "how do you explain that" } },
    { id: "go-on-like-this", heard: 3, right: 4, wrong: [["networking", 10], ["client-needs", 14], ["client-needs", 0]], lesson: "either-or", listen: { word: "continuerà", means: "will go on" } },
    { id: "returned-goods", heard: 5, right: 6, wrong: [["cancel-contract", 11], ["cancel-contract", 5], ["negotiation", 6]], lesson: "question-word", listen: { word: "resi", means: "returned goods" } },
    { id: "best-branch", heard: 9, right: 10, wrong: [2, 4, ["cancel-contract", 9]], lesson: "question-word", listen: { word: "filiale", means: "branch" } },
    { id: "advice", heard: 13, right: 14, wrong: [0, ["networking", 12], ["cancel-contract", 7]], lesson: "question-word", listen: { word: "consiglia", means: "advise" } },
  ],
);
