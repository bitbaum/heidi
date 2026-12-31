import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "patient-arrival",
  [
    say("A2", "Bonjour Monsieur, asseyez-vous ici, près de moi. Qu'est-ce qui se passe ?", "Hello, take a seat here, next to me. What's going on?"),
    hear("A2", "J'ai de la fièvre. Et parlez plus fort, s'il vous plaît, j'entends mal de l'oreille gauche.", "I have a fever. And please speak louder, I don't hear well in my left ear."),
    say("A2", "Je passe de l'autre côté. C'est mieux comme ça ? Comment vous appelez-vous ?", "I'll go round to the other side. Is that better? What is your name?"),
    hear("A2", "Oui, c'est mieux. Aubert, Marcel. Il vous faut aussi ma date de naissance ?", "Yes, that's better. Aubert, Marcel. Do you need my date of birth too?"),
    say("A2", "Oui, s'il vous plaît, pour ne pas vous confondre avec quelqu'un d'autre.", "Yes please, so that we don't mix you up with somebody else."),
    hear("A2", "Le trois février quarante et un.", "The third of February, forty-one."),
    say("A2", "Trois, deux, quarante et un, c'est noté. Vous avez de la fièvre depuis quand ? Et vous prenez des médicaments ?", "Three, two, forty-one, got it. How long have you had the fever? And do you take any medication?"),
    hear("A2", "Depuis dimanche. Et oui, des petits comprimés blancs, le matin. Comment ils s'appellent, déjà ?", "Since Sunday. And yes, little white pills in the morning. What are they called again?"),
    say("A2", "On va trouver ensemble. Vous avez une liste, ou la boîte, dans votre sac ?", "We'll find out together. Do you have a list, or the box, in your bag?"),
    hear("A2", "Non. Mais je les achète toujours à la pharmacie de la gare. Ils le savent, eux ?", "No. But I always get them at the pharmacy by the station. Would they know?"),
    say("B1", "Sûrement. Je les appelle, si vous êtes d'accord, et je vous relis les noms. Vous avez des allergies ?", "I'm sure they do. I'll call them, if you agree, and read the names back to you. Do you have any allergies?"),
    hear("B1", "Une fois, j'ai eu des boutons partout, à cause d'un antibiotique. C'est important ?", "I once came out in a rash all over, because of an antibiotic. Is that important?"),
    say("B1", "Très important, merci. Je l'écris tout en haut, et le médecin en parlera avec vous.", "Very important, thank you. I'll write it right at the top, and the doctor will talk to you about it."),
    hear("A2", "Et il vient dans combien de temps, le médecin ?", "And how long until the doctor comes?"),
    say("A2", "Dans vingt minutes à peu près. Je vous apporte un verre d'eau. Si ça va moins bien, vous me faites signe.", "In about twenty minutes. I'll bring you a glass of water. If you feel worse, wave to me."),
  ],
  [
    { id: "date-de-naissance", heard: 3, right: 4, wrong: [2, 8, 14], lesson: "yes-no", listen: { word: "date de naissance", means: "date of birth" } },
    { id: "comprimes-blancs", heard: 7, right: 8, wrong: [2, 4, 14], lesson: "question-word", listen: { word: "s'appellent", means: "are called" } },
    { id: "un-antibiotique", heard: 11, right: 12, wrong: [2, 4, 8], lesson: "yes-no", listen: { word: "antibiotique", means: "antibiotic" } },
    { id: "combien-de-temps", heard: 13, right: 14, wrong: [4, 8, 12], lesson: "question-word", listen: { word: "combien de temps", means: "how long" } },
  ],
);
