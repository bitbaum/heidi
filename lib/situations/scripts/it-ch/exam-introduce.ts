import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-introduce",
  [
    hear("A1", "Buongiorno, prego, si sieda. Come si chiama?", "Good morning, please sit down. What is your name?"),
    say("A1", "Buongiorno. Mi chiamo Noor Haddad.", "Good morning. My name is Noor Haddad."),
    hear("A1", "Può dire il cognome lettera per lettera?", "Can you spell your last name?"),
    say("A1", "Certo: acca, a, di, di, a, di.", "Of course: H, A, D, D, A, D."),
    hear("A1", "Grazie. Da dove viene, e dove abita adesso?", "Thank you. Where do you come from, and where do you live now?"),
    say("A1", "Vengo dalla Giordania. Da tre anni abito a Locarno.", "I come from Jordan. I've been living in Locarno for three years."),
    hear("A1", "E che lavoro fa?", "And what's your job?"),
    say("A2", "Lavoro in una lavanderia. Stiro le camicie e rispondo al telefono.", "I work in a laundry. I iron shirts and answer the phone."),
    hear("A2", "Com'è composta la Sua famiglia?", "What does your family consist of?"),
    say("A2", "Scusi, non ho capito la domanda. La può ripetere, per favore?", "Excuse me, I didn't understand the question. Could you repeat it, please?"),
    hear("A1", "Certo. Ha figli, fratelli, sorelle?", "Of course. Do you have children, brothers, sisters?"),
    say("A1", "Ah, sì! Ho una figlia di sei anni e due fratelli. I miei fratelli vivono ancora ad Amman.", "Ah, yes! I have a daughter who is six, and two brothers. My brothers still live in Amman."),
    hear("A2", "Mi racconti una Sua giornata normale.", "Tell me about a normal day in your life."),
    say("A2", "Mi alzo alle sei e preparo la colazione. Alle otto porto mia figlia a scuola, poi vado al lavoro in bici. La sera ceniamo e guardiamo un film.", "I get up at six and make breakfast. At eight I take my daughter to school, then I cycle to work. In the evening we have dinner and watch a film."),
    hear("A1", "Molto bene, grazie. Adesso facciamo la seconda parte.", "Very good, thank you. Now we'll do the second part."),
  ],
  [
    { id: "your-name", heard: 0, right: 1, wrong: [5, 7, 11], lesson: "name-role", listen: { word: "Come si chiama", means: "what is your name" } },
    { id: "your-job", heard: 6, right: 7, wrong: [3, 5, 11], lesson: "question-word", listen: { word: "che lavoro", means: "what work" } },
    { id: "brothers-sisters", heard: 10, right: 11, wrong: [3, 5, 7], lesson: "yes-no", listen: { word: "figli", means: "children" } },
    { id: "your-day", heard: 12, right: 13, wrong: [1, 5, 11], lesson: "request", listen: { word: "giornata", means: "day" } },
  ],
);
