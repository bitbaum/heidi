import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-discussion",
  [
    hear("B2", "Secondo me un diritto al lavoro da casa non ci vuole. Ogni azienda deve poter decidere da sé. Tu come la vedi?", "In my opinion there's no need for a right to work from home. Every company must be able to decide for itself. How do you see it?"),
    say("B2", "Io quel diritto lo vorrei, per due motivi: si risparmia il tempo del viaggio, e per certi lavori ci vuole silenzio.", "I'd like that right to exist, for two reasons: you save the travelling time, and some work needs quiet."),
    hear("B2", "Silenzio? A casa c'è la lavatrice, ci sono i figli, suona il postino!", "Quiet? At home there's the washing machine, there are the children, the postman rings!"),
    say("B2", "Dipende dalla casa, certo. Una mia amica però fa la contabilità per tre ditte: in ufficio la interrompono venti volte al giorno, a casa due.", "It depends on the home, of course. But a friend of mine does the accounts for three companies: in the office they interrupt her twenty times a day, at home twice."),
    hear("B2", "E chi è all'inizio? Un'apprendista impara guardando i colleghi, non uno schermo.", "And what about people who are just starting out? An apprentice learns by watching her colleagues, not a screen."),
    say("B2", "Su questo ti do ragione, all'inizio bisogna esserci. Direi quindi: sei mesi in ufficio, e poi due giorni alla settimana a casa.", "You're right about that, at the start you have to be there. So I'd say: six months in the office, and then two days a week at home."),
    hear("B2", "C'è un altro problema: chi lavora in cucina o in cantiere questo diritto non l'avrà mai. Ti sembra giusto?", "There's another problem: people who work in a kitchen or on a building site will never have this right. Does that seem fair to you?"),
    say("B2", "Del tutto giusto no. Ma se alle sette viaggia meno gente, anche chi va in cantiere trova meno traffico. Ci guadagnano tutti.", "Not entirely fair, no. But if fewer people travel at seven, those going to a building site find less traffic too. Everybody gains."),
    hear("B2", "Il traffico te lo concedo. Però così le squadre si perdono di vista.", "I'll grant you the traffic. But teams lose touch with each other like that."),
    say("B2", "Per questo ci vuole un giorno fisso in cui sono presenti tutti. Le riunioni si fanno quel giorno, e basta.", "That's why you need one fixed day when everybody is there. Meetings happen on that day, and that's it."),
    hear("B2", "Uno è poco, io ne vorrei almeno tre.", "One isn't much, I'd want at least three."),
    say("B2", "Tre in ufficio e due a casa: allora non siamo così lontani! Provo a riassumere?", "Three in the office and two at home: then we're not so far apart! Shall I try to sum up?"),
    hear("B1", "Sì, prova.", "Yes, go on."),
    say("B2", "Per tutti e due all'inizio si lavora in ufficio, e poi ci vogliono giorni fissi. Resta aperto se scriverlo nella legge o lasciarlo decidere alle aziende.", "We both think people should start in the office, and that after that there should be fixed days. What's still open is whether to put it in the law or let companies decide."),
    hear("B2", "Esatto, e su quel punto io resto della mia idea.", "Exactly, and on that point I'm sticking to my view."),
  ],
  [
    { id: "your-view", heard: 0, right: 1, wrong: [["exam-plan-together", 3], ["exam-short-talk", 5], ["exam-short-talk", 7]], lesson: "question-word", listen: { word: "come la vedi", means: "how do you see it" } },
    { id: "beginners", heard: 4, right: 5, wrong: [3, ["exam-plan-together", 9], ["exam-short-talk", 7]], lesson: "question-word", listen: { word: "all'inizio", means: "at the start" } },
    { id: "is-it-fair", heard: 6, right: 7, wrong: [11, ["exam-plan-together", 9], ["exam-short-talk", 3]], lesson: "yes-no", listen: { word: "giusto", means: "fair" } },
  ],
);
