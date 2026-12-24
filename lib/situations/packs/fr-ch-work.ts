import type { Situation } from "../pack.ts";
import { WIKT, at } from "./fr-ch-lines.ts";

const A1 = at("A1");
const A2 = at("A2");
const B1 = at("B1");

/**
 * Work in Romandie: the first day, the team meeting, the coffee break, the
 * phone, the yearly review. All but the first day run line by line with the
 * High German course (`de-ch-office.ts`).
 *
 * Colleagues say «tu» to each other here, and the scenes say so out loud
 * («Ici, on se tutoie»), because when to switch is exactly what a newcomer
 * cannot guess. A «vous» to the whole team is a plural, not politeness, so
 * those lines are marked informal (`register`). Romandie's words where they
 * belong: «dîner» for lunch, «fourre», «agender», «votation», «séance».
 */
const TEAM = { register: "informal" as const };

export const FR_CH_WORK_SCENES: readonly Situation[] = [
  {
    id: "at-work",
    reasons: ["work"],
    phrases: [
      A1.hear("Salut, tu dois être Ana ! Moi, c'est Julien. Bienvenue dans l'équipe !", "Hi, you must be Ana! I'm Julien. Welcome to the team!"),
      A1.say("Salut Julien, merci !", "Hi Julien, thanks!"),
      A1.hear("Ici, on se tutoie, ça te va ?", "We say «tu» to each other here, is that OK with you?"),
      A1.say("Oui, avec plaisir.", "Yes, gladly."),
      A2.hear("Je te montre ton bureau. Ton ordinateur est prêt, le mot de passe est dans l'enveloppe.", "I'll show you your desk. Your computer is ready; the password is in the envelope."),
      A2.hear("Les documents pour la sécurité sont dans cette fourre.", "The safety documents are in this plastic folder.", { source: WIKT }),
      A2.say("D'accord. Je dois les signer aujourd'hui ?", "All right. Do I have to sign them today?"),
      A2.hear("Non, tu as jusqu'à la fin de la semaine.", "No, you have until the end of the week."),
      A2.hear("La pause, c'est vers dix heures, à la cafétéria du deuxième étage.", "The break is around ten, in the cafeteria on the second floor."),
      A2.hear("À midi, on va souvent dîner ensemble. Tu viens avec nous ?", "At noon we often go and have lunch together. Are you coming with us?"),
      A1.say("Volontiers ! On mange où ?", "Gladly! Where do we eat?"),
      A2.hear("Il y a un petit restaurant en face, ou on prend quelque chose à l'emporter.", "There's a little restaurant across the road, or we get something to take away."),
      A2.say("Désolée, tu peux répéter ? Je n'ai pas compris « à l'emporter ».", "Sorry, can you say that again? I didn't understand «à l'emporter».", { skill: "clarify" }),
      A2.hear("À l'emporter, ça veut dire qu'on achète à manger et qu'on mange ailleurs, au bureau par exemple.", "«À l'emporter» means you buy food and eat it somewhere else, at the office for example."),
      A2.hear("La cheffe, c'est Madame Dubois. Elle passera te dire bonjour cet après-midi.", "The boss is Mrs Dubois. She'll come by to say hello this afternoon."),
      A1.say("Merci, c'est sympa de m'aider.", "Thanks, it's nice of you to help me."),
    ],
  },
  {
    id: "team-meeting",
    reasons: ["work"],
    phrases: [
      A2.hear("Bonjour à tous, on commence ? Il y a quatre points à l'ordre du jour.", "Hello everyone, shall we start? There are four items on the agenda."),
      A2.hear("Premier point : le planning de décembre.", "First item: the December schedule."),
      A2.hear("Ana, tu peux nous dire où on en est avec le client de Genève ?", "Ana, can you tell us where we are with the Geneva client?"),
      A2.say("Oui. J'ai envoyé l'offre hier et j'attends leur réponse.", "Yes. I sent the quote yesterday and I'm waiting for their answer."),
      B1.hear("Très bien. Tu peux les relancer vendredi s'ils n'ont pas répondu ?", "Very good. Can you chase them up on Friday if they haven't replied?"),
      A2.say("D'accord, je m'en occupe.", "All right, I'll take care of it."),
      A2.hear("Deuxième point : les vacances. Envoyez-moi vos dates d'ici la fin du mois.", "Second item: holidays. Send me your dates by the end of the month.", TEAM),
      A2.say("Je pense prendre deux semaines en février.", "I'm thinking of taking two weeks in February."),
      B1.hear("Février, ça va être difficile : on doit d'abord finir le projet.", "February is going to be difficult: we have to finish the project first."),
      B1.say("Je comprends. On pourrait en discuter après la séance ?", "I understand. Could we talk about it after the meeting?"),
      B1.hear("Bonne idée. Je propose qu'on agende un moment la semaine prochaine.", "Good idea. I suggest we schedule a time next week.", { source: WIKT }),
      A2.say("Mardi matin, ça me va.", "Tuesday morning works for me."),
      A2.hear("Parfait. Qui fait le procès-verbal aujourd'hui ?", "Perfect. Who's taking the minutes today?"),
      A2.say("Je peux le faire, si tu veux.", "I can do it, if you like."),
      A2.hear("Merci, Ana. Tu l'envoies à tout le monde d'ici demain midi ?", "Thanks, Ana. Will you send it to everyone by tomorrow noon?"),
      A2.hear("Bon, on a fini dix minutes en avance. Merci à tous !", "Right, we've finished ten minutes early. Thanks, everyone!"),
    ],
  },
  {
    id: "coffee-break",
    reasons: ["work"],
    phrases: [
      A1.hear("Tu prends un café ?", "Are you having a coffee?"),
      A1.say("Oui, volontiers. Un café crème, s'il te plaît.", "Yes, gladly. A coffee with cream, please."),
      A1.hear("Tu as passé un bon week-end ?", "Did you have a good weekend?"),
      A2.say("Oui, on est allés se promener au bord du lac.", "Yes, we went for a walk by the lake."),
      A2.hear("Il faisait beau, hein ! Avec le foehn, on voyait bien les Alpes.", "The weather was lovely, wasn't it! With the foehn wind you could see the Alps clearly."),
      A1.say("Oui, c'était magnifique. Et toi ?", "Yes, it was wonderful. And you?"),
      A2.hear("Moi, j'étais chez mes parents à Fribourg. On a fait une fondue.", "I was at my parents' in Fribourg. We had a fondue."),
      A2.say("Une fondue moitié-moitié ?", "A half-and-half fondue?"),
      A2.hear("Évidemment ! Chez nous, c'est la seule vraie.", "Of course! Where I'm from, it's the only real one."),
      A2.hear("Tu as vu ? Il y a une votation dimanche.", "Did you see? There's a popular vote on Sunday.", { source: WIKT }),
      A2.say("Moi, je ne vote pas, mais ça m'intéresse. C'est sur quoi ?", "I don't vote, but I'm interested. What is it about?"),
      A2.hear("Sur les transports. Je t'explique pendant le dîner.", "About transport. I'll explain over lunch."),
      A2.hear("Bon, on y retourne ? J'ai une séance à dix heures et demie.", "Right, shall we get back to it? I have a meeting at half past ten."),
      A1.say("Oui, moi aussi. À tout à l'heure !", "Yes, me too. See you later!"),
    ],
  },
  {
    id: "office-phone",
    reasons: ["work"],
    phrases: [
      A2.say("Bonjour, entreprise Martin, Ana Silva à l'appareil.", "Hello, Martin company, Ana Silva speaking."),
      A1.hear("Bonjour, je voudrais parler à Monsieur Berset, s'il vous plaît.", "Hello, I'd like to speak to Mr Berset, please."),
      A2.say("Un instant, je vous le passe.", "One moment, I'll put you through."),
      A2.say("Je suis désolée, il est en séance. Vous voulez laisser un message ?", "I'm sorry, he's in a meeting. Would you like to leave a message?"),
      A2.hear("Oui, dites-lui que Madame Chappuis a appelé, au sujet de la facture.", "Yes, tell him Mrs Chappuis called, about the invoice."),
      A2.say("Pardon, vous pouvez épeler votre nom ?", "Sorry, could you spell your name?", { skill: "clarify" }),
      A1.hear("C, H, A, deux P, U, I, S. Chappuis.", "C, H, A, double P, U, I, S. Chappuis."),
      A1.say("Et votre numéro de téléphone ?", "And your phone number?"),
      A1.hear("Le zéro vingt et un, trois cent douze, septante-huit, nonante.", "Zero two one, three one two, seven eight, nine zero."),
      A2.say("Je répète : zéro vingt et un, trois cent douze, septante-huit, nonante. C'est juste ?", "Let me repeat: zero two one, three one two, seven eight, nine zero. Is that right?"),
      A2.hear("Oui, c'est ça. Il peut me rappeler avant midi ?", "Yes, that's it. Can he call me back before noon?"),
      A2.say("Je lui transmets le message dès qu'il sort de séance.", "I'll pass on the message as soon as he's out of the meeting."),
      A1.hear("Merci beaucoup. Au revoir.", "Thank you very much. Goodbye."),
      A1.say("Je vous en prie, au revoir.", "You're welcome, goodbye."),
    ],
  },
  {
    id: "review-talk",
    reasons: ["work"],
    beats: [8],
    phrases: [
      B1.hear("Assieds-toi. Comment ça va chez nous, après un an ?", "Have a seat. How are you finding it here after a year?", TEAM),
      A2.say("Bien. L'équipe est sympa et j'ai beaucoup appris.", "Good. The team is nice and I've learned a lot."),
      B1.hear("Ça me fait plaisir. Les clients aussi disent du bien de toi.", "I'm glad. The customers speak well of you too.", TEAM),
      B1.hear("Qu'est-ce qui est encore difficile pour toi ?", "What do you still find hard?", TEAM),
      B1.say("En séance, ça va parfois trop vite pour moi.", "In the meetings it's sometimes too fast for me."),
      B1.hear("Alors demande tout de suite. Ça ne dérange personne.", "Then please ask straight away. It doesn't bother anybody.", TEAM),
      A2.say("D'accord. J'aimerais aussi suivre un cours de langue.", "All right. I'd also like to take a language course."),
      B1.hear("Choisis-en un, et on parlera du prix.", "Choose one, then we'll talk about the cost.", TEAM),
      B1.hear("L'année prochaine, tu pourrais diriger ton propre projet.", "Next year you could lead a project of your own.", TEAM),
      B1.say("Ça m'intéresse beaucoup. Qu'est-ce que je dois faire ?", "That interests me a lot. What do I have to do?"),
      B1.hear("D'abord, tu accompagnes Julien quelques semaines.", "First you go along with Julien for a few weeks.", TEAM),
      B1.say("Et pour le salaire ?", "And what about the pay?"),
      B1.hear("Ce n'est pas seulement moi qui décide. Tu auras une réponse d'ici la fin du mois.", "It isn't only me who decides that. You'll hear by the end of the month.", TEAM),
      B1.say("Merci. Je peux avoir tout ça par écrit aussi ?", "Thanks. Can I have all that in writing too?"),
      B1.hear("Oui, je te l'envoie. Lis-le tranquillement avant de signer.", "Yes, I'll send it to you. Read it in peace before you sign.", TEAM),
      A2.say("Volontiers. Merci pour cet entretien.", "I will. Thanks for the talk."),
    ],
  },
];
