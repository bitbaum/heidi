import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "citizenship-interview",
  [
    hear("B1", "Vous vivez dans la commune depuis onze ans. Pourquoi voulez-vous devenir suisse ?", "You've lived in the municipality for eleven years. Why do you want to become Swiss?"),
    say("B1", "Parce que ma vie est ici. Mes enfants vont à l'école du village, et j'aimerais voter quand on décide de leur avenir.", "Because my life is here. My children go to the village school, and I'd like to vote when their future is being decided."),
    hear("B1", "Et qu'est-ce que vous faites dans le village, à part le travail ?", "And what do you do in the village, apart from work?"),
    say("B1", "Je chante au chœur mixte depuis quatre ans. Et à la fête de septembre, je fais les crêpes.", "I've been singing in the mixed choir for four years. And at the September fair I make the crêpes."),
    hear("B1", "Avec les voisins, ça se passe comment ?", "How do you get along with the neighbours?"),
    say("B1", "Bien. Au début, on se disait juste bonjour. Maintenant, je garde leur chat, et ils arrosent mes tomates.", "Well. At first we just said hello. Now I look after their cat, and they water my tomatoes."),
    hear("B1", "Vous avez déjà eu un problème avec quelqu'un ?", "Have you ever had a problem with anybody?"),
    say("B1", "Oui, une fois, à cause du bruit, un dimanche. J'ai sonné pour m'excuser, et on en rit encore.", "Yes, once, because of noise on a Sunday. I rang the bell to apologise, and we still laugh about it."),
    hear("B1", "Parlons de la commune. Qui décide, par exemple, si on construit une nouvelle école ?", "Let's talk about the municipality. Who decides, for example, whether a new school is built?"),
    say("B1", "Chez nous, la municipalité prépare le projet, et le conseil communal vote l'argent. J'ai déjà assisté à une séance.", "Here the municipal executive prepares the project, and the local council votes the money. I've already been to one of its meetings."),
    hear("B1", "Très bien. Et combien de membres a ce conseil ?", "Very good. And how many members does this council have?"),
    say("B1", "Le nombre exact, je ne le sais pas. Je préfère vous le dire franchement, et je vais regarder.", "I don't know the exact number. I'd rather tell you honestly, and I'll look it up."),
    hear("B1", "C'est honnête. Et plus tard, comment aimeriez-vous participer ?", "That's honest. And later on, how would you like to take part?"),
    say("B1", "D'abord voter à chaque fois. Et si une commission cherche quelqu'un, je dirais oui.", "First of all, vote every time. And if a committee is looking for somebody, I'd say yes."),
    hear("B1", "Merci pour cet entretien. Vous recevrez notre réponse par écrit.", "Thank you for coming in. You'll receive our answer in writing."),
  ],
  [
    { id: "pourquoi-suisse", heard: 0, right: 1, wrong: [7, 9, 11], lesson: "question-word", listen: { word: "Pourquoi", means: "why" } },
    { id: "les-voisins", heard: 4, right: 5, wrong: [3, 9, 13], lesson: "question-word", listen: { word: "voisins", means: "neighbours" } },
    { id: "qui-decide", heard: 8, right: 9, wrong: [3, 5, 7], lesson: "question-word", listen: { word: "décide", means: "decides" } },
    { id: "combien-de-membres", heard: 10, right: 11, wrong: [1, 3, 7], lesson: "question-word", listen: { word: "combien", means: "how many" } },
  ],
);
