import type { DomainWords, SceneWords } from "../pack.ts";

/**
 * WHAT THE INTERFACE CALLS THE SWISS ITALIAN SCENES AND DOMAINS, where the
 * shared dictionary entry for the same id was written for Zurich (`course/
 * words.ts` reads these over it). Walked on 2026-12-16 on `/it`: «Sul tram»
 * opened with Zurich's tram (the course's scene is a train ticket to
 * Locarno), the kindergarten promised a canton of Zurich vote on dialect,
 * and every everyday scene sat under «La vita quotidiana a Zurigo».
 *
 * Each description says only what the scene's own lines contain; nothing
 * here is a claim about Ticino that a line does not show. Interface copy,
 * informal, in the seven interface languages; nobody has read the
 * translations yet.
 */
type Words = Readonly<Record<string, SceneWords>>;
type Domain = Readonly<Record<string, DomainWords>>;

export const IT_CH_DOMAIN_WORDS: Readonly<Record<string, Domain>> = {
  everyday: {
    en: { title: "Everyday in Ticino", lead: "The bakery, the supermarket, the train, the doctor's, the neighbours: situations almost everybody is in every week, in Italian as it is spoken in Ticino." },
    de: { title: "Alltag im Tessin", lead: "Bäckerei, Supermarkt, Zug, Arztpraxis, Nachbarn: Situationen, in denen fast alle jede Woche sind, auf Italienisch, wie man es im Tessin spricht." },
    gsw: { title: "Alltag im Tessin", lead: "Beck, Supermärt, Zug, Praxis, Nachbere: Situatione, wo fascht alli jedi Wuche drin sind, uf Italiänisch, wie mer s im Tessin redt." },
    fr: { title: "Le quotidien au Tessin", lead: "La boulangerie, le supermarché, le train, le cabinet médical, les voisins : les situations que presque tout le monde vit chaque semaine, en italien tel qu’on le parle au Tessin." },
    it: { title: "La vita quotidiana in Ticino", lead: "La panetteria, il supermercato, il treno, lo studio medico, i vicini: situazioni in cui quasi tutti si trovano ogni settimana, in italiano come si parla in Ticino." },
    rm: { title: "Il mintgadi en il Tessin", lead: "La pasternaria, il supermarcà, il tren, il medi, ils vischins: situaziuns en las qualas bunamain mintgin è mintga emna, en talian sco ch’ins al discurra en il Tessin." },
    ru: { title: "Повседневная жизнь в Тичино", lead: "Булочная, супермаркет, поезд, врач, соседи: ситуации, в которых почти все бывают каждую неделю, на итальянском, каким он звучит в Тичино." },
  },
  employers: {
    en: { title: "At work", lead: "The first day, the coffee break, the office phone and the meeting: Italian at work in Ticino." },
    de: { title: "Bei der Arbeit", lead: "Der erste Tag, die Kaffeepause, das Bürotelefon und die Sitzung: Italienisch bei der Arbeit im Tessin." },
    gsw: { title: "Bi de Arbet", lead: "De erscht Tag, d Kafipause, s Bürotelefon und d Sitzig: Italiänisch bi de Arbet im Tessin." },
    fr: { title: "Au travail", lead: "Le premier jour, la pause café, le téléphone du bureau et la séance : l’italien au travail au Tessin." },
    it: { title: "Al lavoro", lead: "Il primo giorno, la pausa caffè, il telefono dell’ufficio e la riunione: l’italiano al lavoro in Ticino." },
    rm: { title: "A la lavur", lead: "L’emprim di, la pausa da café, il telefon da biro e la sesida: talian a la lavur en il Tessin." },
    ru: { title: "На работе", lead: "Первый день, перерыв на кофе, телефон в офисе и совещание: итальянский на работе в Тичино." },
  },
  schools: {
    en: { title: "School", lead: "Parents meet the school in a talk with the teacher and on the phone: how the child is getting on, what to bring, and calling in a sick child." },
    de: { title: "Schule", lead: "Eltern treffen die Schule im Gespräch mit der Lehrerin und am Telefon: wie es dem Kind geht, was mitkommen muss, und ein krankes Kind abmelden." },
    gsw: { title: "Schuel", lead: "Eltere träffed d Schuel im Gspröch mit de Lehrerin und am Telefon: wie s em Chind gaht, was mues mitcho, und es chrank Chind abmälde." },
    fr: { title: "L’école", lead: "Les parents rencontrent l’école lors d’un entretien avec l’enseignante et au téléphone : comment va l’enfant, ce qu’il faut apporter, et annoncer un enfant malade." },
    it: { title: "La scuola", lead: "I genitori incontrano la scuola in un colloquio con la docente e al telefono: come va a scuola tuo figlio o tua figlia, che cosa portare e come annunciare un’assenza per malattia." },
    rm: { title: "La scola", lead: "Ils geniturs entaupan la scola en in discurs cun la scolasta ed al telefon: co ch’igl va a l’uffant, tge ch’igl ha da manar e co annunziar in uffant malsaun." },
    ru: { title: "Школа", lead: "Родители встречаются со школой в разговоре с учительницей и по телефону: как дела у ребёнка, что принести и как сообщить, что ребёнок заболел." },
  },
};

