import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "salary-offer",
  [
    hear("A2", "Mir hetted Sie gärn bi eus. Gratuliere!", "Wir hätten Sie gern bei uns. Gratuliere!"),
    say("A2", "Das freut mich sehr, merci! Wie gseht s Aagebot us?", "Das freut mich sehr, danke! Wie sieht das Angebot aus?"),
    hear("B1", "Sächstuusig im Monet für achtzg Prozänt, mal drizäh.", "Sechstausend im Monat für achtzig Prozent, mal dreizehn."),
    say("B1", "Mal drizäh heisst, de drizähti Lohn isch debii?", "Mal dreizehn heisst, der dreizehnte Lohn ist dabei?"),
    hear("B1", "Gnau, dä chunt im Novämber. Dezue chömed füf Wuche Ferie. Was meined Sie?", "Genau, der kommt im November. Dazu kommen fünf Wochen Ferien. Was meinen Sie?"),
    say("B1", "D Ferie sind super. Bim Lohn han ich ehrlich gseit mit meh grächnet.", "Die Ferien sind super. Beim Lohn habe ich ehrlich gesagt mit mehr gerechnet."),
    hear("A2", "A was händ Sie dänn tänkt?", "An was haben Sie denn gedacht?"),
    say("B1", "A sächstuusigvierhundert. Ich bring sibe Jahr Erfahrig mit und cha s Lager vom erschte Tag aa leite.", "An sechstausendvierhundert. Ich bringe sieben Jahre Erfahrung mit und kann das Lager vom ersten Tag an leiten."),
    hear("B1", "Das liit über eusem Budget. Sächstuusigzweihundert chönnt ich mache.", "Das liegt über unserem Budget. Sechstausendzweihundert könnte ich machen."),
    say("B2", "Wie wär s eso: das jetzt, und nach de Probeziit lueged mir de Lohn no emal aa?", "Wie wäre es so: das jetzt, und nach der Probezeit schauen wir den Lohn noch einmal an?"),
    hear("B1", "Iiverstande, das schriib ich in Vertrag. D Probeziit isch drüü Monet.", "Einverstanden, das schreibe ich in den Vertrag. Die Probezeit ist drei Monate."),
    say("B1", "Zalt d Firma öppis as Zugabo?", "Zahlt die Firma etwas ans Zugabo?"),
    hear("B1", "S Halbtax zaled mir. Bis wänn chönd Sie eus Bscheid gä?", "Das Halbtax zahlen wir. Bis wann können Sie uns Bescheid geben?"),
    say("A2", "Schicked Sie mir de Vertrag, dänn ghöred Sie bis am Friitig vo mir.", "Schicken Sie mir den Vertrag, dann hören Sie bis Freitag von mir."),
  ],
  [
    { id: "what-think", heard: 4, right: 5, wrong: [["interview-office", 7], ["at-work", 7], ["apero", 3]], lesson: "question-word", listen: { word: "meined", means: "meinen" } },
    { id: "how-much", heard: 6, right: 7, wrong: [13, ["office-phone", 6], 1], lesson: "question-word", listen: { word: "A was", means: "An was" } },
    { id: "by-when", heard: 12, right: 13, wrong: [7, 11, 5], lesson: "question-word", listen: { word: "Bis wänn", means: "Bis wann" } },
  ],
);
