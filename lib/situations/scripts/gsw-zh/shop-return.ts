import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shop-return",
  [
    hear("B1", "De Rucksack isch zwei Wuche alt, und de Riissverschluss isch kaputt! Ich wott mis Gäld zrugg.", "Der Rucksack ist zwei Wochen alt, und der Reissverschluss ist kaputt! Ich will mein Geld zurück."),
    say("A2", "Oh, das isch ärgerlich. Dörf ich en emal aaluege?", "Oh, das ist ärgerlich. Darf ich ihn einmal anschauen?"),
    hear("A2", "Da, er gaht nüme zue. Im Zug isch mir alles use gheit!", "Hier, er geht nicht mehr zu. Im Zug ist mir alles herausgefallen!"),
    say("A2", "Ich gseh s. Händ Sie d Quittig no?", "Ich sehe es. Haben Sie die Quittung noch?"),
    hear("A2", "Nei. Bruucht s die unbedingt?", "Nein. Braucht es die unbedingt?"),
    say("B1", "Ohni Quittig dörf ich Ihne leider kei Gäld gä. Aber villicht finded mir de Chauf. Händ Sie mit Charte zalt?", "Ohne Quittung darf ich Ihnen leider kein Geld geben. Aber vielleicht finden wir den Kauf. Haben Sie mit Karte bezahlt?"),
    hear("B1", "Ja, am Samschtig vor zwei Wuche, öppe am zähni. Chönd Sie das gseh?", "Ja, am Samstag vor zwei Wochen, etwa um zehn. Können Sie das sehen?"),
    say("B1", "Momänt … Ja, da: nüünesibezg Franke. Super, jetzt chan ich öppis für Sie mache.", "Moment … Ja, hier: neunundsiebzig Franken. Super, jetzt kann ich etwas für Sie machen."),
    hear("A2", "Und was chönd Sie jetzt mache?", "Und was können Sie jetzt machen?"),
    say("B1", "Sie chönd uswähle: en andere Rucksack, grad jetzt, oder mir flicked dä gratis.", "Sie können auswählen: einen anderen Rucksack, gleich jetzt, oder wir flicken diesen gratis."),
    hear("B1", "Und wänn de nöi au kaputt gaht?", "Und wenn der neue auch kaputtgeht?"),
    say("B1", "Dänn chömed Sie wider zu mir. Min Name staht uf de Quittig, und die bhalted Sie bitte.", "Dann kommen Sie wieder zu mir. Mein Name steht auf der Quittung, und die behalten Sie bitte."),
    hear("A2", "Haha, ja. Also guet, de nöi. Hät s en au in Blau?", "Haha, ja. Also gut, den neuen. Gibt es ihn auch in Blau?"),
    say("A2", "Ich lueg schnäll im Lager. Und allne andere: Merci für s Warte!", "Ich schaue schnell im Lager. Und allen anderen: Danke fürs Warten!"),
  ],
  [
    { id: "without-receipt", heard: 4, right: 5, wrong: [1, 9, 13], lesson: "yes-no", listen: { word: "unbedingt", means: "unbedingt" } },
    { id: "what-now", heard: 8, right: 9, wrong: [1, 3, 13], lesson: "question-word", listen: { word: "jetzt mache", means: "jetzt machen" } },
    { id: "breaks-again", heard: 10, right: 11, wrong: [1, 3, 7], lesson: "question-word", listen: { word: "de nöi", means: "der neue" } },
    { id: "in-blue", heard: 12, right: 13, wrong: [3, 5, 11], lesson: "yes-no", listen: { word: "in Blau", means: "in Blau" } },
  ],
);
