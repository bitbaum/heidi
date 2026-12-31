import type { Harvest, SourcedText, TextSource } from "../../reading.ts";

/**
 * Zurich German written by people who write it: passages from the Alemannic
 * Wikipedia, whose writers mark each page with its dialect.
 *
 * WHAT WAS DONE, on 2026-11-26, by `scripts/reading-harvest.ts`. The category
 * «Artikel uf Züritüütsch» (the pages carrying the template
 * `{{Dialekt|Zürichdeutsch|…}}`) listed 375 pages, and all 375 were fetched
 * with their revision ids. Markup was removed (a sentence that lost words to
 * a template was not judged), the prose was cut into sentences and the
 * reading gate (then `lib/domain/reading/purity.ts`, since 2026-11-26 the one gate in `lib/variety/purity.ts`) was run over every one.
 * `HARVEST` holds the counts; the script prints them again.
 *
 * MOST OF IT WAS REFUSED, and that is the finding. The Zurich pages are
 * mostly written in another spelling (Dieth's è and y, «dr», «gsii» for the
 * course's «gsi», «staat» for «staht»), and many carry a standard form the
 * pack knows the dialect's form for. Nothing here was corrected: a sentence
 * is in or it is out, and `whole: false` says that sentences between the
 * first and the last were left out.
 *
 * WHICH PASSAGES, among the sentences that passed, is a choice made here by
 * reading them, and it is stricter than the gate in four ways the gate cannot
 * see: a sentence that only makes sense with a refused one beside it is left
 * out; so is one with a standard word the pack has no entry for («später»,
 * «liegt», «neuere»), one that writes b or d as p or t («pout», «truckti»,
 * where the course writes «bracht», «drucke»), and one that looks mistyped
 * («chalte isch»). Each passage is checked against its revision as the wiki
 * renders it (`--verify`): every sentence and the title stand there verbatim.
 *
 * LICENCE. The text of Wikipedia is CC BY-SA 4.0. Each passage names its
 * page, the exact revision and the page's history (its authors), and the
 * reading page prints all three with the licence. These sentences stay under
 * CC BY-SA 4.0 whatever the licence of the code around them.
 *
 * RUN AGAIN, the same day, when the reading gate and the situations' gate
 * became one (`lib/variety/purity.ts`): the whole harvest again (the counts
 * below are that run's) and every shipped sentence against the one gate.
 * Seven passages pass whole. «Villa Liebegg» lost its second sentence, whose
 * «nachhär» the course writes «nachher»; nothing in a sentence was changed.
 * `--verify` then found all eight verbatim in their revisions.
 *
 * NOBODY WHO SPEAKS THE VARIETY HAS READ THEM FOR THIS COURSE. They were
 * written by speakers, and chosen by a machine and an editor who is not one.
 */
const ALS: Pick<TextSource, "work" | "licence" | "licenceUrl" | "retrieved"> = {
  work: "Alemannische Wikipedia",
  licence: "CC BY-SA 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.de",
  retrieved: "2026-11-26",
};

const HARVEST: Harvest = {
  date: "2026-11-26",
  pagesMarked: 375,
  pagesRead: 375,
  sentences: 10416,
  sentencesClean: 1833,
  passages: 2564,
  passagesClean: 61,
  refused: { spelling: 8316, standard: 2693, dialect: 21 },
};

