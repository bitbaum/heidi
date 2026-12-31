import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "counter-refusal",
  [
    hear("B1", "Ich wett e Parkcharte für mis Quartier. Das cha ja nöd so schwirig si!", "Ich möchte eine Parkkarte für mein Quartier. Das kann ja nicht so schwierig sein!"),
    say("B1", "Ich lueg s grad aa … Sie sind no z Uster aagmäldet. Eso dörf ich Ihne kei Parkcharte gä.", "Ich schaue es gleich an … Sie sind noch in Uster angemeldet. So darf ich Ihnen keine Parkkarte geben."),
    hear("B1", "Aber am Telefon hät öpper gseit, das gaht!", "Aber am Telefon hat jemand gesagt, das geht!"),
    say("B1", "Das tuet mer leid, dänn händ mir Ihne s nöd rächt erchläärt. D Charte git s nur für Lüüt, wo da aagmäldet sind.", "Das tut mir leid, dann haben wir es Ihnen nicht recht erklärt. Die Karte gibt es nur für Leute, die hier angemeldet sind."),
    hear("B1", "Ich wohne ja da! Ich bi nur no nöd dezue cho, mich aazmälde.", "Ich wohne ja hier! Ich bin nur noch nicht dazu gekommen, mich anzumelden."),
    say("B1", "Dänn git s en Wäg: Mälded Sie sich hüt no aa. Nachher chönd Sie d Parkcharte grad bstelle.", "Dann gibt es einen Weg: Melden Sie sich heute noch an. Danach können Sie die Parkkarte gleich bestellen."),
    hear("B1", "Und wo stell ich s Auto bis dänn ane?", "Und wo stelle ich das Auto bis dann hin?"),
    say("B1", "A de Stross, mit ere Tagescharte. Die git s am Automat für zwölf Franke.", "An der Strasse, mit einer Tageskarte. Die gibt es am Automaten für zwölf Franken."),
    hear("B2", "Zwölf Franke, wil Sie s mir falsch erchläärt händ? Das zale ich sicher nöd!", "Zwölf Franken, weil Sie es mir falsch erklärt haben? Das zahle ich sicher nicht!"),
    say("B2", "Ich verstah Ihre Ärger. Entscheide dörf ich das nöd, aber Sie chönd eus churz schriibe, wänn Sie telefoniert händ.", "Ich verstehe Ihren Ärger. Entscheiden darf ich das nicht, aber Sie können uns kurz schreiben, wann Sie telefoniert haben."),
    hear("B1", "Und dänn? Das list doch niemer.", "Und dann? Das liest doch niemand."),
    say("B1", "Doch, das chunt zu minere Chefin. Sie überchömed innert zwei Wuche en Antwort.", "Doch, das kommt zu meiner Chefin. Sie bekommen innert zwei Wochen eine Antwort."),
    hear("A2", "Also guet. Was mues ich zum Aamälde mitbringe?", "Also gut. Was muss ich zum Anmelden mitbringen?"),
    say("A2", "De Uuswiis und de Mietvertrag. De Schalter zwei isch hüt bis am halbi zwölfi offe.", "Den Ausweis und den Mietvertrag. Der Schalter zwei ist heute bis halb zwölf offen."),
    hear("A2", "De Mietvertrag liit sogar im Auto. Dänn bis grad!", "Der Mietvertrag liegt sogar im Auto. Dann bis gleich!"),
  ],
  [
    { id: "the-car", heard: 6, right: 7, wrong: [9, 11, 1], lesson: "question-word", listen: { word: "s Auto", means: "das Auto" } },
    { id: "nobody-reads", heard: 10, right: 11, wrong: [7, 13, 1], lesson: "word", listen: { word: "niemer", means: "niemand" } },
    { id: "to-bring", heard: 12, right: 13, wrong: [7, 11, 3], lesson: "question-word", listen: { word: "mitbringe", means: "mitbringen" } },
  ],
);
