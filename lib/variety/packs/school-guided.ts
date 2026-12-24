import type { LessonFocus } from "../../domain/paths/path.ts";
import type { Texts } from "../../i18n/hand-written.ts";

/**
 * The school lessons, for every course that has these four scenes
 * (`situations/packs/school-titles.ts`), written once. Each course lists them
 * on the family path it already had, so there is no second path for parents.
 */
export const SCHOOL_LESSON_IDS = ["kindergarten-pickup", "playground", "parents-evening", "sick-call"] as const;

type Lesson = { focus: LessonFocus; after?: string; why?: Texts } & Texts;

export const SCHOOL_LESSONS: Readonly<Record<(typeof SCHOOL_LESSON_IDS)[number], Lesson>> = {
  "kindergarten-pickup": {
    focus: "understand",
    de: "Verstehe beim Abholen, wie der Tag war, und sag, wer dein Kind morgen holt.",
    en: "Understand at pick-up how the day was, and say who is fetching your child tomorrow.",
    fr: "Comprends à la sortie comment s’est passée la journée, et dis qui vient chercher ton enfant demain.",
    it: "Capisci all’uscita com’è andata la giornata e di’ chi viene domani.",
    rm: "Chapescha, cura che ti vas per tes uffant, co ch’il di è stà, e di tgi che vegn damaun.",
    ru: "Пойми, как прошёл день, и скажи, кто завтра заберёт ребёнка.",
  },
  playground: {
    focus: "respond",
    de: "Lern auf dem Spielplatz andere Eltern kennen und mach etwas mit ihnen ab.",
    en: "Get to know other parents at the playground and arrange something with them.",
    fr: "Fais connaissance avec d’autres parents à la place de jeux et conviens de quelque chose avec eux.",
    it: "Conosci altri genitori al parco giochi e mettiti d’accordo con loro.",
    rm: "Emprenda d’enconuscher auters geniturs sin la plazza da gieu e fixescha insatge cun els.",
    ru: "Познакомься с другими родителями на площадке и договорись с ними о чём-нибудь.",
    after: "kindergarten-pickup",
    why: {
      de: "Mit der Lehrperson sprichst du über den Tag; mit anderen Eltern bist du per Du, und es geht schneller.",
      en: "With the teacher you talk about the day and your child; with other parents it is informal and faster.",
      fr: "Avec l’enseignante, tu parles de la journée et de ton enfant ; entre parents, on se tutoie et ça va plus vite.",
      it: "Con la docente parli della giornata; tra genitori ci si dà del tu e si va più in fretta.",
      rm: "Cun la persuna d’instrucziun discurras ti dal di e da tes uffant; tranter geniturs din ins «ti» ed i va pli svelt.",
      ru: "С учительницей ты говоришь о дне и о ребёнке; с другими родителями — на «ты» и быстрее.",
    },
  },
  "parents-evening": {
    focus: "understand",
    de: "Verstehe am Elternabend, was wann ist und was es kostet, und bitte um ein Gespräch.",
    en: "Understand at the parents’ evening what happens when and what it costs, and ask for a talk.",
    fr: "Comprends à la réunion de parents ce qui se passe quand et combien ça coûte, et demande un entretien.",
    it: "Capisci alla serata dei genitori che cosa succede quando e quanto costa, e chiedi un colloquio.",
    rm: "Chapescha a la saira da geniturs tge che capita cura e tge ch’i custa, e dumonda per in discurs.",
    ru: "Пойми на собрании, что когда будет и сколько стоит, и попроси о разговоре.",
    after: "kindergarten-pickup",
    why: {
      de: "An der Tür spricht die Lehrperson nur mit dir; am Elternabend spricht sie zu allen, und du fragst nach.",
      en: "At the door the teacher talks only to you; at the parents’ evening to everybody, and you ask again.",
      fr: "À la porte, l’enseignante ne parle qu’à toi ; à la réunion, elle parle à tout le monde, et tu redemandes.",
      it: "Alla porta la docente parla soltanto con te; alla serata parla a tutti, e tu chiedi di ripetere.",
      rm: "A la porta discurra la persuna d’instrucziun mo cun tai; a la saira cun tuts, e ti dumondas anc ina giada.",
      ru: "У двери учительница говорит только с тобой; на собрании — со всеми, и ты переспрашиваешь.",
    },
  },
  "sick-call": {
    focus: "respond",
    de: "Melde dein Kind am Telefon krank und frag nach den Hausaufgaben.",
    en: "Report your child sick on the phone and ask about the homework.",
    fr: "Annonce au téléphone que ton enfant est malade et demande les devoirs.",
    it: "Annuncia al telefono un’assenza per malattia e chiedi dei compiti.",
    rm: "Annunzia al telefon che tes uffant è malsaun e dumonda suenter ils pensums.",
    ru: "Сообщи по телефону, что ребёнок заболел, и спроси о домашнем задании.",
    after: "kindergarten-pickup",
    why: {
      de: "Beim Abholen hörst du zu; am Telefon sprichst du selbst mit der Schule.",
      en: "At pick-up you listen; on the phone you speak to the school yourself.",
      fr: "À la sortie de l’école, tu écoutes ; au téléphone, tu parles toi-même à l’école.",
      it: "All’uscita ascolti; al telefono parli tu con la scuola.",
      rm: "Cura che ti vas per l’uffant taidlas ti; al telefon discurras ti sez cun la scola.",
      ru: "Когда забираешь ребёнка, ты слушаешь; по телефону говоришь со школой уже ты.",
    },
  },
};

