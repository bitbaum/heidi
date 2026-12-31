import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "site-safety",
  [
    hear("A2", "Morge! Ich bi d Vesna, d Polierin. Häsch Helm und Schue debii?", "Morgen! Ich bin Vesna, die Polierin. Hast du Helm und Schuhe dabei?"),
    say("A1", "Morge Vesna. Ja, ich ha alles aa.", "Morgen Vesna. Ja, ich habe alles an."),
    hear("A2", "Guet. De Helm blibt uf em Chopf, bis du hei gaasch.", "Gut. Der Helm bleibt auf dem Kopf, bis du nach Hause gehst."),
    say("A1", "Au i de Pause?", "Auch in der Pause?"),
    hear("A2", "Im Pauseruum nöd. Und uf s Grüscht gaasch nur, wänn en grüene Zädel dra hanget.", "Im Pausenraum nicht. Und aufs Gerüst gehst du nur, wenn ein grüner Zettel daran hängt."),
    say("A2", "Und wänn de Zädel rot isch?", "Und wenn der Zettel rot ist?"),
    hear("A2", "Dänn gaht niemer ufe. Wänn s Füür git, chömed alli zum Sammelplatz. Weisch, was das isch?", "Dann geht niemand hinauf. Wenn es brennt, kommen alle zum Sammelplatz. Weisst du, was das ist?"),
    say("A2", "Nei, das Wort kenn ich nöd. Zeigsch mer s?", "Nein, das Wort kenne ich nicht. Zeigst du es mir?"),
    hear("A2", "Lueg, dört bim Tor, under em grosse Baum. Dört zelled mir, öb alli da sind.", "Schau, dort beim Tor, unter dem grossen Baum. Dort zählen wir, ob alle da sind."),
    say("A2", "Alles klar. Du, Vesna, da obe fehlt es Brätt.", "Alles klar. Du, Vesna, da oben fehlt ein Brett."),
    hear("A2", "Wo gnau?", "Wo genau?"),
    say("A2", "Im zweite Stock, ganz links, näbe de Leitere.", "Im zweiten Stock, ganz links, neben der Leiter."),
    hear("B1", "Tatsächlich. Guet, häsch grad öppis gseit! Ich sperre s ab. Chasch solang bim Tor hälfe?", "Tatsächlich. Gut, dass du gleich etwas gesagt hast! Ich sperre es ab. Kannst du solange beim Tor helfen?"),
    say("A2", "Klar. Und wänn dörf ich wider ufe?", "Klar. Und wann darf ich wieder hinauf?"),
    hear("A2", "Wänn s Brätt da isch und de Zädel wider grüen. Ich hol dich.", "Wenn das Brett da ist und der Zettel wieder grün. Ich hole dich."),
  ],
  [
    { id: "helmet", heard: 0, right: 1, wrong: [7, 11, 13], lesson: "yes-no", listen: { word: "Helm", means: "Helm" } },
    { id: "the-word", heard: 6, right: 7, wrong: [1, 11, 3], lesson: "yes-no", listen: { word: "Weisch", means: "Weisst du" } },
    { id: "where-exactly", heard: 10, right: 11, wrong: [1, 3, 7], lesson: "question-word", listen: { word: "Wo", means: "Wo" } },
    { id: "help-gate", heard: 12, right: 13, wrong: [7, 11, 1], lesson: "yes-no", listen: { word: "hälfe", means: "helfen" } },
  ],
);
