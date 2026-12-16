import type { DomainWords, SceneWords } from "../pack.ts";

/**
 * WHAT THE INTERFACE CALLS THE SWISS FRENCH SCENES AND DOMAINS, where the
 * shared dictionary entry for the same id was written for Zurich (`course/
 * words.ts` reads these over it). Walked on 2026-12-16 on `/fr`: the course's
 * «Au travail» opened with «La séance se tient en bon allemand ou en
 * anglais», the bakery promised «Gipfeli, Weggli, Zopf», the restaurant
 * «Zäme oder separat», and every everyday scene sat under «Le quotidien à
 * Zurich».
 *
 * Each description says only what the scene's own lines contain (the line
 * numbers are in the comments); nothing here is a claim about Romandie that
 * a line does not show. Interface copy, informal, in the seven interface
 * languages; nobody has read the translations yet.
 */
type Words = Readonly<Record<string, SceneWords>>;
type Domain = Readonly<Record<string, DomainWords>>;

export const FR_CH_DOMAIN_WORDS: Readonly<Record<string, Domain>> = {
  everyday: {
    en: { title: "Everyday in Romandie", lead: "The bakery, the shop, the bus, the stairwell, the doctor's: situations almost everybody is in every week, in French as it is spoken in Romandie." },
    de: { title: "Alltag in der Romandie", lead: "Bäckerei, Laden, Bus, Treppenhaus, Arztpraxis: Situationen, in denen fast alle jede Woche sind, auf Französisch, wie man es in der Romandie spricht." },
    gsw: { title: "Alltag i de Romandie", lead: "Beck, Lade, Bus, Stägehuus, Praxis: Situatione, wo fascht alli jedi Wuche drin sind, uf Französisch, wie mer s i de Romandie redt." },
    fr: { title: "Le quotidien en Suisse romande", lead: "La boulangerie, le magasin, le bus, la cage d’escalier, le cabinet médical : les situations que presque tout le monde vit chaque semaine, en français tel qu’on le parle en Suisse romande." },
    it: { title: "La vita quotidiana in Romandia", lead: "La panetteria, il negozio, il bus, le scale, lo studio medico: situazioni in cui quasi tutti si trovano ogni settimana, in francese come si parla in Romandia." },
    rm: { title: "Il mintgadi en la Romandia", lead: "La pasternaria, la butia, il bus, la stgala, il medi: situaziuns en las qualas bunamain mintgin è mintga emna, en franzos sco ch’ins al discurra en la Romandia." },
    ru: { title: "Повседневная жизнь в Романдии", lead: "Булочная, магазин, автобус, подъезд, врач: ситуации, в которых почти все бывают каждую неделю, на французском, каким он звучит в Романдии." },
  },
  employers: {
    en: { title: "At work", lead: "The first day, the coffee break, the office phone and the meeting: French at work in Romandie." },
    de: { title: "Bei der Arbeit", lead: "Der erste Tag, die Kaffeepause, das Bürotelefon und die Sitzung: Französisch bei der Arbeit in der Romandie." },
    gsw: { title: "Bi de Arbet", lead: "De erscht Tag, d Kafipause, s Bürotelefon und d Sitzig: Französisch bi de Arbet i de Romandie." },
    fr: { title: "Au travail", lead: "Le premier jour, la pause café, le téléphone du bureau et la séance : le français au travail en Suisse romande." },
    it: { title: "Al lavoro", lead: "Il primo giorno, la pausa caffè, il telefono dell’ufficio e la riunione: il francese al lavoro in Romandia." },
    rm: { title: "A la lavur", lead: "L’emprim di, la pausa da café, il telefon da biro e la sesida: franzos a la lavur en la Romandia." },
    ru: { title: "На работе", lead: "Первый день, перерыв на кофе, телефон в офисе и совещание: французский на работе в Романдии." },
  },
  schools: {
    en: { title: "School", lead: "Parents meet the school at pick-up and on the phone: what the teacher says, what to bring, and calling in a sick child." },
    de: { title: "Schule", lead: "Eltern treffen die Schule beim Abholen und am Telefon: was die Lehrerin sagt, was mitkommen muss, und ein krankes Kind abmelden." },
    gsw: { title: "Schuel", lead: "Eltere träffed d Schuel bim Abhole und am Telefon: was d Lehrerin seit, was mues mitcho, und es chrank Chind abmälde." },
    fr: { title: "L’école", lead: "Les parents rencontrent l’école à la sortie et au téléphone : ce que dit l’enseignante, ce qu’il faut apporter, et annoncer un enfant malade." },
    it: { title: "La scuola", lead: "I genitori incontrano la scuola all’uscita e al telefono: che cosa dice la docente, che cosa portare e come annunciare un’assenza per malattia." },
    rm: { title: "La scola", lead: "Ils geniturs entaupan la scola cura ch’els van per l’uffant ed al telefon: tge che la scolasta di, tge ch’igl ha da manar e co annunziar in uffant malsaun." },
    ru: { title: "Школа", lead: "Родители встречаются со школой, когда забирают ребёнка, и по телефону: что говорит учительница, что принести и как сообщить, что ребёнок заболел." },
  },
};

