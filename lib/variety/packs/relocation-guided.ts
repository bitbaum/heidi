import type { LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";

/**
 * The lessons of the first weeks in a new flat, for every course that has
 * these four scenes (`situations/packs/relocation-titles.ts`), written once.
 * Each course lists them on the housing path it already had.
 */
export const RELOCATION_LESSON_IDS = ["apartment-handover", "health-insurance", "repair", "new-doctor"] as const;
type Id = (typeof RELOCATION_LESSON_IDS)[number];
type Lesson = { focus: LessonFocus; after?: string; why?: Texts } & Texts;

/** `viewing`: what this course calls the scene where the flat is viewed, which the handover builds on. */
export const relocationLessons = (viewing: string): Readonly<Record<Id, Lesson>> => ({
  "apartment-handover": {
    focus: "respond",
    de: "Lass bei der Wohnungsübergabe Schäden ins Protokoll schreiben.",
    en: "Have damage written into the report at the flat handover.",
    fr: "À l’état des lieux, fais noter les dégâts dans le procès-verbal.",
    it: "Alla consegna dell’appartamento fai scrivere i danni nel verbale.",
    rm: "Lascha scriver ils donns en il protocol tar la surdada da l’abitaziun.",
    ru: "При приёме квартиры попроси записать повреждения в протокол.",
    after: viewing,
    why: {
      de: "Nach der Besichtigung kommt die Übergabe: Jetzt sagst du, was ins Protokoll gehört.",
      en: "After the viewing comes the handover: now you say what goes into the report.",
      fr: "Après la visite vient l’état des lieux : maintenant, c’est toi qui dis ce qui va dans le procès-verbal.",
      it: "Dopo la visita viene la consegna: ora sei tu a dire che cosa va nel verbale.",
      rm: "Suenter la visita vegn la surdada: ussa dis ti tge che tutga en il protocol.",
      ru: "После просмотра — приём квартиры: теперь ты говоришь, что записать в протокол.",
    },
  },
  "health-insurance": {
    focus: "understand",
    de: "Verstehe am Telefon, was die Krankenkasse zu Franchise und Prämie sagt.",
    en: "Understand what the health insurer says about the deductible and the premium on the phone.",
    fr: "Comprends au téléphone ce que la caisse maladie dit de la franchise et de la prime.",
    it: "Capisci al telefono che cosa dice la cassa malati della franchigia e del premio.",
    rm: "Chapescha al telefon tge che la cassa da malsauns di da la franschisa e da la premia.",
    ru: "Пойми по телефону, что касса говорит о франшизе и взносе.",
  },
  repair: {
    focus: "respond",
    de: "Melde am Telefon, was kaputt ist, und verstehe, wann jemand kommt.",
    en: "Report on the phone what is broken, and understand when somebody is coming.",
    fr: "Signale au téléphone ce qui est cassé, et comprends quand quelqu’un vient.",
    it: "Segnala al telefono che cosa è rotto e capisci quando viene qualcuno.",
    rm: "Annunzia al telefon tge ch’è rut, e chapescha cura che insatgi vegn.",
    ru: "Сообщи по телефону, что сломалось, и пойми, когда придут.",
    after: "apartment-handover",
    why: {
      de: "Bei der Übergabe hast du die Wörter der Wohnung gehört; jetzt brauchst du sie am Telefon.",
      en: "At the handover you heard the words for the flat; now you need them on the phone.",
      fr: "À l’état des lieux, tu as entendu les mots du logement ; maintenant, il te les faut au téléphone.",
      it: "Alla consegna hai sentito le parole della casa; ora ti servono al telefono.",
      rm: "Tar la surdada has ti udì ils pleds da l’abitaziun; ussa dovras ti els al telefon.",
      ru: "При приёме квартиры ты слышишь слова о жилье; теперь они нужны по телефону.",
    },
  },
  "new-doctor": {
    focus: "transfer",
    de: "Ruf in einer Praxis an, frag, ob sie neue Leute aufnimmt, und melde dich an.",
    en: "Call a practice, ask whether it takes new people, and register.",
    fr: "Appelle un cabinet, demande s’il prend de nouveaux patients, et inscris-toi.",
    it: "Chiama uno studio medico, chiedi se accetta persone nuove e iscriviti.",
    rm: "Telefona ad ina pratica, dumonda sch’ella prenda novas persunas, e t’annunzia.",
    ru: "Позвони в практику, спроси, берут ли новых пациентов, и запишись.",
    after: "health-insurance",
    why: {
      de: "Mit der Krankenkasse hast du am Telefon schon nachgefragt; bei der Praxis geht es gleich.",
      en: "You have already asked questions on the phone with the insurer; with the practice it works the same way.",
      fr: "Avec la caisse maladie, tu as déjà posé des questions au téléphone ; avec le cabinet, c’est pareil.",
      it: "Con la cassa malati hai già fatto domande al telefono; con lo studio medico è uguale.",
      rm: "Cun la cassa da malsauns has ti gia dumandà al telefon; cun la pratica vai tuttina.",
      ru: "С кассой ты уже говоришь по телефону; с практикой всё так же.",
    },
  },
});

export const RELOCATION_ROLE_PLAYS: Readonly<Record<Id, Texts>> = {
  "apartment-handover": {
    de: "Ihr macht die Wohnungsübergabe. Zeig zwei Schäden und bitte, sie ins Protokoll zu schreiben. Tauscht danach die Rollen.",
    en: "You're doing the flat handover. Point out two pieces of damage and ask for them to go in the report. Then swap roles.",
    fr: "Vous faites l’état des lieux. Montre deux dégâts et demande qu’ils figurent dans le procès-verbal. Ensuite, échangez les rôles.",
    it: "Fate la consegna dell’appartamento. Mostra due danni e chiedi di scriverli nel verbale. Poi scambiatevi i ruoli.",
    rm: "Vus faschais la surdada da l’abitaziun. Mussa dus donns e supplitgescha da scriver els en il protocol. Lura barattai las rollas.",
    ru: "Вы принимаете квартиру. Покажи два повреждения и попроси записать их в протокол. Потом поменяйтесь ролями.",
  },
  "health-insurance": {
    de: "Ruf bei einer Krankenkasse an. Dein Gegenüber erklärt die Franchise. Frag nach dem Unterschied und bitte um eine Offerte per E-Mail. Tauscht danach die Rollen.",
    en: "Call a health insurer. Your partner explains the deductible. Ask what the difference is and ask for a quote by email. Then swap roles.",
    fr: "Appelle une caisse maladie. L’autre personne explique la franchise. Demande quelle est la différence et demande une offre par e-mail. Ensuite, échangez les rôles.",
    it: "Chiama una cassa malati. L’altra persona spiega la franchigia. Chiedi qual è la differenza e chiedi un’offerta per e-mail. Poi scambiatevi i ruoli.",
    rm: "Telefona ad ina cassa da malsauns. L’autra persuna explitgescha la franschisa. Dumonda tge ch’è la differenza e dumonda in’offerta per e-mail. Lura barattai las rollas.",
    ru: "Позвони в медицинскую кассу. Собеседник объясняет франшизу. Спроси, в чём разница, и попроси предложение по e-mail. Потом поменяйтесь ролями.",
  },
  repair: {
    de: "In deiner Wohnung sind zwei Dinge kaputt. Ruf die Hauswartung an, sag, was es ist und seit wann, und macht einen Termin ab. Tauscht danach die Rollen.",
    en: "Two things are broken in your flat. Call the caretaker, say what they are and since when, and agree on a time. Then swap roles.",
    fr: "Deux choses sont cassées chez toi. Appelle la conciergerie, dis ce que c’est et depuis quand, et convenez d’un moment. Ensuite, échangez les rôles.",
    it: "Nel tuo appartamento sono rotte due cose. Chiama la portineria, di’ che cosa e da quando, e fissate un appuntamento. Poi scambiatevi i ruoli.",
    rm: "En tia abitaziun èn duas chaussas ruttas. Telefona a la persuna ch’ha quità da la chasa, di tge e dapi cura, e fixai in termin. Lura barattai las rollas.",
    ru: "В твоей квартире сломались две вещи. Позвони коменданту, скажи, что и с каких пор, и договоритесь о времени. Потом поменяйтесь ролями.",
  },
  "new-doctor": {
    de: "Du suchst eine Hausarztpraxis. Frag am Telefon, ob es noch Platz hat. Dein Gegenüber schickt dir einen Fragebogen und schlägt einen Termin vor. Tauscht danach die Rollen.",
    en: "You're looking for a family doctor. Ask on the phone whether there is still room. Your partner sends you a form and suggests an appointment. Then swap roles.",
    fr: "Tu cherches un médecin de famille. Demande au téléphone s’il y a encore de la place. L’autre personne t’envoie un questionnaire et propose un rendez-vous. Ensuite, échangez les rôles.",
    it: "Cerchi un medico di famiglia. Chiedi al telefono se c’è ancora posto. L’altra persona ti manda un questionario e propone un appuntamento. Poi scambiatevi i ruoli.",
    rm: "Ti tschertgas in medi da chasa. Dumonda al telefon sch’i dat anc plaz. L’autra persuna ta trametta in questiunari e propona in termin. Lura barattai las rollas.",
    ru: "Ты ищешь семейного врача. Спроси по телефону, есть ли ещё место. Собеседник пришлёт анкету и предложит время. Потом поменяйтесь ролями.",
  },
};
