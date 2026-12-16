import type { SituationPack } from "../pack.ts";

/**
 * The rest of the Swiss Italian course's first scenes, by the domains the
 * Zurich course already has for them (`relocation`, `employers`, `schools`):
 * the apartment viewing and the health insurer on the phone, the team meeting
 * and the coffee break, the call to school when a child is ill.
 *
 * Written as `it-ch-everyday.ts` was, under the same rules: natural spoken
 * Standard Italian, «Lei» where strangers and offices use it, «tu» among
 * colleagues once it has been offered, the Swiss words from their sources
 * («spese accessorie» as the Code of Obligations writes it, «cassa malati»,
 * «trattanda»), no dialect, and no figure a source does not give: the
 * insurer names no premium and the landlord no rent. Not yet read by a
 * speaker from Ticino. (Written 2026-12-16.)
 */
const STD = "treccani-vocabolario";

export const IT_CH_RELOCATION: SituationPack = {
  id: "relocation",
  variety: "it-CH",
  provenance: { nativeReviewed: false },

  situations: [
    {
      // The viewing: the rooms, the kitchen, rent and service charges, from when, the application.
      id: "apartment-viewing",
      reasons: ["moving", "family"],
      phrases: [
        { target: "Buongiorno, sono qui per la visita dell'appartamento.", bridge: "Hello, I'm here to view the apartment.", direction: "say", source: STD },
        { target: "Prego, entri pure. Si tolga le scarpe, se non Le dispiace.", bridge: "Please, come in. Take your shoes off, if you don't mind.", direction: "hear", source: STD },
        { target: "Qui c'è il soggiorno, di là la cucina e le due camere.", bridge: "Here's the living room, through there the kitchen and the two bedrooms.", direction: "hear", source: STD },
        { target: "La cucina è stata rinnovata due anni fa.", bridge: "The kitchen was renovated two years ago.", direction: "hear", source: STD },
        { target: "C'è anche una cantina?", bridge: "Is there a cellar too?", direction: "say", source: STD },
        { target: "Sì, in cantina c'è un locale per ogni appartamento, e la lavanderia è in comune.", bridge: "Yes, there's a storage room for each apartment in the cellar, and the laundry room is shared.", direction: "hear", source: STD },
        { target: "Quanto è l'affitto?", bridge: "How much is the rent?", direction: "say", source: STD },
        { target: "L'affitto è indicato nell'annuncio, più le spese accessorie.", bridge: "The rent is in the advert, plus the service charges.", direction: "hear", source: "co-art-257a" },
        { target: "Che cosa comprendono le spese accessorie?", bridge: "What do the service charges cover?", direction: "say", source: "co-art-257a" },
        { target: "Il riscaldamento, l'acqua calda e la pulizia delle scale.", bridge: "Heating, hot water and cleaning the stairs.", direction: "hear", source: "co-art-257a" },
        { target: "Da quando è libero?", bridge: "When is it available from?", direction: "say", source: STD },
        { target: "Dal primo marzo.", bridge: "From the first of March.", direction: "hear", source: STD },
        { target: "Si possono tenere animali?", bridge: "Are pets allowed?", direction: "say", source: STD },
        { target: "Un gatto sì, per un cane bisogna chiedere al proprietario.", bridge: "A cat yes, for a dog you have to ask the owner.", direction: "hear", source: STD },
        { target: "Se è interessato, compili il modulo d'iscrizione e lo mandi entro venerdì.", bridge: "If you're interested, fill in the application form and send it by Friday.", direction: "hear", source: STD },
        { target: "Ci sono già molti interessati?", bridge: "Are there already a lot of people interested?", direction: "say", source: STD },
        { target: "Sì, parecchi. Le faremo sapere la settimana prossima.", bridge: "Yes, quite a few. We'll let you know next week.", direction: "hear", source: STD },
      ],
    },
    {
      // The health insurer on the phone: basic insurance, the deductible, an offer by email.
      id: "health-insurance",
      reasons: ["moving", "everyday", "family"],
      phrases: [
        { target: "Cassa malati, buongiorno, sono Laura. Come posso aiutarla?", bridge: "Health insurance, good morning, this is Laura. How can I help you?", direction: "hear", source: "moretti-2011" },
        { target: "Buongiorno, mi sono appena trasferito e devo assicurarmi.", bridge: "Good morning, I've just moved here and I need to take out insurance.", direction: "say", source: STD },
        { target: "Benissimo. Da quando abita in Svizzera?", bridge: "Very good. Since when have you lived in Switzerland?", direction: "hear", source: STD },
        { target: "Da tre settimane, a Bellinzona.", bridge: "For three weeks, in Bellinzona.", direction: "say", source: STD },
        { target: "Le interessa solo l'assicurazione di base o anche una complementare?", bridge: "Are you interested only in basic insurance, or a supplementary one as well?", direction: "hear", source: STD },
        { target: "Per ora solo quella di base.", bridge: "For now just the basic one.", direction: "say", source: STD },
        { target: "Quale franchigia preferisce?", bridge: "Which deductible would you prefer?", direction: "hear", source: STD },
        { target: "Scusi, che cos'è esattamente la franchigia?", bridge: "Sorry, what exactly is the deductible?", direction: "say", source: STD, skill: "clarify" },
        { target: "È la parte delle spese mediche che paga Lei ogni anno, prima che paghiamo noi.", bridge: "It's the part of your medical costs you pay each year before we pay.", direction: "hear", source: STD },
        { target: "Più è alta la franchigia, più è basso il premio.", bridge: "The higher the deductible, the lower the premium.", direction: "hear", source: STD },
        { target: "Vado spesso dal medico, quindi preferisco una franchigia bassa.", bridge: "I go to the doctor a lot, so I'd rather have a low deductible.", direction: "say", source: STD },
        { target: "Ha già un medico di famiglia?", bridge: "Do you already have a family doctor?", direction: "hear", source: STD },
        { target: "No, non ancora.", bridge: "No, not yet.", direction: "say", source: STD },
        { target: "Le mando un'offerta per email, con i diversi modelli.", bridge: "I'll send you an offer by email, with the different models.", direction: "hear", source: STD },
        { target: "Mi può dare il Suo indirizzo email, per favore?", bridge: "Could you give me your email address, please?", direction: "hear", source: STD },
        { target: "Grazie, la guardo con calma e La richiamo.", bridge: "Thanks, I'll look at it carefully and call you back.", direction: "say", source: STD },
      ],
    },
  ],
};

