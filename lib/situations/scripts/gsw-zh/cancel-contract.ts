import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "cancel-contract",
  [
    hear("A2", "Grüezi, Chundedienst, min Name isch Schmid. Um was gaht s bi Ihne?", "Guten Tag, Kundendienst, mein Name ist Schmid. Worum geht es bei Ihnen?"),
    say("A2", "Grüezi. Ich wett mis Handy-Abo chündige.", "Guten Tag. Ich möchte mein Handyabo kündigen."),
    hear("B1", "Oh, das isch schad. Dörf ich frage, worum?", "Oh, das ist schade. Darf ich fragen, warum?"),
    say("B1", "Ich bruuch s fascht nüme und zale gliich nüünesächzg Franke im Monet.", "Ich brauche es fast nicht mehr und zahle trotzdem neunundsechzig Franken im Monat."),
    hear("B1", "Wänn Sie blibed, schänk ich Ihne drüü Monet. Was meined Sie dezue?", "Wenn Sie bleiben, schenke ich Ihnen drei Monate. Was meinen Sie dazu?"),
    say("B1", "Merci, das isch nett, aber nei. Ich ha mich scho entschide.", "Danke, das ist nett, aber nein. Ich habe mich schon entschieden."),
    hear("B1", "Und s chliine Abo für nüünedrissg? Das nämed im Momänt vill.", "Und das kleine Abo für neununddreissig? Das nehmen im Moment viele."),
    say("B1", "Nei, au das nöd. Mir gaht s nur um d Chündigig: Uf wänn isch das mögli?", "Nein, auch das nicht. Mir geht es nur um die Kündigung: Auf wann ist das möglich?"),
    hear("B1", "Uf Änd März. D Frischt isch zwei Monet.", "Auf Ende März. Die Frist ist zwei Monate."),
    say("B1", "I mim Vertrag staht aber ein Monet. Chönd Sie das bitte no emal aaluege?", "In meinem Vertrag steht aber ein Monat. Können Sie das bitte noch einmal anschauen?"),
    hear("B1", "Momänt … Sie händ rächt, das isch no en alte Vertrag. Dänn gaht s uf Änd Februar.", "Moment … Sie haben recht, das ist noch ein alter Vertrag. Dann geht es auf Ende Februar."),
    say("B1", "Guet. Schicked Sie mir das bitte schriftlich, mit em Datum?", "Gut. Schicken Sie mir das bitte schriftlich, mit dem Datum?"),
    hear("A2", "Sicher, per Mail. Stimmt d Adrässe no, wo mir da händ?", "Sicher, per Mail. Stimmt die Adresse noch, die wir hier haben?"),
    say("B1", "Ja, die stimmt. Und wänn d Bestätigig nöd chunt, lüt ich morn no emal aa.", "Ja, die stimmt. Und wenn die Bestätigung nicht kommt, rufe ich morgen noch einmal an."),
    hear("A2", "Si isch scho underwägs. En schöne Tag no!", "Sie ist schon unterwegs. Einen schönen Tag noch!"),
  ],
  [
    { id: "why-cancel", heard: 2, right: 3, wrong: [7, 11, 13], lesson: "question-word", listen: { word: "worum", means: "warum" } },
    { id: "free-months", heard: 4, right: 5, wrong: [9, 13, ["tram", 8]], lesson: "offer", listen: { word: "drüü Monet", means: "drei Monate" } },
    { id: "address", heard: 12, right: 13, wrong: [5, 3, 9], lesson: "yes-no", listen: { word: "Adrässe", means: "Adresse" } },
    { id: "what-about", heard: 0, right: 1, wrong: [13, 5, ["tram", 8]], lesson: "question-word", listen: { word: "Um was", means: "Worum" } },
  ],
);
