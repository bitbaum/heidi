import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "child-pickup",
  [
    hear("A2", "Grüezi, ich bi de Götti vom Nico. Ich hol en hüt ab.", "Guten Tag, ich bin der Götti von Nico. Ich hole ihn heute ab."),
    say("A2", "Grüezi. Mir kenned eus no nöd, gälled Sie? Wie isch Ihre Name?", "Guten Tag. Wir kennen uns noch nicht, nicht wahr? Wie ist Ihr Name?"),
    hear("A2", "Fabio Conti. Sini Mueter isch no bim Zahnarzt. Isch er parat?", "Fabio Conti. Seine Mutter ist noch beim Zahnarzt. Ist er bereit?"),
    say("B1", "Fascht. Uf euserem Blatt staht hüt aber nur s Mami. Ich lüt ere schnäll aa.", "Fast. Auf unserem Blatt steht heute aber nur die Mama. Ich rufe sie schnell an."),
    hear("B1", "Mues das si? De Bueb kännt mich doch.", "Muss das sein? Der Bub kennt mich doch."),
    say("B1", "Ja, das mached mir bi allne eso. Es gaht um d Sicherheit vo de Chind, nöd um Sie.", "Ja, das machen wir bei allen so. Es geht um die Sicherheit der Kinder, nicht um Sie."),
    hear("A2", "Das stimmt au wider. Und wänn si nöd abnimmt?", "Das stimmt auch wieder. Und wenn sie nicht abnimmt?"),
    say("B1", "Dänn probier ich s bim Papi. Solang blibt de Nico bi eus.", "Dann versuche ich es beim Papa. Solange bleibt Nico bei uns."),
    hear("A2", "Und? Händ Sie si verwütscht?", "Und? Haben Sie sie erwischt?"),
    say("A2", "Ja, es isch alles i Ornig. Dörf ich no churz Ihre Uuswiis gseh?", "Ja, es ist alles in Ordnung. Darf ich noch kurz Ihren Ausweis sehen?"),
    hear("A2", "Da, bitte. Wie isch er hüt gsi?", "Hier, bitte. Wie war er heute?"),
    say("B1", "Lieb, aber müed. Er hät fascht nüt gesse und hät ächli warm. Säged Sie das bitte sim Mami.", "Lieb, aber müde. Er hat fast nichts gegessen und ist ein bisschen warm. Sagen Sie das bitte seiner Mama."),
    hear("A2", "Mach ich. Wo sind sini Sache?", "Mach ich. Wo sind seine Sachen?"),
    say("A2", "I de Garderobe, bim Bild mit em Fuchs. Tschau Nico, und gueti Besserig!", "In der Garderobe, beim Bild mit dem Fuchs. Tschau Nico, und gute Besserung!"),
    hear("A2", "Merci. Und guet, lueged Sie so uf d Chind!", "Danke. Und gut, dass Sie so auf die Kinder aufpassen!"),
  ],
  [
    { id: "necessary", heard: 4, right: 5, wrong: [1, 13, 11], lesson: "yes-no", listen: { word: "Mues das si", means: "Muss das sein" } },
    { id: "no-pick-up", heard: 6, right: 7, wrong: [1, 5, 13], lesson: "question-word", listen: { word: "nöd abnimmt", means: "nicht abnimmt" } },
    { id: "his-day", heard: 10, right: 11, wrong: [1, 3, 7], lesson: "question-word", listen: { word: "Wie", means: "Wie" } },
    { id: "his-things", heard: 12, right: 13, wrong: [3, 5, 7], lesson: "question-word", listen: { word: "sini Sache", means: "seine Sachen" } },
  ],
);
