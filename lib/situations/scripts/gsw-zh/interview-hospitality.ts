import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-hospitality",
  [
    hear("A2", "Grüezi, Sie chömed sicher wäge de Stell am Empfang?", "Guten Tag, Sie kommen sicher wegen der Stelle am Empfang?"),
    say("A1", "Ja, grüezi. Mir händ geschter telefoniert.", "Ja, guten Tag. Wir haben gestern telefoniert."),
    hear("A1", "Weli Sprache reded Sie?", "Welche Sprachen sprechen Sie?"),
    say("A2", "Dütsch, Änglisch und Arabisch. Französisch verstah ich guet, aber ich red s no langsam.", "Deutsch, Englisch und Arabisch. Französisch verstehe ich gut, aber ich spreche es noch langsam."),
    hear("A2", "Händ Sie scho i eme Hotel gschaffet?", "Haben Sie schon in einem Hotel gearbeitet?"),
    say("A2", "Im Hotel nöd, aber zwei Summer im Service, uf ere Terrasse mit achtzg Plätz.", "Im Hotel nicht, aber zwei Sommer im Service, auf einer Terrasse mit achtzig Plätzen."),
    hear("B1", "En Gascht chunt am elfi znacht, und sis Zimmer isch scho vergä. Was mached Sie dänn?", "Ein Gast kommt um elf Uhr nachts, und sein Zimmer ist schon vergeben. Was machen Sie dann?"),
    say("B1", "Ich entschuldige mich, bring em öppis z trinke und lüt grad em Hotel nebedra aa.", "Ich entschuldige mich, bringe ihm etwas zu trinken und rufe gleich das Hotel nebenan an."),
    hear("A2", "Guet. Schaffed Sie au am Wuchenend?", "Gut. Arbeiten Sie auch am Wochenende?"),
    say("A2", "Jedes zweite Wuchenend gaht, am Sunntig lieber de Spaatdienst.", "Jedes zweite Wochenende geht, am Sonntag lieber der Spätdienst."),
    hear("A2", "De Früedienst fangt am sächsi aa. Fahrt dänn bi Ihne scho en Zug?", "Der Frühdienst fängt um sechs an. Fährt dann bei Ihnen schon ein Zug?"),
    say("A2", "De erscht chunt z spaat. Ich würd mit em Velo cho, das sind zwänzg Minute.", "Der erste kommt zu spät. Ich würde mit dem Velo kommen, das sind zwanzig Minuten."),
    hear("A2", "Super. Chönd Sie am Friitig en halbe Tag cho probiere?", "Super. Können Sie am Freitag einen halben Tag zur Probe kommen?"),
    say("A2", "Gärn. Isch das zalt, und wie mached Sie s mit em Trinkgäld?", "Gern. Ist das bezahlt, und wie machen Sie es mit dem Trinkgeld?"),
    hear("B1", "Ja, das isch zalt. S Trinkgäld chunt i ei Kasse, und am Änd vom Monet teiled mir s.", "Ja, das ist bezahlt. Das Trinkgeld kommt in eine Kasse, und am Ende des Monats teilen wir es."),
  ],
  [
    { id: "languages", heard: 2, right: 3, wrong: [5, 9, 11], lesson: "question-word", listen: { word: "Sprache", means: "Sprachen" } },
    { id: "hotel-before", heard: 4, right: 5, wrong: [3, 9, 7], lesson: "yes-no", listen: { word: "gschaffet", means: "gearbeitet" } },
    { id: "room-taken", heard: 6, right: 7, wrong: [9, 11, 3], lesson: "question-word", listen: { word: "vergä", means: "vergeben" } },
    { id: "weekend", heard: 8, right: 9, wrong: [7, 3, 5], lesson: "yes-no", listen: { word: "Wuchenend", means: "Wochenende" } },
  ],
);
