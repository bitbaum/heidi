import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-hospitality",
  [
    hear("A1", "Vous parlez quelles langues ?", "Which languages do you speak?"),
    say("A2", "Portugais, anglais et français. En allemand, je sais prendre une commande.", "Portuguese, English and French. In German I can take an order."),
    hear("A2", "Ça nous aide déjà beaucoup. Vous avez de l'expérience en salle ?", "That's already a big help. Do you have experience waiting tables?"),
    say("A2", "Oui, trois saisons dans un restaurant de huitante places, à Nyon.", "Yes, three seasons in a restaurant with eighty seats, in Nyon."),
    hear("A2", "Vous savez porter trois assiettes à la fois ?", "Can you carry three plates at once?"),
    say("A2", "Trois, oui. Quatre, seulement si la cuisine n'est pas loin !", "Three, yes. Four, only if the kitchen isn't far!"),
    hear("B1", "C'est samedi soir, tout est plein, et un client dit que sa viande est froide. Vous faites quoi ?", "It's Saturday night, every table is taken, and a guest says his meat is cold. What do you do?"),
    say("B1", "Je m'excuse, je reprends l'assiette et je lui dis combien de minutes il faut. Et je préviens la cuisine tout de suite.", "I apologise, take the plate back and tell him how many minutes it'll take. And I let the kitchen know straight away."),
    hear("A2", "Très bien. Chez nous, on travaille deux week-ends sur trois. C'est possible pour vous ?", "Very good. We work two weekends out of three here. Is that possible for you?"),
    say("A2", "Oui, mais le dimanche, mon dernier train part à vingt-trois heures dix.", "Yes, but on Sundays my last train leaves at ten past eleven."),
    hear("A2", "On s'arrangera. Venez faire un essai vendredi soir, de dix-sept à vingt-deux heures.", "We'll work something out. Come for a trial on Friday evening, from five to ten."),
    say("A2", "Volontiers. Est-ce que l'essai est payé ?", "I'd be glad to. Is the trial paid?"),
    hear("A2", "Oui, comme une soirée normale. Et avant le service, vous mangez avec l'équipe.", "Yes, like a normal evening. And before service you eat with the team."),
    say("A2", "Et les pourboires, vous les partagez comment ?", "And how do you share the tips?"),
    hear("A2", "On met tout ensemble et on partage le dimanche, avec la cuisine aussi.", "We put everything together and share it out on Sunday, with the kitchen as well."),
    say("A2", "Je trouve ça juste. À vendredi, alors !", "I think that's fair. See you on Friday, then!"),
  ],
  [
    { id: "quelles-langues", heard: 0, right: 1, wrong: [5, 9, 11], lesson: "question-word", listen: { word: "langues", means: "languages" } },
    { id: "experience-en-salle", heard: 2, right: 3, wrong: [9, 1, 13], lesson: "yes-no", listen: { word: "en salle", means: "waiting tables" } },
    { id: "viande-froide", heard: 6, right: 7, wrong: [3, 9, 13], lesson: "question-word", listen: { word: "froide", means: "cold" } },
    { id: "week-ends", heard: 8, right: 9, wrong: [1, 7, 3], lesson: "yes-no", listen: { word: "deux week-ends sur trois", means: "two weekends out of three" } },
  ],
);
