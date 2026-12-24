import type { Situation } from "../pack.ts";
import { at } from "./fr-ch-lines.ts";

const A1 = at("A1");
const A2 = at("A2");
const B1 = at("B1");

/**
 * Care homes in Romandie («EMS», établissement médico-social): the same four
 * moments of a shift as the High German course (`de-ch-care.ts`), written in
 * French, not translated line by line.
 *
 * As there: no dose, no medicine by name, no medical advice. The carer asks,
 * writes down and calls the nurse, and tells a caller nothing medical.
 * Colleagues say «tu», residents and relatives are «vous».
 */
const TEAM = { register: "informal" as const };

export const FR_CH_CARE_SCENES: readonly Situation[] = [
  {
    id: "handover",
    reasons: ["care", "work"],
    beats: [9],
    phrases: [
      A2.hear("Bonjour à tous. La nuit a été calme.", "Good morning everyone. The night was quiet."),
      A2.hear("Madame Rochat a bien dormi.", "Mrs Rochat slept well."),
      A2.hear("Monsieur Favre a sonné deux fois.", "Mr Favre rang twice."),
      A2.say("De quoi avait-il besoin ?", "What did he need?"),
      B1.hear("Il devait aller aux toilettes et il n'était pas très stable.", "He had to go to the toilet and he wasn't very steady."),
      A2.hear("Hier soir, Madame Blanc n'a presque rien mangé.", "Yesterday evening Mrs Blanc ate almost nothing."),
      A2.say("Est-ce qu'elle a assez bu ?", "Did she drink enough?"),
      B1.hear("Non, juste une tasse de thé. Il faut y faire attention aujourd'hui.", "No, just a cup of tea. We need to watch that today."),
      B1.hear("J'ai tout noté dans le dossier.", "I've written everything down in the file."),
      A2.hear("À dix heures, la médecin vient voir Monsieur Favre.", "At ten o'clock the doctor is coming to see Mr Favre."),
      A2.say("Pardon, elle vient voir qui ?", "Sorry, who is she coming to see?", { skill: "clarify" }),
      A1.hear("Monsieur Favre, à la chambre douze.", "Mr Favre, in room twelve."),
      A2.hear("Tu peux prendre les chambres douze à quinze ?", "Can you take rooms twelve to fifteen?", TEAM),
      A1.say("Oui, je m'en occupe.", "Yes, I'll take care of it."),
      A2.say("Il y a autre chose d'important ?", "Is there anything else important?"),
      A2.hear("La fille de Madame Rochat passe cet après-midi.", "Mrs Rochat's daughter is coming by this afternoon."),
      A2.say("Très bien, je commence par Monsieur Favre.", "Very good, I'll start with Mr Favre."),
    ],
  },
  {
    id: "morning-care",
    reasons: ["care", "work"],
    beats: [8],
    phrases: [
      A1.say("Bonjour Madame Rochat. Vous avez bien dormi ?", "Good morning, Mrs Rochat. Did you sleep well?"),
      A1.hear("Pas très bien. Je suis encore fatiguée.", "Not very well. I'm still tired."),
      A2.say("Je peux ouvrir les rideaux ?", "May I open the curtains?"),
      A2.hear("Oui, mais juste un peu. Il fait tellement clair.", "Yes, but just a little. It's so bright."),
      A2.say("Maintenant, je vous aide à vous lever.", "Now I'm going to help you get up."),
      B1.hear("Doucement, s'il vous plaît. J'ai la tête qui tourne.", "Slowly, please. My head is spinning."),
      A2.say("Restez assise, on a le temps.", "Stay sitting, we have time."),
      A2.hear("Voilà, ça va mieux.", "There, that's better."),
      A2.say("Vous voulez d'abord vous laver ou d'abord déjeuner ?", "Would you like to wash first or have breakfast first?"),
      A2.hear("D'abord me laver. L'eau est chaude ?", "Wash first. Is the water warm?"),
      A2.say("Oui, elle est bien chaude. Je vous lave le dos.", "Yes, it's nice and warm. I'm washing your back."),
      A1.hear("Ça fait du bien.", "That feels good."),
      A2.say("Qu'est-ce que vous aimeriez mettre aujourd'hui ?", "What would you like to wear today?"),
      A1.hear("Le chemisier bleu. Ma fille vient aujourd'hui.", "The blue blouse. My daughter is coming today."),
      A1.hear("Où sont mes lunettes ?", "Where are my glasses?"),
      A2.say("Elles sont là, sur la table de nuit.", "They're here, on the bedside table."),
      A1.hear("Merci, vous êtes gentille.", "Thank you, you're kind."),
    ],
  },
  {
    id: "pain",
    reasons: ["care", "work"],
    beats: [10],
    phrases: [
      A1.hear("J'ai tellement mal.", "It hurts so much."),
      A1.say("Où est-ce que vous avez mal, Monsieur Favre ?", "Where does it hurt, Mr Favre?"),
      A2.hear("Ici, à la hanche droite.", "Here, in my right hip."),
      A2.say("Depuis quand est-ce que vous avez mal ?", "How long has it been hurting?"),
      B1.hear("Depuis cette nuit. Je n'ai presque pas dormi.", "Since last night. I hardly slept."),
      A2.say("Est-ce que vous êtes tombé ?", "Did you fall?"),
      A2.hear("Non, je me suis juste levé trop vite.", "No, I just got up too fast."),
      A2.say("Sur une échelle de zéro à dix, c'est combien ?", "On a scale of zero to ten, how much is it?"),
      B1.hear("À peu près sept. Couché, c'est mieux.", "About seven. Lying down, it's better."),
      B1.hear("Ça descend jusque dans le genou.", "It goes right down into my knee."),
      A2.say("Restez couché, je vais chercher l'infirmière.", "Stay lying down, I'll go and get the nurse."),
      A2.hear("Ne me laissez pas seul trop longtemps.", "Don't leave me alone for too long."),
      A2.say("Je reviens dans deux minutes. Voici la sonnette.", "I'll be back in two minutes. Here is the bell."),
      A1.hear("Qu'est-ce qui se passe ?", "What's happening?"),
      B1.say("Monsieur Favre a très mal à la hanche depuis cette nuit.", "Mr Favre has had a lot of pain in his hip since last night."),
      B1.hear("Tu as bien fait de me le dire. J'arrive tout de suite.", "You were right to tell me. I'm coming right away.", TEAM),
      B1.say("Je le note aussi dans le dossier.", "I'll write it in the file too."),
    ],
  },
  {
    id: "relative-phone",
    reasons: ["care", "work"],
    beats: [9],
    phrases: [
      A2.say("EMS Les Tilleuls, Ana Silva, bonjour.", "Les Tilleuls nursing home, Ana Silva, hello."),
      A2.hear("Bonjour, c'est Madame Rochat. J'appelle au sujet de ma mère.", "Hello, this is Mrs Rochat. I'm calling about my mother."),
      A1.say("Vous êtes sa fille ?", "Are you her daughter?"),
      A1.hear("Oui, c'est ça. Comment va-t-elle aujourd'hui ?", "Yes, that's right. How is she today?"),
      A2.say("Elle a bien mangé et elle est assise au jardin.", "She ate well and she's sitting in the garden."),
      A2.hear("Tant mieux. La semaine passée, elle était si fatiguée.", "I'm glad. Last week she was so tired."),
      A2.hear("Et qu'est-ce que la médecin a dit hier ?", "And what did the doctor say yesterday?"),
      B1.say("Je suis désolée, je n'ai pas le droit de vous le dire au téléphone.", "I'm sorry, I'm not allowed to tell you that on the phone."),
      B1.say("L'infirmière responsable peut vous rappeler aujourd'hui.", "The nurse in charge can call you back today."),
      A2.hear("Volontiers. Après dix-sept heures, si possible.", "Yes, please. After five p.m., if possible."),
      A2.say("Vous pouvez me donner votre numéro ?", "Can you give me your number?"),
      A1.hear("C'est le 079 555 01 23.", "It's 079 555 01 23."),
      A2.say("Vous pouvez répéter lentement, s'il vous plaît ?", "Can you repeat that slowly, please?", { skill: "clarify" }),
      A1.hear("Bien sûr : 079, 555, 01, 23.", "Of course: 079, 555, 01, 23."),
      A2.hear("Je peux venir voir ma mère dimanche ?", "Can I come and see my mother on Sunday?"),
      A2.say("Avec plaisir. Le dîner est à midi.", "With pleasure. Lunch is at noon."),
      A2.hear("Merci beaucoup. Embrassez-la de ma part.", "Thank you very much. Give her a kiss from me."),
      A1.say("Je n'y manquerai pas. Au revoir.", "I certainly will. Goodbye."),
    ],
  },
];
