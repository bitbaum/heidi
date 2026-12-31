import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "unusual-payment",
  [
    hear("B1", "Mis Gäld isch sit drüü Täg blockiert! Was söll das?", "Mein Geld ist seit drei Tagen blockiert! Was soll das?"),
    say("B1", "Grüezi Herr Arslan. S Gäld isch nöd ewäg, mir prüefed s nur no. Ich erchläre Ihne grad, worum.", "Guten Tag Herr Arslan. Das Geld ist nicht weg, wir prüfen es nur noch. Ich erkläre Ihnen gleich, warum."),
    hear("B1", "Traued Sie mir öppe nöd?", "Trauen Sie mir etwa nicht?"),
    say("B2", "Doch. Bi grosse Beträg us em Uusland fraged mir alli Chunde s Gliiche, au di langjährige.", "Doch. Bei grossen Beträgen aus dem Ausland fragen wir alle Kunden das Gleiche, auch die langjährigen."),
    hear("A2", "Also guet. Was wänd Sie wüsse?", "Also gut. Was möchten Sie wissen?"),
    say("B1", "Es sind achtevierzgtuusig Franke. Vo wem chömed die, und für was?", "Es sind achtundvierzigtausend Franken. Von wem kommen die, und wofür?"),
    hear("B1", "Vo minere Schwöschter. Mir händ z Izmir d Wohnig vo de Eltere verchauft, und das isch min Teil.", "Von meiner Schwester. Wir haben in Izmir die Wohnung der Eltern verkauft, und das ist mein Teil."),
    say("B1", "Merci, das hilft mir scho vill. Händ Sie de Chaufvertrag vo dere Wohnig?", "Danke, das hilft mir schon viel. Haben Sie den Kaufvertrag dieser Wohnung?"),
    hear("B1", "Ja, aber nur uf Türkisch. Isch das es Problem?", "Ja, aber nur auf Türkisch. Ist das ein Problem?"),
    say("B1", "Nei. Schicked Sie mir e Kopie, und dezue öppis, wo staht, wie Sie s teilt händ.", "Nein. Schicken Sie mir eine Kopie und dazu etwas, wo steht, wie Sie es geteilt haben."),
    hear("B1", "En Zädel vo minere Schwöschter, langet das?", "Ein Zettel von meiner Schwester, reicht das?"),
    say("B2", "Für de Aafang ja, mit Datum und Underschrift. Öb s no meh bruucht, entscheid nöd ich, sondern d Prüefstell.", "Für den Anfang ja, mit Datum und Unterschrift. Ob es noch mehr braucht, entscheide nicht ich, sondern die Prüfstelle."),
    hear("B1", "Und wänn han ich mis Gäld ändlich?", "Und wann habe ich mein Geld endlich?"),
    say("B1", "Wänn d Papier hüt chömed, weiss ich bis am Mittwuch meh. Ich lüt Ihne so oder so aa.", "Wenn die Papiere heute kommen, weiss ich bis Mittwoch mehr. Ich rufe Sie so oder so an."),
    hear("A2", "Guet, ich schick s Ihne am Mittag. Aber lüted Sie bitte würkli aa!", "Gut, ich schicke es Ihnen am Mittag. Aber rufen Sie bitte wirklich an!"),
  ],
  [
    { id: "want-to-know", heard: 4, right: 5, wrong: [3, 11, 13], lesson: "question-word", listen: { word: "wüsse", means: "wissen" } },
    { id: "turkish", heard: 8, right: 9, wrong: [5, 13, 1], lesson: "yes-no", listen: { word: "uf Türkisch", means: "auf Türkisch" } },
    { id: "note", heard: 10, right: 11, wrong: [5, 3, 1], lesson: "yes-no", listen: { word: "langet", means: "reicht" } },
    { id: "when-money", heard: 12, right: 13, wrong: [3, 5, 7], lesson: "question-word", listen: { word: "wänn", means: "wann" } },
  ],
);