export const SCHOOL_ROLE_PLAYS: Readonly<Record<(typeof SCHOOL_LESSON_IDS)[number], Texts>> = {
  "kindergarten-pickup": {
    de: "Du holst dein Kind im Kindergarten ab. Dein Gegenüber erzählt vom Tag und bittet dich, morgen etwas mitzubringen. Sag, wer dein Kind morgen holt. Tauscht danach die Rollen.",
    en: "You pick your child up from kindergarten. Your partner tells you about the day and asks you to bring something tomorrow. Say who is fetching your child tomorrow. Then swap roles.",
    fr: "Tu viens chercher ton enfant à l’école enfantine. L’autre personne raconte la journée et te demande d’apporter quelque chose demain. Dis qui vient chercher ton enfant demain. Ensuite, échangez les rôles.",
    it: "Vai a prendere tuo figlio o tua figlia alla scuola dell’infanzia. L’altra persona racconta la giornata e ti chiede di portare qualcosa domani. Di’ chi viene domani. Poi scambiatevi i ruoli.",
    rm: "Ti vas per tes uffant en scolina. L’autra persuna raquinta dal di e ta supplitgescha da purtar insatge damaun. Di tgi che vegn damaun. Lura barattai las rollas.",
    ru: "Ты забираешь ребёнка из детского сада. Собеседник рассказывает, как прошёл день, и просит завтра кое-что принести. Скажи, кто заберёт ребёнка завтра. Потом поменяйтесь ролями.",
  },
  playground: {
    de: "Ihr trefft euch zum ersten Mal auf dem Spielplatz. Fragt, welches Kind zu wem gehört und wie alt es ist, und macht einen gemeinsamen Weg in den Kindergarten ab. Tauscht danach die Rollen.",
    en: "You meet at the playground for the first time. Ask which child is whose and how old they are, and arrange to walk to kindergarten together. Then swap roles.",
    fr: "Vous vous rencontrez pour la première fois à la place de jeux. Demandez quel enfant est à qui et quel âge il a, et organisez-vous pour le chemin de l’école. Ensuite, échangez les rôles.",
    it: "Vi incontrate per la prima volta al parco giochi. Chiedete di chi è ogni bambino e quanti anni ha, e organizzatevi per fare insieme la strada. Poi scambiatevi i ruoli.",
    rm: "Vus As entupais per l’emprima giada sin la plazza da gieu. Dumandai tge uffant ch’è da tgi e quant vegl ch’el è, ed organisai la via a scolina ensemen. Lura barattai las rollas.",
    ru: "Вы впервые встречаетесь на детской площадке. Узнайте, где чей ребёнок и сколько ему лет, и договоритесь вместе ходить в детский сад. Потом поменяйтесь ролями.",
  },
  "parents-evening": {
    de: "Am Elternabend erzählt dein Gegenüber vom Klassenlager. Frag, was es kostet und was dein Kind mitnehmen muss, und bitte um ein Gespräch zu zweit. Tauscht danach die Rollen.",
    en: "At the parents’ evening your partner talks about the class camp. Ask what it costs and what your child needs to bring, and ask for a talk in private. Then swap roles.",
    fr: "À la réunion de parents, l’autre personne parle du camp de classe. Demande combien il coûte et ce que ton enfant doit prendre, et demande un entretien en privé. Ensuite, échangez les rôles.",
    it: "Alla serata dei genitori l’altra persona parla del campo di classe. Chiedi quanto costa e che cosa bisogna portare, e chiedi un colloquio a quattr’occhi. Poi scambiatevi i ruoli.",
    rm: "A la saira da geniturs raquinta l’autra persuna dal champ da classa. Dumonda tge ch’el custa e tge che tes uffant sto prender cun sai, e dumonda per in discurs en privat. Lura barattai las rollas.",
    ru: "На родительском собрании собеседник рассказывает о поездке класса. Спроси, сколько она стоит и что ребёнку взять с собой, и попроси о разговоре наедине. Потом поменяйтесь ролями.",
  },
  "sick-call": {
    de: "Ruf in der Schule an und melde dein Kind krank. Dein Gegenüber fragt, was es hat, und sagt, was es verpasst. Tauscht danach die Rollen.",
    en: "Call the school and report your child sick. Your partner asks what's wrong and says what they'll miss. Then swap roles.",
    fr: "Appelle l’école et annonce que ton enfant est malade. L’autre personne demande ce qui ne va pas et dit ce que l’enfant va manquer. Ensuite, échangez les rôles.",
    it: "Chiama la scuola e annuncia l’assenza per malattia. L’altra persona chiede che cosa succede e dice che cosa si perde in classe. Poi scambiatevi i ruoli.",
    rm: "Telefona a la scola ed annunzia che tes uffant è malsaun. L’autra persuna dumonda tge ch’el ha e di tge ch’el manchenta. Lura barattai las rollas.",
    ru: "Позвони в школу и скажи, что ребёнок болеет. Собеседник спрашивает, что с ним, и говорит, что он пропустит. Потом поменяйтесь ролями.",
  },
};
