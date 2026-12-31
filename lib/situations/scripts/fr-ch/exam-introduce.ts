import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-introduce",
  [
    hear("A1", "Bonjour, asseyez-vous. Vous vous appelez comment ?", "Hello, take a seat. What are you called?"),
    say("A1", "Bonjour. Je m'appelle Dana Kovac.", "Hello. My name is Dana Kovac."),
    hear("A1", "Votre nom de famille, vous pouvez l'épeler ?", "Can you spell your surname?"),
    say("A1", "Oui. K, O, V, A, C.", "Yes. K, O, V, A, C."),
    hear("A1", "Merci. Vous habitez où, et depuis quand ?", "Thank you. Where do you live, and since when?"),
    say("A1", "J'habite à Renens depuis deux ans.", "I've lived in Renens for two years."),
    hear("A2", "Et qu'est-ce que vous faites comme travail ?", "And what work do you do?"),
    say("A2", "Je travaille dans une blanchisserie, à huitante pour cent.", "I work in a laundry, eighty per cent."),
    hear("A2", "Décrivez-moi une journée ordinaire, s'il vous plaît.", "Describe an ordinary day to me, please."),
    say("A2", "Pardon, je n'ai pas compris « ordinaire ». Vous pouvez répéter la question ?", "Sorry, I didn't understand “ordinary”. Can you repeat the question?"),
    hear("A2", "Bien sûr. Qu'est-ce que vous faites du matin au soir ?", "Of course. What do you do from morning to evening?"),
    say("A2", "Je me lève à six heures et je prends le bus. Je finis à seize heures, et le soir, je cuisine.", "I get up at six and take the bus. I finish at four, and in the evening I cook."),
    hear("A2", "Vous avez de la famille en Suisse ?", "Do you have family in Switzerland?"),
    say("A2", "Oui, mon frère et ses deux enfants. Le dimanche, on mange ensemble.", "Yes, my brother and his two children. On Sundays we eat together."),
    hear("A2", "Très bien, merci. On passe à la deuxième partie.", "Very good, thank you. Let's go on to part two."),
  ],
  [
    { id: "epeler", heard: 2, right: 3, wrong: [5, 7, 13], lesson: "yes-no", listen: { word: "épeler", means: "spell" } },
    { id: "vous-habitez-ou", heard: 4, right: 5, wrong: [3, 11, 13], lesson: "question-word", listen: { word: "où", means: "where" } },
    { id: "votre-travail", heard: 6, right: 7, wrong: [3, 5, 13], lesson: "question-word", listen: { word: "travail", means: "work" } },
    { id: "du-matin-au-soir", heard: 10, right: 11, wrong: [1, 3, 5], lesson: "question-word", listen: { word: "du matin au soir", means: "from morning to evening" } },
  ],
);
