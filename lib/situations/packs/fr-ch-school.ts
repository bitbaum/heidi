import type { Situation } from "../pack.ts";
import { WIKT, at } from "./fr-ch-lines.ts";

const A1 = at("A1");
const A2 = at("A2");
const B1 = at("B1");
/** Parents among themselves say «tu». */
const TU = { register: "informal" as const };

/**
 * School, from the parent's side: picking a child up and the teacher's few
 * sentences at the door. The teacher says «vous» to a parent. No line says
 * how schools in a canton are organised; the class, the outing and the
 * parents' evening are nobody's in particular. `sick-call` and the last three
 * run line by line with the High German course (`de-ch-school.ts`).
 */
export const FR_CH_SCHOOL_SCENES: readonly Situation[] = [
  {
    id: "school-parents",
    reasons: ["family"],
    phrases: [
      A1.hear("Bonjour, vous êtes la maman de Lucas ?", "Hello, are you Lucas's mum?"),
      A1.say("Oui, bonjour. Je m'appelle Ana, enchantée.", "Yes, hello. My name is Ana, nice to meet you."),
      A1.hear("Lucas a passé une bonne journée. Il a beaucoup joué dehors.", "Lucas had a good day. He played outside a lot."),
      A2.say("Ah, tant mieux. Il s'entend bien avec les autres enfants ?", "Oh, good. Does he get on well with the other children?"),
      A1.hear("Oui, très bien. Il a un nouveau copain, Noah.", "Yes, very well. He has a new friend, Noah."),
      A2.hear("Demain, nous allons en forêt. Il lui faut des bottes et des habits chauds.", "Tomorrow we're going to the forest. He needs boots and warm clothes."),
      A2.say("D'accord. Il faut aussi prendre quelque chose à manger ?", "All right. Does he need to bring something to eat as well?"),
      A2.hear("Oui, une petite collation et une gourde d'eau.", "Yes, a small snack and a water bottle."),
      A2.hear("Et n'oubliez pas de signer le papier pour la sortie. Il est dans sa fourre.", "And don't forget to sign the form for the outing. It's in his plastic folder.", { source: WIKT }),
      A2.say("Je le signe ce soir. Il faut le rendre quand ?", "I'll sign it this evening. When does it need to be handed back?"),
      A1.hear("Demain matin, au plus tard.", "Tomorrow morning at the latest."),
      A2.hear("La réunion de parents est jeudi prochain, à dix-neuf heures trente.", "The parents' evening is next Thursday, at seven thirty."),
      A2.say("Excusez-moi, je n'ai pas bien compris. Jeudi à quelle heure ?", "Sorry, I didn't quite catch that. Thursday at what time?", { skill: "clarify" }),
      A1.hear("À dix-neuf heures trente, dans la classe.", "At seven thirty in the evening, in the classroom."),
      A1.say("Merci. À demain !", "Thank you. See you tomorrow!"),
    ],
  },
  {
    id: "sick-call",
    reasons: ["family"],
    phrases: [
      A1.hear("École du Centre, bonjour.", "Centre School, hello."),
      A2.say("Bonjour, je suis la maman de Lucas, dans la classe de Madame Perret. Il est malade aujourd'hui.", "Hello, I'm Lucas's mum, in Mrs Perret's class. He's ill today."),
      A1.hear("Oh, qu'est-ce qu'il a ?", "Oh, what's wrong with him?"),
      A1.say("Il a de la fièvre depuis cette nuit.", "He's had a fever since last night."),
      A2.hear("D'accord, je le note. Merci de nous avoir prévenus.", "All right, I'll make a note. Thank you for letting us know."),
      A2.say("Il va sûrement rester à la maison deux jours.", "He'll probably stay at home for two days."),
      A2.hear("Pas de problème. S'il est absent plus longtemps, il faudra peut-être un certificat médical.", "No problem. If he's away longer, a doctor's note may be needed."),
      A2.say("Est-ce qu'il y a des devoirs à faire ?", "Is there any homework to do?"),
      A2.hear("Je vais demander à sa maîtresse. Elle vous enverra les devoirs par e-mail.", "I'll ask his teacher. She'll send you the homework by email."),
      A2.hear("Et vendredi, il y a un petit test de calcul.", "And on Friday there's a little maths test."),
      A2.say("D'accord. Il pourra le rattraper ?", "All right. Will he be able to make it up?"),
      A2.hear("Oui, la maîtresse verra ça avec vous.", "Yes, the teacher will sort that out with you."),
      A1.say("Merci beaucoup. Au revoir.", "Thank you very much. Goodbye."),
      A1.hear("Au revoir, et bon rétablissement à Lucas !", "Goodbye, and get well soon to Lucas!"),
    ],
  },
  {
    id: "kindergarten-pickup",
    reasons: ["family"],
    beats: [7],
    phrases: [
      A1.hear("Bonjour Madame Silva. Mia arrive tout de suite.", "Hello, Mrs Silva. Mia is just coming."),
      A1.say("Bonjour. Comment s'est passée sa journée ?", "Hello. How was her day?"),
      B1.hear("Ce matin, elle a un peu pleuré, mais pas longtemps.", "She cried a little this morning, but not for long."),
      A2.say("Oh. Qu'est-ce qu'il y avait ?", "Oh. What was the matter?"),
      A2.hear("Vous lui avez manqué.", "She missed you."),
      A2.hear("Après, elle a joué avec Noah.", "After that she played with Noah."),
      A1.say("Ça me fait plaisir.", "I'm glad to hear that."),
      A2.say("Elle a assez mangé ?", "Did she eat enough?"),
      A2.hear("Elle n'a pas mangé le pain, seulement la pomme.", "She didn't eat the bread, only the apple."),
      A2.hear("Sa veste est mouillée. Apportez-en une autre demain, s'il vous plaît.", "Her jacket is wet. Please bring another one tomorrow."),
      A2.say("Oui, bien sûr. Elle a besoin d'autre chose ?", "Yes, of course. Does she need anything else?"),
      A2.hear("Non, mais demain, on finit déjà à onze heures.", "No, but tomorrow we finish at eleven already."),
      B1.say("Demain, c'est son grand-père qui vient la chercher. C'est possible ?", "Her grandfather is picking her up tomorrow. Is that all right?"),
      B1.hear("Oui. Vous faites bien de le dire, sinon nous ne pouvons pas la laisser partir.", "Yes. It's good that you tell us, otherwise we can't let her go."),
      A1.say("Merci. À demain !", "Thank you. See you tomorrow!"),
    ],
  },
  {
    id: "playground",
    reasons: ["family"],
    beats: [8],
    phrases: [
      A1.hear("Salut ! C'est ta fille, avec le vélo rouge ?", "Hi! Is that your daughter, the one with the red bicycle?", TU),
      A1.say("Oui, c'est Mia. Et toi, c'est lequel, ton enfant ?", "Yes, that's Mia. And which child is yours?", TU),
      A1.hear("Le garçon sur le toboggan. Il s'appelle Noah.", "The boy on the slide. His name is Noah."),
      A1.say("Il a quel âge ?", "How old is he?"),
      A2.hear("Il aura six ans en mars.", "He'll be six in March."),
      A2.hear("Mia va aussi à l'école enfantine ici ?", "Does Mia go to kindergarten here too?"),
      A2.say("Oui, depuis août.", "Yes, since August."),
      A2.hear("Alors ils sont peut-être dans la même classe.", "Then perhaps they're in the same class."),
      B1.say("Tu l'emmènes à pied ?", "Do you walk him there?", TU),
      B1.hear("Oui. On pourrait se relayer le matin.", "Yes. We could take turns in the morning."),
      A2.say("C'est une bonne idée. Je peux le lundi et le mardi.", "That's a good idea. I can do Mondays and Tuesdays."),
      A2.hear("Super. Tu me donnes ton numéro ?", "Great. Will you give me your number?", TU),
      A1.say("Oui, volontiers.", "Yes, gladly."),
      A2.hear("Samedi, c'est l'anniversaire de Noah. Vous êtes libres ?", "It's Noah's birthday on Saturday. Are you free?", TU),
      A2.say("Oui, avec plaisir. Qu'est-ce qu'on peut apporter ?", "Yes, we'd love to come. What can we bring?"),
      B1.hear("Rien du tout, il faut juste avoir faim.", "Nothing, just come hungry.", TU),
    ],
  },
  {
    id: "parents-evening",
    reasons: ["family"],
    beats: [7],
    phrases: [
      A2.hear("Bonsoir et bienvenue à la réunion de parents.", "Good evening and welcome to the parents' evening."),
      A2.hear("Asseyez-vous à la place de votre enfant, s'il vous plaît.", "Please sit down at your child's place."),
      B1.say("Excusez-moi, j'apprends encore la langue. Vous pouvez parler lentement, s'il vous plaît ?", "Sorry, I'm still learning the language. Could you speak slowly, please?", { skill: "clarify" }),
      B1.hear("Bien sûr. N'hésitez pas à demander si quelque chose n'est pas clair.", "Of course. Just ask if anything isn't clear."),
      B1.hear("En juin, nous partons trois jours en camp avec la classe.", "In June we're going to class camp for three days."),
      A2.say("Qu'est-ce que les enfants doivent prendre ?", "What do the children need to bring?"),
      A2.hear("Vous recevrez une liste en mai.", "You'll get a list in May."),
      A2.say("Combien coûte le camp ?", "How much does the camp cost?"),
      B1.hear("Soixante francs. Si c'est trop, parlez-m'en.", "Sixty francs. If that's too much, please talk to me."),
      B1.hear("Les devoirs devraient durer au maximum une demi-heure.", "The homework should take half an hour at most."),
      B1.say("Et si mon fils a besoin de plus de temps ?", "And if my son needs longer?"),
      B1.hear("Alors vous arrêtez et vous m'écrivez un petit message.", "Then you stop and write me a short message."),
      B1.say("Je peux vous parler un moment en privé, après ?", "Could I talk to you alone for a moment afterwards?"),
      A2.hear("Ce soir, ce n'est pas possible. Mardi à quatre heures, ça vous va ?", "It isn't possible tonight. Does Tuesday at four suit you?"),
      A1.say("Oui, ça me va. Merci beaucoup.", "Yes, that suits me. Thank you very much."),
    ],
  },
];
