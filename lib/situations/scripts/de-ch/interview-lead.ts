import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-lead",
  [
    hear("B1", "Wie würde Ihr jetziges Team Sie beschreiben?", "How would your present team describe you?"),
    say("B1", "Als direkt und fair, hoffe ich. Und als die Person, die Sitzungen pünktlich beendet.", "As direct and fair, I hope. And as the person who ends meetings on time."),
    hear("B2", "Bei uns in der Bibliothek reden zwei Leute seit Monaten nicht mehr miteinander. Wie gehen Sie vor?", "Here in the library two people haven't spoken to each other for months. How do you go about it?"),
    say("B2", "Ich rede zuerst mit beiden einzeln und höre nur zu. Danach setzen wir uns zu dritt an einen Tisch.", "First I talk to each of them alone and just listen. After that the three of us sit down together."),
    hear("B2", "Haben Sie so etwas schon einmal erlebt?", "Have you been through something like that before?"),
    say("B2", "Ja. Im Grunde ging es um die Ferienplanung. Seit wir sie im Januar alle zusammen machen, ist Ruhe.", "Yes. Basically it was about holiday planning. Since we've been doing it all together in January, there's peace."),
    hear("B1", "Und wenn auch das Gespräch zu dritt nichts nützt?", "And if even the talk between the three of you doesn't help?"),
    say("B2", "Dann lege ich fest, wie die beiden zusammenarbeiten. Freunde müssen sie nicht werden.", "Then I lay down how the two of them work together. They don't have to become friends."),
    hear("B1", "Was machen Sie in den ersten drei Monaten?", "What will you do in your first three months?"),
    say("B1", "Zuerst arbeite ich an jedem Posten einen Tag mit. Danach schlage ich zwei Änderungen vor, nicht zehn.", "First I'll work alongside everybody for a day. After that I'll suggest two changes, not ten."),
    hear("B2", "Ab Juni möchten wir auch am Sonntag öffnen, aber ohne neue Stellen. Schaffen Sie das?", "From June we'd like to open on Sundays too, but without any new posts. Can you manage that?"),
    say("B2", "Das kann ich Ihnen heute nicht versprechen. Mit acht Leuten müssten wir dafür am Montag schliessen.", "I can't promise you that today. With eight people we'd have to close on Mondays instead."),
    hear("B1", "Das hören wir nicht gern, aber es ist ehrlich.", "We don't like hearing that, but it's honest."),
    say("B1", "Bis Ende April bekommen Sie von mir einen Vorschlag mit Zahlen.", "By the end of April you'll have a proposal with figures from me."),
    hear("B1", "Einverstanden. Dann möchten wir Sie gern dem Team vorstellen.", "Agreed. Then we'd like to introduce you to the team."),
  ],
  [
    { id: "beschreiben", heard: 0, right: 1, wrong: [13, 5, ["negotiation", 0]], lesson: "question-word", listen: { word: "beschreiben", means: "describe" } },
    { id: "reden-nicht", heard: 2, right: 3, wrong: [1, 11, ["join-club", 2]], lesson: "question-word", listen: { word: "nicht mehr miteinander", means: "no longer with each other" } },
    { id: "drei-monate", heard: 8, right: 9, wrong: [5, ["interview-phone", 5], ["status-update", 3]], lesson: "question-word", listen: { word: "ersten drei Monaten", means: "first three months" } },
  ],
);
