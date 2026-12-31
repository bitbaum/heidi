import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "site-safety",
  [
    hear("A2", "Morning! Six thirty, right on time. Good boots. But where's your helmet?", "Morgen! Halb sieben, genau pünktlich. Gute Schuhe. Aber wo ist dein Helm?"),
    say("A1", "In my bag. Do I need it down here too?", "In meiner Tasche. Brauche ich ihn hier unten auch?"),
    hear("A2", "Everywhere, from the gate on. And nobody goes up the scaffolding before it's been checked.", "Überall, vom Tor an. Und niemand geht aufs Gerüst, bevor es kontrolliert ist."),
    say("A2", "How do I know that it's been checked?", "Woran sehe ich, dass es kontrolliert ist?"),
    hear("A2", "There's a green tag on the ladder. And if you hear the siren, go to the assembly point. All clear?", "An der Leiter hängt ein grünes Schild. Und wenn du die Sirene hörst, geh zum Sammelplatz. Alles klar?"),
    say("A1", "Not quite. What's an “assembly point”?", "Nicht ganz. Was ist ein «Sammelplatz»?", { skill: "clarify" }),
    hear("A2", "It's the place where we all meet, so we can count everybody. Over there, by the white sign.", "Der Ort, wo sich alle treffen, damit wir alle zählen können. Dort drüben, beim weissen Schild."),
    say("A2", "By the white sign, OK. Hey, look up there! A board is missing.", "Beim weissen Schild, gut. He, schau mal da oben! Dort fehlt ein Brett."),
    hear("A2", "Where? I can't see it from here.", "Wo? Von hier aus sehe ich es nicht."),
    say("A2", "On the second level, on the left, next to the blue window.", "Auf der zweiten Ebene, links, neben dem blauen Fenster."),
    hear("B1", "You're right. Good thing you spoke up. I'll take the tag off and close the ladder.", "Stimmt. Gut, dass du es gesagt hast. Ich nehme das Schild weg und sperre die Leiter."),
    say("A2", "Those two over there are about to go up. Should I stop them?", "Die zwei dort wollen gerade hinauf. Soll ich sie aufhalten?"),
    hear("A2", "Yes, right now! And wait by the ladder until I'm back, OK?", "Ja, sofort! Und warte bei der Leiter, bis ich zurück bin, ja?"),
    say("A2", "OK, nobody gets past me. What do I do after that?", "Gut, an mir kommt niemand vorbei. Was mache ich danach?"),
    hear("A2", "Help Blerim unload the bricks. And wear your gloves for that.", "Hilf Blerim, die Backsteine abzuladen. Und zieh dafür die Handschuhe an."),
  ],
  [
    { id: "helmet", heard: 0, right: 1, wrong: [3, 11, 13], lesson: "question-word", listen: { word: "helmet", means: "Helm" } },
    { id: "all-clear", heard: 4, right: 5, wrong: [1, 9, 11], lesson: "yes-no", listen: { word: "assembly point", means: "Sammelplatz" } },
    { id: "where", heard: 8, right: 9, wrong: [3, 11, 13], lesson: "question-word", listen: { word: "Where", means: "wo" } },
    { id: "wait-ladder", heard: 12, right: 13, wrong: [3, 5, 9], lesson: "request", listen: { word: "ladder", means: "Leiter" } },
  ],
);
