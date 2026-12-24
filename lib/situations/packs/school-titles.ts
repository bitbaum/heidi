import type { DomainWords, SceneWords } from "../pack.ts";

/**
 * What the interface calls the school scenes in a course that is not a dialect
 * course (`care-titles.ts` says why these are written apart): the same moments
 * under the Zurich course's ids. The words say only what the lines hold.
 */
export const SCHOOL_DOMAIN_WORDS: Readonly<Record<string, DomainWords>> = {
  en: { title: "Family and school", lead: "Pick-up, the parents' evening, the playground and calling in a sick child: what the school says to parents, and what you say back." },
  de: { title: "Familie und Schule", lead: "Das Abholen, der Elternabend, der Spielplatz und ein krankes Kind abmelden: was die Schule den Eltern sagt und was du antwortest." },
  gsw: { title: "Familie und Schuel", lead: "S Abhole, de Elterenabig, de Spielplatz und es chranks Chind abmälde: was d Schuel de Eltere seit und was du antwortisch." },
  fr: { title: "La famille et l’école", lead: "La sortie, la réunion de parents, la place de jeux et annoncer un enfant malade : ce que l’école dit aux parents, et ce que tu réponds." },
  it: { title: "La famiglia e la scuola", lead: "L’uscita, la serata dei genitori, il parco giochi e annunciare un’assenza per malattia: che cosa dice la scuola ai genitori, e che cosa rispondi." },
  rm: { title: "La famiglia e la scola", lead: "Ir per l’uffant, la saira da geniturs, la plazza da gieu ed annunziar in uffant malsaun: tge che la scola di als geniturs e tge che ti respundas." },
  ru: { title: "Семья и школа", lead: "Забрать ребёнка, родительское собрание, детская площадка и звонок о болезни: что школа говорит родителям и что ты отвечаешь." },
};

export const SCHOOL_SCENE_WORDS: Readonly<Record<string, Readonly<Record<string, SceneWords>>>> = {
  "kindergarten-pickup": {
    en: { title: "Picking up from kindergarten", scene: "How the day was, the tears in the morning, a wet jacket, and who comes tomorrow." },
    de: { title: "Abholen im Kindergarten", scene: "Wie der Tag war, die Tränen am Morgen, eine nasse Jacke und wer morgen kommt." },
    gsw: { title: "Abhole im Chindergarte", scene: "Wie de Tag gsi isch, d Träne am Morge, e nassi Jagge und wer morn chunt." },
    fr: { title: "À la sortie de l’école enfantine", scene: "Comment s’est passée la journée, les larmes du matin, une veste mouillée et qui vient demain." },
    it: { title: "All’uscita della scuola dell’infanzia", scene: "Com’è andata la giornata, le lacrime del mattino, una giacca bagnata e chi viene domani." },
    rm: { title: "Ir per l’uffant en scolina", scene: "Co ch’il di è stà, las larmas da la damaun, ina giacca bletscha e tgi che vegn damaun." },
    ru: { title: "Забрать из детского сада", scene: "Как прошёл день, утренние слёзы, мокрая куртка и кто придёт завтра." },
  },
  "sick-call": {
    en: { title: "Calling in a sick child", scene: "What is wrong, how many days, the homework, and a maths test on Friday." },
    de: { title: "Das Kind krank melden", scene: "Was es hat, wie viele Tage, die Hausaufgaben und ein Rechentest am Freitag." },
    gsw: { title: "S Chind chrank mälde", scene: "Was es hät, wie vil Täg, d Huusufgabe und en Rächnigstescht am Friitig." },
    fr: { title: "Annoncer un enfant malade", scene: "Ce qui ne va pas, combien de jours, les devoirs et un petit test de calcul vendredi." },
    it: { title: "Annunciare un’assenza per malattia", scene: "Che cosa succede, quanti giorni, i compiti e un piccolo test di matematica venerdì." },
    rm: { title: "Annunziar in uffant malsaun", scene: "Tge ch’el ha, quants dis, ils pensums ed in pitschen test da quint il venderdi." },
    ru: { title: "Сообщить о болезни ребёнка", scene: "Что случилось, на сколько дней, домашнее задание и небольшая контрольная по математике в пятницу." },
  },
  "parents-evening": {
    en: { title: "At the parents’ evening", scene: "The class camp and what it costs, homework, and a word alone with the teacher." },
    de: { title: "Am Elternabend", scene: "Das Klassenlager und was es kostet, die Hausaufgaben und ein Gespräch unter vier Augen." },
    gsw: { title: "Am Elterenabig", scene: "S Klasselager und was es choschtet, d Huusufgabe und es Gspröch under vier Auge." },
    fr: { title: "À la réunion de parents", scene: "Le camp de classe et son prix, les devoirs, et un moment en privé avec l’enseignante." },
    it: { title: "Alla serata dei genitori", scene: "Il campo di classe e quanto costa, i compiti e un colloquio a quattr’occhi con la docente." },
    rm: { title: "A la saira da geniturs", scene: "Il champ da classa e tge ch’el custa, ils pensums ed in discurs en privat cun la scolasta." },
    ru: { title: "На родительском собрании", scene: "Лагерь с классом и сколько он стоит, домашние задания и разговор с учительницей наедине." },
  },
  playground: {
    en: { title: "At the playground", scene: "Whose child is whose, the way to kindergarten together, and a birthday on Saturday." },
    de: { title: "Auf dem Spielplatz", scene: "Welches Kind zu wem gehört, der gemeinsame Weg in den Kindergarten und ein Geburtstag am Samstag." },
    gsw: { title: "Uf em Spielplatz", scene: "Weles Chind zu wem ghört, de gmeinsam Wäg in Chindergarte und en Geburtstag am Samschtig." },
    fr: { title: "À la place de jeux", scene: "Quel enfant est à qui, le chemin de l’école ensemble et un anniversaire samedi." },
    it: { title: "Al parco giochi", scene: "Di chi è ogni bambino, la strada per la scuola insieme e un compleanno sabato." },
    rm: { title: "Sin la plazza da gieu", scene: "Tge uffant ch’è da tgi, la via a scolina ensemen ed in anniversari la sonda." },
    ru: { title: "На детской площадке", scene: "Чей это ребёнок, дорога в детский сад вместе и день рождения в субботу." },
  },
};
