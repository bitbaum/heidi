import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "child-pickup",
  [
    say("A2", "Madame Zufferey ? Ici l'école enfantine. Léa a de la fièvre, trente-huit cinq.", "Mrs Zufferey? This is the kindergarten. Léa has a fever, thirty-eight point five."),
    hear("A2", "Oh non, la pauvre. Elle pleure ?", "Oh no, poor thing. Is she crying?"),
    say("A2", "Non, elle est couchée avec son doudou. Mais elle devrait rentrer à la maison.", "No, she's lying down with her cuddly toy. But she should go home."),
    hear("B1", "Je suis en séance jusqu'à deux heures. Mon voisin pourrait venir la chercher. C'est possible ?", "I'm in a meeting until two. My neighbour could come and pick her up. Is that possible?"),
    say("B1", "Oui, si vous me l'écrivez, avec son nom. Est-ce que Léa le connaît bien ?", "Yes, if you put it in writing for me, with his name. Does Léa know him well?"),
    hear("A2", "Depuis toujours. Il s'appelle Blaise Monney. Il doit apporter quelque chose ?", "She's always known him. His name is Blaise Monney. Does he need to bring anything?"),
    say("A2", "Une pièce d'identité, parce qu'on ne le connaît pas encore ici.", "Some ID, because we don't know him here yet."),
    hear("A2", "Je le lui dis. Il sera là dans vingt minutes.", "I'll tell him. He'll be there in twenty minutes."),
    say("A2", "Bonjour Monsieur. Vous venez chercher quel enfant ?", "Hello. Which child have you come to pick up?"),
    hear("A2", "La petite Léa. Je suis le voisin. Je peux entrer ?", "Little Léa. I'm the neighbour. Can I come in?"),
    say("A2", "Un instant, s'il vous plaît. Je peux voir votre carte d'identité ?", "One moment, please. Can I see your identity card?"),
    hear("B1", "Elle est restée dans la voiture. Vous ne me faites pas confiance ?", "It's still in the car. Don't you trust me?"),
    say("B1", "Si, mais on le demande à toutes les nouvelles personnes. Allez-y, on vous attend.", "I do, but we ask everybody who's new. Go and get it, we'll wait for you."),
    hear("A2", "Vous avez raison. Voilà, la photo n'est pas belle, mais c'est moi !", "You're right. Here you are, it's not a nice photo, but it's me!"),
    say("A2", "Parfait, merci. Voici sa veste. Bon rétablissement, Léa !", "Perfect, thank you. Here's her jacket. Get well soon, Léa!"),
  ],
  [
    { id: "elle-pleure", heard: 1, right: 2, wrong: [6, 10, 12], lesson: "yes-no", listen: { word: "pleure", means: "is crying" } },
    { id: "mon-voisin", heard: 3, right: 4, wrong: [2, 8, 10], lesson: "yes-no", listen: { word: "voisin", means: "neighbour" } },
    { id: "apporter-quelque-chose", heard: 5, right: 6, wrong: [2, 8, 12], lesson: "question-word", listen: { word: "apporter", means: "bring" } },
    { id: "confiance", heard: 11, right: 12, wrong: [2, 8, 14], lesson: "yes-no", listen: { word: "confiance", means: "trust" } },
  ],
);
