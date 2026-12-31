import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-warehouse",
  [
    hear("A1", "Sa guidare il muletto?", "Can you drive a forklift?"),
    say("A2", "Sì, ho la patente da cinque anni. E so usare anche il transpallet elettrico.", "Yes, I've had the licence for five years. And I can use an electric pallet truck too."),
    hear("A2", "Qui c'è la cella frigorifera, meno ventidue gradi. Ha già lavorato al freddo?", "We have a cold room here, minus twenty-two degrees. Have you worked in the cold before?"),
    say("A2", "Al freddo sì, ma non così tanto. Quanto tempo si resta dentro?", "In the cold, yes, but not that cold. How long do people stay inside?"),
    hear("A2", "Mezz'ora, poi si esce a scaldarsi. La tuta la diamo noi.", "Half an hour, then you come out to warm up. We provide the suit."),
    say("A1", "Allora va bene. E quali sono i turni?", "That's fine then. And what are the shifts?"),
    hear("A2", "Il primo comincia alle cinque di mattina, il secondo finisce alle dieci di sera. Si cambia ogni settimana.", "The first starts at five in the morning, the second ends at ten at night. They change every week."),
    say("A2", "Il martedì sera però non posso: ho un corso di italiano fino alle otto.", "But I can't do Tuesday evenings: I have an Italian course until eight."),
    hear("B1", "Proprio il martedì arriva molta merce. Come risolviamo?", "Tuesday is exactly when a lot of goods come in. How do we solve that?"),
    say("B1", "Il martedì faccio sempre il primo turno. In cambio lavoro volentieri due sabati al mese.", "On Tuesdays I always do the first shift. In return I'm happy to work two Saturdays a month."),
    hear("B1", "Si può fare. Mancano cinque minuti alla fine del turno e arriva un camion. Lei che cosa fa?", "That can be done. It's five minutes to the end of the shift and a lorry arrives. What do you do?"),
    say("B1", "Resto e scarico almeno la merce fresca, quella non può aspettare. Nel vecchio posto eravamo in tre: venti minuti, e poi tutti a casa.", "I stay and at least unload the fresh goods, they can't wait. In my old job there were three of us: twenty minutes, and then everybody went home."),
    hear("A1", "Mi piace. Quando può cominciare?", "I like that. When can you start?"),
    say("A2", "Lunedì prossimo. E il piano dei turni, quando esce?", "Next Monday. And when does the shift schedule come out?"),
    hear("A2", "Ogni giovedì, per due settimane. Allora a lunedì, e si vesta pesante!", "Every Thursday, for two weeks ahead. See you on Monday then, and dress warmly!"),
  ],
  [
    { id: "drive-forklift", heard: 0, right: 1, wrong: [9, 11, 13], lesson: "yes-no", listen: { word: "muletto", means: "forklift" } },
    { id: "worked-in-cold", heard: 2, right: 3, wrong: [1, 7, 13], lesson: "yes-no", listen: { word: "al freddo", means: "in the cold" } },
    { id: "tuesday-goods", heard: 8, right: 9, wrong: [1, 3, 13], lesson: "question-word", listen: { word: "risolviamo", means: "do we solve" } },
    { id: "late-lorry", heard: 10, right: 11, wrong: [5, 7, 9], lesson: "question-word", listen: { word: "camion", means: "lorry" } },
  ],
);
