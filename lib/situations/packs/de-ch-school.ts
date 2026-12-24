import type { Situation } from "../pack.ts";
import { hear, say } from "./de-ch-lines.ts";
import { SCHOOL_SCENE_WORDS } from "./school-titles.ts";

/**
 * School from the parents' side, in Swiss Standard German: the pickup, the
 * parents' evening, the call about a sick child, the playground. The same
 * moments line by line as in the French course (`fr-ch-school.ts`), so one
 * list of readings checks both (`authored/school-gist.ts`). No line says how
 * a canton runs its schools. Parents say «du» to each other, the school «Sie».
 */
export const DE_CH_SCHOOL_SCENES: readonly Situation[] = [
  {
    id: "kindergarten-pickup",
    words: SCHOOL_SCENE_WORDS["kindergarten-pickup"],
    reasons: ["family"],
    beats: [7],
    phrases: [
      hear("Guten Tag, Frau Silva. Mia kommt gleich.", "Hello, Mrs Silva. Mia is just coming.", "A1"),
      say("Guten Tag. Wie war ihr Tag?", "Hello. How was her day?", "A1"),
      hear("Am Morgen hat sie ein wenig geweint, aber nur kurz.", "She cried a little this morning, but not for long.", "B1"),
      say("Oh. Was war denn los?", "Oh. What was the matter?", "A2"),
      hear("Sie hat Sie vermisst.", "She missed you.", "A2"),
      hear("Danach hat sie mit Noah gespielt.", "After that she played with Noah.", "A2"),
      say("Das freut mich.", "I'm glad to hear that.", "A1"),
      say("Hat sie genug gegessen?", "Did she eat enough?", "A2"),
      hear("Das Brot hat sie nicht gegessen, nur den Apfel.", "She didn't eat the bread, only the apple.", "A2"),
      hear("Ihre Jacke ist nass. Bitte bringen Sie morgen eine andere mit.", "Her jacket is wet. Please bring another one tomorrow.", "A2"),
      say("Ja, gern. Braucht sie sonst noch etwas?", "Yes, of course. Does she need anything else?", "A2"),
      hear("Nein, aber morgen ist schon um elf Uhr Schluss.", "No, but tomorrow we finish at eleven already.", "A2"),
      say("Morgen holt sie ihr Grossvater ab. Geht das?", "Her grandfather is picking her up tomorrow. Is that all right?", "B1"),
      hear("Ja. Gut, dass Sie es sagen, sonst dürfen wir sie nicht mitgeben.", "Yes. It's good that you tell us, otherwise we can't let her go.", "B1"),
      say("Danke. Bis morgen!", "Thank you. See you tomorrow!", "A1"),
    ],
  },
  {
    id: "sick-call",
    words: SCHOOL_SCENE_WORDS["sick-call"],
    reasons: ["family"],
    phrases: [
      hear("Schule Zentrum, guten Tag.", "Centre School, hello.", "A1"),
      say("Guten Tag, ich bin die Mutter von Lucas, aus der Klasse von Frau Keller. Er ist heute krank.", "Hello, I'm Lucas's mum, from Ms Keller's class. He's ill today.", "A2"),
      hear("Oh, was hat er denn?", "Oh, what's wrong with him?", "A1"),
      say("Er hat seit heute Nacht Fieber.", "He's had a fever since last night.", "A2"),
      hear("Gut, ich schreibe es auf. Danke, dass Sie angerufen haben.", "All right, I'll make a note. Thank you for calling.", "A2"),
      say("Er bleibt sicher zwei Tage zu Hause.", "He'll certainly stay at home for two days.", "A2"),
      hear("Kein Problem. Wenn er länger fehlt, brauchen wir vielleicht ein Arztzeugnis.", "No problem. If he's away longer, we may need a doctor's note.", "B1"),
      say("Hat er Hausaufgaben?", "Does he have homework?", "A2"),
      hear("Ich frage seine Lehrerin. Sie schickt Ihnen die Aufgaben per E-Mail.", "I'll ask his teacher. She'll send you the homework by email.", "A2"),
      hear("Und am Freitag gibt es einen kleinen Rechentest.", "And on Friday there's a little maths test.", "A2"),
      say("Gut. Kann er ihn nachholen?", "All right. Can he make it up later?", "B1"),
      hear("Ja, das bespricht die Lehrerin mit Ihnen.", "Yes, the teacher will talk to you about that.", "B1"),
      say("Vielen Dank. Auf Wiederhören.", "Thank you very much. Goodbye.", "A1"),
      hear("Auf Wiederhören, und gute Besserung für Lucas!", "Goodbye, and get well soon to Lucas!", "A1"),
    ],
  },
  {
    id: "playground",
    words: SCHOOL_SCENE_WORDS.playground,
    reasons: ["family"],
    beats: [8],
    phrases: [
      hear("Hallo! Ist das deine Tochter, die mit dem roten Velo?", "Hi! Is that your daughter, the one with the red bicycle?", "A1", { register: "informal" }),
      say("Ja, das ist Mia. Und welches Kind gehört zu dir?", "Yes, that's Mia. And which child is yours?", "A1", { register: "informal" }),
      hear("Der Junge auf der Rutschbahn. Er heisst Noah.", "The boy on the slide. His name is Noah.", "A1"),
      say("Wie alt ist er?", "How old is he?", "A1"),
      hear("Er wird im März sechs.", "He'll be six in March.", "A2"),
      hear("Geht Mia auch hier in den Kindergarten?", "Does Mia go to kindergarten here too?", "A2"),
      say("Ja, seit August.", "Yes, since August.", "A2"),
      hear("Dann sind sie vielleicht in der gleichen Klasse.", "Then perhaps they're in the same class.", "A2"),
      say("Bringst du ihn zu Fuss hin?", "Do you walk him there?", "B1", { register: "informal" }),
      hear("Ja. Wir könnten uns am Morgen abwechseln.", "Yes. We could take turns in the morning.", "B1"),
      say("Das ist eine gute Idee. Ich kann am Montag und am Dienstag.", "That's a good idea. I can do Mondays and Tuesdays.", "A2"),
      hear("Super. Gibst du mir deine Nummer?", "Great. Will you give me your number?", "A2", { register: "informal" }),
      say("Ja, gern.", "Yes, gladly.", "A1"),
      hear("Noah hat am Samstag Geburtstag. Habt ihr Zeit?", "It's Noah's birthday on Saturday. Are you free?", "A2", { register: "informal" }),
      say("Ja, wir kommen gern. Was können wir mitbringen?", "Yes, we'd love to come. What can we bring?", "A2"),
      hear("Nichts, ihr müsst nur Hunger haben.", "Nothing, just come hungry.", "B1", { register: "informal" }),
    ],
  },
  {
    id: "parents-evening",
    words: SCHOOL_SCENE_WORDS["parents-evening"],
    reasons: ["family"],
    beats: [7],
    phrases: [
      hear("Guten Abend und herzlich willkommen zum Elternabend.", "Good evening and welcome to the parents' evening.", "A2"),
      hear("Bitte setzen Sie sich an den Platz Ihres Kindes.", "Please sit down at your child's place.", "A2"),
      say("Entschuldigung, ich lerne die Sprache noch. Können Sie bitte langsam sprechen?", "Sorry, I'm still learning the language. Could you speak slowly, please?", "B1", { skill: "clarify" }),
      hear("Natürlich. Fragen Sie einfach, wenn etwas nicht klar ist.", "Of course. Just ask if anything isn't clear.", "B1"),
      hear("Im Juni fahren wir drei Tage ins Klassenlager.", "In June we're going to class camp for three days.", "B1"),
      say("Was müssen die Kinder mitnehmen?", "What do the children need to bring?", "A2"),
      hear("Sie bekommen im Mai eine Liste.", "You'll get a list in May.", "A2"),
      say("Wie viel kostet das Lager?", "How much does the camp cost?", "A2"),
      hear("Sechzig Franken. Wenn das zu viel ist, reden Sie bitte mit mir.", "Sixty francs. If that's too much, please talk to me.", "B1"),
      hear("Die Hausaufgaben sollten höchstens eine halbe Stunde dauern.", "The homework should take half an hour at most.", "B1"),
      say("Und wenn mein Sohn länger braucht?", "And if my son needs longer?", "B1"),
      hear("Dann hören Sie auf und schreiben mir eine kurze Nachricht.", "Then you stop and write me a short message.", "B1"),
      say("Kann ich Sie nachher kurz allein sprechen?", "Could I talk to you alone for a moment afterwards?", "B1"),
      hear("Heute Abend geht es nicht. Passt Ihnen Dienstag um vier?", "It isn't possible tonight. Does Tuesday at four suit you?", "A2"),
      say("Ja, das passt. Vielen Dank.", "Yes, that suits me. Thank you very much.", "A1"),
    ],
  },
];
