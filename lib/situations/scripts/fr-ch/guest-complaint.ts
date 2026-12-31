import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "guest-complaint",
  [
    hear("A2", "Bonsoir. Au-dessus de ma chambre, ils font la fête, et moi, je dois partir à cinq heures et demie !", "Good evening. They're having a party above my room, and I have to leave at half past five!"),
    say("A2", "Toutes mes excuses, Madame. C'est quelle chambre ?", "My apologies, Madam. Which room is it?"),
    hear("A2", "La deux cent douze. Vous pouvez faire quelque chose maintenant ?", "Two hundred and twelve. Can you do something now?"),
    say("B1", "Oui, deux choses : je monte leur parler, ou je vous donne une autre chambre. Qu'est-ce que vous préférez ?", "Yes, two things: I go up and talk to them, or I give you another room. Which would you prefer?"),
    hear("B1", "Leur parler, j'ai essayé. Ils ont juste ri. Et l'autre chambre, elle est comment ?", "I tried talking to them. They just laughed. And what's the other room like?"),
    say("A2", "Très calme, côté jardin. Mais elle est plus petite, et il n'y a pas de baignoire.", "Very quiet, on the garden side. But it's smaller, and there's no bath."),
    hear("B1", "Le calme, c'est tout ce que je veux. Mais je paie quand même le même prix ?", "Quiet is all I want. But do I still pay the same price?"),
    say("A2", "Non, vous payez le prix de la petite. Et le déjeuner est offert.", "No, you pay the price of the small one. And breakfast is on us."),
    hear("A2", "À cinq heures du matin, il y a déjà un déjeuner ?", "Is there breakfast at five in the morning?"),
    say("A2", "Pas encore. Mais on vous prépare un sac, avec un sandwich et du café.", "Not yet. But we'll get a bag ready for you, with a sandwich and some coffee."),
    hear("A2", "C'est gentil. Et mes affaires ? J'ai déjà tout sorti de ma valise.", "That's kind. And my things? I've already unpacked my suitcase."),
    say("A2", "Je monte avec vous et je porte la valise. Dans dix minutes, vous dormez.", "I'll come up with you and carry the suitcase. In ten minutes you'll be asleep."),
    hear("A2", "Merci. Vous me sauvez la nuit.", "Thank you. You're saving my night."),
    say("A2", "Avec plaisir. Et demain matin, dites-moi si vous avez bien dormi.", "You're welcome. And tomorrow morning, tell me if you slept well."),
  ],
  [
    { id: "l-autre-chambre", heard: 4, right: 5, wrong: [7, 11, 13], lesson: "question-word", listen: { word: "comment", means: "what … like" } },
    { id: "le-meme-prix", heard: 6, right: 7, wrong: [1, 9, 11], lesson: "yes-no", listen: { word: "prix", means: "price" } },
    { id: "un-dejeuner", heard: 8, right: 9, wrong: [5, 11, 13], lesson: "yes-no", listen: { word: "déjeuner", means: "breakfast" } },
    { id: "mes-affaires", heard: 10, right: 11, wrong: [1, 5, 7], lesson: "question-word", listen: { word: "affaires", means: "things (belongings)" } },
  ],
);
