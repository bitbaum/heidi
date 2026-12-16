import type { SituationPack } from "../pack.ts";
import { FR_CH_TAG } from "../../variety/packs/fr-ch.ts";
import { WIKT, at } from "./fr-ch-lines.ts";

const A1 = at("A1");
const A2 = at("A2");

/**
 * School, from the parent's side: picking a child up and the teacher's few
 * sentences at the door. The teacher says «vous» to a parent. No line says
 * how schools in a canton are organised; the class, the outing and the
 * parents' evening are nobody's in particular.
 */
export const FR_CH_SCHOOL: SituationPack = {
  id: "schools",
  variety: FR_CH_TAG,
  provenance: { nativeReviewed: false },
  situations: [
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
  ],
};
