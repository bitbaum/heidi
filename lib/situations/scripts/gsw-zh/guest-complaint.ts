import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "guest-complaint",
  [
    hear("A2", "Exgüsi! Mir warted scho drüü Viertelstund, und jetzt isch s Ässe chalt!", "Entschuldigung! Wir warten schon drei Viertelstunden, und jetzt ist das Essen kalt!"),
    say("A2", "Oh, das tuet mir würkli leid. Isch beides chalt?", "Oh, das tut mir wirklich leid. Ist beides kalt?"),
    hear("A2", "Ja, beides. Was mached mir jetzt?", "Ja, beides. Was machen wir jetzt?"),
    say("B1", "D Chuchi macht Ihne s frisch, das gaht zwölf Minute. Oder ich bring Ihne grad jetzt d Tagessuppe.", "Die Küche macht es Ihnen frisch, das dauert zwölf Minuten. Oder ich bringe Ihnen gleich jetzt die Tagessuppe."),
    hear("B1", "Am achti müend mir im Theater si. Langet das no?", "Um acht müssen wir im Theater sein. Reicht das noch?"),
    say("B1", "Es isch zwänzg ab sibni, mit de Suppe langet s sicher. Uf s frische Ässe müessted Sie warte.", "Es ist zwanzig nach sieben, mit der Suppe reicht es sicher. Auf das frische Essen müssten Sie warten."),
    hear("A2", "Dänn d Suppe. Mini Frau wott aber kei Fleisch. Isch da eis drin?", "Dann die Suppe. Meine Frau will aber kein Fleisch. Ist da welches drin?"),
    say("A2", "Nei, nur Gmües. Ich frag aber i de Chuchi no emal nache.", "Nein, nur Gemüse. Ich frage aber in der Küche noch einmal nach."),
    hear("A2", "Merci. Und s chalte Ässe, chunt das uf d Rächnig?", "Danke. Und das kalte Essen, kommt das auf die Rechnung?"),
    say("A2", "Nei, sicher nöd. Sie zaled nur s Trinke.", "Nein, sicher nicht. Sie zahlen nur die Getränke."),
    hear("B1", "Das isch nett. Worum isch das eigetli so lang gange?", "Das ist nett. Warum hat das eigentlich so lange gedauert?"),
    say("B1", "Mir händ hüt en grosse Tisch mit drissg Lüüt. Das hett ich Ihne am Aafang sölle säge.", "Wir haben heute einen grossen Tisch mit dreissig Leuten. Das hätte ich Ihnen am Anfang sagen sollen."),
    hear("A2", "D Suppe isch guet gsi. Chömed Sie grad mit de Rächnig? Es isch zwänzg vor achti.", "Die Suppe war gut. Kommen Sie gleich mit der Rechnung? Es ist zwanzig vor acht."),
    say("A2", "Da isch si, nüün Franke füfzg. Und s Theater isch nur drüü Minute z Fuess.", "Hier ist sie, neun Franken fünfzig. Und das Theater ist nur drei Minuten zu Fuss."),
    hear("A2", "Merci. Mir chömed wider, aber dänn mit meh Ziit!", "Danke. Wir kommen wieder, aber dann mit mehr Zeit!"),
  ],
  [
    { id: "theatre", heard: 4, right: 5, wrong: [1, 7, 11], lesson: "yes-no", listen: { word: "Theater", means: "Theater" } },
    { id: "meat", heard: 6, right: 7, wrong: [1, 5, 11], lesson: "yes-no", listen: { word: "Fleisch", means: "Fleisch" } },
    { id: "on-the-bill", heard: 8, right: 9, wrong: [5, 11, 3], lesson: "yes-no", listen: { word: "uf d Rächnig", means: "auf die Rechnung" } },
    { id: "so-long", heard: 10, right: 11, wrong: [7, 3, 13], lesson: "question-word", listen: { word: "Worum", means: "Warum" } },
  ],
);
