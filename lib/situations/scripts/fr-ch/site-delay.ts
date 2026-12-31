import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "site-delay",
  [
    say("B1", "Salut Didier. Il est dix heures, et les fenêtres ne sont toujours pas là.", "Hi Didier. It's ten o'clock, and the windows still aren't here."),
    hear("B1", "Quoi ? On les attendait à huit heures ! Tu as appelé le fournisseur ?", "What? We were expecting them at eight! Did you call the supplier?"),
    say("B1", "Oui, deux fois. Leur camion est encore à Sierre, il arrive vers quatorze heures.", "Yes, twice. Their truck is still in Sierre, it'll get here around two."),
    hear("B1", "À quatorze heures, il pleut. On peut les poser quand même ?", "At two it'll be raining. Can we fit them anyway?"),
    say("B1", "Non, sous la pluie, les joints ne tiennent pas. On les pose demain matin, s'il fait sec.", "No, the seals don't hold in the rain. We'll fit them tomorrow morning, if it's dry."),
    hear("B1", "Et les peintres viennent vendredi ! Vous aurez fini, oui ou non ?", "And the painters are coming on Friday! Will you be finished, yes or no?"),
    say("B1", "Au rez, oui. Au premier étage, il nous faut un jour de plus.", "On the ground floor, yes. On the first floor we need one more day."),
    hear("A2", "Bon. Et aujourd'hui, vous êtes cinq à regarder le ciel ?", "Right. And today there are five of you looking at the sky?"),
    say("B1", "Mais non ! On isole la cave, le matériel est déjà là. Et c'est à l'abri.", "Of course not! We're insulating the cellar, the material is already here. And it's out of the rain."),
    hear("B1", "D'accord, faites ça. Et les fenêtres, vous les mettez où cette nuit ?", "All right, do that. And where will you put the windows tonight?"),
    say("A2", "Dans le garage. Il est vide, et il ferme à clé.", "In the garage. It's empty, and it locks."),
    hear("A2", "Et les peintres, qui les avertit ?", "And who tells the painters?"),
    say("A2", "Toi, s'il te plaît, tu as leur numéro. Le rez vendredi, le premier étage lundi.", "You, please, you've got their number. The ground floor on Friday, the first floor on Monday."),
    hear("B1", "Je le fais tout de suite. Et merci d'avoir appelé avant midi !", "I'll do it right away. And thanks for calling before noon!"),
  ],
  [
    { id: "appele-le-fournisseur", heard: 1, right: 2, wrong: [6, 10, 12], lesson: "yes-no", listen: { word: "fournisseur", means: "supplier" } },
    { id: "sous-la-pluie", heard: 3, right: 4, wrong: [2, 10, 12], lesson: "yes-no", listen: { word: "poser", means: "fit, install" } },
    { id: "les-fenetres-ou", heard: 9, right: 10, wrong: [2, 4, 6], lesson: "question-word", listen: { word: "où", means: "where (to)" } },
    { id: "qui-avertit", heard: 11, right: 12, wrong: [4, 8, 10], lesson: "question-word", listen: { word: "avertit", means: "lets know" } },
  ],
);
