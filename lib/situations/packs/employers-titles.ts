import type { DomainWords, SceneWords } from "../pack.ts";

/**
 * What the interface calls the work scenes in a course that is not a dialect
 * course (`care-titles.ts` says why these are written apart): the same moments
 * under the Zurich course's ids. The words say only what the lines hold.
 */
export const EMPLOYERS_DOMAIN_WORDS: Readonly<Record<string, DomainWords>> = {
  en: { title: "At work", lead: "The first day, the coffee break, the office phone, the meeting and the yearly review: what is said at work, and what you say back." },
  de: { title: "Bei der Arbeit", lead: "Der erste Tag, die Kaffeepause, das Bürotelefon, die Sitzung und das Jahresgespräch: was bei der Arbeit gesagt wird und was du antwortest." },
  gsw: { title: "Bi de Arbet", lead: "De erscht Tag, d Kafipause, s Bürotelefon, d Sitzig und s Jahresgspröch: was bi de Arbet gseit wird und was du antwortisch." },
  fr: { title: "Au travail", lead: "Le premier jour, la pause café, le téléphone du bureau, la séance et l’entretien annuel : ce qu’on dit au travail, et ce que tu réponds." },
  it: { title: "Al lavoro", lead: "Il primo giorno, la pausa caffè, il telefono dell’ufficio, la riunione e il colloquio annuale: che cosa si dice al lavoro, e che cosa rispondi." },
  rm: { title: "A la lavur", lead: "L’emprim di, la pausa da café, il telefon da biro, la sesida ed il discurs annual: tge ch’ins di a la lavur e tge che ti respundas." },
  ru: { title: "На работе", lead: "Первый день, перерыв на кофе, телефон в офисе, совещание и ежегодная беседа: что говорят на работе и что ты отвечаешь." },
};

export const EMPLOYERS_SCENE_WORDS: Readonly<Record<string, Readonly<Record<string, SceneWords>>>> = {
  "coffee-break": {
    en: { title: "The coffee break", scene: "The weekend, the weather over the Alps, a fondue and a vote on Sunday: small talk between colleagues." },
    de: { title: "Die Kaffeepause", scene: "Das Wochenende, das Wetter über den Alpen, ein Fondue und eine Abstimmung am Sonntag: Smalltalk unter Kollegen." },
    gsw: { title: "D Kafipause", scene: "S Wuchenänd, s Wätter über de Alpe, es Fondue und en Abstimmig am Sunntig: Smalltalk under Kollege." },
    fr: { title: "La pause café", scene: "Le week-end, le temps sur les Alpes, une fondue et une votation dimanche : bavarder entre collègues." },
    it: { title: "La pausa caffè", scene: "Il fine settimana, il tempo sulle Alpi, una fondue e una votazione domenica: due chiacchiere tra colleghi." },
    rm: { title: "La pausa da café", scene: "La fin d’emna, l’aura sur las Alps, in fondue ed ina votaziun la dumengia: baterlar tranter collegas." },
    ru: { title: "Перерыв на кофе", scene: "Выходные, погода над Альпами, фондю и голосование в воскресенье: разговор между коллегами." },
  },
  "office-phone": {
    en: { title: "On the office phone", scene: "Somebody is in a meeting: you take a message, have the name spelled and repeat the number." },
    de: { title: "Am Bürotelefon", scene: "Jemand ist in einer Sitzung: Du nimmst eine Nachricht entgegen, lässt den Namen buchstabieren und wiederholst die Nummer." },
    gsw: { title: "Am Bürotelefon", scene: "Öpper isch inere Sitzig: Du nimmsch e Nachricht entgäge, laasch de Name buechstabiere und widerholsch d Nummere." },
    fr: { title: "Au téléphone du bureau", scene: "Quelqu’un est en séance : tu prends un message, tu fais épeler le nom et tu répètes le numéro." },
    it: { title: "Al telefono dell’ufficio", scene: "Qualcuno è in riunione: prendi un messaggio, fai scandire il nome e ripeti il numero." },
    rm: { title: "Al telefon da biro", scene: "Insatgi è en ina sesida: ti prendas in messadi, laschas bustabar il num e repetas il numer." },
    ru: { title: "По телефону в офисе", scene: "Нужный человек на совещании: ты принимаешь сообщение, просишь назвать имя по буквам и повторяешь номер." },
  },
  "team-meeting": {
    en: { title: "The team meeting", scene: "Who takes what, by when, a polite objection and the minutes, at the pace of people who know each other." },
    de: { title: "Die Teamsitzung", scene: "Wer was übernimmt, bis wann, ein höflicher Einwand und das Protokoll, im Tempo von Leuten, die sich kennen." },
    gsw: { title: "D Teamsitzig", scene: "Wer was übernimmt, bis wänn, en höflichen Iiwand und s Protokoll, im Tempo vo Lüüt, wo sich kenned." },
    fr: { title: "La séance d’équipe", scene: "Qui prend quoi, pour quand, une objection polie et le procès-verbal, au rythme de gens qui se connaissent." },
    it: { title: "La riunione di squadra", scene: "Chi prende che cosa, entro quando, un’obiezione cortese e il verbale, al ritmo di persone che si conoscono." },
    rm: { title: "La sesida dal team", scene: "Tgi che surpiglia tge, enfin cura, ina objecziun curtaschaivla ed il protocol, en il tempo da persunas che sa enconuschan." },
    ru: { title: "Совещание команды", scene: "Кто что берёт, к какому сроку, вежливое возражение и протокол, в темпе людей, которые знают друг друга." },
  },
  "review-talk": {
    en: { title: "The yearly review", scene: "What goes well, what is still hard, a language course, a project of your own, and the question about your pay." },
    de: { title: "Das Jahresgespräch", scene: "Was gut läuft, was noch schwerfällt, ein Sprachkurs, ein eigenes Projekt und die Frage nach dem Lohn." },
    gsw: { title: "S Jahresgspröch", scene: "Was guet lauft, was no schwärfallt, en Sprachkurs, es eigets Projekt und d Fraag nach em Lohn." },
    fr: { title: "L’entretien annuel", scene: "Ce qui va bien, ce qui reste difficile, un cours de langue, un projet à toi et la question du salaire." },
    it: { title: "Il colloquio annuale", scene: "Che cosa va bene, che cosa è ancora difficile, un corso di lingua, un progetto tuo e la domanda sullo stipendio." },
    rm: { title: "Il discurs annual", scene: "Tge che va bain, tge ch’è anc grev, in curs da lingua, in agen project e la dumonda davart il salari." },
    ru: { title: "Ежегодная беседа", scene: "Что получается, что ещё трудно, языковой курс, свой проект и вопрос о зарплате." },
  },
};
