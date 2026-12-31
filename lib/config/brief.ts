/**
 * «Für Ihre Leitung»: the one page a training lead hands to the person who
 * signs (`/organisations/brief`, persona 2 in docs/product/personas.md).
 *
 * WHY A PAGE OF ITS OWN. The training lead is the champion; the
 * Pflegedienstleitung or HR signs (b2b-strategy §4). What reaches the second
 * person is whatever the first one can print or forward, and a link to a
 * sales page with a form is not that. So this is a sheet: what Heidi is, the
 * problem in their own building with its sources, what a pilot measures and
 * what it costs, on one A4 page.
 *
 * NOTHING NEW IS CLAIMED HERE. The facts are the sourced figures of
 * docs/product/b2b-strategy.md §2–3, each with the page it was read from;
 * the pilot, the cost, what a manager sees and who is behind it are the very
 * rows the care page prints (`sectors.ts`), read from there, so the sheet
 * cannot promise more than the page. No price: none is set for
 * organisations, and the strategy's planned seat price is a judgement, not
 * an offer.
 *
 * IN EVERY LANGUAGE OF THE ORGANISATION PAGES, like every sector argument
 * (`Copy` in `sectors.ts`).
 */
import { BRIEF_SECTOR, DECISION_FAQ, SECTORS, type Copy } from "./sectors.ts";
import { ASSISTANT_NAME } from "./site.ts";

export type BriefFact = {
  text: Copy;
  /** Every figure has the page it was read from; some have two. */
  sources: readonly string[];
};

/** A sector-page answer, by its English question: the sheet reuses them rather than re-wording them. */
export function faqAnswer(question: string): Copy {
  const entry = DECISION_FAQ.find((e) => e.q.en === question);
  if (!entry) throw new Error(`No decision answer asks «${question}»`);
  return entry.a;
}

const CARE = SECTORS.find((s) => s.id === BRIEF_SECTOR);
if (!CARE) throw new Error("The brief is about care, and care is not a sector");

