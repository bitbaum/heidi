import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-phone",
  [
    hear("A2", "Grüezi, da isch d Frau Steiner vom Personalbüro. Passt s Ihne grad?", "Guten Tag, hier ist Frau Steiner vom Personalbüro. Passt es Ihnen gerade?"),
    say("A2", "Grüezi Frau Steiner. Ich bi grad im Zug, aber zwei Minute gönd.", "Guten Tag Frau Steiner. Ich bin gerade im Zug, aber zwei Minuten gehen."),
    hear("A2", "Ich mach s churz. Sie händ sich für d Stell im Verchauf beworbe, gälled Sie?", "Ich mache es kurz. Sie haben sich für die Stelle im Verkauf beworben, nicht wahr?"),
    say("A1", "Ja, gnau. Isch si no frei?", "Ja, genau. Ist sie noch frei?"),
    hear("A2", "Ja, si isch no frei. Ab wänn chönnted Sie aafange?", "Ja, sie ist noch frei. Ab wann könnten Sie anfangen?"),
    say("A2", "Ich ha zwei Monet Chündigungsfrischt, also ab em erschte März.", "Ich habe zwei Monate Kündigungsfrist, also ab dem ersten März."),
    hear("A2", "Und weli Bewilligig händ Sie?", "Und welche Bewilligung haben Sie?"),
    say("A2", "De B-Uuswiis, er gilt no drüü Jahr.", "Den B-Ausweis, er gilt noch drei Jahre."),
    hear("B1", "Im Inserat staht achtzg Prozänt, au am Samschtig. Isch das für Sie es Problem?", "Im Inserat steht achtzig Prozent, auch am Samstag. Ist das für Sie ein Problem?"),
    say("A2", "Nei, nur am Mittwuch chan ich nöd, da bin ich bi de Chind.", "Nein, nur am Mittwoch kann ich nicht, da bin ich bei den Kindern."),
    hear("A2", "Sind Sie no da? Ich ghör Sie nüme.", "Sind Sie noch da? Ich höre Sie nicht mehr."),
    say("A2", "Exgüsi, mir sind im Tunnel gsi. Chönd Sie s Letschte no emal säge?", "Entschuldigung, wir waren im Tunnel. Können Sie das Letzte noch einmal sagen?", { skill: "clarify" }),
    hear("A2", "Ich ha gfragt, öb Sie am Donnschtig am halbi zwei chönnted verbicho.", "Ich habe gefragt, ob Sie am Donnerstag um halb zwei vorbeikommen könnten."),
    say("A2", "Ja, das gaht. Wo söll ich mich mälde?", "Ja, das geht. Wo soll ich mich melden?"),
    hear("A2", "Am Empfang im erschte Stock. Bringed Sie bitte Ihri Zügnis mit, ich schick Ihne alles no per Mail.", "Am Empfang im ersten Stock. Bringen Sie bitte Ihre Zeugnisse mit, ich schicke Ihnen alles noch per Mail."),
    say("A1", "Guet, merci vilmal. Bis am Donnschtig!", "Gut, vielen Dank. Bis Donnerstag!"),
  ],
  [
    { id: "good-moment", heard: 0, right: 1, wrong: [7, 5, ["small-talk", 8]], lesson: "yes-no", listen: { word: "Passt s", means: "Passt es" } },
    { id: "start", heard: 4, right: 5, wrong: [7, 9, 3], lesson: "question-word", listen: { word: "Ab wänn", means: "Ab wann" } },
    { id: "permit", heard: 6, right: 7, wrong: [5, 9, 11], lesson: "question-word", listen: { word: "Bewilligig", means: "Bewilligung" } },
    { id: "thursday", heard: 12, right: 13, wrong: [5, 7, ["small-talk", 8]], lesson: "yes-no", listen: { word: "halbi zwei", means: "halb zwei" } },
  ],
);
