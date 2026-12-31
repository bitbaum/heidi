import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "noise-neighbour",
  [
    say("B1", "Guete Aabig, ich wohne grad under Ihne. Exgüsi, dass ich so spaat no lüte.", "Guten Abend, ich wohne gleich unter Ihnen. Entschuldigung, dass ich so spät noch läute."),
    hear("A2", "Oh, grüezi! Sind mir z lut?", "Oh, guten Abend! Sind wir zu laut?"),
    say("B1", "Ehrlich gseit, ja. S Schlafzimmer isch grad drunder, und mer ghört jede Bass.", "Ehrlich gesagt, ja. Das Schlafzimmer ist gleich darunter, und man hört jeden Bass."),
    hear("B1", "Das tuet mer leid! Ich wirde hüt vierzgi, da luegt niemer uf d Uhr. Wie spaat isch es dänn?", "Das tut mir leid! Ich werde heute vierzig, da schaut niemand auf die Uhr. Wie spät ist es denn?"),
    say("A2", "Halbi elfi. Und alles Gueti zum Geburtstag!", "Halb elf. Und alles Gute zum Geburtstag!"),
    hear("A2", "Merci! Wänd Sie nöd inecho? Es hät no Chueche.", "Danke! Möchten Sie nicht hereinkommen? Es hat noch Kuchen."),
    say("B1", "Das isch lieb, aber ich mues am sächsi uf. Chönnted Sie d Musig ächli abestelle?", "Das ist lieb, aber ich muss um sechs aufstehen. Könnten Sie die Musik etwas leiser stellen?"),
    hear("B1", "Klar, das mach ich grad. Und wänn mir no ächli reded, stört Sie das?", "Klar, das mache ich gleich. Und wenn wir noch ein bisschen reden, stört Sie das?"),
    say("B1", "Rede isch kei Problem. Nur uf em Balkon ghört mer jedes Wort.", "Reden ist kein Problem. Nur auf dem Balkon hört man jedes Wort."),
    hear("B1", "Dänn mach ich d Balkontüre zue. Und am zwölfi gönd alli hei. Isch das guet für Sie?", "Dann mache ich die Balkontür zu. Und um zwölf gehen alle nach Hause. Ist das gut für Sie?"),
    say("A2", "Ja, das passt. Merci, dass Sie so nett sind.", "Ja, das passt. Danke, dass Sie so nett sind."),
    hear("B1", "S nöchscht Mal häng ich vorher en Zädel uf. Wänd Sie mini Nummere, falls öppis isch?", "Das nächste Mal hänge ich vorher einen Zettel auf. Möchten Sie meine Nummer, falls etwas ist?"),
    say("A2", "Gärn, dänn mues ich nöd im Pischi d Stäge ufe.", "Gern, dann muss ich nicht im Pyjama die Treppe hinauf."),
    hear("A2", "Ich bring Ihne morn es Stuck Chueche verbi. Guet Nacht!", "Ich bringe Ihnen morgen ein Stück Kuchen vorbei. Gute Nacht!"),
  ],
  [
    { id: "too-loud", heard: 1, right: 2, wrong: [12, 4, ["tram", 8]], lesson: "yes-no", listen: { word: "z lut", means: "zu laut" } },
    { id: "the-time", heard: 3, right: 4, wrong: [10, 12, 8], lesson: "question-word", listen: { word: "Wie spaat", means: "Wie spät" } },
    { id: "talking", heard: 7, right: 8, wrong: [4, 12, ["tram", 8]], lesson: "yes-no", listen: { word: "stört", means: "stört" } },
    { id: "until-twelve", heard: 9, right: 10, wrong: [4, 0, ["small-talk", 18]], lesson: "yes-no", listen: { word: "am zwölfi", means: "um zwölf" } },
  ],
);