const TEXTS: readonly SourcedText[] = [
  {
    id: "pfaeffikersee",
    title: "Pfäffikersee",
    sentences: [
      "De Pfäffikersee isch en 3,3 km² grosse See im Zürcher Oberland, Schwiiz.",
      "S Iizugsgebiet isch 40 km² gross.",
      "Er liit inere Talänki im Weschte vo de Hügel im Zürcher Oberland.",
      "De See isch i Nord-Süd-Richtig zwüsched Pfäffike ZH und Wetzike.",
      "Er isch 2,5 km lang und im Schnitt 1,3 km breit.",
      "De See isch aso 36 m tüüf; im Durchschnitt aber nume 18,5 m.",
      "De Chämtnerbach isch öppe 8 km lang.",
      "D Mündig isch im Südoschte vom See bi de Badi vo Auslike.",
      "D Aa verlaat de See wider richtig Süüde und flüüsst zum Griifesee.",
      "S Seeufer isch uf allne Siite usser im Weschte sehr flach.",
      "De See ghört zu Pfäffike, Seegräbe und Wetzike.",
      "S Puuredorf Seegräbe isch im Südweschte.",
      "S letscht mal isch s Iis vom 26. Januar bis zum 8. Februar und vom 10. bis zum 14. Februar 2006 freigee worde.",
      "Zäätuusige Mänsche sind uf de gfroreni See.",
    ],
    paragraphs: [6, 10, 12],
    word: "öppe",
    whole: false,
    source: { ...ALS, page: "Pfäffikersee", revision: 1027225, url: "https://als.wikipedia.org/w/index.php?title=Pf%C3%A4ffikersee&oldid=1027225", authors: "https://als.wikipedia.org/w/index.php?title=Pf%C3%A4ffikersee&action=history" },
  },
  {
    id: "luetzelsee",
    title: "Lützelsee",
    sentences: [
      "Es isch en suubere, stille See mit ere hübsche Badi.",
      "Er isch öppe 0,12 km² gross und sini tüüfsti Stell isch nur öppe 6,7 m.",
    ],
    paragraphs: [],
    word: "öppe",
    whole: false,
    source: { ...ALS, page: "Lützelsee", revision: 962229, url: "https://als.wikipedia.org/w/index.php?title=L%C3%BCtzelsee&oldid=962229", authors: "https://als.wikipedia.org/w/index.php?title=L%C3%BCtzelsee&action=history" },
  },
  {
    id: "lindeplatz",
    title: "Lindeplatz",
    sentences: [
      "De Lindeplatz z Altstette isch en öffentliche Platz im Dorfchärn vo Altstette z Züri.",
      "De Platz isch underhalb vom Chilehügel.",
      "Uf em Lindeplatz isch am Mittwuch und am Samschtig ab de sächse de Wuchemäärt.",
      "Uf de andere Siite vo de Tramhaltistell sind no es Schuehgschäft, en Guafför, nomal es Kafi, zwe Läbesmittelläde und en Natellade.",
      "D Quartierwach vo de Stadtpolizei, zwe Banke, es Reschtorant und en Sportlade sind grad es Huus wiiter um de Egge.",
    ],
    paragraphs: [2, 3],
    word: "grad",
    whole: false,
    source: { ...ALS, page: "Lindenplatz (Altstetten)", revision: 918677, url: "https://als.wikipedia.org/w/index.php?title=Lindenplatz_%28Altstetten%29&oldid=918677", authors: "https://als.wikipedia.org/w/index.php?title=Lindenplatz_%28Altstetten%29&action=history" },
  },
  {
    id: "villa-liebegg",
    title: "Villa Liebegg",
    sentences: [
      "Scho 1845 hät de Billeter i de Villa «Zum Liebegg» es Chnaabeinstitut gründet.",
      "D Chind sind us Italie, Frankriich, Ängland, Brasilie, Russland und no vo andere Orte cho.",
    ],
    paragraphs: [],
    word: "scho",
    whole: false,
    source: { ...ALS, page: "Villa Liebegg (Männedorf)", revision: 953555, url: "https://als.wikipedia.org/w/index.php?title=Villa_Liebegg_%28M%C3%A4nnedorf%29&oldid=953555", authors: "https://als.wikipedia.org/w/index.php?title=Villa_Liebegg_%28M%C3%A4nnedorf%29&action=history" },
  },
  {
    id: "villa-alma",
    title: "Villa Alma",
    sentences: [
      "D Villa Alma isch e schlossartigi Jugedstil-Villa mit änglischem Iifluss us em Aafang vom 20. Jaarhundert z Mänidorf, diräkt am Zürisee.",
      "S isch sozäge e fürschtlichs Hochzigsgschänk.",
      "Scho 1903/04 hät de Emil Staub-Tärlinde a de Villa plaanet.",
      "Scho 1929 isch de Emil Staub gschtoorbe.",
      "Hüt isch de Park öffentlich; d Villa vermietet.",
    ],
    paragraphs: [1, 2, 3],
    word: "hüt",
    whole: false,
    source: { ...ALS, page: "Villa Alma (Männedorf)", revision: 990480, url: "https://als.wikipedia.org/w/index.php?title=Villa_Alma_%28M%C3%A4nnedorf%29&oldid=990480", authors: "https://als.wikipedia.org/w/index.php?title=Villa_Alma_%28M%C3%A4nnedorf%29&action=history" },
  },
  {
    id: "kino-wilde-maa",
    title: "Kino Wilde Maa",
    sentences: [
      "S Kino Wilde Maa z Mänidorf isch es Kino mit 71 Plätz z Mänidorf am Zürisee.",
      "Für d Chind isch de Filmclub Zauberlatärne.",
      "Und im Spaatsumer gits es Filmfäscht.",
    ],
    paragraphs: [1],
    word: "Chind",
    whole: false,
    source: { ...ALS, page: "Kino Wildenmann (Männedorf)", revision: 1046658, url: "https://als.wikipedia.org/w/index.php?title=Kino_Wildenmann_%28M%C3%A4nnedorf%29&oldid=1046658", authors: "https://als.wikipedia.org/w/index.php?title=Kino_Wildenmann_%28M%C3%A4nnedorf%29&action=history" },
  },
  {
    id: "ruedi-haegni",
    title: "Ruedi Hägni",
    sentences: [
      "De Ruedi Hägni isch am Ändi vom 19. Jaarhundert z Stäfe am Zürisee uufgwachse.",
      "Nach de Sekundarschuel isch er uf Chüsnacht is Seminar und Lehrer worde.",
      "Gschickt schriibt er über d Stimig am Wasser, d Seelandschaft.",
      "De Hägni hät für sis Wärch au Priis übercho, zum Biischpil 1949 d Eeregaab vo de Schwiizerische Schillerstiftig.",
      "De Ruedi Hägni hät sini Härkumft nie versteckt.",
      "Zu sine Läbziite isch de Ruedi Hägni im Kanton Züri zimli bekannt gsi.",
    ],
    paragraphs: [2, 3, 4, 5],
    word: "au",
    whole: false,
    source: { ...ALS, page: "Rudolf Hägni", revision: 1078317, url: "https://als.wikipedia.org/w/index.php?title=Rudolf_H%C3%A4gni&oldid=1078317", authors: "https://als.wikipedia.org/w/index.php?title=Rudolf_H%C3%A4gni&action=history" },
  },
  {
    id: "chloschter-eisidle",
    title: "Chloschter Eisidle",
    sentences: [
      "S Chloschter isch e wichtigi Stazion am oberdütsche Jakobswäg.",
      "S isch aber au s Ziil vo vilne Pilger, wo uf Eisidle gönd.",
      "Wo d Franzose im Mai 1798 uf Eisidle cho sind, sind alli Bewohner vom Chloschter gflüchtet.",
      "D Gnadekapelle isch vo de Besatzer zerschtört worde, s Gnadebild aber händ d Mönch chönne rette.",
      "Die barocki Bibliothek isch komplett renoviert worde.",
      "Normalerwiis isch si für d Öffentlichkeit nöd zuegänglich.",
      "D Bibliothek isch 934 gründet worde.",
    ],
    paragraphs: [2, 4, 6],
    // «cho», not «wo»: «wo» is relative in one line and «als» in the next, and
    // the course has no fair wrong meanings for it (2026-12-03).
    word: "cho",
    whole: false,
    source: { ...ALS, page: "Kloster Einsiedeln", revision: 1086042, url: "https://als.wikipedia.org/w/index.php?title=Kloster_Einsiedeln&oldid=1086042", authors: "https://als.wikipedia.org/w/index.php?title=Kloster_Einsiedeln&action=history" },
  },
];

export const SOURCED: { texts: readonly SourcedText[]; harvest: Harvest } = { texts: TEXTS, harvest: HARVEST };
