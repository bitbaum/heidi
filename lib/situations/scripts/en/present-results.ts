import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "present-results",
  [
    hear("B1", "Over to you. You've got ten minutes.", "Dann übergebe ich dir das Wort. Du hast zehn Minuten."),
    say("B1", "Thanks. The headline first: sales are up nine percent over last year.", "Danke. Das Wichtigste zuerst: Der Umsatz liegt neun Prozent über dem Vorjahr."),
    hear("B1", "Great. So why hasn't profit moved?", "Super. Und warum hat sich der Gewinn nicht bewegt?"),
    say("B2", "Because freight and raw materials have eaten up the extra income.", "Weil Fracht und Rohstoffe die Mehreinnahmen aufgefressen haben."),
    hear("B2", "Is that a blip, or is it here to stay?", "Ist das ein Ausreisser, oder bleibt das so?"),
    say("B2", "Freight should come down by summer. Raw materials won't, so we need to talk about prices.", "Die Fracht dürfte bis im Sommer günstiger werden. Die Rohstoffe nicht, also müssen wir über die Preise reden."),
    hear("B1", "What happened here in February?", "Was war hier im Februar los?"),
    say("B1", "We lost a week when we switched systems. As you can see, March made up for it.", "Beim Wechsel des Systems haben wir eine Woche verloren. Wie ihr seht, hat der März das aufgeholt."),
    hear("B2", "How much of the growth comes from new customers?", "Wie viel vom Wachstum kommt von neuen Kunden?"),
    say("B2", "I don't have that number on hand. You'll have it in your inbox by noon tomorrow.", "Diese Zahl habe ich gerade nicht. Ihr habt sie morgen bis zum Mittag im Posteingang."),
    hear("B2", "Just a ballpark figure. More than half?", "Nur ungefähr. Mehr als die Hälfte?"),
    say("B2", "I'd rather not guess. A guess today is a fact in the minutes tomorrow.", "Ich möchte lieber nicht raten. Was ich heute schätze, steht morgen als Tatsache im Protokoll."),
    hear("B1", "Ha, true enough. So what do you need from us today?", "Ha, das stimmt. Was brauchst du heute also von uns?"),
    say("B2", "One decision. Do we raise prices by three percent in June?", "Einen Entscheid. Erhöhen wir die Preise im Juni um drei Prozent?"),
    hear("B2", "Let's sleep on it and vote on Thursday. That was very clear, thank you.", "Schlafen wir darüber und stimmen wir am Donnerstag ab. Das war sehr klar, danke."),
  ],
  [
    { id: "profit", heard: 2, right: 3, wrong: [1, 13, ["status-update", 7]], lesson: "question-word", listen: { word: "profit", means: "Gewinn" } },
    { id: "new-customers", heard: 8, right: 9, wrong: [3, 5, 7], lesson: "word", listen: { word: "How much", means: "wie viel" } },
    { id: "blip", heard: 4, right: 5, wrong: [1, 13, ["status-update", 9]], lesson: "either-or", listen: { word: "blip", means: "Ausreisser" } },
    { id: "need-from-us", heard: 12, right: 13, wrong: [3, 7, 9], lesson: "question-word", listen: { word: "need from us", means: "von uns brauchen" } },
  ],
);
