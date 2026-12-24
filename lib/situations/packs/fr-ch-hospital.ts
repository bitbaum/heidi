import type { Situation } from "../pack.ts";
import { at } from "./fr-ch-lines.ts";

const A1 = at("A1");
const A2 = at("A2");
const B1 = at("B1");

/**
 * The hospital in Romandie: the same four moments as the High German course
 * (`de-ch-hospital.ts`), in French. No diagnosis, no dose, no medical advice.
 * Colleagues say «tu», patients are «vous».
 */
const TEAM = { register: "informal" as const };

export const FR_CH_HOSPITAL_SCENES: readonly Situation[] = [
  {
    id: "emergency",
    reasons: ["care", "work"],
    beats: [8],
    phrases: [
      A1.say("Bonsoir. Qu'est-ce qui s'est passé ?", "Good evening. What happened?"),
      A2.hear("Je suis tombé de vélo.", "I fell off my bicycle."),
      A1.say("Où est-ce que vous avez mal ?", "Where does it hurt?"),
      A2.hear("Ici, au poignet. Il est tout gonflé.", "Here on the wrist. It's all swollen."),
      A2.say("Depuis quand avez-vous mal ?", "How long have you been in pain?"),
      A1.hear("Depuis hier soir.", "Since yesterday evening."),
      B1.hear("Je pensais que ça allait passer tout seul.", "I thought it would go away by itself."),
      A2.say("Vous pouvez bouger les doigts ?", "Can you move your fingers?"),
      A2.hear("Oui, mais ça fait très mal.", "Yes, but it hurts a lot."),
      A2.say("Vous avez votre carte d'assurance avec vous ?", "Do you have your insurance card with you?"),
      A1.hear("Oui, elle est dans mon sac.", "Yes, it's in my bag."),
      A2.say("Vous êtes allergique à quelque chose ?", "Are you allergic to anything?"),
      B1.hear("Non, pas que je sache.", "No, not as far as I know."),
      A2.hear("Je dois attendre longtemps ?", "Do I have to wait long?"),
      B1.say("Malheureusement, je ne peux pas dire exactement combien de temps.", "Unfortunately I can't say exactly how long it will take."),
      B1.say("Dites-le-moi tout de suite si ça s'aggrave.", "Please tell me straight away if it gets worse."),
      A2.hear("D'accord, j'attends ici.", "All right, I'll wait here."),
    ],
  },
  {
    id: "admission",
    reasons: ["care", "work"],
    beats: [9],
    phrases: [
      A2.say("Bonjour Madame Berger. Je m'occupe de vous aujourd'hui.", "Hello, Mrs Berger. I'm looking after you today."),
      A1.hear("Bonjour. Où est ma chambre ?", "Hello. Where is my room?"),
      A2.say("La chambre huit, le lit près de la fenêtre.", "Room 8, the bed by the window."),
      A2.hear("Il y a quelqu'un d'autre dans la chambre ?", "Is there anyone else in the room?"),
      A2.say("Oui, une autre patiente.", "Yes, one other patient."),
      B1.hear("Je dors mal quand il y a du bruit.", "I sleep badly when it's noisy."),
      B1.say("Je peux vous apporter des bouchons d'oreilles.", "I can bring you earplugs."),
      A2.hear("Où est-ce que je peux mettre mes affaires ?", "Where can I put my things?"),
      A2.say("Dans l'armoire à côté de la porte.", "In the cupboard next to the door."),
      A2.say("Je vais prendre votre tension.", "I'm going to take your blood pressure now."),
      A2.hear("Elle est trop haute ?", "Is it too high?"),
      B1.say("La médecin en parlera avec vous tout à l'heure.", "The doctor will talk to you about it afterwards."),
      A1.hear("Elle vient quand ?", "When is she coming?"),
      A1.say("Cet après-midi.", "This afternoon."),
      B1.hear("Et si j'ai besoin de quelque chose la nuit ?", "And if I need something in the night?"),
      A2.say("Alors vous sonnez. La sonnette est ici, près du lit.", "Then you ring. The bell is here by the bed."),
      A1.hear("Merci, c'est bon à savoir.", "Thank you, that's good to know."),
    ],
  },
  {
    id: "discharge",
    reasons: ["care", "work"],
    beats: [7],
    phrases: [
      A2.say("Bonjour Monsieur Weber. Vous pouvez rentrer à la maison aujourd'hui.", "Good morning, Mr Weber. You can go home today."),
      B1.hear("Enfin ! J'attendais ça.", "At last! I've been waiting for that."),
      A2.say("Quelqu'un vient vous chercher ?", "Is somebody picking you up?"),
      A2.hear("Oui, mon fils vient à deux heures.", "Yes, my son is coming at two o'clock."),
      A2.hear("Je dois continuer à prendre les comprimés ?", "Do I have to keep taking the tablets?"),
      B1.say("Tout est écrit sur cette feuille. La médecin va encore vous l'expliquer.", "It's all on this sheet. The doctor will explain it to you as well."),
      B1.hear("Tant mieux, parce que j'oublie vite ce genre de choses.", "Good, because I forget things like that quickly."),
      A2.hear("Je dois revenir ?", "Do I have to come back?"),
      A2.say("Oui, pour un contrôle. Le rendez-vous est aussi sur la feuille.", "Yes, for a check-up. The appointment is on the sheet too."),
      A2.hear("Je peux recommencer à travailler ?", "Can I go back to work?"),
      B1.say("C'est la médecin qui décide. Posez-lui la question, s'il vous plaît.", "The doctor decides that. Please ask her."),
      B1.hear("J'ai besoin d'un certificat médical pour ma cheffe.", "I need a medical certificate for my boss."),
      A2.say("Je le dis à la médecin.", "I'll tell the doctor."),
      A2.hear("Je peux attendre dans la chambre ?", "Can I wait in the room?"),
      A2.say("Oui, jusqu'à midi. Après, il y a une salle d'attente.", "Yes, until noon. After that there is a waiting room."),
      A1.hear("Merci beaucoup pour tout.", "Thank you very much for everything."),
      A1.say("Je vous en prie. Bonne continuation !", "You're welcome. All the best!"),
    ],
  },
  {
    id: "shift-colleagues",
    reasons: ["care", "work"],
    beats: [9],
    phrases: [
      A2.hear("Tu peux travailler samedi à ma place ?", "Can you work for me on Saturday?", TEAM),
      A2.hear("Je dois aller chez le médecin avec mon fils.", "I have to take my son to the doctor."),
      A2.say("Samedi, je suis en congé. C'est possible.", "I'm off on Saturday. That's fine."),
      A2.hear("Super, alors je travaille dimanche à ta place.", "Great, then I'll work for you on Sunday.", TEAM),
      B1.say("Il faut le dire à la responsable du service ?", "Do we have to tell the ward manager?"),
      B1.hear("Oui, elle doit changer le planning.", "Yes, she has to change the rota."),
      A2.say("Qui travaille cette nuit ?", "Who is on the night shift tonight?"),
      A1.hear("Sandra et moi.", "Sandra and me."),
      A2.hear("On prend vite un café ?", "Shall we have a quick coffee?", TEAM),
      A2.say("Volontiers, mais je n'ai que cinq minutes.", "Gladly, but I only have five minutes."),
      A2.hear("C'était comment, hier ?", "How was it yesterday?"),
      B1.say("Difficile. On n'était pas assez nombreux.", "Tough. There weren't enough of us."),
      A2.hear("La chambre quatre sonne encore.", "Room 4 is ringing again."),
      A1.say("J'y vais.", "I'll go."),
      B1.hear("Tu peux m'aider pour la transmission, après ?", "Can you help me with the handover afterwards?", TEAM),
      A2.say("Bien sûr. À quelle heure ?", "Of course. What time?"),
      A2.hear("À trois heures, après la pause.", "At three, after the break."),
    ],
  },
];