export const IT_CH_WORK: SituationPack = {
  id: "employers",
  variety: "it-CH",
  provenance: { nativeReviewed: false },

  situations: [
    {
      // The team meeting: the agenda items, who takes what, by when, a polite objection, the minutes.
      id: "team-meeting",
      reasons: ["work"],
      phrases: [
        { target: "Buongiorno a tutti, possiamo cominciare?", bridge: "Good morning, everyone, shall we start?", direction: "hear", source: STD },
        { target: "Oggi abbiamo tre trattande.", bridge: "Today we have three items on the agenda.", direction: "hear", source: "moretti-2011" },
        { target: "La prima trattanda è il progetto per il cliente di Lugano.", bridge: "The first item is the project for the client in Lugano.", direction: "hear", source: "moretti-2011" },
        { target: "Prima di cominciare, avrei una domanda sul progetto.", bridge: "Before we start, I'd have a question about the project.", direction: "say", source: STD },
        { target: "Certo, ne parliamo alla fine, va bene?", bridge: "Of course, we'll talk about it at the end, all right?", direction: "hear", source: STD },
        { target: "Chi se ne può occupare?", bridge: "Who can take care of it?", direction: "hear", source: STD },
        { target: "Me ne occupo io.", bridge: "I'll take care of it.", direction: "say", source: STD },
        { target: "Per quando pensi di farcela?", bridge: "By when do you think you can do it?", direction: "hear", source: STD },
        { target: "Entro venerdì, se va tutto bene.", bridge: "By Friday, if all goes well.", direction: "say", source: STD },
        { target: "Non sono del tutto d'accordo: venerdì mi sembra un po' presto.", bridge: "I don't completely agree: Friday seems a bit early to me.", direction: "hear", source: STD },
        { target: "Puoi spiegare meglio che cosa intendi?", bridge: "Could you explain what you mean?", direction: "say", source: STD, skill: "clarify" },
        { target: "Il cliente ci deve ancora mandare i dati.", bridge: "The client still has to send us the data.", direction: "hear", source: STD },
        { target: "Allora spostiamo la scadenza a mercoledì prossimo.", bridge: "Then let's move the deadline to next Wednesday.", direction: "hear", source: STD },
        { target: "Per me va bene.", bridge: "That works for me.", direction: "say", source: STD },
        { target: "Chi scrive il verbale oggi?", bridge: "Who's taking the minutes today?", direction: "hear", source: STD },
        { target: "Lo scrivo io e lo mando a tutti nel pomeriggio.", bridge: "I'll write them and send them to everyone this afternoon.", direction: "say", source: STD },
        { target: "Ci sono ancora domande? Altrimenti chiudiamo qui.", bridge: "Any more questions? Otherwise we'll finish here.", direction: "hear", source: STD },
      ],
    },
    {
      // The coffee break: the weekend, where you are from, lunch, the canteen coffee.
      id: "coffee-break",
      reasons: ["work"],
      phrases: [
        { target: "Facciamo una pausa caffè?", bridge: "Shall we have a coffee break?", direction: "hear", source: STD },
        { target: "Volentieri, arrivo subito.", bridge: "Gladly, I'll be right there.", direction: "say", source: STD },
        { target: "Come prendi il caffè?", bridge: "How do you take your coffee?", direction: "hear", source: STD },
        { target: "Un macchiato, grazie.", bridge: "A macchiato, thanks.", direction: "say", source: STD },
        { target: "Allora, com'è andato il fine settimana?", bridge: "So, how was your weekend?", direction: "hear", source: STD },
        { target: "Bene, siamo andati in Valle Maggia a camminare.", bridge: "Good, we went walking in the Valle Maggia.", direction: "say", source: STD },
        { target: "Bellissimo! Siete andati fino a Bosco Gurin?", bridge: "Lovely! Did you go all the way to Bosco Gurin?", direction: "hear", source: STD },
        { target: "No, ci siamo fermati prima. La prossima volta!", bridge: "No, we stopped before that. Next time!", direction: "say", source: STD },
        { target: "Di dove sei, se posso chiedere?", bridge: "Where are you from, if I may ask?", direction: "hear", source: STD },
        { target: "Sono portoghese, ma ho vissuto a Zurigo per tre anni.", bridge: "I'm Portuguese, but I lived in Zurich for three years.", direction: "say", source: STD },
        { target: "Allora parli anche tedesco!", bridge: "So you speak German too!", direction: "hear", source: STD },
        { target: "Un po', ma l'italiano lo sto ancora imparando.", bridge: "A bit, but I'm still learning Italian.", direction: "say", source: STD },
        { target: "Lo parli già benissimo, davvero.", bridge: "You already speak it really well, honestly.", direction: "hear", source: STD },
        { target: "Oggi a pranzo veniamo in mensa con te?", bridge: "Shall we come to the canteen with you for lunch today?", direction: "hear", source: STD },
        { target: "Sì, a mezzogiorno e mezzo davanti all'ascensore.", bridge: "Yes, at half past twelve in front of the lift.", direction: "say", source: STD },
        { target: "Il caffè della macchinetta però non è un granché.", bridge: "The coffee from the machine isn't up to much, though.", direction: "hear", source: STD },
      ],
    },
    {
      // The office phone: putting a call through, someone in a meeting, a message, spelling a name.
      id: "office-phone",
      reasons: ["work"],
      phrases: [
        { target: "Buongiorno, parlo con l'ufficio acquisti?", bridge: "Good morning, is this the purchasing department?", direction: "hear", source: STD },
        { target: "Sì, buongiorno. Con chi parlo?", bridge: "Yes, good morning. Who's calling?", direction: "say", source: STD },
        { target: "Sono Ferrari, della ditta Brenni di Mendrisio.", bridge: "This is Ferrari, from the Brenni company in Mendrisio.", direction: "hear", source: STD },
        { target: "Vorrei parlare con la signora Moretti, per favore.", bridge: "I'd like to speak to Mrs Moretti, please.", direction: "hear", source: STD },
        { target: "Un attimo, gliela passo.", bridge: "One moment, I'll put you through.", direction: "say", source: STD },
        { target: "Mi dispiace, la signora Moretti è in riunione fino alle undici.", bridge: "I'm sorry, Mrs Moretti is in a meeting until eleven.", direction: "say", source: STD },
        { target: "Vuole lasciare un messaggio?", bridge: "Would you like to leave a message?", direction: "say", source: STD },
        { target: "Sì, le dica che la consegna arriva lunedì invece di venerdì.", bridge: "Yes, tell her the delivery is coming on Monday instead of Friday.", direction: "hear", source: STD },
        { target: "Scusi, non ho capito il nome della ditta. Me lo può ripetere?", bridge: "Sorry, I didn't catch the company name. Could you say it again?", direction: "say", source: STD, skill: "clarify" },
        { target: "Brenni: B come Bologna, R come Roma, E come Empoli, due N come Napoli, I come Imola.", bridge: "Brenni: B as in Bologna, R as in Roma, E as in Empoli, double N as in Napoli, I as in Imola.", direction: "hear", source: STD },
        { target: "E un numero dove La può richiamare?", bridge: "And a number where she can call you back?", direction: "say", source: STD },
        { target: "Meglio il Natel, Le do il numero.", bridge: "The mobile is better, I'll give you the number.", direction: "hear", source: "pandolfi-casoni-2009" },
        { target: "Ripeto: la consegna arriva lunedì, e la signora Moretti La richiama sul Natel.", bridge: "Let me repeat: the delivery comes on Monday, and Mrs Moretti will call you back on your mobile.", direction: "say", source: "pandolfi-casoni-2009" },
        { target: "Perfetto, grazie mille.", bridge: "Perfect, thank you very much.", direction: "hear", source: STD },
        { target: "Di niente, buona giornata.", bridge: "Not at all, have a good day.", direction: "say", source: STD },
      ],
    },
  ],
};

