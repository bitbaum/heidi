import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "parents-talk",
  [
    say("B1", "Merci d'être venus tous les deux. Je commence par ce qui marche : en calcul, Malik aide même les autres.", "Thank you both for coming. I'll start with what's going well: in maths, Malik even helps the others."),
    hear("B1", "Ça, il le tient de sa maman ! Et ce qui marche moins bien ?", "He gets that from his mum! And what's going less well?"),
    say("B1", "La lecture lui coûte beaucoup. Pour une page, il met dix minutes. Les autres en mettent trois ou quatre.", "Reading is hard work for him. He takes ten minutes for one page. The others take three or four."),
    hear("B1", "Dix minutes ? Mais à la maison, il nous lit ses histoires sans problème. Comment ça se fait ?", "Ten minutes? But at home he reads us his stories without any trouble. How come?"),
    say("B2", "Il les connaît peut-être par cœur. Devant un texte nouveau, il devine la fin des mots.", "Perhaps he knows them by heart. With a new text he guesses the ends of the words."),
    hear("B1", "Moi, je m'en doutais. Le soir, il a mal à la tête. Il a un vrai problème, vous pensez ?", "I suspected it. In the evening he has a headache. Do you think he has a real problem?"),
    say("B2", "C'est trop tôt pour le dire. Faites d'abord contrôler ses yeux. De mon côté, je demande à une collègue spécialisée de l'écouter lire.", "It's too early to say. Have his eyes checked first. For my part, I'll ask a specialist colleague to listen to him read."),
    hear("B1", "Et nous, qu'est-ce qu'on peut faire à la maison ?", "And what can we do at home?"),
    say("B1", "Dix minutes par soir, pas plus : vous lisez une phrase, il lit la suivante. Et c'est lui qui choisit le livre.", "Ten minutes an evening, no more: you read one sentence, he reads the next. And he's the one who chooses the book."),
    hear("B1", "Il va prendre une bande dessinée de foot. Ça compte aussi ?", "He'll pick a football comic. Does that count too?"),
    say("B1", "Bien sûr, surtout s'il rit ! Et en classe, je ne le fais plus lire à haute voix sans le prévenir.", "Of course, especially if it makes him laugh! And in class I won't make him read aloud any more without telling him first."),
    hear("B1", "Merci, ça va le soulager. Et on se revoit quand ?", "Thank you, that'll be a relief for him. And when do we meet again?"),
    say("B1", "Dans six semaines, le jeudi douze, à dix-sept heures. Je vous envoie par écrit ce qu'on a décidé.", "In six weeks, on Thursday the twelfth, at five. I'll send you what we've decided in writing."),
    hear("A2", "C'est noté. Et pour le calcul, on lui dira bravo ce soir.", "Got it. And we'll tell him well done for the maths tonight."),
  ],
  [
    { id: "comment-ca-se-fait", heard: 3, right: 4, wrong: [8, 10, 12], lesson: "question-word", listen: { word: "Comment", means: "how" } },
    { id: "un-vrai-probleme", heard: 5, right: 6, wrong: [8, 10, 12], lesson: "yes-no", listen: { word: "vrai", means: "real" } },
    { id: "a-la-maison", heard: 7, right: 8, wrong: [2, 4, 12], lesson: "question-word", listen: { word: "faire", means: "do" } },
    { id: "on-se-revoit", heard: 11, right: 12, wrong: [4, 6, 10], lesson: "question-word", listen: { word: "quand", means: "when" } },
  ],
);
