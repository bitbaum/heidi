import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "patient-arrival",
  [
    hear("A2", "Grüezi, ich ha kei Termin. Aber mir isch sit drüü Täg eländ.", "Guten Tag, ich habe keinen Termin. Aber mir ist seit drei Tagen elend."),
    say("A2", "Grüezi. Hocked Sie doch ane, mir finded en Wäg. Wie heissed Sie?", "Guten Tag. Setzen Sie sich doch, wir finden einen Weg. Wie heissen Sie?"),
    hear("A2", "Walter Nägeli. Ich bi scho emal da gsi.", "Walter Nägeli. Ich war schon einmal hier."),
    say("A2", "Und wänn sind Sie gebore, Herr Nägeli?", "Und wann sind Sie geboren, Herr Nägeli?"),
    hear("A2", "Wie bitte? Ich ghöre nüme so guet.", "Wie bitte? Ich höre nicht mehr so gut."),
    say("A2", "Ihres Geburtsdatum, bitte! Mir händ nämlich zwei Walter Nägeli.", "Ihr Geburtsdatum, bitte! Wir haben nämlich zwei Walter Nägeli."),
    hear("A2", "Ah! De achti Mai vierevierzg.", "Ah! Der achte Mai vierundvierzig."),
    say("A2", "De achti Mai vierevierzg, merci. Nämed Sie Medikamänt?", "Der achte Mai vierundvierzig, danke. Nehmen Sie Medikamente?"),
    hear("A2", "Ja, am Morge so chliini wiissi. Wie die heissed, weiss ich nöd.", "Ja, am Morgen so kleine weisse. Wie die heissen, weiss ich nicht."),
    say("B1", "Das müend mir wüsse, bevor Sie öppis anders überchömed. Isch öpper bi Ihne deheim, wo cha nacheluege?", "Das müssen wir wissen, bevor Sie etwas anderes bekommen. Ist jemand bei Ihnen zu Hause, der nachsehen kann?"),
    hear("A2", "Mini Frau. Si chan es Foto schicke. Wo söll si s ane schicke?", "Meine Frau. Sie kann ein Foto schicken. Wohin soll sie es schicken?"),
    say("A2", "Uf die Nummere, ich schriib s Ihne gross uf. Und händ Sie en Allergie?", "Auf diese Nummer, ich schreibe sie Ihnen gross auf. Und haben Sie eine Allergie?"),
    hear("A2", "Nei, das han ich nie gha. Mues ich no lang warte?", "Nein, das hatte ich nie. Muss ich noch lange warten?"),
    say("A2", "Öppe zwänzg Minute. Wänn s Ihne schlächter gaht, winked Sie mir, ich gseh Sie vo da.", "Etwa zwanzig Minuten. Wenn es Ihnen schlechter geht, winken Sie mir, ich sehe Sie von hier."),
    hear("A2", "Isch guet. Sie sind en Schatz!", "Ist gut. Sie sind ein Schatz!"),
  ],
  [
    { id: "pardon", heard: 4, right: 5, wrong: [9, 11, 13], lesson: "request", listen: { word: "ghöre nüme", means: "höre nicht mehr" } },
    { id: "send-photo", heard: 10, right: 11, wrong: [3, 7, 13], lesson: "question-word", listen: { word: "schicke", means: "schicken" } },
    { id: "how-long", heard: 12, right: 13, wrong: [5, 9, 3], lesson: "yes-no", listen: { word: "no lang", means: "noch lange" } },
  ],
);
