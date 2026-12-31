import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "site-safety",
  [
    hear("A2", "Guten Morgen! Ich bin Regula, die Polierin. Hast du Helm und Schuhe dabei?", "Good morning! I'm Regula, the forewoman. Have you got your helmet and shoes with you?"),
    say("A2", "Ja, beides. Muss ich den Helm immer tragen?", "Yes, both. Do I have to wear the helmet all the time?"),
    hear("A2", "Ja, auf dem ganzen Platz. Und auf das Gerüst gehst du erst, wenn es freigegeben ist.", "Yes, all over the site. And you only go up the scaffolding once it has been cleared for use."),
    say("A2", "Das Wort kenne ich nicht. Was heisst «freigegeben»?", "I don't know that word. What does “freigegeben” mean?"),
    hear("A2", "Jemand hat es kontrolliert. Dann hängt unten eine grüne Karte.", "Somebody has checked it. Then there's a green card hanging at the bottom."),
    say("A1", "Grüne Karte: Ich darf hinauf. Keine Karte: Ich bleibe unten.", "Green card: I can go up. No card: I stay down."),
    hear("A2", "Genau. Wenn die Sirene geht, laufen alle zum Sammelplatz. Weisst du, wo der ist?", "Exactly. When the siren goes, everybody goes to the assembly point. Do you know where that is?"),
    say("A2", "Ist das beim Tor, wo das grüne Schild steht?", "Is it by the gate, where the green sign is?"),
    hear("A2", "Ja, dort. Und wo ein rot-weisses Band hängt, gehst du nicht durch. Alles klar?", "Yes, there. And where there's red-and-white tape, you don't go through. All clear?"),
    say("A2", "Ja. Aber schau einmal dort: Am Gerüst fehlt ein Brett.", "Yes. But look over there: a board is missing from the scaffolding."),
    hear("A2", "Was? Wo genau?", "What? Where exactly?"),
    say("A2", "Auf der Strassenseite, im zweiten Stock, links vom Fenster.", "On the street side, on the second floor, to the left of the window."),
    hear("B1", "Gut gesehen! Ich sperre es sofort ab. Da geht jetzt niemand hinauf.", "Well spotted! I'll close it off at once. Nobody goes up there now."),
    say("A2", "In Ordnung. Und was mache ich so lange?", "All right. And what do I do in the meantime?"),
    hear("A2", "Hilf Tarek beim Abladen. In einer halben Stunde hole ich dich.", "Help Tarek with the unloading. I'll come and get you in half an hour."),
  ],
  [
    { id: "helm-schuhe", heard: 0, right: 1, wrong: [11, 5, 13], lesson: "yes-no", listen: { word: "dabei", means: "with you" } },
    { id: "sammelplatz", heard: 6, right: 7, wrong: [5, 3, ["kitchen-shift", 2]], lesson: "yes-no", listen: { word: "Sammelplatz", means: "assembly point" } },
    { id: "wo-genau", heard: 10, right: 11, wrong: [1, 5, 13], lesson: "question-word", listen: { word: "Wo genau", means: "where exactly" } },
  ],
);
