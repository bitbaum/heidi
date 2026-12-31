import type { MomentPath } from "./moment.ts";

/** The paths every course can offer, in the order they are listed after its own. */
export const MOMENT_PATHS: readonly MomentPath[] = [
  {
    id: "get-the-job",
    title: { de: "Zur neuen Stelle: Büro und Informatik", en: "Get the job: office and tech", fr: "Décrocher un poste : bureau et informatique", it: "Trovare lavoro: ufficio e informatica", rm: "Ina nova plazza: biro ed informatica", ru: "Новая работа: офис и ИТ" },
    reasons: ["work"],
    lessons: ["interview-phone", "interview-office", "interview-tech", "interview-lead", "salary-offer"],
    checkpoint: {
      de: "Du hast das zweite Gespräch bei einer Firma, die dir gefällt. Erzähl, was du seit dem ersten Gespräch über sie herausgefunden hast, beantworte eine unerwartete Frage und kläre Lohn und Beginn.",
      en: "You have a second interview at a company you like. Say what you have found out about it since the first one, answer an unexpected question and settle salary and start date.",
      fr: "Tu as un deuxième entretien dans une entreprise qui te plaît. Raconte ce que tu as appris sur elle depuis le premier, réponds à une question inattendue et règle le salaire et la date de début.",
      it: "Hai il secondo colloquio in un’azienda che ti piace. Racconta che cosa hai scoperto su di essa dopo il primo, rispondi a una domanda inattesa e chiarisci stipendio e data d’inizio.",
      rm: "Ti has il segund discurs tar in’interpresa che ta plascha. Raquinta tge che ti has chattà ora davart ella, respunda ad ina dumonda nunspetgada e sclerescha paja e cumenzament.",
      ru: "У тебя второе собеседование в компании, которая тебе нравится. Расскажи, что ты теперь о ней знаешь, ответь на неожиданный вопрос и обсуди зарплату и дату начала.",
    },
  },
  {
    id: "job-hands-on",
    title: { de: "Zur neuen Stelle: Pflege, Hotel, Bau", en: "Get the job: care, hotel, trades", fr: "Décrocher un poste : soins, hôtel, chantier", it: "Trovare lavoro: cure, albergo, cantiere", rm: "Ina nova plazza: tgira, hotel, plazzal", ru: "Новая работа: уход, гостиница, стройка" },
    reasons: ["work", "care"],
    lessons: ["interview-phone", "interview-care", "interview-hospitality", "interview-trade", "salary-offer"],
    checkpoint: {
      de: "Nach dem Probetag redet ihr kurz miteinander. Sag, was dir gefallen hat und was neu für dich war, beantworte eine Frage zur Sicherheit und kläre Schichten und Lohn.",
      en: "After the trial day you have a short talk. Say what you liked and what was new to you, answer a question about safety and settle shifts and pay.",
      fr: "Après la journée d’essai, vous en parlez brièvement. Dis ce qui t’a plu et ce qui était nouveau, réponds à une question sur la sécurité et règle les horaires et le salaire.",
      it: "Dopo la giornata di prova ne parlate un momento. Di’ che cosa ti è piaciuto e che cosa era nuovo, rispondi a una domanda sulla sicurezza e chiarisci turni e paga.",
      rm: "Suenter il di da prova discurris vus curtamain. Di tge ch’è ta plaschì e tge ch’era nov, respunda ad ina dumonda davart la segirezza e sclerescha turnus e paja.",
      ru: "После пробного дня вы коротко разговариваете. Скажи, что понравилось и что было новым, ответь на вопрос о безопасности и обсуди смены и зарплату.",
    },
  },
  {
    id: "clients-and-figures",
    title: { de: "Kunden, Zahlen, Verhandlungen", en: "Clients, figures, negotiations", fr: "Clients, chiffres, négociations", it: "Clienti, cifre, trattative", rm: "Clients, cifras, tractativas", ru: "Клиенты, цифры, переговоры" },
    reasons: ["work"],
    lessons: ["networking", "client-needs", "present-results", "negotiation", "unhappy-client"],
    checkpoint: {
      de: "Eine wichtige Kundin überlegt, ob sie den Vertrag verlängert. Zeig ihr, was das letzte Jahr gebracht hat, geh auf ihre Kritik ein und einigt euch auf einen Preis.",
      en: "An important client is wondering whether to renew. Show them what the last year has brought, respond to their criticism and agree on a price.",
      fr: "Une cliente importante hésite à prolonger son contrat. Montre-lui ce que l’année écoulée a apporté, réponds à ses critiques et mettez-vous d’accord sur un prix.",
      it: "Una cliente importante non sa se prolungare il contratto. Mostrale che cosa ha portato l’ultimo anno, rispondi alle sue critiche e accordatevi su un prezzo.",
      rm: "Ina clienta impurtanta ponderescha sch’ella duai prolungar il contract. Mussa ad ella tge che l’ultim onn ha purtà, va en sin sia critica ed as cunvegnai davart in pretsch.",
      ru: "Важная клиентка думает, продлевать ли договор. Покажи, что принёс прошедший год, ответь на её критику и договоритесь о цене.",
    },
  },
  {
    id: "speak-up-at-work",
    title: { de: "Im Team mitreden", en: "Speak up in the team", fr: "Prendre la parole en équipe", it: "Farsi sentire nel team", rm: "Prender il pled en il team", ru: "Говорить в команде уверенно" },
    reasons: ["work", "care"],
    lessons: ["status-update", "disagree-meeting", "difficult-feedback", "interview-lead"],
    checkpoint: {
      de: "Zwei Aufgaben sind verspätet, und das Team ist sich nicht einig, was zuerst kommt. Leite die Sitzung: Lass alle zu Wort kommen, sag deine Meinung und halte fest, wer was bis wann macht.",
      en: "Two tasks are late and the team disagrees on what comes first. Run the meeting: let everybody speak, give your view and note who does what by when.",
      fr: "Deux tâches ont du retard et l’équipe n’est pas d’accord sur la priorité. Dirige la séance : donne la parole à chacun, dis ton avis et note qui fait quoi et pour quand.",
      it: "Due compiti sono in ritardo e il team non è d’accordo su che cosa viene prima. Guida la riunione: fai parlare tutti, di’ la tua e annota chi fa che cosa ed entro quando.",
      rm: "Duas incumbensas èn en retard, ed il team n’è betg perina tge che vegn l’emprim. Maina la sesida: lascha discurrer tuts, di tes parairi e nota tgi che fa tge fin cura.",
      ru: "Две задачи запаздывают, и команда не согласна, что важнее. Проведи совещание: дай высказаться каждому, скажи своё мнение и запиши, кто что делает и к какому сроку.",
    },
  },
  {
    id: "belong-here",
    title: { de: "Dazugehören: Verein, Gäste, Nachbarn", en: "Belong here: club, guests, neighbours", fr: "Faire partie du lieu : société, invités, voisins", it: "Sentirsi di casa: associazione, ospiti, vicini", rm: "Far part: uniun, giasts, vischins", ru: "Стать своим: клуб, гости, соседи" },
    reasons: ["everyday", "family", "moving"],
    lessons: ["join-club", "dinner-guests", "noise-neighbour", "cancel-contract"],
    checkpoint: {
      de: "Im Haus wird ein Fest geplant, und nicht alle sind dafür. Rede mit einer Nachbarin, die Ruhe will, find heraus, was sie stört, und lad sie trotzdem ein.",
      en: "A party is being planned in your building and not everybody is in favour. Talk to a neighbour who wants quiet, find out what bothers them and invite them all the same.",
      fr: "Une fête se prépare dans l’immeuble, et tout le monde n’est pas d’accord. Parle à une voisine qui veut du calme, découvre ce qui la dérange et invite-la quand même.",
      it: "Nel palazzo si prepara una festa e non tutti sono d’accordo. Parla con una vicina che vuole la quiete, scopri che cosa la disturba e invitala lo stesso.",
      rm: "En chasa vegn planisada ina festa, e betg tuts èn persuenter. Discurra cun ina vischina che vul ruaus, chatta ora tge che la disturba ed envida ella tuttina.",
      ru: "В доме готовят праздник, и не все за. Поговори с соседкой, которая хочет тишины, узнай, что ей мешает, и всё равно пригласи её.",
    },
  },
];
