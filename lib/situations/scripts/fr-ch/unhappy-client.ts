import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "unhappy-client",
  [
    hear("B1", "J'attends depuis trois jours, et maintenant il manque une pièce ! C'est du sérieux, chez vous ?", "I've been waiting for three days, and now there's a part missing! Is this a serious company?"),
    say("B1", "Je vous présente mes excuses pour ce retard. Racontez-moi ce qui s'est passé.", "I apologise for the delay. Tell me what happened."),
    hear("B1", "Le lave-vaisselle est là, mais sans le tuyau. J'ai un tea-room, moi ! On lave tout à la main.", "The dishwasher is here, but without the hose. I run a tea room! We're washing everything by hand."),
    say("B1", "Avec des clients en salle, c'est vraiment pénible. Vous avez le numéro de commande ?", "With customers waiting, that's really hard. Do you have the order number?"),
    hear("B1", "Quatre cent douze, soixante-huit. Et je vous préviens : la prochaine machine, je l'achète ailleurs.", "Four one two, six eight. And I'm warning you: I'm buying the next machine somewhere else."),
    say("B1", "Merci, je l'ai. Je ne sais pas encore d'où vient l'erreur, mais je m'en occupe maintenant.", "Thank you, I've got it. I don't know yet where the mistake happened, but I'm dealing with it now."),
    hear("B1", "C'est ce qu'on m'a déjà dit hier. Je l'aurai quand, ce tuyau ?", "That's what they told me yesterday. When will I get this hose?"),
    say("B1", "Demain avant dix heures. Un collègue vous l'apporte et le monte sur place.", "Tomorrow before ten. A colleague will bring it and fit it for you there."),
    hear("B1", "Et s'il ne vient pas ?", "And if he doesn't come?"),
    say("B1", "Alors vous m'appelez directement. Je vous donne mon numéro, pas celui du service clientèle.", "Then you call me directly. I'll give you my number, not the one for customer service."),
    hear("B1", "Bon. Et mes trois jours de vaisselle à la main, qui me les paie ?", "Fine. And my three days of washing up by hand, who's paying me for those?"),
    say("B2", "Je ne peux pas vous le promettre aujourd'hui. J'en parle à ma responsable, et vous avez une réponse jeudi.", "I can't promise you that today. I'll talk to my manager, and you'll have an answer on Thursday."),
    hear("B1", "Jeudi, hein, pas dans deux semaines.", "Thursday, mind you, not in two weeks."),
    say("B1", "C'est moi qui vous rappelle, jeudi avant midi. Et je vous confirme tout par e-mail tout de suite.", "I'll be the one to call you back, on Thursday before noon. And I'll confirm everything by email right away."),
    hear("A2", "Bon, merci. Vous, au moins, vous écoutez.", "All right, thank you. At least you listen."),
  ],
  [
    { id: "le-tuyau-quand", heard: 6, right: 7, wrong: [1, 3, 9], lesson: "question-word", listen: { word: "quand", means: "when" } },
    { id: "s-il-ne-vient-pas", heard: 8, right: 9, wrong: [3, 5, 1], lesson: "question-word", listen: { word: "ne vient pas", means: "doesn't come" } },
    { id: "qui-paie", heard: 10, right: 11, wrong: [7, ["client-needs", 3], 3], lesson: "question-word", listen: { word: "paie", means: "pays" } },
  ],
);
