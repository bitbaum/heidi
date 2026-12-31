import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-short-talk",
  [
    hear("B1", "Vous avez choisi quel thème ?", "Which topic have you chosen?"),
    say("B1", "Le bus et le train. Je raconte d'abord une expérience, puis je compare avec mon pays, et à la fin, je donne mon avis.", "Buses and trains. First I'll describe an experience, then compare with my country, and at the end give my opinion."),
    hear("B1", "Très bien. Quelle expérience avez-vous faite ?", "Very good. What experience did you have?"),
    say("B1", "Ma première semaine ici, j'ai raté le bus de dix secondes. Le chauffeur m'a fait un petit signe, et il est parti à l'heure.", "In my first week here I missed the bus by ten seconds. The driver gave me a little wave and left on time."),
    hear("B1", "Et dans votre pays, c'est comment ?", "And what's it like in your country?"),
    say("B1", "Chez nous, le petit bus s'arrête partout, mais on ne sait jamais quand il passe. Ici, je peux organiser ma journée à la minute près.", "Back home the little bus stops everywhere, but you never know when it's coming. Here I can plan my day to the minute."),
    hear("B1", "Il y a aussi quelque chose qui vous plaît moins ?", "Is there also something you like less?"),
    say("B2", "Oui, le prix. Pour une famille, un dimanche en train revient vite plus cher qu'en voiture. Je trouve ça dommage.", "Yes, the price. For a family, a Sunday by train soon costs more than by car. I think that's a pity."),
    hear("B2", "Une question un peu différente : dans le train, est-ce que les gens se parlent ?", "A slightly different question: do people talk to each other on the train?"),
    say("B2", "Laissez-moi réfléchir… Plutôt rarement. Mais une fois, une dame m'a raconté toute sa vie entre Lausanne et Neuchâtel.", "Let me think… Not very often. But once a lady told me her whole life story between Lausanne and Neuchâtel."),
    hear("B1", "Joli ! Et pour finir, votre avis en une phrase ?", "Nice! And to finish, your opinion in one sentence?"),
    say("B2", "Les transports publics sont excellents ici, mais ils devraient coûter moins cher à ceux qui gagnent peu.", "Public transport is excellent here, but it should cost less for people who earn little."),
    hear("A2", "Merci beaucoup. C'était intéressant et bien construit.", "Thank you very much. That was interesting and well organised."),
  ],
  [
    { id: "quel-theme", heard: 0, right: 1, wrong: [3, 9, 11], lesson: "question-word", listen: { word: "thème", means: "topic" } },
    { id: "moins-aime", heard: 6, right: 7, wrong: [1, 9, ["citizenship-interview", 5]], lesson: "question-word", listen: { word: "moins", means: "less" } },
    { id: "les-gens-se-parlent", heard: 8, right: 9, wrong: [1, 3, 7], lesson: "yes-no", listen: { word: "se parlent", means: "talk to each other" } },
    { id: "votre-avis", heard: 10, right: 11, wrong: [1, 3, 9], lesson: "question-word", listen: { word: "avis", means: "opinion" } },
  ],
);
