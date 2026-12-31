import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "join-club",
  [
    say("A2", "Ciao! Cerco l'allenamento di pallavolo. È qui?", "Hi! I'm looking for the volleyball training. Is it here?"),
    hear("A1", "Sì, è qui! È la tua prima volta?", "Yes, it's here! Is it your first time?"),
    say("A2", "Sì. Posso provare? Non gioco da dieci anni.", "Yes. Can I have a go? I haven't played for ten years."),
    hear("A2", "Certo, qui si gioca per divertirsi. Hai le scarpe da palestra?", "Of course, people play for fun here. Do you have indoor shoes?"),
    say("A2", "Ho solo queste, per correre. Vanno bene lo stesso?", "I've only got these, for running. Are they all right anyway?"),
    hear("A2", "Purtroppo no, la suola nera lascia i segni. Che numero porti?", "I'm afraid not, black soles leave marks. What size do you take?"),
    say("A1", "Il quarantuno.", "Forty-one."),
    hear("A2", "Ecco, queste sono della società. Io sono Ivan, cominciamo tra cinque minuti.", "Here, these belong to the club. I'm Ivan, we start in five minutes."),
    say("A2", "Grazie, Ivan. Quanto costa, se vengo ogni settimana?", "Thanks, Ivan. How much is it if I come every week?"),
    hear("A2", "Centoventi franchi all'anno. Le prime tre volte sono gratis. Puoi venire il martedì e il giovedì?", "A hundred and twenty francs a year. The first three times are free. Can you come on Tuesdays and Thursdays?"),
    say("A2", "Il martedì sì. Il giovedì lavoro fino alle nove.", "Tuesdays, yes. On Thursdays I work until nine."),
    hear("A2", "Nessun problema, basta una volta. Dopo andiamo a bere qualcosa in piazza. Vieni anche tu?", "No problem, once is enough. Afterwards we're going for a drink in the square. Are you coming too?"),
    say("A2", "Volentieri, ma non molto: il mio ultimo bus parte alle dieci e mezza.", "I'd love to, but not for long: my last bus leaves at half past ten."),
    hear("A2", "C'è sempre qualcuno che ti accompagna in macchina. Dove abiti?", "There's always somebody who can drive you home. Where do you live?"),
    say("A1", "A Giubiasco, vicino alla stazione.", "In Giubiasco, near the station."),
    hear("A1", "Anch'io! Allora ti porto io.", "Me too! Then I'll take you."),
  ],
  [
    { id: "first-time", heard: 1, right: 2, wrong: [["team-meeting", 3], ["status-update", 1], ["coffee-break", 1]], lesson: "yes-no", listen: { word: "prima volta", means: "first time" } },
    { id: "indoor-shoes", heard: 3, right: 4, wrong: [["difficult-feedback", 14], ["difficult-feedback", 4], ["dinner-guests", 0]], lesson: "yes-no", listen: { word: "scarpe", means: "shoes" } },
    { id: "size", heard: 5, right: 6, wrong: [["team-meeting", 13], ["coffee-break", 3], 14], lesson: "question-word", listen: { word: "Che numero porti", means: "what size do you take" } },
    { id: "which-days", heard: 9, right: 10, wrong: [["present-results", 2], ["shopping", 3], ["apartment-viewing", 0]], lesson: "yes-no", listen: { word: "martedì", means: "Tuesday" } },
    { id: "for-a-drink", heard: 11, right: 12, wrong: [["status-update", 1], ["team-meeting", 15], ["coffee-break", 5]], lesson: "yes-no", listen: { word: "Vieni anche tu", means: "are you coming too" } },
  ],
);
