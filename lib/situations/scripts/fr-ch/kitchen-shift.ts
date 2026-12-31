import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "kitchen-shift",
  [
    hear("A2", "Ah, te voilà ! Mon train part dans un quart d'heure. La soupe est prête, les légumes aussi. Ça te suffit ?", "Ah, there you are! My train leaves in a quarter of an hour. The soup is ready, the vegetables too. Is that enough for you?"),
    say("A2", "Pas tout à fait. La soupe, elle est où ? Et la viande ?", "Not quite. Where's the soup? And the meat?"),
    hear("A2", "La soupe est au frigo, en bas. La viande est au four, elle sort à six heures.", "The soup is in the fridge, at the bottom. The meat is in the oven, it comes out at six."),
    say("A2", "Six heures, d'accord. Il y a combien de personnes ce soir ?", "Six o'clock, OK. How many people are there tonight?"),
    hear("A2", "Vingt, à sept heures. Et une dame ne supporte pas les noix. On te l'a dit ?", "Twenty, at seven. And one lady can't eat nuts. Did anyone tell you?"),
    say("A2", "Non, personne. Elle est assise où, et il y a des noix dans quoi ?", "No, nobody did. Where is she sitting, and what has nuts in it?"),
    hear("B1", "Au bout de la table, près de la fenêtre. Il y en a dans la sauce à salade et dans le gâteau.", "At the end of the table, near the window. They're in the salad dressing and in the cake."),
    say("B1", "Je lui fais une sauce à part, avec des ustensiles propres. Et pour le dessert ?", "I'll make her a separate dressing, with clean utensils. And for dessert?"),
    hear("A2", "Une salade de fruits, dans le bol avec son nom. Par contre, il manque deux litres de crème. Qui peut y aller ?", "A fruit salad, in the bowl with her name on it. But we're two litres of cream short. Who can go?"),
    say("A2", "Pas moi, j'ai le four. Samira arrive à cinq heures, elle peut passer au magasin avant.", "Not me, I've got the oven. Samira gets here at five, she can go to the shop on her way."),
    hear("A2", "Bien, je l'appelle depuis le train. Tu me répètes l'essentiel ?", "Good, I'll call her from the train. Can you repeat the main points to me?"),
    say("B1", "La viande à six heures, vingt personnes à sept heures, et pas de noix pour la dame près de la fenêtre.", "The meat at six, twenty people at seven, and no nuts for the lady near the window."),
    hear("A1", "C'est ça. Bon service, et à demain !", "That's it. Have a good shift, and see you tomorrow!"),
  ],
  [
    { id: "pas-de-noix", heard: 4, right: 5, wrong: [3, 9, ["site-safety", 7]], lesson: "yes-no", listen: { word: "noix", means: "nuts" } },
    { id: "la-creme", heard: 8, right: 9, wrong: [3, 5, 7], lesson: "question-word", listen: { word: "crème", means: "cream" } },
    { id: "l-essentiel", heard: 10, right: 11, wrong: [1, 5, 7], lesson: "yes-no", listen: { word: "répètes", means: "repeat" } },
  ],
);