export const IT_CH_SCHOOLS: SituationPack = {
  id: "schools",
  variety: "it-CH",
  provenance: { nativeReviewed: false },

  situations: [
    {
      // Calling school when a child is ill: who you are, what is wrong, how long, what they miss.
      id: "sick-call",
      reasons: ["family"],
      phrases: [
        { target: "Scuola elementare, buongiorno.", bridge: "Primary school, good morning.", direction: "hear", source: STD },
        { target: "Buongiorno, sono il papà di Luca, di terza.", bridge: "Good morning, I'm Luca's father, in third year.", direction: "say", source: STD },
        { target: "Oggi Luca non viene a scuola, ha la febbre.", bridge: "Luca isn't coming to school today, he has a temperature.", direction: "say", source: STD },
        { target: "Mi dispiace. Da quando sta male?", bridge: "I'm sorry. Since when has he been ill?", direction: "hear", source: STD },
        { target: "Da ieri sera. Ha anche mal di pancia.", bridge: "Since last night. He has a stomach ache too.", direction: "say", source: STD },
        { target: "Pensa che resterà a casa più giorni?", bridge: "Do you think he'll stay at home for several days?", direction: "hear", source: STD },
        { target: "Non lo so ancora, domani lo porto dal medico.", bridge: "I don't know yet, tomorrow I'm taking him to the doctor.", direction: "say", source: STD },
        { target: "Va bene, avviso io la maestra.", bridge: "All right, I'll let the teacher know.", direction: "hear", source: STD },
        { target: "Deve recuperare qualcosa?", bridge: "Does he need to catch up on anything?", direction: "say", source: STD },
        { target: "I compiti glieli porta un compagno che abita vicino.", bridge: "A classmate who lives nearby will bring him the homework.", direction: "hear", source: STD },
        { target: "Giovedì c'è una verifica di matematica: se non c'è, la fa la settimana prossima.", bridge: "There's a maths test on Thursday: if he's not there, he'll do it next week.", direction: "hear", source: STD },
        { target: "Scusi, la linea è disturbata. Può ripetere il giorno?", bridge: "Sorry, the line is bad. Could you repeat the day?", direction: "say", source: STD, skill: "clarify" },
        { target: "Giovedì. Giovedì mattina.", bridge: "Thursday. Thursday morning.", direction: "hear", source: STD },
        { target: "Quando torna a scuola, ci mandi un biglietto firmato.", bridge: "When he comes back to school, send us a signed note.", direction: "hear", source: STD },
        { target: "D'accordo. Grazie e buona giornata.", bridge: "All right. Thank you and have a good day.", direction: "say", source: STD },
        { target: "Auguri a Luca, che guarisca presto!", bridge: "Best wishes to Luca, get well soon!", direction: "hear", source: STD },
      ],
    },
  ],
};
