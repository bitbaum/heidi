import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-trade",
  [
    say("A2", "Guten Tag, ich komme wegen der Stelle auf dem Bau. Sind Sie der Polier?", "Hello, I've come about the job on the building site. Are you the foreman?"),
    hear("A2", "Ja, Gashi, freut mich. Was haben Sie schon auf dem Bau gemacht?", "Yes, Gashi, pleased to meet you. What have you done on building sites so far?"),
    say("A2", "Drei Jahre Umbauten. Ich habe Wände gemauert und Gerüste aufgestellt.", "Three years of conversions. I built walls and put up scaffolding."),
    hear("A2", "Haben Sie den Staplerausweis?", "Do you have a forklift licence?"),
    say("A2", "Ja, seit 2024. Aber den Kran darf ich nicht fahren.", "Yes, since 2024. But I'm not allowed to operate the crane."),
    hear("B1", "Das macht bei uns Stefan. Und wenn am Gerüst ein Brett fehlt, was tun Sie?", "Stefan does that here. And if a board is missing from the scaffolding, what do you do?"),
    say("A2", "Ich gehe nicht hinauf. Ich sperre das Gerüst ab und sage es Ihnen sofort.", "I don't go up. I close off the scaffolding and tell you straight away."),
    hear("A2", "Genau so. Haben Sie eigene Sicherheitsschuhe und einen Helm?", "That's right. Do you have your own safety shoes and a helmet?"),
    say("A2", "Schuhe habe ich, einen Helm nicht.", "I have shoes, but no helmet."),
    hear("A2", "Den Helm bekommen Sie von uns.", "You'll get the helmet from us."),
    say("A2", "Danke. Wann fangen Sie am Morgen an?", "Thanks. When do you start in the morning?"),
    hear("A2", "Im Sommer um 6.30 Uhr, im Winter um sieben. Um neun ist Znüni.", "In summer at 6.30, in winter at seven. At nine we have our morning break."),
    say("A2", "Ab Wil fährt der erste Zug erst um 6.10 Uhr. Kann mich jemand mitnehmen?", "The first train from Wil isn't until 6.10. Can somebody give me a lift?"),
    hear("A2", "Ja, unser Bus fährt dort vorbei. Können Sie am Montag auf Probe kommen?", "Yes, our van goes past there. Can you come for a trial on Monday?"),
    say("A2", "Ja, am Montag habe ich Zeit. Was nehme ich mit?", "Yes, I'm free on Monday. What should I bring?"),
    hear("A2", "Arbeitskleider, etwas zu essen und den Staplerausweis.", "Work clothes, something to eat and your forklift licence."),
  ],
  [
    { id: "bau-gemacht", heard: 1, right: 2, wrong: [6, 8, ["cancel-contract", 1]], lesson: "question-word", listen: { word: "gemacht", means: "done" } },
    { id: "stapler", heard: 3, right: 4, wrong: [8, 2, 6], lesson: "yes-no", listen: { word: "Staplerausweis", means: "forklift licence" } },
    { id: "brett-fehlt", heard: 5, right: 6, wrong: [4, 14, ["cancel-contract", 9]], lesson: "question-word", listen: { word: "fehlt", means: "is missing" } },
  ],
);
