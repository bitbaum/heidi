import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-short-talk",
  [
    hear("B1", "Quale tema ha scelto?", "Which topic have you chosen?"),
    say("B1", "Autobus e treni. Prima racconto un'esperienza mia, poi faccio un confronto con il Paese dove vivevo prima, e alla fine dico che cosa ne penso.", "Buses and trains. First I'll tell you about an experience of mine, then I'll compare with the country where I lived before, and at the end I'll say what I think."),
    hear("A2", "Bene. Ha tre minuti, prego.", "Good. You have three minutes, please go ahead."),
    say("B1", "La prima settimana in Ticino ho perso l'ultimo autopostale. Erano le otto di sera e pioveva. Per fortuna una signora si è fermata e mi ha dato un passaggio fino a casa.", "In my first week in Ticino I missed the last PostBus. It was eight in the evening and it was raining. Luckily a woman stopped and gave me a lift home."),
    hear("B1", "E nel Paese dove viveva prima, com'è?", "And what is it like in the country where you lived before?"),
    say("B2", "Lì il bus parte quando è pieno, non quando è l'ora. Si aspetta di più, ma si parla con tutti. Qui invece si arriva puntuali, e nessuno dice una parola.", "There the bus leaves when it's full, not when it's time. You wait longer, but you talk to everybody. Here, on the other hand, you arrive on time, and nobody says a word."),
    hear("B1", "C'è qualcosa che cambierebbe qui da noi?", "Is there anything you would change here?"),
    say("B2", "I prezzi. Per una famiglia la macchina spesso costa meno del treno, anche se inquina di più. Secondo me dovrebbe essere il contrario.", "The prices. For a family the car often costs less than the train, even though it pollutes more. In my opinion it should be the other way round."),
    hear("B2", "Se i biglietti fossero gratuiti, chi dovrebbe pagare?", "If tickets were free, who should pay?"),
    say("B2", "Questa domanda non me l'aspettavo… Non gratuiti per tutti, direi. Per i ragazzi sì, con le imposte: chi si abitua da giovane, continua anche dopo.", "I wasn't expecting that question… Not free for everybody, I'd say. For young people yes, out of taxes: people who get used to it when they're young carry on later."),
    hear("B1", "E Lei, oggi, con che cosa ha viaggiato?", "And you, how did you travel today?"),
    say("B1", "Con il treno delle otto, per non rischiare. Riassumendo: i mezzi pubblici qui funzionano bene, ma dovrebbero costare meno. Grazie dell'attenzione.", "On the eight o'clock train, so as not to take any risks. To sum up: public transport works well here, but it should cost less. Thank you for listening."),
  ],
  [
    { id: "your-topic", heard: 0, right: 1, wrong: [5, 9, 11], lesson: "question-word", listen: { word: "tema", means: "topic" } },
    { id: "what-to-change", heard: 6, right: 7, wrong: [1, 3, ["exam-plan-together", 3]], lesson: "yes-no", listen: { word: "cambierebbe", means: "would you change" } },
    { id: "free-tickets", heard: 8, right: 9, wrong: [1, 3, 5], lesson: "question-word", listen: { word: "chi dovrebbe pagare", means: "who should pay" } },
    { id: "travelled-today", heard: 10, right: 11, wrong: [5, 7, 9], lesson: "question-word", listen: { word: "con che cosa", means: "by what, how" } },
  ],
);
