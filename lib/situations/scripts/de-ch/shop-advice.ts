import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shop-advice",
  [
    say("A2", "Suchen Sie etwas Bestimmtes, oder schauen Sie sich nur um?", "Are you looking for something in particular, or just browsing?"),
    hear("A2", "Ich brauche eine Kaffeemaschine. Die für 890 Franken sieht gut aus.", "I need a coffee machine. The one for 890 francs looks good."),
    say("A2", "Die ist schön, ja. Wie viele Tassen trinken Sie am Tag?", "It is nice, yes. How many cups do you drink a day?"),
    hear("A2", "Zwei, am Morgen. Mein Mann trinkt nur Tee.", "Two, in the morning. My husband only drinks tea."),
    say("A2", "Und nehmen Sie Milch in den Kaffee?", "And do you take milk in your coffee?"),
    hear("A2", "Nie, immer schwarz.", "Never, always black."),
    say("A2", "Dann schauen Sie sich auch diese kleine für 240 Franken an. Ihr Espresso ist genauso gut.", "Then have a look at this small one for 240 francs too. Its espresso is just as good."),
    hear("B1", "Und was kann die teure mehr?", "And what more can the expensive one do?"),
    say("B1", "Sie macht Milchschaum und zwei Tassen auf einmal. Beides brauchen Sie kaum.", "It froths milk and makes two cups at once. You hardly need either."),
    hear("B1", "Stimmt. Aber hält die günstige auch so lange?", "True. But does the cheap one last as long?"),
    say("B1", "Auf beide geben wir zwei Jahre Garantie. Bei der kleinen leeren Sie aber alle drei Tage den Behälter.", "We give a two-year guarantee on both. But with the small one you empty the container every three days."),
    hear("A2", "Das stört mich nicht. Welche würden Sie nehmen?", "I don't mind that. Which one would you take?"),
    say("B1", "Für zwei Tassen schwarz die kleine. Aber überlegen Sie es sich in Ruhe, wir haben beide an Lager.", "For two cups of black coffee, the small one. But take your time to think it over; we have both in stock."),
    hear("A2", "Dann nehme ich die kleine. Danke, dass Sie so ehrlich sind!", "Then I'll take the small one. Thank you for being so honest!"),
    say("A2", "Gern. Ich lege Ihnen noch ein Päckchen Bohnen zum Probieren dazu.", "You're welcome. I'll add a packet of beans for you to try."),
  ],
  [
    { id: "teure-mehr", heard: 7, right: 8, wrong: [14, 4, 2], lesson: "question-word", listen: { word: "teure", means: "expensive one" } },
    { id: "haelt", heard: 9, right: 10, wrong: [8, 14, 4], lesson: "yes-no", listen: { word: "hält", means: "last" } },
    { id: "welche", heard: 11, right: 12, wrong: [14, 4, ["shop-return", 13]], lesson: "question-word", listen: { word: "Welche", means: "which one" } },
  ],
);
