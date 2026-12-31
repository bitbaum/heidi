import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "negotiation",
  [
    hear("B1", "Sie händ eusi Offerte gläse. Was säged Sie dezue?", "Sie haben unsere Offerte gelesen. Was sagen Sie dazu?"),
    say("B1", "D Qualität gfallt eus. De Priis liit aber zwölf Prozänt über eusem Budget.", "Die Qualität gefällt uns. Der Preis liegt aber zwölf Prozent über unserem Budget."),
    hear("B2", "De Karton isch tüürer worde. Vill Luft isch da nöd drin.", "Der Karton ist teurer geworden. Viel Luft ist da nicht drin."),
    say("B2", "Und wänn mir statt zähtuusig Schachtle zwänzgtuusig nämed?", "Und wenn wir statt zehntausend Schachteln zwanzigtausend nehmen?"),
    hear("B2", "Dänn chönnt ich füf Prozänt abegah. Nämed Sie alli uf eimal?", "Dann könnte ich fünf Prozent hinuntergehen. Nehmen Sie alle auf einmal?"),
    say("B2", "Nei, i zwei Lieferige, im April und im Septämber. Für alli zäme händ mir kei Platz.", "Nein, in zwei Lieferungen, im April und im September. Für alle zusammen haben wir keinen Platz."),
    hear("B2", "Zweimal lifere choschtet mich meh. Was überchum ich defür?", "Zweimal liefern kostet mich mehr. Was bekomme ich dafür?"),
    say("B2", "Mir zaled innert zäh Täg statt drissg. Defür gänd Sie eus acht Prozänt.", "Wir zahlen innert zehn Tagen statt dreissig. Dafür geben Sie uns acht Prozent."),
    hear("B2", "Acht isch z vill. Sibe, und de Transport im April übernimm ich.", "Acht ist zu viel. Sieben, und den Transport im April übernehme ich."),
    say("B2", "Mit sibe chum ich dure, aber nur, wänn beidi Transport debii sind.", "Mit sieben komme ich durch, aber nur, wenn beide Transporte dabei sind."),
    hear("B1", "Sie gänd nöd uf! Also guet, beidi. Chönd Sie s no emal zämefasse?", "Sie geben nicht auf! Also gut, beide. Können Sie es noch einmal zusammenfassen?"),
    say("B1", "Zwänzgtuusig Schachtle, sibe Prozänt weniger, zwei Lieferige ohni Transportchöschte, zalt innert zäh Täg.", "Zwanzigtausend Schachteln, sieben Prozent weniger, zwei Lieferungen ohne Transportkosten, bezahlt innert zehn Tagen."),
    hear("B1", "Gnau eso. Ich schick Ihne di nöi Offerte morn.", "Genau so. Ich schicke Ihnen die neue Offerte morgen."),
    say("B1", "Guet. Sobald si da isch, underschriib ich.", "Gut. Sobald sie da ist, unterschreibe ich."),
  ],
  [
    { id: "opinion", heard: 0, right: 1, wrong: [5, ["small-talk", 18], ["coffee-break", 3]], lesson: "question-word", listen: { word: "dezue", means: "dazu" } },
    { id: "all-at-once", heard: 4, right: 5, wrong: [1, 11, 13], lesson: "yes-no", listen: { word: "uf eimal", means: "auf einmal" } },
    { id: "in-return", heard: 6, right: 7, wrong: [5, 1, 13], lesson: "question-word", listen: { word: "defür", means: "dafür" } },
    { id: "sum-up", heard: 10, right: 11, wrong: [1, 3, 5], lesson: "request", listen: { word: "zämefasse", means: "zusammenfassen" } },
  ],
);
