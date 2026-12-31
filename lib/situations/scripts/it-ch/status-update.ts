import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "status-update",
  [
    hear("A2", "Hai cinque minuti? Vorrei sapere a che punto siamo con il negozio di Mendrisio.", "Have you got five minutes? I'd like to know where we are with the shop in Mendrisio."),
    say("B1", "Te lo dico subito: per venerdì non ce la facciamo. Gli scaffali non sono ancora arrivati.", "I'll tell you straight away: we won't make it by Friday. The shelves haven't arrived yet."),
    hear("B1", "Come mai? Dovevano arrivare lunedì.", "How come? They were supposed to arrive on Monday."),
    say("B1", "Il camion del fornitore è fermo in dogana. L'ho saputo ieri sera alle sei.", "The supplier's lorry is stuck at customs. I found out yesterday evening at six."),
    hear("B1", "E perché me lo dici solo adesso?", "And why are you only telling me now?"),
    say("B1", "Hai ragione, dovevo scriverti ieri. Prima volevo avere una data sicura.", "You're right, I should have written to you yesterday. I wanted to have a firm date first."),
    hear("A2", "E adesso ce l'hai, questa data?", "And do you have that date now?"),
    say("B1", "Sì, gli scaffali arrivano martedì mattina. Per montarli ci vogliono due giorni, quindi giovedì è tutto pronto.", "Yes, the shelves arrive on Tuesday morning. It takes two days to put them up, so everything is ready on Thursday."),
    hear("B1", "Ma l'inaugurazione è questo sabato, gli inviti sono già partiti!", "But the opening is this Saturday, the invitations have already gone out!"),
    say("B1", "Propongo di aprire sabato solo il pianterreno, che è già a posto. Il primo piano lo apriamo la settimana dopo.", "I suggest we open only the ground floor on Saturday, it's all set. We'll open the first floor the week after."),
    hear("B1", "Può funzionare. Quanto ci costa in più?", "That could work. How much extra will it cost us?"),
    say("B1", "Circa ottocento franchi per i montatori. Ho chiesto al fornitore di pagarne la metà.", "About eight hundred francs for the fitters. I've asked the supplier to pay half."),
    hear("B1", "Bene. E se martedì il camion non arriva?", "Good. And if the lorry doesn't come on Tuesday?"),
    say("B1", "Allora prendiamo gli scaffali del magazzino di Bellinzona. Li ho già fatti mettere da parte.", "Then we'll take the shelves from the Bellinzona warehouse. I've already had them put aside."),
    hear("A2", "Perfetto. Mandami due righe con le nuove date, così avviso la direzione.", "Perfect. Send me a couple of lines with the new dates, so I can let management know."),
  ],
  [
    { id: "how-come", heard: 2, right: 3, wrong: [["join-club", 8], ["difficult-feedback", 4], ["dinner-guests", 2]], lesson: "question-word", listen: { word: "Come mai", means: "how come, why" } },
    { id: "only-now", heard: 4, right: 5, wrong: [["join-club", 2], ["dinner-guests", 14], ["dinner-guests", 12]], lesson: "question-word", listen: { word: "solo adesso", means: "only now" } },
    { id: "the-date", heard: 6, right: 7, wrong: [11, ["difficult-feedback", 2], ["join-club", 4]], lesson: "yes-no", listen: { word: "data", means: "date" } },
    { id: "extra-cost", heard: 10, right: 11, wrong: [5, ["difficult-feedback", 0], ["disagree-meeting", 5]], lesson: "question-word", listen: { word: "Quanto", means: "how much" } },
    { id: "no-lorry", heard: 12, right: 13, wrong: [["dinner-guests", 10], ["difficult-feedback", 8], ["disagree-meeting", 3]], lesson: "question-word", listen: { word: "se", means: "if" } },
  ],
);
