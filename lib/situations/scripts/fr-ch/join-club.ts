import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "join-club",
  [
    say("A2", "Salut ! C'est bien ici, l'entraînement de badminton ?", "Hi! Is this the right place for badminton training?"),
    hear("A1", "Oui, entre ! C'est la première fois que tu viens ?", "Yes, come in! Is this your first time here?"),
    say("A2", "Oui, j'ai vu l'affiche à la boulangerie. Je peux essayer ce soir ?", "Yes, I saw the poster at the bakery. Can I try it out tonight?"),
    hear("A1", "Bien sûr. Tu as déjà joué ?", "Of course. Have you played before?"),
    say("A2", "Un peu, à l'école, il y a longtemps. Et je n'ai pas de raquette.", "A little, at school, a long time ago. And I don't have a racket."),
    hear("A2", "On t'en prête une. Par contre, il te faut des chaussures de salle.", "We'll lend you one. But you do need indoor shoes."),
    say("A2", "Mince, j'ai seulement mes chaussures de ville.", "Oh no, I only have my street shoes."),
    hear("A2", "Attends, on a une caisse de vieilles paires. Tu fais du combien ?", "Hang on, we have a box of old pairs. What size are you?"),
    say("A1", "Du quarante et un.", "Size forty-one."),
    hear("A2", "Tiens, essaie celles-ci. Elles ne sont pas belles, mais elles tiennent.", "Here, try these. They're not pretty, but they hold together."),
    say("A2", "Elles sont parfaites, merci. Et ça coûte combien, si je m'inscris ?", "They're perfect, thanks. And how much does it cost if I sign up?"),
    hear("A2", "Cent soixante francs par année. Et tu peux venir trois fois gratuitement.", "A hundred and sixty francs a year. And you can come three times for free."),
    say("A2", "Ça me va. C'est toujours le mardi ?", "That's fine with me. Is it always on Tuesdays?"),
    hear("A2", "Oui, à huit heures. Après, on va boire un verre en face. Tu viens avec nous ?", "Yes, at eight. Afterwards we go for a drink across the road. Are you coming with us?"),
    say("A2", "Volontiers, mais pas trop tard. Demain, je commence à six heures.", "I'd love to, but not too late. I start at six tomorrow."),
    hear("A2", "Une petite heure, promis. Et le premier verre, c'est le club qui l'offre !", "Just an hour, I promise. And the first drink is on the club!"),
  ],
  [
    { id: "premiere-fois", heard: 1, right: 2, wrong: [8, 14, 10], lesson: "yes-no", listen: { word: "première fois", means: "first time" } },
    { id: "deja-joue", heard: 3, right: 4, wrong: [8, 10, 14], lesson: "yes-no", listen: { word: "joué", means: "played" } },
    { id: "quelle-pointure", heard: 7, right: 8, wrong: [4, 2, 14], lesson: "question-word", listen: { word: "Tu fais du combien", means: "what size are you" } },
    { id: "boire-un-verre", heard: 13, right: 14, wrong: [4, 8, 10], lesson: "yes-no", listen: { word: "Tu viens", means: "are you coming" } },
  ],
);
