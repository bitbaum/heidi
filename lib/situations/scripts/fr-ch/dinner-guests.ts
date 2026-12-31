import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "dinner-guests",
  [
    say("A2", "Entre, entre ! Tu as trouvé facilement ?", "Come in, come in! Did you find it easily?"),
    hear("A2", "Oui, sauf la sonnette : il y a trois Favre ! Tiens, c'est du vin de chez mes parents.", "Yes, except for the doorbell: there are three Favres! Here, this is wine from my parents' place."),
    say("A1", "Oh, merci, c'est gentil ! Donne-moi ta veste.", "Oh, thank you, that's kind! Give me your jacket."),
    hear("A1", "Ça sent bon ! Qu'est-ce que tu prépares ?", "That smells good! What are you making?"),
    say("A2", "Un plat de chez moi, avec des noix. Au fait, il y a des choses que tu ne manges pas ?", "A dish from home, with walnuts. By the way, is there anything you don't eat?"),
    hear("A2", "Zut, justement, les noix. J'y suis allergique.", "Ouch. Walnuts, as it happens. I'm allergic to them."),
    say("B1", "Mince, j'aurais dû te demander avant ! Je te fais des pâtes, ça prend dix minutes.", "Oh no, I should have asked you before! I'll make you some pasta, it takes ten minutes."),
    hear("A2", "Ne te complique pas la vie. Du pain et de la salade, ça me suffit.", "Don't go to any trouble. Bread and salad are enough for me."),
    say("A2", "Pas question ! Sers-nous un verre pendant que l'eau chauffe.", "No way! Pour us a glass while the water heats up."),
    hear("A1", "Alors, santé ! Et merci pour l'invitation.", "Cheers, then! And thanks for the invitation."),
    say("A1", "Santé ! Et toi, tu as grandi où ?", "Cheers! And you, where did you grow up?"),
    hear("B1", "Dans une ferme au-dessus de Bulle. À six ans, je gardais déjà les vaches. Et ton enfance, c'était comment ?", "On a farm above Bulle. At six I was already minding the cows. And your childhood, what was it like?"),
    say("B1", "On habitait au sixième étage. Le dimanche, tous les enfants de l'immeuble mangeaient chez nous. Tu en reprends ?", "We lived on the sixth floor. On Sundays all the children in the building ate at our place. Will you have some more?"),
    hear("A2", "Non merci, c'était délicieux. Oh, déjà onze heures vingt ! Il part quand, le dernier train ?", "No thanks, it was delicious. Oh, twenty past eleven already! When does the last train leave?"),
    say("A2", "Dans un quart d'heure. Viens, je t'accompagne à la gare.", "In a quarter of an hour. Come on, I'll walk you to the station."),
    hear("A2", "Merci pour tout. La prochaine fois, c'est chez moi, et sans noix !", "Thanks for everything. Next time it's at my place, and without walnuts!"),
  ],
  [
    { id: "tu-prepares", heard: 3, right: 4, wrong: [10, 12, 2], lesson: "question-word", listen: { word: "prépares", means: "are making" } },
    { id: "ton-enfance", heard: 11, right: 12, wrong: [6, 8, 2], lesson: "question-word", listen: { word: "enfance", means: "childhood" } },
    { id: "dernier-train", heard: 13, right: 14, wrong: [4, 12, 10], lesson: "question-word", listen: { word: "quand", means: "when" } },
  ],
);
