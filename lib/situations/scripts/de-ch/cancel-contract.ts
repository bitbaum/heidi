import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "cancel-contract",
  [
    hear("A2", "Kundendienst, Aebi, guten Tag. Worum geht es?", "Customer service, Aebi speaking, hello. What is it about?"),
    say("B1", "Ich möchte mein Handyabo kündigen. Es läuft auf den Namen Sascha Blanc.", "I'd like to cancel my mobile contract. It's in the name of Sascha Blanc."),
    hear("B1", "Das ist schade. Darf ich fragen, warum Sie gehen möchten?", "That's a pity. May I ask why you want to leave?"),
    say("B1", "Ich zahle 59 Franken im Monat und telefoniere fast nur zu Hause über WLAN.", "I pay 59 francs a month and make nearly all my calls at home over wifi."),
    hear("B1", "Wenn Sie bleiben, schenke ich Ihnen drei Monate. Was halten Sie davon?", "If you stay, I'll give you three months free. What do you think of that?"),
    say("B1", "Das ist nett, aber mein Entscheid steht fest. Ich habe schon ein anderes Abo.", "That's kind, but my mind is made up. I already have another contract."),
    hear("B1", "Und für 29 Franken, mit der gleichen Leistung? Das gilt aber nur heute.", "And for 29 francs, with the same service? But that's only valid today."),
    say("B1", "Nein, danke. Sagen Sie mir bitte, auf wann ich kündigen kann.", "No, thank you. Please tell me what date I can cancel for."),
    hear("B1", "Moment. Hier steht, dass Ihr Vertrag noch bis Ende August läuft.", "One moment. It says here that your contract runs until the end of August."),
    say("B1", "Das kann nicht sein. Die zwölf Monate sind seit Februar vorbei, ich habe den Vertrag vor mir.", "That can't be right. The twelve months were up in February; I have the contract in front of me."),
    hear("B1", "Sie haben recht, Entschuldigung. Mit 60 Tagen Frist ist es dann Ende Mai.", "You're right, I'm sorry. With 60 days' notice that makes it the end of May."),
    say("B1", "Gut, Ende Mai also. Bitte bestätigen Sie mir das schriftlich.", "Good, the end of May then. Please confirm that to me in writing."),
    hear("A2", "Das Mail kommt in den nächsten Minuten. Kann ich sonst noch etwas für Sie tun?", "The email will arrive in the next few minutes. Is there anything else I can do for you?"),
    say("A2", "Nein, das ist alles. Ich warte noch kurz, bis das Mail da ist.", "No, that's all. I'll just wait a moment until the email is here."),
  ],
  [
    { id: "worum", heard: 0, right: 1, wrong: [13, ["interview-tech", 1], ["interview-tech", 7]], lesson: "question-word", listen: { word: "Worum", means: "what … about" } },
    { id: "warum-gehen", heard: 2, right: 3, wrong: [11, 13, ["interview-tech", 11]], lesson: "question-word", listen: { word: "warum", means: "why" } },
    { id: "drei-monate-gratis", heard: 4, right: 5, wrong: [11, 9, ["client-needs", 10]], lesson: "offer", listen: { word: "schenke", means: "give for free" } },
    { id: "sonst-noch", heard: 12, right: 13, wrong: [["interview-care", 7], 9, ["join-club", 2]], lesson: "offer", listen: { word: "sonst noch etwas", means: "anything else" } },
  ],
);
