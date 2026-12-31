import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "cancel-contract",
  [
    hear("A2", "Servizio clienti, buongiorno. Che cosa posso fare per Lei?", "Customer service, good morning. What can I do for you?"),
    say("A2", "Buongiorno, vorrei disdire l'abbonamento del Natel.", "Good morning, I'd like to cancel my mobile phone contract."),
    hear("B1", "Mi dispiace. Posso chiederle il motivo?", "I'm sorry to hear that. May I ask you the reason?"),
    say("B1", "Pago 65 franchi al mese e uso solo una piccola parte dei dati.", "I pay 65 francs a month and only use a small part of the data."),
    hear("B1", "Se resta con noi, Le regalo i prossimi tre mesi. Non è una bella offerta?", "If you stay with us, I'll give you the next three months for free. Isn't that a good offer?"),
    say("B1", "È gentile, ma ho già deciso. Dopo i tre mesi pagherei di nuovo come adesso.", "That's kind, but I've already decided. After the three months I'd be paying the same as now."),
    hear("B1", "E un abbonamento più piccolo, a 39 franchi?", "And a smaller plan, for 39 francs?"),
    say("B1", "No, grazie. Mi interessa solo la disdetta. Qual è il termine?", "No, thank you. I'm only interested in cancelling. What's the notice period?"),
    hear("B1", "Due mesi, per la fine del mese. Quindi l'abbonamento finisce il 31 maggio.", "Two months, to the end of the month. So the contract ends on the 31st of May."),
    say("B1", "Nel mio contratto c'è scritto un mese, non due. Può controllare, per favore?", "My contract says one month, not two. Could you check, please?"),
    hear("B1", "Un attimo… Ha ragione, Lei ha ancora le condizioni vecchie. Allora il 30 aprile. Vuole tenere il Suo numero?", "One moment… You're right, you still have the old terms. Then it's the 30th of April. Do you want to keep your number?"),
    say("B1", "Sì, lo tengo anche con il nuovo operatore. Mi manda una conferma scritta con la data?", "Yes, I'm keeping it with my new provider. Could you send me written confirmation with the date?"),
    hear("A2", "Certo, Le arriva oggi per email. Posso fare altro per Lei?", "Certainly, you'll get it by email today. Is there anything else I can do for you?"),
    say("A2", "No, è tutto. Grazie dell'aiuto e buona giornata.", "No, that's all. Thank you for your help and have a good day."),
  ],
  [
    { id: "what-can-i-do", heard: 0, right: 1, wrong: [["apartment-viewing", 12], ["networking", 2], ["noise-neighbour", 13]], lesson: "question-word", listen: { word: "Che cosa", means: "what" } },
    { id: "the-reason", heard: 2, right: 3, wrong: [["noise-neighbour", 7], ["networking", 12], ["health-insurance", 3]], lesson: "question-word", listen: { word: "motivo", means: "reason" } },
    { id: "three-months", heard: 4, right: 5, wrong: [["unhappy-client", 9], ["apartment-viewing", 0], ["health-insurance", 1]], lesson: "yes-no", listen: { word: "offerta", means: "offer" } },
    { id: "keep-number", heard: 10, right: 11, wrong: [["unhappy-client", 7], ["unhappy-client", 11], ["health-insurance", 7]], lesson: "yes-no", listen: { word: "numero", means: "number" } },
  ],
);