export const BRIEF = {
  /** The sector the sheet is about: care, where selling starts (b2b-strategy §4). */
  sector: CARE,
  kicker: { de: "Für Ihre Leitung", en: "For your management", fr: "Pour votre direction", it: "Per la vostra direzione", rm: "Per Vossa direcziun", ru: "Для вашего руководства" },
  title: { de: "Heidi für ein Pflegeteam", en: "Heidi for a care team", fr: `${ASSISTANT_NAME} pour une équipe soignante`, it: `${ASSISTANT_NAME} per una squadra di cura`, rm: `${ASSISTANT_NAME} per ina squadra da tgira`, ru: `${ASSISTANT_NAME} для команды по уходу` },
  lead: {
    de: "Was Heidi ist, welches Problem es bei Ihnen löst, was ein Pilot misst und was er kostet — auf einer Seite.",
    en: "What Heidi is, the problem it addresses at your place, what a pilot measures and what it costs — on one page.",
    fr: `Ce qu’est ${ASSISTANT_NAME}, quel problème il résout chez vous, ce qu’un pilote mesure et ce qu’il coûte — sur une page.`,
    it: `Che cos’è ${ASSISTANT_NAME}, quale problema risolve da voi, che cosa misura un progetto pilota e quanto costa — su una pagina.`,
    rm: `Tge che ${ASSISTANT_NAME} è, tge problem ch’el schlia tar Vus, tge ch’in pilot mesira e tge ch’el custa — sin ina pagina.`,
    ru: `Что такое ${ASSISTANT_NAME}, какую проблему он решает у вас, что измеряет пилот и сколько он стоит — на одной странице.`,
  },
  whatTitle: { de: "Was Heidi ist", en: "What Heidi is", fr: `Ce qu’est ${ASSISTANT_NAME}`, it: `Che cos’è ${ASSISTANT_NAME}`, rm: `Tge che ${ASSISTANT_NAME} è`, ru: `Что такое ${ASSISTANT_NAME}` },
  what: {
    de: "Eine Web-App, in der Pflegende das Zürichdeutsch ihrer Arbeit üben: den Rapport, eine Bewohnerin mit Schmerzen, Angehörige am Telefon. Jede Situation ist ein Gespräch, Satz für Satz, mit dem Hochdeutsch daneben. Wer noch kein Deutsch kann, lernt dieselbe Arbeit auf Hochdeutsch oder auf Französisch, von Anfang an. Eine Situation dauert etwa fünf Minuten, auf dem eigenen Handy, im Browser.",
    en: "A web app in which care staff practice the Zurich German of their work: the handover, a resident in pain, relatives on the phone. Each situation is a conversation, line by line, with Standard German beside it. Whoever has no German yet learns the same work in Standard German or in French, from the beginning. One situation takes about five minutes, on their own phone, in the browser.",
    fr: "Une application web dans laquelle le personnel soignant travaille le zurichois de son métier : la relève, une résidente qui a mal, les proches au téléphone. Chaque situation est une conversation, phrase par phrase, avec l’allemand standard à côté. Qui ne sait pas encore l’allemand apprend le même travail en allemand standard ou en français, depuis le début. Une situation prend environ cinq minutes, sur son propre téléphone, dans le navigateur.",
    it: "Un’app web in cui il personale di cura esercita lo zurighese del proprio lavoro: il passaggio di consegne, una residente con dolori, i parenti al telefono. Ogni situazione è una conversazione, frase per frase, con il tedesco standard accanto. Chi non sa ancora il tedesco impara lo stesso lavoro in tedesco standard o in francese, dall’inizio. Una situazione richiede circa cinque minuti, sul proprio telefono, nel browser.",
    rm: "In’app web en la quala il persunal da tgira exercitescha il tudestg da Turitg da sia lavur: la surdada dal servetsch, ina abitanta cun dolurs, ils confamigliars al telefon. Mintga situaziun è in discurs, frasa per frasa, cun il tudestg da standard da sper. Tgi che na sa anc nagin tudestg emprenda la medema lavur en tudestg da standard u en franzos, da l’entschatta davent. Ina situaziun dura circa tschintg minutas, sin l’agen telefonin, en il navigatur.",
    ru: "Веб-приложение, в котором сотрудники по уходу тренируют цюрихский немецкий своей работы: передачу смены, жительницу с болями, родственников по телефону. Каждая ситуация — это разговор, фраза за фразой, с литературным немецким рядом. Кто ещё не знает немецкого, учит ту же работу на литературном немецком или на французском, с самого начала. Одна ситуация занимает около пяти минут, на своём телефоне, в браузере.",
  },
  problemTitle: { de: "Das Problem im Alltag", en: "The problem on the floor", fr: "Le problème au quotidien", it: "Il problema di tutti i giorni", rm: "Il problem en il mintgadi", ru: "Проблема в повседневной работе" },
  problemLead: {
    de: "Angestellt wird auf Hochdeutsch, gearbeitet wird auf Mundart.",
    en: "Staff are hired on Standard German, but the work happens in dialect.",
    fr: "On engage en allemand standard, on travaille en dialecte.",
    it: "Si assume in tedesco standard, si lavora in dialetto.",
    rm: "Engaschà vegn en tudestg da standard, lavurà vegn en dialect.",
    ru: "На работу берут с литературным немецким, а работают на диалекте.",
  },
  facts: [
    {
      text: {
        de: "Am 15.11.2024 waren in der Schweiz 8’623 Pflegestellen ausgeschrieben, mehr als jede andere Stelle im Land; über 60 % der Inserate stammten von Personalvermittlern.",
        en: "On 15.11.2024 Switzerland had 8,623 open nursing posts, the most advertised job in the country; over 60% of the ads were placed by staffing firms.",
        fr: "Le 15.11.2024, 8’623 postes dans les soins étaient mis au concours en Suisse, plus que tout autre poste dans le pays ; plus de 60 % des annonces venaient d’agences de placement.",
        it: "Il 15.11.2024 in Svizzera erano messi a concorso 8’623 posti nelle cure, più di qualsiasi altro posto nel Paese; oltre il 60 % degli annunci veniva da agenzie di collocamento.",
        rm: "Ils 15.11.2024 eran publitgadas en Svizra 8’623 plazzas en la tgira, dapli che mintga autra plazza en il pajais; sur 60 % dals inserats derivavan d’intermediaturs da persunal.",
        ru: "На 15.11.2024 в Швейцарии было объявлено 8623 вакансии по уходу — больше, чем на любую другую должность в стране; свыше 60 % объявлений разместили кадровые агентства.",
      },
      sources: ["https://www.obsan.admin.ch/sites/default/files/2025-08/obsan_bulletin_2025_01_d.pdf"],
    },
    {
      text: {
        de: "Im Kanton Zürich arbeiten 34’000 Pflegende auf Assistenzstufe in Heimen. Rund 45 % der Lernenden im Lehrgang Pflegehelfer/in SRK absolvieren ihn nicht in ihrer Erstsprache.",
        en: "In the canton of Zurich, 34,000 assistant-level care staff work in homes. About 45% of trainees on the Pflegehelfer/in SRK course take it outside their first language.",
        fr: "Dans le canton de Zurich, 34’000 soignants de niveau assistant travaillent en établissement. Environ 45 % des personnes qui suivent le cours Pflegehelfer/in SRK ne le font pas dans leur première langue.",
        it: "Nel canton Zurigo 34’000 addetti alle cure di livello assistenziale lavorano in istituti. Circa il 45 % di chi segue il corso Pflegehelfer/in SRK non lo frequenta nella propria prima lingua.",
        rm: "En il chantun Turitg lavuran 34’000 tgirunzas e tgirunzs da stgalim d’assistenza en chasas. Circa 45 % da quels che frequentan il curs Pflegehelfer/in SRK na fan quel betg en lur emprima lingua.",
        ru: "В кантоне Цюрих в домах ухода работают 34 000 сотрудников уровня помощника. Около 45 % слушателей курса Pflegehelfer/in SRK проходят его не на своём первом языке.",
      },
      sources: ["https://www.sbfi.admin.ch/dam/de/sd-web/omp-Q-GSgnx0/1.%20SRK-ZH_DE.pdf"],
    },
    {
      text: {
        de: "Verlangt wird Hochdeutsch, B2 für die Anerkennung durch das SRK: «Kein einziges Anerkennungsverfahren, keine kantonale Berufsausübungsbewilligung und kein Stelleninserat verlangt Schweizerdeutsch.»",
        en: "What is required is Standard German, B2 for recognition by the Swiss Red Cross: «Kein einziges Anerkennungsverfahren, keine kantonale Berufsausübungsbewilligung und kein Stelleninserat verlangt Schweizerdeutsch» — no recognition procedure, license to practice or job ad asks for Swiss German.",
        fr: "C’est l’allemand standard qui est exigé, B2 pour la reconnaissance par la Croix-Rouge suisse : «Kein einziges Anerkennungsverfahren, keine kantonale Berufsausübungsbewilligung und kein Stelleninserat verlangt Schweizerdeutsch» — aucune procédure de reconnaissance, aucune autorisation cantonale d’exercer et aucune offre d’emploi n’exige le suisse allemand.",
        it: "Ciò che si richiede è il tedesco standard, B2 per il riconoscimento da parte della Croce Rossa Svizzera: «Kein einziges Anerkennungsverfahren, keine kantonale Berufsausübungsbewilligung und kein Stelleninserat verlangt Schweizerdeutsch» — nessuna procedura di riconoscimento, nessuna autorizzazione cantonale all’esercizio e nessun annuncio di lavoro richiede lo svizzero tedesco.",
        rm: "Pretendì vegn il tudestg da standard, B2 per la renconuschientscha tras la Crusch Cotschna Svizra: «Kein einziges Anerkennungsverfahren, keine kantonale Berufsausübungsbewilligung und kein Stelleninserat verlangt Schweizerdeutsch» — nagina procedura da renconuschientscha, nagina permissiun chantunala d’exercitar la professiun e nagin inserat da plazza na pretenda tudestg svizzer.",
        ru: "Требуется литературный немецкий, уровень B2 для признания Швейцарским Красным Крестом: «Kein einziges Anerkennungsverfahren, keine kantonale Berufsausübungsbewilligung und kein Stelleninserat verlangt Schweizerdeutsch» — ни одна процедура признания, ни одно кантональное разрешение на профессиональную деятельность и ни одна вакансия не требуют швейцарского немецкого.",
      },
      sources: [
        "https://www.redcross.ch/de/srk-dienstleistungen/anerkennung-auslaendischer-ausbildungsabschluesse/diese-sprachkenntnisse",
        "https://www.medicjobs.ch/blog/schweizerdeutsch-pflege-dialektverstaendnis-auslaendische-pflegekraefte",
      ],
    },
    {
      text: {
        de: "In einer Befragung von Spitalpersonal in Bern und im Thurgau (103 Antworten) verstehen die ausländischen Fachkräfte Mundart, aber nur 57 % sagen, sie könnten sie sprechen. Mit alten und schwer kranken Patienten wechseln sie in die Mundart.",
        en: "In a survey of hospital staff in Bern and Thurgau (103 answers), the foreign staff understand dialect, but only 57% say they can speak it. With old and seriously ill patients they switch to dialect.",
        fr: "Dans une enquête auprès du personnel hospitalier à Berne et en Thurgovie (103 réponses), les professionnels étrangers comprennent le dialecte, mais seuls 57 % disent pouvoir le parler. Avec les patients âgés et gravement malades, ils passent au dialecte.",
        it: "In un sondaggio tra il personale ospedaliero a Berna e in Turgovia (103 risposte), i professionisti stranieri capiscono il dialetto, ma solo il 57 % dice di saperlo parlare. Con i pazienti anziani e gravemente malati passano al dialetto.",
        rm: "En in’enquista tar il persunal d’ospital a Berna ed en Turgovia (103 respostas) chapeschan las persunas spezialisadas da l’exteriur il dialect, ma mo 57 % din ch’ellas al sappian discurrer. Cun pazients vegls e grevamain malsauns midan ellas en il dialect.",
        ru: "В опросе персонала больниц в Берне и Тургау (103 ответа) иностранные специалисты понимают диалект, но лишь 57 % говорят, что могут на нём говорить. С пожилыми и тяжелобольными пациентами они переходят на диалект.",
      },
      sources: ["https://gupea.ub.gu.se/handle/2077/64674"],
    },
    {
      text: {
        de: "Im Freiburger Spital sagte ein Patient «Müeh z'blaase» (blaase heisst atmen), und das Team untersuchte die Blase.",
        en: "At the Fribourg cantonal hospital a patient said «Müeh z'blaase» (blaase means to breathe), and the team examined the bladder.",
        fr: "À l’hôpital fribourgeois, un patient a dit « Müeh z'blaase » (blaase veut dire respirer), et l’équipe a examiné la vessie.",
        it: "All’ospedale di Friburgo un paziente ha detto «Müeh z'blaase» (blaase significa respirare), e l’équipe ha esaminato la vescica.",
        rm: "En l’ospital da Friburg ha in pazient ditg «Müeh z'blaase» (blaase vul dir trair flad), e la squadra ha examinà la vaschia.",
        ru: "Во фрибурской больнице пациент сказал «Müeh z'blaase» (blaase значит «дышать»), а команда обследовала мочевой пузырь.",
      },
      sources: ["https://www.h-fr.ch/de/newsroom/medienmitteilungen/das-medizinisch-pflegerische-personal-wird-fuer-senslerdeutsch-sensibilisiert"],
    },
  ] satisfies readonly BriefFact[],
  pilotTitle: { de: "Was ein Pilot misst", en: "What a pilot measures", fr: "Ce que mesure un pilote", it: "Che cosa misura un progetto pilota", rm: "Tge ch’in pilot mesira", ru: "Что измеряет пилот" },
  seeTitle: { de: "Was die Leitung sieht", en: "What management sees", fr: "Ce que voit la direction", it: "Che cosa vede la direzione", rm: "Tge che la direcziun vesa", ru: "Что видит руководство" },
  costTitle: { de: "Was es kostet", en: "What it costs", fr: "Ce que cela coûte", it: "Quanto costa", rm: "Tge che quai custa", ru: "Сколько это стоит" },
  whoTitle: { de: "Wer dahinter steht", en: "Who is behind it", fr: "Qui est derrière", it: "Chi c’è dietro", rm: "Tgi che stat davos", ru: "Кто за этим стоит" },
  next: { de: "Pilot anfragen", en: "Ask for a pilot", fr: "Demander un pilote", it: "Richiedere un pilota", rm: "Dumandar in pilot", ru: "Запросить пилот" },
  sourcesNote: {
    de: "Die Zahlen stammen aus den verlinkten Quellen, zusammengestellt am 13. Dezember 2026. Heidi hat heute keine Kunden und keine abgeschlossenen Piloten.",
    en: "The figures are from the linked sources, compiled on 13 December 2026. Heidi has no customers and no completed pilots today.",
    fr: `Les chiffres proviennent des sources liées, rassemblées le 13 décembre 2026. ${ASSISTANT_NAME} n’a aujourd’hui aucun client et aucun pilote terminé.`,
    it: `I numeri provengono dalle fonti collegate, raccolti il 13 dicembre 2026. ${ASSISTANT_NAME} oggi non ha clienti né progetti pilota conclusi.`,
    rm: `Las cifras derivan da las funtaunas colliadas, rimnadas ils 13 da december 2026. ${ASSISTANT_NAME} n’ha oz nagin client e nagin pilot terminà.`,
    ru: `Цифры взяты из источников по ссылкам и собраны 13 декабря 2026 года. У ${ASSISTANT_NAME} сегодня нет клиентов и нет завершённых пилотов.`,
  },
  print: { de: "Drucken oder als PDF sichern", en: "Print or save as PDF", fr: "Imprimer ou enregistrer en PDF", it: "Stampare o salvare come PDF", rm: "Stampar u memorisar sco PDF", ru: "Распечатать или сохранить в PDF" },
  back: { de: "Zurück zu Heidi für Organisationen", en: "Back to Heidi for organizations", fr: `Retour à ${ASSISTANT_NAME} pour les organisations`, it: `Torna a ${ASSISTANT_NAME} per le organizzazioni`, rm: `Enavos a ${ASSISTANT_NAME} per organisaziuns`, ru: `Назад к ${ASSISTANT_NAME} для организаций` },
} as const;

/** The answers the sheet reuses from the care page, read once so a renamed question fails at start-up and in the test. */
export const BRIEF_ANSWERS = {
  see: faqAnswer("What do I see as a manager?"),
  cost: faqAnswer("What does it cost?"),
  who: faqAnswer("Who is behind it?"),
} as const;
