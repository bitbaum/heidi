import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "cancel-contract",
  [
    hear("A2", "Customer service, this is Kevin. What can I do for you?", "Kundendienst, hier ist Kevin. Was darf ich für Sie tun?"),
    say("A2", "Hello, I'd like to cancel my cell phone contract.", "Guten Tag, ich möchte mein Handyabo kündigen."),
    hear("A2", "Oh, that's a shame. May I ask why?", "Oh, das ist schade. Darf ich fragen, warum?"),
    say("B1", "I pay 65 francs a month and hardly use it.", "Ich zahle 65 Franken im Monat und brauche es kaum."),
    hear("B1", "What if I gave you three months for free? Would you stay with us?", "Und wenn ich Ihnen drei Monate schenke? Würden Sie dann bei uns bleiben?"),
    say("B1", "That's a nice offer, but I've made up my mind.", "Das ist ein nettes Angebot, aber mein Entschluss steht fest."),
    hear("B1", "I could also move you to a smaller plan for 29 francs. Would that interest you?", "Ich könnte Ihnen auch ein kleineres Abo für 29 Franken geben. Wäre das etwas für Sie?"),
    say("B1", "No, thank you. I'd just like to know when my contract ends.", "Nein, danke. Ich möchte nur wissen, wann mein Vertrag ausläuft."),
    hear("B1", "There's a sixty-day notice period, so on May 31.", "Die Kündigungsfrist ist sechzig Tage, also am 31. Mai."),
    say("B1", "That's odd. It says thirty days in my contract, on page two.", "Das ist seltsam. In meinem Vertrag stehen dreissig Tage, auf Seite zwei."),
    hear("B1", "Let me check. You're right, yours is an older plan. April 30, then. Is that OK?", "Ich schaue nach. Sie haben recht, Ihr Abo ist ein älteres. Dann also der 30. April. Ist das gut so?"),
    say("A2", "Yes, that's better. Can I keep my number?", "Ja, das ist besser. Kann ich meine Nummer behalten?"),
    hear("B1", "Of course. Your new provider will take care of that. Anything else?", "Selbstverständlich. Darum kümmert sich Ihr neuer Anbieter. Sonst noch etwas?"),
    say("B1", "Yes, please confirm the end date by email, today if possible.", "Ja, bestätigen Sie mir das Enddatum bitte per Mail, wenn möglich heute."),
    hear("A2", "I'm sending it now. Did you get it?", "Ich schicke sie gerade. Ist die Mail angekommen?"),
    say("A2", "Yes, it's here, and the date is right. Thank you, Kevin.", "Ja, sie ist da, und das Datum stimmt. Danke, Kevin."),
  ],
  [
    { id: "ask-why", heard: 2, right: 3, wrong: [9, 11, 15], lesson: "question-word", listen: { word: "why", means: "warum" } },
    { id: "stay", heard: 4, right: 5, wrong: [9, 15, ["unhappy-client", 3]], lesson: "yes-no", listen: { word: "stay", means: "bleiben" } },
    { id: "smaller-plan", heard: 6, right: 7, wrong: [9, 15, ["noise-neighbour", 10]], lesson: "yes-no", listen: { word: "plan", means: "Abo, Tarif" } },
    { id: "anything-else", heard: 12, right: 13, wrong: [3, 9, 15], lesson: "yes-no", listen: { word: "Anything else", means: "sonst noch etwas" } },
  ],
);
