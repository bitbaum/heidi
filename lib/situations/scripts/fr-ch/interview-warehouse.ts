import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-warehouse",
  [
    hear("A2", "Vous avez votre permis de cariste ?", "Do you have your forklift licence?"),
    say("A2", "Oui, depuis quatre ans. Et je sais aussi utiliser le scanner.", "Yes, I've had it for four years. And I can use the scanner too."),
    hear("A2", "Une partie du dépôt est à moins vingt-deux degrés. Le froid, ça va pour vous ?", "Part of the warehouse is at minus twenty-two degrees. Are you all right with the cold?"),
    say("A2", "Avec une bonne veste, oui. On y reste combien de temps ?", "With a good jacket, yes. How long do you stay in there?"),
    hear("A2", "Quarante minutes, puis une pause au chaud. La veste et les gants, on vous les donne.", "Forty minutes, then a break in the warm. We'll give you the jacket and gloves."),
    say("A2", "Très bien. Et les horaires, c'est comment ?", "Very good. And what are the hours like?"),
    hear("A2", "Une semaine le matin, dès cinq heures. Une semaine le soir, jusqu'à vingt-trois heures. C'est possible pour vous ?", "One week mornings, from five. One week evenings, until eleven. Is that possible for you?"),
    say("A2", "Oui, sauf le mardi soir. Le mardi, je dois être à la maison avec mon fils.", "Yes, except Tuesday evenings. On Tuesdays I have to be at home with my son."),
    hear("B1", "Bon, ça, ça se planifie. Autre chose : vous finissez dans dix minutes, et un camion arrive. Vous faites quoi ?", "All right, we can plan for that. Another thing: you finish in ten minutes, and a truck arrives. What do you do?"),
    say("B1", "Je demande au chauffeur ce qui est frais. Ça, on le décharge tout de suite, à deux. Le reste, je l'explique à l'équipe suivante.", "I ask the driver what's fresh. Two of us unload that right away. The rest I explain to the next shift."),
    hear("A2", "C'est comme ça qu'il faut faire. Vous pouvez commencer quand ?", "That's the way to do it. When can you start?"),
    say("A2", "Le quinze, si vous voulez. Je reçois le planning quand ?", "On the fifteenth, if you like. When do I get the shift schedule?"),
    hear("A2", "Trois semaines avant. Le quinze, c'est un mardi. Alors le matin, à cinq heures !", "Three weeks ahead. The fifteenth is a Tuesday. So in the morning, at five!"),
    say("A1", "D'accord, le mardi matin, c'est parfait !", "OK, Tuesday morning is perfect!"),
  ],
  [
    { id: "permis-de-cariste", heard: 0, right: 1, wrong: [5, 7, 9], lesson: "yes-no", listen: { word: "permis", means: "licence" } },
    { id: "le-soir-possible", heard: 6, right: 7, wrong: [1, 3, 9], lesson: "yes-no", listen: { word: "soir", means: "evening" } },
    { id: "un-camion-arrive", heard: 8, right: 9, wrong: [1, 7, 11], lesson: "question-word", listen: { word: "camion", means: "truck" } },
    { id: "commencer-quand", heard: 10, right: 11, wrong: [1, 3, 7], lesson: "question-word", listen: { word: "commencer", means: "to start" } },
  ],
);
