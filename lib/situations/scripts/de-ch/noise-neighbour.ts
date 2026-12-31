import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "noise-neighbour",
  [
    hear("A2", "Guten Abend! Kommen Sie auch zum Fest?", "Good evening! Are you coming to the party too?"),
    say("A2", "Nein, ich wohne direkt unter Ihnen. Die Musik ist bei mir sehr laut.", "No, I live right below you. The music is very loud in my flat."),
    hear("B1", "Wirklich? Das merke ich hier gar nicht. Wissen Sie, ich werde heute vierzig.", "Really? I don't notice it at all up here. You know, I'm turning forty today."),
    say("B1", "Herzlichen Glückwunsch! Ich will Ihnen den Abend auch nicht verderben.", "Happy birthday! I don't want to spoil your evening either."),
    hear("B1", "Aber Sie möchten, dass wir aufhören, oder?", "But you'd like us to stop, wouldn't you?"),
    say("B1", "Nein, nur leiser. Ab zehn ist im Haus Ruhe, und mein Wecker läutet um fünf.", "No, just quieter. It's quiet hours in the building from ten, and my alarm goes off at five."),
    hear("B1", "Um fünf? Oh, das tut mir leid. Ich habe die Musik schon leiser gemacht. Ist es so besser?", "At five? Oh, I'm sorry. I've already turned the music down. Is that better?"),
    say("B1", "Ein wenig. Am meisten stört der Bass. Können Sie die Boxen vom Boden nehmen?", "A little. It's the bass that bothers me most. Could you take the speakers off the floor?"),
    hear("B1", "Das machen wir sofort. Und um elf schalten wir ganz aus. Ist das für Sie in Ordnung?", "We'll do that right away. And at eleven we'll switch it off completely. Is that all right for you?"),
    say("A2", "Ja, bis elf lese ich noch ein wenig. Danke für Ihr Verständnis.", "Yes, I'll read for a while until eleven. Thank you for being understanding."),
    hear("B1", "Das nächste Mal hänge ich vorher einen Zettel in den Lift.", "Next time I'll put a note up in the lift beforehand."),
    say("B1", "Gute Idee. Und wenn es bei mir einmal laut ist, klingeln Sie einfach.", "Good idea. And if it's ever noisy at my place, just ring the bell."),
    hear("A2", "Abgemacht. Möchten Sie noch ein Stück Kuchen?", "It's a deal. Would you like a piece of cake?"),
    say("A2", "Ja, gern, zum Mitnehmen. Und feiern Sie noch schön!", "Yes, please, to take away. And enjoy the rest of your party!"),
  ],
  [
    { id: "zum-fest", heard: 0, right: 1, wrong: [7, 9, ["interview-hospitality", 12]], lesson: "yes-no", listen: { word: "Fest", means: "party" } },
    { id: "aufhoeren", heard: 4, right: 5, wrong: [["present-results", 12], ["negotiation", 2], ["disagree-meeting", 7]], lesson: "yes-no", listen: { word: "aufhören", means: "stop" } },
    { id: "kuchen", heard: 12, right: 13, wrong: [1, 7, ["interview-phone", 13]], lesson: "offer", listen: { word: "Kuchen", means: "cake" } },
  ],
);
