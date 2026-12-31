import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-plan-together",
  [
    hear("A2", "On doit organiser une sortie pour notre classe. Moi, je propose le lac. Et toi ?", "We have to organise an outing for our class. I suggest the lake. What about you?"),
    say("A2", "Le lac, c'est joli, mais je préfère la montagne. En mai, l'eau est encore froide.", "The lake is nice, but I'd rather go to the mountains. The water is still cold in May."),
    hear("A2", "Oui, mais Irina a mal au genou. Elle ne peut pas marcher longtemps. On fait comment ?", "Yes, but Irina has a bad knee. She can't walk for long. What do we do?"),
    say("B1", "On pourrait monter en train. En haut, il y a un petit lac. Comme ça, on a les deux.", "We could go up by train. There's a small lake at the top. That way we have both."),
    hear("A2", "Super idée ! Samedi, ça te va ?", "Great idea! Does Saturday suit you?"),
    say("A2", "Samedi, plusieurs personnes travaillent. Dimanche, c'est mieux pour tout le monde, non ?", "Several people work on Saturday. Sunday is better for everybody, isn't it?"),
    hear("A2", "D'accord, dimanche. Et on mange au restaurant ?", "OK, Sunday. And do we eat at a restaurant?"),
    say("A2", "C'est cher pour douze personnes. Et si chacun apportait un plat de son pays ?", "That's expensive for twelve people. What if everybody brought a dish from their country?"),
    hear("B1", "J'adore ! Mais s'il pleut, qu'est-ce qu'on fait ?", "I love it! But if it rains, what do we do?"),
    say("B1", "Alors on mange dans la salle de cours, et on va à la montagne une semaine plus tard.", "Then we eat in the classroom, and go to the mountains a week later."),
    hear("A2", "Très bien. On se partage le travail ?", "Very good. Shall we share out the work?"),
    say("A2", "Oui. Toi, tu regardes les trains et les prix. Moi, j'écris au groupe ce soir.", "Yes. You look up the trains and the prices. I'll write to the group tonight."),
    hear("A2", "Ça marche. Et on se retrouve où, dimanche ?", "Fine. And where do we meet on Sunday?"),
    say("A2", "À la gare, devant le kiosque, à neuf heures.", "At the station, in front of the kiosk, at nine."),
  ],
  [
    { id: "samedi", heard: 4, right: 5, wrong: [1, 3, 11], lesson: "yes-no", listen: { word: "Samedi", means: "Saturday" } },
    { id: "au-restaurant", heard: 6, right: 7, wrong: [1, 5, 13], lesson: "yes-no", listen: { word: "restaurant", means: "restaurant" } },
    { id: "s-il-pleut", heard: 8, right: 9, wrong: [7, 11, 13], lesson: "question-word", listen: { word: "pleut", means: "rains" } },
    { id: "on-se-retrouve-ou", heard: 12, right: 13, wrong: [1, 5, 7], lesson: "question-word", listen: { word: "où", means: "where" } },
  ],
);
