import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "user-requirements",
  [
    hear("B1", "J'ai fait une liste. Il me faut douze boutons de plus dans l'application. Vous pouvez faire ça ?", "I've made a list. I need twelve more buttons in the app. Can you do that?"),
    say("B1", "Je prends la liste. Mais avant, montrez-moi comment vous préparez une commande, là, maintenant.", "I'll take the list. But first, show me how you get an order ready, right here, now."),
    hear("B1", "Je scanne l'étagère, je scanne le carton, et là, j'attends. Huit secondes à chaque fois.", "I scan the shelf, I scan the box, and then I wait. Eight seconds every time."),
    say("B1", "Huit secondes, combien de fois par jour ?", "Eight seconds, how many times a day?"),
    hear("B1", "Six cents fois, sept cents. Le vendredi, encore plus.", "Six hundred times, seven hundred. On Fridays even more."),
    say("B2", "Ça fait plus d'une heure par jour devant un écran qui charge. Est-ce qu'un seul de ces boutons y changerait quelque chose ?", "That's more than an hour a day in front of a loading screen. Would a single one of these buttons change that?"),
    hear("B1", "Euh… non. Mais celui pour imprimer l'étiquette, on l'attend depuis un an.", "Er… no. But the one for printing the label, we've been waiting a year for that."),
    say("B1", "Et aujourd'hui, vous l'imprimez comment ?", "And how do you print it today?"),
    hear("B1", "Je note le numéro à la main et je vais au bureau. Des fois, je me trompe de chiffre.", "I write the number down by hand and go to the office. Sometimes I get a digit wrong."),
    say("B2", "Je vous propose ceci : dans deux semaines, un scan sans attente et le bouton pour l'étiquette. Les onze autres, on les regarde après.", "Here's what I suggest: in two weeks, a scan without the wait and the button for the label. We'll look at the other eleven afterwards."),
    hear("B1", "Et pourquoi pas tout d'un coup ? Vous êtes bien cinq !", "And why not everything at once? There are five of you, after all!"),
    say("B2", "Oui, mais on doit tester chaque bouton. Avec douze, on sort en retard, et vous continuez d'attendre vos huit secondes.", "Yes, but we have to test every button. With twelve we'd be late, and you'd go on waiting your eight seconds."),
    hear("B1", "Vu comme ça… Et je peux l'essayer quand ?", "When you put it like that… And when can I try it?"),
    say("B1", "Mercredi prochain, ici, avec vos gants et votre scanner. Si ça coince, je le verrai tout de suite.", "Next Wednesday, here, with your gloves and your scanner. If something gets stuck, I'll see it straight away."),
  ],
  [
    { id: "douze-boutons", heard: 0, right: 1, wrong: [3, 5, 7], lesson: "yes-no", listen: { word: "boutons", means: "buttons" } },
    { id: "tout-d-un-coup", heard: 10, right: 11, wrong: [1, 3, 13], lesson: "question-word", listen: { word: "tout d'un coup", means: "everything at once" } },
    { id: "essayer-quand", heard: 12, right: 13, wrong: [3, 7, 11], lesson: "question-word", listen: { word: "quand", means: "when" } },
  ],
);