export const FR_CH_SCENE_WORDS: Readonly<Record<string, Words>> = {
  // Lines 0–8 and the bag at 3: what you would like, cutting the bread, a cornet, the price «sept francs septante».
  bakery: {
    en: { title: "At the bakery", scene: "The shortest sentences in town, and the queue hears each one: what you would like, whether to cut the bread, a cornet, and a price in septante." },
    de: { title: "In der Bäckerei", scene: "Die kürzesten Sätze der Stadt, und die Schlange hört jeden: was du möchtest, ob das Brot geschnitten werden soll, ein cornet und ein Preis mit septante." },
    gsw: { title: "Im Beck", scene: "Di churzschte Sätz vo de Stadt, und d Schlange ghört jede: was du wotsch, öb s Brot gschnitte wärde söll, en cornet und en Priis mit septante." },
    fr: { title: "À la boulangerie", scene: "Les phrases les plus courtes de la ville, et toute la file les entend : ce que tu veux, si on coupe le pain, un cornet et un prix en septante." },
    it: { title: "In panetteria", scene: "Le frasi più brevi della città, e la coda le sente tutte: che cosa desideri, se tagliare il pane, un cornet e un prezzo con septante." },
    rm: { title: "En la pasternaria", scene: "Las frasas las pli curtas da la citad, e la colonna auda mintgina: tge che ti vuls, sch’il paun duai vegnir taglià, in cornet ed in pretsch cun septante." },
    ru: { title: "В булочной", scene: "Самые короткие фразы в городе, и вся очередь их слышит: что ты хочешь, разрезать ли хлеб, пакет (cornet) и цена с septante." },
  },
  // Lines 0–14: the new people on the third floor, the move, the neighbour below, an apéro on Saturday.
  neighbours: {
    en: { title: "In the stairwell", scene: "The new people on the third floor, the noise of the move, the neighbour below and an invitation to an apéro: first words with the neighbours." },
    de: { title: "Im Treppenhaus", scene: "Die Neuen im dritten Stock, der Lärm vom Umzug, die Nachbarin von unten und eine Einladung zum Apéro: die ersten Worte mit den Nachbarn." },
    gsw: { title: "Im Stägehuus", scene: "Di Neue im dritte Stock, de Lärm vom Zügle, d Nachberin vo une und e Iiladig zum Apéro: di erschte Wort mit de Nachbere." },
    fr: { title: "Dans la cage d’escalier", scene: "Les nouveaux du troisième, le bruit du déménagement, la voisine du dessous et une invitation à l’apéro : les premiers mots avec les voisins." },
    it: { title: "Sulle scale", scene: "I nuovi del terzo piano, il rumore del trasloco, la vicina di sotto e un invito all’aperitivo: le prime parole con i vicini." },
    rm: { title: "En la stgala", scene: "Ils novs dal terz plaun, la canera dal transferiment, la vischina sutvart ed in invit a l’apéro: ils emprims pleds cun ils vischins." },
    ru: { title: "В подъезде", scene: "Новые соседи с третьего этажа, шум переезда, соседка снизу и приглашение на апéро: первые слова с соседями." },
  },
  // Lines 0–9: washing left in the machine, whose day it is, the schedule, «un coup de panosse».
  "laundry-room": {
    en: { title: "In the laundry room", scene: "Washing left in the machine, whose day it is, the schedule on the wall, and a mop for the floor." },
    de: { title: "In der Waschküche", scene: "Wäsche, die noch in der Maschine liegt, wer heute dran ist, der Plan an der Wand und ein Lappen für den Boden." },
    gsw: { title: "I de Waschchuchi", scene: "Wösch, wo no i de Maschine isch, wer hüt dra isch, de Plan a de Wand und en Lumpe für de Bode." },
    fr: { title: "À la buanderie", scene: "Du linge oublié dans la machine, à qui c’est le tour, le plan au mur et un coup de panosse par terre." },
    it: { title: "In lavanderia", scene: "Bucato rimasto nella lavatrice, a chi tocca oggi, il piano appeso al muro e uno straccio per il pavimento." },
    rm: { title: "En la stanza da lavar", scene: "Resti che è anc en la maschina, tgi ch’è oz vi da la rotscha, il plan a la paraid ed in tschop per il plaun." },
    ru: { title: "В прачечной", scene: "Бельё, забытое в машине, чья сегодня очередь, график на стене и тряпка для пола." },
  },
  // Lines 0–15: how many of you, a table by the window, the dish of the day, paying, «trente-quatre francs nonante».
  restaurant: {
    en: { title: "At the restaurant", scene: "How many of you, a table by the window, what you have chosen, the dish of the day, and whether you pay together or separately." },
    de: { title: "Im Restaurant", scene: "Wie viele ihr seid, ein Tisch am Fenster, was ihr gewählt habt, das Tagesmenü und ob ihr zusammen oder getrennt bezahlt." },
    gsw: { title: "Im Restaurant", scene: "Wie vill ihr sind, en Tisch am Fänschter, was ihr gwählt händ, s Tagesmenü und öb ihr zäme oder separat zahled." },
    fr: { title: "Au restaurant", scene: "Combien vous êtes, une table près de la fenêtre, ce que vous avez choisi, le plat du jour, et si vous payez ensemble ou séparément." },
    it: { title: "Al ristorante", scene: "In quanti siete, un tavolo vicino alla finestra, che cosa avete scelto, il piatto del giorno e se pagate insieme o separatamente." },
    rm: { title: "En il restaurant", scene: "Quants che vus essas, ina maisa sper la fanestra, tge che vus avais tschernì, il menu dal di e sche vus pajais ensemen u separadamain." },
    ru: { title: "В ресторане", scene: "Сколько вас, столик у окна, что вы выбрали, блюдо дня и платите ли вы вместе или отдельно." },
  },
  // Lines 0–10: the station, ten minutes on foot, straight on to the lights, left, the cash machine past the pharmacy.
  "asking-the-way": {
    en: { title: "Asking the way", scene: "The question is easy. The answer comes fast, with a hand pointing: straight on to the lights, then left, past the pharmacy, one stop on the metro." },
    de: { title: "Nach dem Weg fragen", scene: "Die Frage ist leicht. Die Antwort kommt schnell, mit einer Hand, die irgendwohin zeigt: geradeaus bis zur Ampel, dann links, nach der Apotheke, eine Station mit der Metro." },
    gsw: { title: "Nach em Wäg frage", scene: "D Frag isch eifach. D Antwort chunnt schnäll, mit ere Hand, wo irgendwohäre zeigt: grad us bis zum Rotliecht, dänn links, nach de Apiteegg, e Station mit de Metro." },
    fr: { title: "Demander son chemin", scene: "La question est facile. La réponse arrive vite, avec une main qui montre : tout droit jusqu’au feu, puis à gauche, après la pharmacie, un arrêt en métro." },
    it: { title: "Chiedere la strada", scene: "La domanda è facile. La risposta arriva veloce, con una mano che indica: dritto fino al semaforo, poi a sinistra, dopo la farmacia, una fermata di metro." },
    rm: { title: "Dumandar la via", scene: "La dumonda è simpla. La resposta vegn svelt, cun in maun che mussa: adina directamain fin tar la cumbra, lura a sanestra, suenter l’apoteca, ina fermada cun il metro." },
    ru: { title: "Спросить дорогу", scene: "Вопрос простой. Ответ звучит быстро, и рука показывает куда-то: прямо до светофора, потом налево, после аптеки, одна остановка на метро." },
  },
  // Lines 0–9: a welcome, «on se tutoie», the documents in a «fourre», the break at ten, lunch together.
  "at-work": {
    en: { title: "At work", scene: "The first day: who is who, «tu» or «vous», where the documents are, the break at ten and lunch with the team." },
    de: { title: "Bei der Arbeit", scene: "Der erste Tag: wer wer ist, «tu» oder «vous», wo die Unterlagen sind, die Pause um zehn und das Mittagessen mit dem Team." },
    gsw: { title: "Bi de Arbet", scene: "De erscht Tag: wer wer isch, «tu» oder «vous», wo d Unterlage sind, d Pause am zäni und s Zmittag mit em Team." },
    fr: { title: "Au travail", scene: "Le premier jour : qui est qui, « tu » ou « vous », où sont les documents, la pause à dix heures et le dîner avec l’équipe." },
    it: { title: "Al lavoro", scene: "Il primo giorno: chi è chi, «tu» o «vous», dove sono i documenti, la pausa alle dieci e il pranzo con la squadra." },
    rm: { title: "A la lavur", scene: "L’emprim di: tgi ch’è tgi, «tu» u «vous», nua ch’ils documents èn, la pausa a las diesch ed il gentar cun il team." },
    ru: { title: "На работе", scene: "Первый день: кто есть кто, «tu» или «vous», где документы, перерыв в десять и обед с командой." },
  },
  // Lines 0–13: Lucas's day, boots for the forest tomorrow, a snack and a water bottle, the paper to sign, the parents' evening.
  "school-parents": {
    en: { title: "At pick-up", scene: "What the teacher tells you at the school door: how the day went, what to bring tomorrow, the paper to sign and when the parents' evening is." },
    de: { title: "Beim Abholen", scene: "Was dir die Lehrerin an der Schultür sagt: wie der Tag war, was morgen mitkommen muss, der Zettel zum Unterschreiben und wann der Elternabend ist." },
    gsw: { title: "Bim Abhole", scene: "Was dir d Lehrerin a de Schueltür seit: wie de Tag gsi isch, was morn mues mitcho, de Zettel zum Unterschriibe und wänn de Elterenabig isch." },
    fr: { title: "À la sortie de l’école", scene: "Ce que l’enseignante te dit à la porte de l’école : comment s’est passée la journée, ce qu’il faut apporter demain, le papier à signer et quand a lieu la réunion de parents." },
    it: { title: "All’uscita da scuola", scene: "Che cosa ti dice la docente alla porta della scuola: com’è andata la giornata, che cosa portare domani, il foglio da firmare e quando c’è la riunione dei genitori." },
    rm: { title: "Cura che ti vas per l’uffant", scene: "Tge che la scolasta ta di a la porta da la scola: co ch’il di è stà, tge ch’igl ha da manar damaun, il fegl da suttascriver e cura che la sairada da geniturs ha lieu." },
    ru: { title: "Когда забираешь ребёнка", scene: "Что учительница говорит тебе у дверей школы: как прошёл день, что принести завтра, бумага на подпись и когда родительское собрание." },
  },
  // Lines 0–15: the agenda, the Geneva client, chasing them up on Friday, a polite objection, the minutes.
  "team-meeting": {
    en: { title: "The team meeting", scene: "Who takes what, by when, a polite objection and the minutes, in French at the pace of people who know each other." },
    de: { title: "Die Teamsitzung", scene: "Wer was übernimmt, bis wann, ein höflicher Einwand und das Protokoll, auf Französisch im Tempo von Leuten, die sich kennen." },
    gsw: { title: "D Teamsitzig", scene: "Wer was übernimmt, bis wänn, en höflichen Iiwand und s Protokoll, uf Französisch im Tempo vo Lüüt, wo sich kenned." },
    fr: { title: "La séance d’équipe", scene: "Qui prend quoi, pour quand, une objection polie et le procès-verbal, au rythme de gens qui se connaissent." },
    it: { title: "La riunione di squadra", scene: "Chi prende che cosa, entro quando, un’obiezione cortese e il verbale, in francese al ritmo di persone che si conoscono." },
    rm: { title: "La sesida dal team", scene: "Tgi che surpiglia tge, enfin cura, ina objecziun curtaschaivla ed il protocol, en franzos en il tempo da persunas che sa enconuschan." },
    ru: { title: "Совещание команды", scene: "Кто что берёт, к какому сроку, вежливое возражение и протокол, на французском в темпе людей, которые знают друг друга." },
  },
};
