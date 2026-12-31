import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "user-requirements",
  [
    hear("B1", "I dere App bruuch ich zäh nöi Fälder, susch chönd mir nöd schaffe.", "In dieser App brauche ich zehn neue Felder, sonst können wir nicht arbeiten."),
    say("B1", "Guet, das lueged mir aa. Verzell mir zerscht vo geschter: Mit was häsch aagfange?", "Gut, das schauen wir an. Erzähl mir zuerst von gestern: Womit hast du angefangen?"),
    hear("B1", "Mit de Büecher, wo über s Wuchenend zrugg cho sind. Das sind öppe zweihundert gsi.", "Mit den Büchern, die übers Wochenende zurückgekommen sind. Das waren etwa zweihundert."),
    say("B1", "Und wo häsch am meischte Ziit verlore?", "Und wo hast du am meisten Zeit verloren?"),
    hear("B1", "Bi de kaputte. Die schriib ich uf en Zädel, und am Aabig tipp ich alles no emal ii.", "Bei den kaputten. Die schreibe ich auf einen Zettel, und am Abend tippe ich alles noch einmal ein."),
    say("B1", "Du schriibsch also alles zweimal. Wie lang gaht das?", "Du schreibst also alles zweimal. Wie lange dauert das?"),
    hear("A2", "E halb Stund, jede Tag.", "Eine halbe Stunde, jeden Tag."),
    say("B2", "Dänn bruuchsch villicht nöd zäh Fälder, sondern ein Chnopf: Buech kaputt, Foto, fertig.", "Dann brauchst du vielleicht nicht zehn Felder, sondern einen Knopf: Buch kaputt, Foto, fertig."),
    hear("B1", "Das wär schön. Aber di andere Fälder hett ich au gärn. Chunt das alles im Novämber?", "Das wäre schön. Aber die anderen Felder hätte ich auch gern. Kommt das alles im November?"),
    say("B2", "Nei, im Novämber nur de Chnopf. De Räscht lueged mir im Januar aa, wänn ihr demit gschaffet händ.", "Nein, im November nur der Knopf. Den Rest schauen wir im Januar an, wenn ihr damit gearbeitet habt."),
    hear("B1", "Und wänn mini Chefin fragt, worum s nöd meh isch?", "Und wenn meine Chefin fragt, warum es nicht mehr ist?"),
    say("B2", "Dänn säg ere, dass dä Chnopf eu zäh Stund im Monet spart. Bi de andere Fälder wüssed mir das no nöd.", "Dann sag ihr, dass dieser Knopf euch zehn Stunden im Monat spart. Bei den anderen Feldern wissen wir das noch nicht."),
    hear("B1", "Das verstaht si. Chan ich s teschte, bevor s alli überchömed?", "Das versteht sie. Kann ich es testen, bevor es alle bekommen?"),
    say("B1", "Gärn sogar. Ich chume am zwölfte verbi, du probiersch, und ich lueg nur zue.", "Sogar gern. Ich komme am zwölften vorbei, du probierst, und ich schaue nur zu."),
    hear("A2", "Abgmacht. Ich stell es paar kaputti Büecher parat.", "Abgemacht. Ich stelle ein paar kaputte Bücher bereit."),
  ],
  [
    { id: "november", heard: 8, right: 9, wrong: [5, 3, 1], lesson: "yes-no", listen: { word: "Novämber", means: "November" } },
    { id: "boss", heard: 10, right: 11, wrong: [3, 5, 13], lesson: "question-word", listen: { word: "worum", means: "warum" } },
    { id: "test", heard: 12, right: 13, wrong: [3, 11, 7], lesson: "yes-no", listen: { word: "teschte", means: "testen" } },
  ],
);