export const IT_CH_SCENE_WORDS: Readonly<Record<string, Words>> = {
  // Lines 0–3: a wholemeal loaf, large or small, and what comes after.
  bakery: {
    en: { title: "At the bakery", scene: "The shortest sentences in town: which bread, large or small, anything else, and the price." },
    de: { title: "In der Bäckerei", scene: "Die kürzesten Sätze der Stadt: welches Brot, gross oder klein, sonst noch etwas, und der Preis." },
    gsw: { title: "Im Beck", scene: "Di churzschte Sätz vo de Stadt: weles Brot, gross oder chli, susch no öppis, und de Priis." },
    fr: { title: "À la boulangerie", scene: "Les phrases les plus courtes de la ville : quel pain, grand ou petit, autre chose, et le prix." },
    it: { title: "In panetteria", scene: "Le frasi più brevi della città: quale pane, grande o piccolo, altro, e il prezzo." },
    rm: { title: "En la pasternaria", scene: "Las frasas las pli curtas da la citad: tge paun, grond u pitschen, anc insatge ed il pretsch." },
    ru: { title: "В булочной", scene: "Самые короткие фразы в городе: какой хлеб, большой или маленький, что-нибудь ещё и цена." },
  },
  // Lines 0–15: a ticket to Locarno, one way or return, the half-fare card, platform two, the change, a delay.
  tram: {
    en: { title: "At the station", scene: "A ticket to Locarno: one way or return, the half-fare card, the platform, the change and an announcement that a train is late." },
    de: { title: "Am Bahnhof", scene: "Ein Billett nach Locarno: einfach oder retour, das Halbtax, das Gleis, das Umsteigen und eine Durchsage, dass ein Zug Verspätung hat." },
    gsw: { title: "Am Bahnhof", scene: "Es Billett uf Locarno: eifach oder retour, s Halbtax, s Gleis, s Umstiige und e Durchsag, dass en Zug Verspötig hät." },
    fr: { title: "À la gare", scene: "Un billet pour Locarno : aller simple ou aller-retour, le demi-tarif, le quai, le changement et une annonce qu’un train a du retard." },
    it: { title: "Alla stazione", scene: "Un biglietto per Locarno: solo andata o andata e ritorno, il metà prezzo, il binario, il cambio e un annuncio di ritardo." },
    rm: { title: "A la staziun", scene: "In bigliet per Locarno: simpel u ir e turnar, il mez pretsch, il binari, il midar tren ed in annunzi ch’in tren ha retard." },
    ru: { title: "На вокзале", scene: "Билет до Локарно: в один конец или туда и обратно, карта на полцены, платформа, пересадка и объявление об опоздании поезда." },
  },
  // Lines 0–14: the new tenant on the third floor, the neighbour opposite, the laundry day, the rubbish, a parcel, a party.
  neighbours: {
    en: { title: "In the stairwell", scene: "The new tenant on the third floor, the neighbour opposite, whose day the laundry room is, where the rubbish goes, a parcel taken in and a party on Saturday." },
    de: { title: "Im Treppenhaus", scene: "Neu im dritten Stock, die Nachbarin gegenüber, wer wann waschen darf, wohin der Abfall kommt, ein angenommenes Paket und ein Fest am Samstag." },
    gsw: { title: "Im Stägehuus", scene: "Nöi im dritte Stock, d Nachberin vis-à-vis, wer wänn wäsche dörf, wohäre de Güsel chunnt, es aagnoos Päckli und es Fäscht am Samschtig." },
    fr: { title: "Dans la cage d’escalier", scene: "Nouveaux au troisième, la voisine d’en face, à qui c’est le jour de lessive, où vont les déchets, un colis réceptionné et une fête samedi." },
    it: { title: "Sulle scale", scene: "Nuovi inquilini al terzo piano, la vicina di fronte, a chi tocca la lavanderia, dove va la spazzatura, un pacco ritirato e una festa sabato." },
    rm: { title: "En la stgala", scene: "Novs en il terz plaun, la vischina visavi, tgi che dastga lavar cura, nua che il rument va, in pachet retschavì ed ina festa la sonda." },
    ru: { title: "В подъезде", scene: "Новые жильцы на третьем этаже, соседка напротив, чей день в прачечной, куда выносить мусор, принятая посылка и вечеринка в субботу." },
  },
  // Lines 0–14: a welcome, «tu» because everybody uses it, the desk, the badge, flexible hours, the canteen.
  "at-work": {
    en: { title: "At work", scene: "The first day: a welcome, «tu» because everybody uses it, the desk, the badge, the hours and lunch together in the canteen." },
    de: { title: "Bei der Arbeit", scene: "Der erste Tag: ein Willkommen, «tu», weil es alle so machen, der Arbeitsplatz, der Badge, die Arbeitszeiten und das gemeinsame Mittagessen in der Kantine." },
    gsw: { title: "Bi de Arbet", scene: "De erscht Tag: es Willkomme, «tu», wil s alli so mached, de Arbetsplatz, de Badge, d Arbetsziite und s gmeinsam Zmittag i de Kantine." },
    fr: { title: "Au travail", scene: "Le premier jour : un accueil, le « tu » parce que tout le monde le fait, la place de travail, le badge, les horaires et le repas de midi ensemble à la cantine." },
    it: { title: "Al lavoro", scene: "Il primo giorno: un benvenuto, il «tu» perché lo usano tutti, la scrivania, il badge, gli orari e il pranzo insieme in mensa." },
    rm: { title: "A la lavur", scene: "L’emprim di: in bainvegni, il «tu», perquai che tuts al fan, la plazza da lavur, il badge, las uras da lavur ed il gentar ensemen en la cantina." },
    ru: { title: "На работе", scene: "Первый день: приветствие, «tu», потому что так говорят все, рабочее место, пропуск, часы работы и общий обед в столовой." },
  },
  // Lines 0–15: how Lina is getting on, friends, Italian, the mark, the red folder, the outing on Thursday.
  "school-parents": {
    en: { title: "Talking to the teacher", scene: "How your child is getting on in class, friends, a mark, the homework folder, messages by email and what to bring for the outing." },
    de: { title: "Gespräch mit der Lehrerin", scene: "Wie es deinem Kind in der Klasse geht, Freundschaften, eine Note, die Hausaufgabenmappe, Mitteilungen per E-Mail und was für den Ausflug mitkommen muss." },
    gsw: { title: "Gspröch mit de Lehrerin", scene: "Wie s dim Chind i de Klass gaht, Fründschafte, e Note, s Huusufgabemäppli, Mitteilige per Mail und was für de Uusflug mues mitcho." },
    fr: { title: "Entretien avec l’enseignante", scene: "Comment ton enfant s’en sort en classe, les amitiés, une note, la fourre des devoirs, les messages par e-mail et ce qu’il faut pour l’excursion." },
    it: { title: "Colloquio con la docente", scene: "Come va in classe tuo figlio o tua figlia, le amicizie, una nota, la cartella dei compiti, i messaggi per e-mail e che cosa serve per la gita." },
    rm: { title: "Discurs cun la scolasta", scene: "Co ch’igl va a tes uffant en la classa, las amicizias, ina nota, la mappa da pensums, las communicaziuns per e-mail e tge ch’i drova per l’excursiun." },
    ru: { title: "Разговор с учительницей", scene: "Как твоему ребёнку в классе, друзья, оценка, папка с домашним заданием, сообщения по электронной почте и что нужно для экскурсии." },
  },
  // Lines 0–16: three items, the client in Lugano, a question first, a deadline moved to Wednesday, the minutes.
  "team-meeting": {
    en: { title: "The team meeting", scene: "Three items on the agenda, who takes what and by when, a polite objection, a deadline moved and the minutes." },
    de: { title: "Die Teamsitzung", scene: "Drei Traktanden, wer was übernimmt und bis wann, ein höflicher Einwand, eine verschobene Frist und das Protokoll." },
    gsw: { title: "D Teamsitzig", scene: "Drü Traktande, wer was übernimmt und bis wänn, en höflichen Iiwand, e verschobni Frischt und s Protokoll." },
    fr: { title: "La séance d’équipe", scene: "Trois points à l’ordre du jour, qui prend quoi et pour quand, une objection polie, un délai repoussé et le procès-verbal." },
    it: { title: "La riunione di squadra", scene: "Tre trattande, chi prende che cosa ed entro quando, un’obiezione cortese, una scadenza spostata e il verbale." },
    rm: { title: "La sesida dal team", scene: "Trais tractandas, tgi che surpiglia tge ed enfin cura, ina objecziun curtaschaivla, in termin spustà ed il protocol." },
    ru: { title: "Совещание команды", scene: "Три пункта повестки, кто что берёт и к какому сроку, вежливое возражение, перенесённый срок и протокол." },
  },
};
