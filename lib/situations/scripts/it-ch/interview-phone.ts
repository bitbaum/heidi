import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-phone",
  [
    hear("A2", "Buongiorno, sono Nadia Keller delle risorse umane. Chiamo per la Sua candidatura. La disturbo?", "Good morning, this is Nadia Keller from HR. I'm calling about your application. Is this a bad time?"),
    say("A2", "Buongiorno! Sono in treno, ma La sento bene. Mi dica pure.", "Good morning! I'm on the train, but I can hear you fine. Go ahead."),
    hear("A2", "Da quando potrebbe cominciare?", "When could you start?"),
    say("A2", "Ho due mesi di disdetta, quindi dal primo aprile.", "I have two months' notice, so from the first of April."),
    hear("A2", "E che permesso ha, B o C?", "And which permit do you have, B or C?"),
    say("A2", "Ho il permesso B, valido fino a ottobre dell'anno prossimo.", "I have a B permit, valid until October next year."),
    hear("B1", "Il posto è al sessanta per cento, non a tempo pieno. Le va bene lo stesso?", "The job is sixty per cent, not full-time. Is that still all right for you?"),
    say("B1", "Nell'annuncio c'era scritto ottanta. Con il sessanta per me diventa difficile.", "The advert said eighty. With sixty it gets difficult for me."),
    hear("B1", "Allora ne parliamo al colloquio. Riesce a venire da noi martedì alle nove?", "Then we'll discuss it at the interview. Can you come to us on Tuesday at nine?"),
    say("A2", "Martedì lavoro fino alle due. Andrebbe bene alle tre?", "On Tuesday I work until two. Would three o'clock be all right?"),
    hear("A2", "Facciamo alle tre e mezza. Porti i certificati di lavoro, per favore.", "Let's say half past three. Please bring your references from work."),
    say("A1", "Scusi, siamo in galleria. Che cosa devo portare?", "Sorry, we're in a tunnel. What do I have to bring?"),
    hear("A2", "I certificati di lavoro, bastano le copie. Ci trova al secondo piano.", "Your references from work, copies are enough. You'll find us on the second floor."),
    say("A2", "Perfetto: martedì alle tre e mezza, secondo piano. Mi può mandare l'indirizzo per email?", "Great: Tuesday at half past three, second floor. Could you email me the address?"),
    hear("A1", "Certo, lo mando subito. A martedì!", "Of course, I'll send it straight away. See you on Tuesday!"),
  ],
  [
    { id: "start", heard: 2, right: 3, wrong: [["networking", 8], ["client-needs", 4], ["at-work", 7]], lesson: "question-word", listen: { word: "Da quando", means: "when, from when" } },
    { id: "permit", heard: 4, right: 5, wrong: [["interview-hospitality", 5], ["interview-lead", 1], ["interview-tech", 11]], lesson: "either-or", listen: { word: "permesso", means: "permit" } },
    { id: "still-all-right", heard: 6, right: 7, wrong: [["interview-care", 3], ["interview-trade", 1], ["interview-office", 13]], lesson: "yes-no", listen: { word: "lo stesso", means: "still, all the same" } },
    { id: "tuesday-at-nine", heard: 8, right: 9, wrong: [["shopping", 3], ["disagree-meeting", 11], ["doctor", 9]], lesson: "yes-no", listen: { word: "Riesce a venire", means: "can you come" } },
  ],
);
