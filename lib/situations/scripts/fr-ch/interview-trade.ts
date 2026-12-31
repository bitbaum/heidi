import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-trade",
  [
    hear("A2", "C'est vous qui avez appelé pour la place sur le chantier ?", "Are you the one who called about the job on the building site?"),
    say("A1", "Oui, c'est moi. Merci de prendre le temps.", "Yes, that was me. Thanks for taking the time."),
    hear("A2", "Qu'est-ce que vous avez déjà fait, sur les chantiers ?", "What work have you done on building sites?"),
    say("A2", "Du béton pendant cinq ans, et de la peinture en hiver.", "Concrete for five years, and painting in the winter."),
    hear("A2", "Vous avez le permis pour le chariot élévateur ?", "Do you have a forklift licence?"),
    say("A2", "Oui, depuis deux ans. La carte est dans ma veste, vous voulez la voir ?", "Yes, for two years now. The card is in my jacket, do you want to see it?"),
    hear("A2", "Tout à l'heure. Et la grue, vous connaissez ?", "In a minute. And the crane, do you know how to work one?"),
    say("A2", "Non, je n'ai jamais conduit de grue. Mais je sais bien attacher une charge.", "No, I've never operated a crane. But I know how to secure a load."),
    hear("B1", "Vous voyez un collègue sans casque sur l'échafaudage. Vous lui dites quelque chose ?", "You see a colleague on the scaffolding without a helmet. Do you say something to him?"),
    say("B1", "Oui, tout de suite. Je préfère une dispute à un accident.", "Yes, straight away. I'd rather have an argument than an accident."),
    hear("A2", "Bonne réponse. On commence à sept heures, au dépôt, à la sortie de Bulle.", "Good answer. We start at seven, at the depot, just outside Bulle."),
    say("A2", "Le premier bus arrive à sept heures dix. Comment je peux faire ?", "The first bus gets there at ten past seven. What can I do?"),
    hear("A2", "Notre camion passe à la gare à six heures quarante. Il peut vous prendre lundi, pour la journée d'essai.", "Our lorry goes past the station at six forty. It can pick you up on Monday, for the trial day."),
    say("A2", "Super, merci. Qu'est-ce que je dois apporter ?", "Great, thanks. What do I need to bring?"),
    hear("A2", "Vos chaussures de sécurité et votre dîner. Le casque et les gants, on les a.", "Your safety shoes and your lunch. We have the helmet and the gloves."),
    say("A1", "Ça joue. À lundi, six heures quarante !", "That works. See you on Monday at six forty!"),
  ],
  [
    { id: "deja-fait", heard: 2, right: 3, wrong: [9, 13, 11], lesson: "question-word", listen: { word: "déjà fait", means: "already done" } },
    { id: "chariot-elevateur", heard: 4, right: 5, wrong: [3, 11, 15], lesson: "yes-no", listen: { word: "chariot élévateur", means: "forklift" } },
    { id: "la-grue", heard: 6, right: 7, wrong: [3, 11, 13], lesson: "yes-no", listen: { word: "grue", means: "crane" } },
    { id: "sans-casque", heard: 8, right: 9, wrong: [5, 7, 13], lesson: "yes-no", listen: { word: "sans casque", means: "without a helmet" } },
  ],
);
