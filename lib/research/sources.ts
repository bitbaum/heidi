/**
 * Every paper this product claims to rest on, with a link you can follow.
 *
 * The research page carried author-and-year strings and nothing else — no
 * link, no DOI, no way for a reader to check a single number. On the one page
 * whose entire subject is not overclaiming, that is decoration wearing the
 * costume of evidence. Its own renderer said so in a comment ("the source line
 * is the point — an unsourced claim here would be the thing this page exists
 * to avoid") while printing grey text.
 *
 * WHY THE CITATIONS ARE NOT IN THE DICTIONARIES
 *
 * They were, in all seven. A DOI is not translatable, and the proof is what
 * happened: someone dutifully localised the author list, so the same corpus is
 * credited to "University of Bern", "Universität Bern" and "Университет
 * Берна". Seven copies of a reference are seven chances for one of them to be
 * quietly wrong about what the paper says.
 *
 * So a dictionary now carries only what genuinely translates — the claim and
 * its explanation — and names a source by id. The authors, year, venue and
 * link live here once.
 *
 * EVERY URL BELOW WAS OPENED AND CHECKED against the claim it supports. Where
 * the check failed, the claim moved rather than the citation being dressed up:
 * see `gooskens-2007`.
 */

/**
 * What kind of thing is being cited, because the test for "is this a real
 * citation" is genuinely different for each.
 *
 * An ARTICLE has a DOI, and anything without one is a PDF on somebody's
 * homepage wearing a reference's clothes. A REFERENCE work — a dialect atlas,
 * a standing dictionary — has no DOI and never will; its stable identifier is
 * its publisher's record. Widening the article rule to admit them would have
 * thrown away the check that makes it worth having, so the two are named apart
 * instead.
 */
export type SourceKind = "article" | "reference";

export type Source = {
  authors: string;
  year: number;
  title: string;
  /** Journal, volume and pages, as you would write it in a reference list. */
  venue: string;
  /**
   * The venue in the reader's language, for the few entries whose "venue" is
   * a sentence ABOUT the work rather than a journal and its pages. A journal
   * reference is the same in every language and has none. Keyed by locale;
   * a locale without one reads the English.
   */
  venueIn?: Partial<Record<string, string>>;
  /** DOI-resolved where one exists, otherwise a stable catalogue record. */
  url: string;
  /** Absent means `article`, which is what all of these were to begin with. */
  kind?: SourceKind;
  /** The language a reference work's title is in, so the page can say so to a screen reader. An article's is English. */
  lang?: "de" | "gsw" | "fr" | "it" | "rm" | "en";
};

export const SOURCES = {
  /**
   * DIALECTOLOGY, as opposed to the acquisition research above.
   *
   * These support claims about where a form is spoken, which is a different
   * kind of assertion from "spacing improves retention" and needs a different
   * kind of source. Every dialect claim on the site names one of these, and a
   * test refuses a claim that names none — because "there will be a lot of
   * info and we need to ensure it is all correct" is not solved by being
   * careful, it is solved by making carelessness fail the build.
   *
   * The Idiotikon is here for a different KIND of claim than the two atlases:
   * an atlas maps where a form is spoken and says nothing about what it means,
   * so a gloss cites the dictionary. It was deliberately held out until the
   * vocabulary page existed, because the test below refuses a source nothing
   * cites — correctly.
   */
  /**
   * WHY SWITZERLAND SOUNDS LIKE THIS, as opposed to where a form is spoken.
   *
   * A third kind of claim again: not "Bern says `gäu`" and not "spacing
   * improves retention", but an assertion about how a language situation came
   * to be. The essays make those, so the essays cite these — and where the
   * causal story is genuinely contested, the essay says so rather than
   * pointing at a source that does not carry the weight.
   */
  /**
   * THE ECONOMICS PAPER THIS PRODUCT'S PREMISE IS, and it is not decoration.
   *
   * §2 of the specification says a learner cannot audit the variety they are
   * being sold — the thing that makes them a buyer is the thing that stops
   * them judging the purchase. That is Akerlof's asymmetric-information
   * market, stated for a language course instead of a used car, and the white
   * paper opens with it. Citing the original rather than paraphrasing it is
   * the same discipline every dialect claim on this site is held to: the
   * reader can go and check whether the analogy survives contact with the
   * paper.
   */
  akerlof: {
    authors: "Akerlof",
    year: 1970,
    title: "The Market for «Lemons»: Quality Uncertainty and the Market Mechanism",
    venue:
      "The Quarterly Journal of Economics 84(3), 488–500. Asymmetric information: when the buyer cannot judge quality before buying, the market itself degrades",
    url: "https://doi.org/10.2307/1879431",
  },
  "ferguson-1959": {
    authors: "Ferguson",
    year: 1959,
    title: "Diglossia",
    venue:
      "Word 15(2), 325–340. The paper that named the pattern, built on four defining cases — one of them German-speaking Switzerland",
    url: "https://doi.org/10.1080/00437956.1959.11659702",
  },
  "hls-mehrsprachigkeit": {
    kind: "reference",
    lang: "de",
    authors: "Lüdi",
    year: 2008,
    title: "Mehrsprachigkeit",
    venue:
      "Historisches Lexikon der Schweiz. The standing national reference work; this article describes the media diglossia between the spoken dialects and written Standard German",
    url: "https://hls-dhs-dss.ch/de/articles/024596/",
  },
  /**
   * For ONE number: how many people live in Switzerland. The office's own
   * topic page says «über neun Millionen Personen» and gives no reference
   * date on it, so what is cited from it is exactly that, "about nine
   * million", and no more precise figure.
   */
  "bfs-bevoelkerung": {
    kind: "reference",
    lang: "de",
    authors: "Bundesamt für Statistik (BFS)",
    year: 2026,
    title: "Bevölkerung",
    venue: "Portal Statistik Schweiz, the Federal Statistical Office's topic page on the resident population; read on 10 November 2026",
    url: "https://www.bfs.admin.ch/bfs/de/home/statistiken/bevoelkerung.html",
  },
  "hls-landesverteidigung": {
    kind: "reference",
    lang: "de",
    authors: "Jorio",
    year: 2006,
    title: "Geistige Landesverteidigung",
    venue:
      "Historisches Lexikon der Schweiz. The cultural-political movement of the 1930s to 1960s, and its use of radio and film",
    url: "https://hls-dhs-dss.ch/de/articles/017426/",
  },
  /**
   * For the Swiss French course: the general French dictionary its lines and
   * words are read against, and where it marks a word «Région. (Suisse
   * romande)» (panosse, septante, souper, foehn). Opened on 2026-12-16.
   */
  "tlfi-cnrtl": {
    kind: "reference",
    lang: "fr",
    authors: "ATILF (CNRS & Université de Lorraine)",
    year: 1994,
    title: "Trésor de la langue française informatisé (TLFi)",
    venue: "The computerised edition of the Trésor de la langue française, read on the CNRTL portal with the Académie française's 9th edition beside it",
    url: "https://www.cnrtl.fr/definition/",
  },
  /**
   * For the Swiss French course: words the TLFi does not have (natel,
   * bancomat, bonne-main) and where in Romandie a form is said (huitante).
   * Secondary, as the Swiss Standard German course's Wikipedia list is.
   */
  "wiktionnaire-suisse": {
    kind: "reference",
    lang: "fr",
    authors: "Wiktionnaire contributors",
    year: 2026,
    title: "Wiktionnaire: français de Suisse",
    venue: "The French Wiktionary's entries tagged «Suisse», read on 16 December 2026; a community dictionary, cited as secondary",
    url: "https://fr.wiktionary.org/wiki/Cat%C3%A9gorie:fran%C3%A7ais_de_Suisse",
  },
  "idiotikon": {
    kind: "reference",
    lang: "de",
    authors: "Antiquarische Gesellschaft in Zürich",
    year: 1881,
    title: "Schweizerisches Idiotikon: Wörterbuch der schweizerdeutschen Sprache",
    venue: "Sixteen volumes, published from 1881 onwards and still in progress; the reference dictionary of Swiss German",
    venueIn: {
      de: "Sechzehn Bände, seit 1881 erscheinend und noch nicht abgeschlossen; das Referenzwörterbuch des Schweizerdeutschen",
      gsw: "Sächzäh Bänd, sit 1881 am Erschiine und nonig abgschlosse; s Referänzwörterbuech vom Schwiizerdütsche",
      fr: "Seize volumes, publiés depuis 1881 et toujours en cours ; le dictionnaire de référence du suisse allemand",
      it: "Sedici volumi, pubblicati dal 1881 e tuttora in corso; il dizionario di riferimento dello svizzero tedesco",
      ru: "Шестнадцать томов, выходит с 1881 года и ещё не завершён; справочный словарь швейцарского немецкого",
    },
    url: "https://www.idiotikon.ch/",
  },
  /**
   * HOW PEOPLE PUT THINGS, as opposed to which form they use.
   *
   * A fourth kind of claim: what a polite question is taken to mean, how an
   * order is worded. `lib/situations/conventions.ts` cites these and nothing
   * else may be said there. One measured study and two press pieces, each
   * opened and read on 2026-12-03 for the sentence it carries: the study is
   * about REQUESTS (not refusals), the swissinfo piece quotes the leader of a
   * course for German employees, and the SonntagsZeitung piece reports a
   * Zurich dissertation and quotes the canton's own integration poster. The
   * last is linked as the copy the University of Zurich's German department
   * keeps in its press archive.
   */
  "ackermann-2021": {
    authors: "Ackermann, T.",
    year: 2021,
    title: "«Bitte könnte ich vielleicht?» Eine kontrastive Untersuchung zu Aufforderungen in Deutschland und in der deutschsprachigen Schweiz",
    venue: "Zeitschrift für Dialektologie und Linguistik 88(3), 265–301",
    url: "https://doi.org/10.25162/zdl-2021-0012",
  },
  "kuenzle-2011": {
    kind: "reference",
    lang: "de",
    authors: "Künzle, A.",
    year: 2011,
    title: "Schweizer und Deutsche: Tonfall und Wortwahl",
    venue: "SWI swissinfo.ch, 6 October 2011; a report on a course for German employees of a Bernese utility",
    venueIn: {
      de: "SWI swissinfo.ch, 6. Oktober 2011; Bericht über einen Kurs für deutsche Angestellte eines Berner Energieunternehmens",
    },
    url: "https://www.swissinfo.ch/ger/demografie/schweizer-und-deutsche-tonfall-und-wortwahl/31267638",
  },
  "benini-2023": {
    kind: "reference",
    lang: "de",
    authors: "Benini, S.",
    year: 2023,
    title: "Wer ist unhöflicher, Schweizer oder Deutsche?",
    venue: "SonntagsZeitung, 8 July 2023; on Kerstin Maire's Zurich dissertation comparing complaints and demands in German-speaking Switzerland and Germany",
    venueIn: {
      de: "SonntagsZeitung, 8. Juli 2023; über Kerstin Maires Zürcher Dissertation zu Forderungen und Beschwerden in der Deutschschweiz und in Deutschland",
    },
    url: "https://www.ds.uzh.ch/apps/_files/uploads/presse/867.pdf",
  },
  /**
   * THE REGIONAL LITERATURE, one or more works per dialect area: the grammars
   * and dictionaries of the series «Grammatiken und Wörterbücher des
   * Schweizerdeutschen», the regional dictionaries outside it, and the
   * recent crowd-sourced atlas work. Each links a library record (DNB,
   * e-helvetica) or a DOI, checked to resolve. A dialect page lists its own.
   */
  "hotzenkoecherle-1984": {
    kind: "reference",
    lang: "de",
    authors: "Hotzenköcherle, R. (ed. Bigler & Schläpfer)",
    year: 1984,
    title: "Die Sprachlandschaften der deutschen Schweiz",
    venue: "Sauerländer, Aarau",
    url: "https://d-nb.info/840865953",
  },
  "dialektatlas-2025": {
    kind: "reference",
    lang: "de",
    authors: "Leemann, Steiner, Studerus, Oberholzer, Jeszenszky, Tomaschek & Kistler",
    year: 2025,
    title: "Dialäktatlas: 1950 bis heute",
    venue: "vdf, Zollikon. 1,000 speakers at 125 locations surveyed 2020–21, compared with the SDS",
    url: "https://d-nb.info/1326054937",
  },
  "leemann-2016-crowdsourcing": {
    authors: "Leemann, Kolly, Purves, Britain & Glaser",
    year: 2016,
    title: "Crowdsourcing language change with smartphone applications",
    venue: "PLOS ONE 11(1): e0143060",
    url: "https://doi.org/10.1371/journal.pone.0143060",
  },
  "weber-zuerich-grammatik": {
    kind: "reference",
    lang: "de",
    authors: "Weber, A.",
    year: 1987,
    title: "Zürichdeutsche Grammatik",
    venue: "Rohr, Zürich (3rd ed.; first 1948). Grammatiken und Wörterbücher des Schweizerdeutschen 1",
    url: "https://d-nb.info/870332465",
  },
  "gallmann-zuerich-woerterbuch": {
    kind: "reference",
    lang: "de",
    authors: "Gallmann, H.",
    year: 2010,
    title: "Zürichdeutsches Wörterbuch",
    venue: "NZZ Libro, Zürich (2nd ed.). Grammatiken und Wörterbücher des Schweizerdeutschen 3",
    url: "https://d-nb.info/999515640",
  },
  "fleischer-schmid-2006": {
    authors: "Fleischer, J. & Schmid, S.",
    year: 2006,
    title: "Zurich German",
    venue: "Journal of the International Phonetic Association 36(2): 243–253",
    url: "https://doi.org/10.1017/S0025100306002441",
  },
  "marti-bern-grammatik": {
    kind: "reference",
    lang: "de",
    authors: "Marti, W.",
    year: 1985,
    title: "Berndeutsch-Grammatik für die heutige Mundart zwischen Thun und Jura",
    venue: "Francke, Bern",
    url: "https://books.google.com/books/about/Berndeutsch_Grammatik_f%C3%BCr_die_heutige_M.html?id=xw7mAAAAMAAJ",
  },
  "suter-basel-grammatik": {
    kind: "reference",
    lang: "de",
    authors: "Suter, R.",
    year: 1992,
    title: "Baseldeutsch-Grammatik",
    venue: "Christoph Merian, Basel (3rd ed.). Grammatiken und Wörterbücher des Schweizerdeutschen 6",
    url: "https://d-nb.info/920552889",
  },
  "suter-basel-woerterbuch": {
    kind: "reference",
    lang: "de",
    authors: "Suter, R.",
    year: 2006,
    title: "Baseldeutsch-Wörterbuch",
    venue: "Christoph Merian, Basel (3rd ed.). Grammatiken und Wörterbücher des Schweizerdeutschen 9",
    url: "https://d-nb.info/840357818",
  },
  "bossard-zuger-mundartbuch": {
    kind: "reference",
    lang: "de",
    authors: "Bossard, H. & Dalcher, P.",
    year: 1962,
    title: "Zuger Mundartbuch",
    venue: "Grammatiken und Wörterbücher des Schweizerdeutschen 4",
    url: "https://d-nb.info/450569004",
  },
  "aschwanden-urner-woerterbuch": {
    kind: "reference",
    lang: "de",
    authors: "Aschwanden, F.",
    year: 2013,
    title: "Neues Urner Mundart-Wörterbuch",
    venue: "Altdorf",
    url: "https://d-nb.info/1045013080",
  },
  "schaffhauser-mundartwoerterbuch": {
    kind: "reference",
    lang: "de",
    authors: "Richli, A. et al.",
    year: 2003,
    title: "Schaffhauser Mundartwörterbuch",
    venue: "Meier, Schaffhausen. Grammatiken und Wörterbücher des Schweizerdeutschen 15",
    url: "https://d-nb.info/966066189",
  },
  "sonderegger-appenzeller-sprachbuch": {
    kind: "reference",
    lang: "de",
    authors: "Sonderegger, S. & Gadmer, T.",
    year: 1999,
    title: "Appenzeller Sprachbuch",
    venue: "Appenzeller Verlag",
    url: "https://d-nb.info/122993555X",
  },
  "meng-baden-woerterbuch": {
    kind: "reference",
    lang: "de",
    authors: "Meng, H.",
    year: 1986,
    title: "Mundartwörterbuch der Landschaft Baden im Aargau",
    venue: "Baden. Grammatiken und Wörterbücher des Schweizerdeutschen 10",
    url: "https://d-nb.info/206363036",
  },
  "glarner-mundartwoerterbuch": {
    kind: "reference",
    lang: "de",
    authors: "Verein Glarner Mundartwörterbuch (ed.)",
    year: 2024,
    title: "Glarner Mundartwörterbuch",
    venue: "Baeschlin, Glarus. Grammatiken und Wörterbücher des Schweizerdeutschen 17",
    url: "https://d-nb.info/1313450529",
  },
  "solothurner-mundartverein": {
    kind: "reference",
    lang: "de",
    authors: "Friedli, M.",
    year: 2024,
    title: "Eigenart der Solothurner Dialekte",
    venue: "Solothurner Mundartverein",
    url: "https://solothurner.mundartverein.ch/eigenart-der-solothurner-dialekte/",
  },
  "schmutz-haas-sensler-woerterbuch": {
    kind: "reference",
    lang: "de",
    authors: "Schmutz, C. & Haas, W.",
    year: 2000,
    title: "Senslerdeutsches Wörterbuch",
    venue: "Paulusverlag, Freiburg",
    url: "https://d-nb.info/958282781",
  },
  "davoser-woerterbuch": {
    kind: "reference",
    lang: "de",
    authors: "Schmid, M. & Issler, G.",
    year: 1982,
    title: "Davoserdeutsches Wörterbuch",
    venue: "Chur. Grammatiken und Wörterbücher des Schweizerdeutschen 7",
    url: "https://d-nb.info/830209026",
  },
  "rheinwalder-woerterbuch": {
    kind: "reference",
    lang: "de",
    authors: "Lorez-Brunold, C. & T.",
    year: 1987,
    title: "Rheinwalder Mundartwörterbuch",
    venue: "Chur. Grammatiken und Wörterbücher des Schweizerdeutschen 11",
    url: "https://d-nb.info/880374799",
  },
  "bohnenberger-walliser-mundart": {
    kind: "reference",
    lang: "de",
    authors: "Bohnenberger, K.",
    year: 1913,
    title: "Die Mundart der deutschen Walliser im Heimattal und in den Aussenorten",
    venue: "Huber, Frauenfeld (Beiträge zur schweizerdeutschen Grammatik 6)",
    url: "https://www.e-helvetica.nb.admin.ch/de/view/monografie/991017979055203976/CH-002157-5:5911755",
  },
  "wikipedia-baseldeutsch": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Baseldeutsch",
    venue: "German Wikipedia (secondary; used for the unshifted k of Basel city)",
    url: "https://de.wikipedia.org/wiki/Baseldeutsch",
  },
  "wikipedia-berndeutsch": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Berndeutsch",
    venue: "German Wikipedia (secondary; «gäng/geng/ging» for immer and the shibboleth «äuä» named as Bernese; also the Bernese forms a reading text must not contain; also used for l-vocalisation, nd as ng and the two plural forms of the verb)",
    url: "https://de.wikipedia.org/wiki/Berndeutsch",
  },
  "wikipedia-liechtensteinische-mundarten": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Liechtensteinische Mundarten",
    venue: "German Wikipedia (secondary; the three dialects of Liechtenstein, Unterland, Oberland and Walser Triesenberg, and the country's name in each)",
    url: "https://de.wikipedia.org/wiki/Liechtensteinische_Mundarten",
  },
  "hlfl-sprache": {
    kind: "reference",
    lang: "de",
    authors: "Anton Banzer",
    year: 2011,
    title: "Sprache",
    venue: "Historisches Lexikon des Fürstentums Liechtenstein online (as of 31.12.2011; Liechtenstein's k against Swiss German ch, and the Walser dialect of Triesenberg since about 1280)",
    url: "https://historisches-lexikon.li/Sprache",
  },
  "srf-liechtensteinerisch": {
    kind: "reference",
    lang: "de",
    authors: "André Perler",
    year: 2025,
    title: "Mundart: «A kle anders» – so tönt Liechtensteinerisch",
    venue: "Radio SRF 1, 3 October 2025 (Rad for Velo, Gemeindevorsteher, as in Vorarlberg)",
    url: "https://www.srf.ch/radio-srf-1/mundart/mundart-in-liechtenstein-a-kle-anders-so-toent-liechtensteinerisch",
  },
  "hlfl-walser": {
    kind: "reference",
    lang: "de",
    authors: "Kurt Wanner",
    year: 2011,
    title: "Walser (Walliser)",
    venue: "Historisches Lexikon des Fürstentums Liechtenstein online (as of 31.12.2011; the first record of the Walser on Triesenberg, an arbitration of 1355)",
    url: "https://historisches-lexikon.li/Walser_(Walliser)",
  },
  "hlfl-rheinberger": {
    kind: "reference",
    lang: "de",
    authors: "Harald Wanger",
    year: 2011,
    title: "Rheinberger, Josef Gabriel",
    venue: "Historisches Lexikon des Fürstentums Liechtenstein online (as of 31.12.2011; the composer's «Wörterbuch des liechtensteinischen Dialekts» of 1896)",
    url: "https://historisches-lexikon.li/Rheinberger,_Josef_Gabriel",
  },
  "hlfl-ruefen": {
    kind: "reference",
    lang: "de",
    authors: "Gertrud Haidvogl",
    year: 2011,
    title: "Rüfen",
    venue: "Historisches Lexikon des Fürstentums Liechtenstein online (as of 31.12.2011; Rüfen, the place names Balzner Röfe and Nendler Röfi, and the «Rüfenot» among the three «Landesnöte»)",
    url: "https://historisches-lexikon.li/R%C3%BCfen",
  },
  "wikipedia-triesenberg": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Triesenberg",
    venue: "German Wikipedia (secondary; the Romance field names Guflina, Runggelina and Lavadina as signs of use before the Walser)",
    url: "https://de.wikipedia.org/wiki/Triesenberg",
  },
  "commons-liechtenstein-pronunciation": {
    kind: "reference",
    lang: "en",
    authors: "Flo Sorg; Plutowiki",
    year: 2019,
    title: "Liechtenstein German pronunciation",
    venue: "Wikimedia Commons (recordings of speakers from Mauren, Schaan and Triesenberg saying the words of the Wikipedia table; CC0 1.0, public domain)",
    url: "https://commons.wikimedia.org/wiki/Category:Liechtenstein_German_pronunciation",
  },
  "wikipedia-zuerichdeutsch": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Zürichdeutsch",
    venue: "German Wikipedia (secondary; Weinland «üüs» against Zurich «öis», and a sample text in the dialect; also used for where Zurich German is spoken and how it varies inside the canton)",
    url: "https://de.wikipedia.org/wiki/Z%C3%BCrichdeutsch",
  },
  "wikipedia-strassenbahn-basel": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Strassenbahn Basel",
    venue: "German Wikipedia («baseldeutsch auch s Drämmli genannt»)",
    url: "https://de.wikipedia.org/wiki/Strassenbahn_Basel",
  },
  "wikipedia-senslerdeutsch": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Senslerdeutsch",
    venue: "German Wikipedia (secondary; «gùgge» for schauen)",
    url: "https://de.wikipedia.org/wiki/Senslerdeutsch",
  },
  "wikipedia-ostschweizer-dialekt": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Ostschweizer Dialekt",
    venue: "German Wikipedia (secondary; «näbis» in Toggenburg and Appenzell)",
    url: "https://de.wikipedia.org/wiki/Ostschweizer_Dialekt",
  },
  /**
   * WHAT THE DIALECT COMPARISON RESTS ON (`lib/dialects/register.ts`).
   *
   * Each of these was opened on 2026-11-26 and read for the forms it is cited
   * for; the register names the map or the section per cell. The Wikipedia
   * articles are secondary and are used as pointers to what they cite; the
   * online Kleiner Sprachatlas is the atlas's own material, redrawn.
   */
  "swisstopo-boundaries": {
    kind: "reference",
    lang: "en",
    authors: "Federal Office of Topography swisstopo",
    year: 2025,
    title: "swissBOUNDARIES3D, release 2025-04",
    venue: "©swisstopo. The municipal boundaries the language map is drawn from; free geodata, source to be named",
    url: "https://www.swisstopo.admin.ch/de/landschaftsmodell-swissboundaries3d",
  },
  "bfs-sprachgebiete-2020": {
    kind: "reference",
    lang: "de",
    authors: "Bundesamt für Statistik (BFS)",
    year: 2022,
    title: "Raumgliederungen der Schweiz: Sprachgebiete 2020",
    venue: "Application of the Swiss municipalities, typology «Sprachgebiete 2020», municipalities as of 1 January 2025",
    url: "https://www.agvchapp.bfs.admin.ch/de/typologies/query",
  },
  "bfs-sprachliche-praktiken-2025": {
    kind: "reference",
    lang: "de",
    authors: "Bundesamt für Statistik (BFS)",
    year: 2025,
    title: "Sprachliche Praktiken in der Schweiz. Ergebnisse der Erhebung zur Sprache, Religion und Kultur 2024",
    venue: "Neuchâtel, BFS-Nummer 1368-2401. Main languages 2023 from the Strukturerhebung",
    url: "https://dam-api.bfs.admin.ch/hub/api/dam/assets/34788128/master",
  },
  "wikipedia-buendnerromanisch": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Bündnerromanisch",
    venue: "German Wikipedia (secondary; used for the five idioms with a written form of their own)",
    url: "https://de.wikipedia.org/wiki/B%C3%BCndnerromanisch",
  },
  "wikipedia-rumantsch-grischun": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Rumantsch Grischun",
    venue: "German Wikipedia (secondary; used for the common written language of 1982)",
    url: "https://de.wikipedia.org/wiki/Rumantsch_Grischun",
  },
  /**
   * ROMANSH, the course of `lib/variety/packs/rm.ts`. Every Romansh word the
   * course prints was looked up here, entry by entry, on 2026-12-16 (each row
   * names the entry id): the Lia Rumantscha's Rumantsch Grischun ⇄ German
   * dictionary, which also prints each verb's full paradigm. Opened through
   * its public search, the one the site itself calls.
   */
  "pledari-grond": {
    kind: "reference",
    lang: "rm",
    authors: "Lia Rumantscha",
    year: 2026,
    title: "Pledari Grond: rumantsch grischun – tudestg, tudestg – rumantsch grischun",
    venue: "Online dictionary of Rumantsch Grischun with verb paradigms, based on the Lia Rumantscha's language database (since 1982); entries opened 2026-12-16",
    url: "https://www.pledarigrond.ch/rumantschgrischun/",
  },
  /** The grammar the Romansh lines' patterns were checked against, by paragraph. */
  "caduff-2006": {
    kind: "reference",
    lang: "rm",
    authors: "Renzo Caduff, Uorschla N. Caprez, Georges Darms",
    year: 2006,
    title: "Grammatica d'instrucziun dal rumantsch grischun",
    venue: "Seminari da rumantsch da l'Universitad da Friburg, edition 2006 (use permitted with the source named); opened 2026-12-16",
    url: "https://webapps.unifr.ch/guides/de/assets/users/_moritz.sommet/Grammaticadinstrucziundalrumantschgrischun_2006.pdf",
  },
  "wikipedia-mattenenglisch": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Mattenenglisch",
    venue: "German Wikipedia (secondary), opened 2026-12-14",
    url: "https://de.wikipedia.org/wiki/Mattenenglisch",
  },
  "wikipedia-walser": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Walser",
    venue: "German Wikipedia (secondary), opened 2026-12-14",
    url: "https://de.wikipedia.org/wiki/Walser",
  },
  "wikipedia-solothurner-dialekt": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Solothurner Dialekt",
    venue: "German Wikipedia (secondary), opened 2026-12-14",
    url: "https://de.wikipedia.org/wiki/Solothurner_Dialekt",
  },
  "srf-zentralschweiz-mundart": {
    kind: "reference",
    lang: "de",
    authors: "Radio SRF 1, Mundart",
    year: 2026,
    title: "Dialekte raten: Woran erkennt man die Mundart der Zentralschweiz?",
    venue: "srf.ch, opened 2026-12-14",
    url: "https://www.srf.ch/radio-srf-1/mundart/dialekte-raten-woran-erkennt-man-die-mundart-der-zentralschweiz",
  },
  "srf-aargauerdeutsch": {
    kind: "reference",
    lang: "de",
    authors: "Radio SRF 1, Mundart",
    year: 2026,
    title: "Dialekte in der Schweiz: Aargauerdeutsch gibt es nicht",
    venue: "srf.ch, opened 2026-12-14",
    url: "https://www.srf.ch/radio-srf-1/mundart/dialekte-in-der-schweiz-aargauerdeutsch-gibt-es-nicht",
  },
  "srf-glarner-mundartwoerter": {
    kind: "reference",
    lang: "de",
    authors: "Radio SRF 1, Mundart",
    year: 2025,
    title: "ESAF im Kanton Glarus: Diese 10 Glarner Mundartwörter müssen Sie kennen",
    venue: "srf.ch, opened 2026-12-14",
    url: "https://www.srf.ch/radio-srf-1/mundart/esaf-im-kanton-glarus-diese-10-glarner-mundartwoerter-muessen-sie-kennen",
  },
  "srf-appenzell-toggenburg": {
    kind: "reference",
    lang: "de",
    authors: "Radio SRF 1, Mundart",
    year: 2026,
    title: "Dialekträtsel Ostschweiz: Was unterscheidet Appenzellerinnen von Toggenburgern?",
    venue: "srf.ch, opened 2026-12-14",
    url: "https://www.srf.ch/radio-srf-1/mundart/dialektratis-ostschweiz-was-unterscheidet-appenzellerinnen-von-toggenburgern",
  },
  "dialektkarten-sds": {
    kind: "reference",
    lang: "de",
    authors: "Sprachatlas der deutschen Schweiz (Hotzenköcherle et al., eds.), digitised by dialektkarten.ch",
    year: 2026,
    title: "Sprachatlas der deutschen Schweiz (SDS), digitised maps, version 3",
    venue: "dialektkarten.ch: 289 SDS maps with their survey points (survey 1939–58; SDS © Francke 1962–1997). Counted per dialect area by scripts/atlas-grid.ts, opened 2026-12-14",
    url: "https://dialektkarten.ch/mapviewer/swg/index.en.html",
  },
  "ksds-online": {
    kind: "reference",
    lang: "de",
    authors: "Christen, Glaser & Friedli (eds.); Schweizerisches Idiotikon",
    year: 2025,
    title: "Kleiner Sprachatlas der deutschen Schweiz — the maps online",
    venue: "kleinersprachatlas.ch. 121 maps redrawn from the SDS survey of 1939–58; each names its SDS volume and map",
    url: "https://www.kleinersprachatlas.ch/karten",
  },
  "idiotikon-oepper-naebis": {
    kind: "reference",
    lang: "de",
    authors: "Landolt, C.",
    year: 2014,
    title: "Säit öpper öppis? ötschwär ötschis? etter ettis? näber näbis? eswär eswas? einwär einwas?",
    venue: "Schweizerisches Idiotikon, Wortgeschichten, 22 May 2014",
    url: "https://www.idiotikon.ch/wortgeschichten/oepper-und-naebis",
  },
  "wikipedia-schweizerdeutsch": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Schweizerdeutsch",
    venue: "German Wikipedia (secondary; used for the division into dialect areas and the plural of the verb)",
    url: "https://de.wikipedia.org/wiki/Schweizerdeutsch",
  },
  "wikipedia-kanton-luzern": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Kanton Luzern, section «Alemannische Dialekte»",
    venue: "German Wikipedia (secondary; used for which parts of the canton speak which kind of Lucerne German)",
    url: "https://de.wikipedia.org/wiki/Kanton_Luzern#Alemannische_Dialekte",
  },
  "wikipedia-buendnerdeutsch": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Bündnerdeutsch",
    venue: "German Wikipedia (secondary; used for the Chur Rhine valley against the Walser dialects)",
    url: "https://de.wikipedia.org/wiki/B%C3%BCndnerdeutsch",
  },
  "wikipedia-churerdeutsch": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Churerdeutsch",
    venue: "German Wikipedia (secondary; used for the k of Chur and its endings in -a)",
    url: "https://de.wikipedia.org/wiki/Churerdeutsch",
  },
  "wikipedia-walliserdeutsch": {
    kind: "reference",
    lang: "de",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Walliserdeutsch",
    venue: "German Wikipedia (secondary; used for where it is spoken, how hard it is to follow and the two text samples)",
    url: "https://de.wikipedia.org/wiki/Walliserdeutsch",
  },
  "sds-atlas": {
    kind: "reference",
    lang: "de",
    authors: "Hotzenköcherle, Schläpfer, Trüb, Zinsli (eds.)",
    year: 1997,
    title: "Sprachatlas der deutschen Schweiz (SDS)",
    venue: "Francke, Bern. Eight volumes, 1962–1997; over 1,500 maps from fieldwork carried out 1939–1958, covering the Alemannic dialects of Switzerland and the Walser dialects of northern Italy",
    // The digital edition, run by the Schweizerisches Idiotikon: every map,
    // with its legend and survey points. Regional forms cite it by volume/map.
    url: "https://sprachatlas.ch/",
  },
  "kleiner-sprachatlas": {
    kind: "reference",
    lang: "de",
    authors: "Christen, Glaser & Friedli (eds.)",
    year: 2010,
    title: "Kleiner Sprachatlas der deutschen Schweiz",
    venue: "Huber, Frauenfeld. The condensed, general-readership edition of the SDS",
    url: "https://www.schwabe.ch/produkt/kleiner-sprachatlas-der-deutschen-schweiz-9783796554001-t-13488",
  },

  "gooskens-2018": {
    authors: "Gooskens, van Heuven, Golubović, Schüppert, Swarte & Voigt",
    year: 2018,
    title: "Mutual intelligibility between closely related languages in Europe",
    venue: "International Journal of Multilingualism 15(2), 169–193",
    url: "https://doi.org/10.1080/14790718.2017.1350185",
  },

  /**
   * Cited for a claim we could NOT confirm.
   *
   * The page asserted "consonant rules predict intelligibility far better than
   * vowel rules, r ≈ −.74 against −.29" as established. The paper is real and
   * does show phonetic distance predicting intelligibility better than lexical
   * distance — but those two coefficients appear in nothing we could open, and
   * a precise number is exactly the kind of thing that must not be stated on
   * trust. The claim is now a hypothesis, which is what this page's own
   * three-way split is for.
   */
  "gooskens-2007": {
    authors: "Gooskens",
    year: 2007,
    title: "The contribution of linguistic factors to the intelligibility of closely related languages",
    venue: "Journal of Multilingual and Multicultural Development 28(6), 445–467",
    url: "https://doi.org/10.2167/jmmd511.0",
  },

  /**
   * The talker-variability finding is part II (1993), not the 1991 first
   * report the page cited. The 1991 paper established that training works at
   * all; 1993 is the one that isolated MANY VOICES as the ingredient that
   * transfers. Citing the wrong one of a numbered series is a small error that
   * makes the claim unverifiable for anyone who goes to check it.
   */
  "lively-1993": {
    authors: "Lively, Logan & Pisoni",
    year: 1993,
    title:
      "Training Japanese listeners to identify English /r/ and /l/. II: The role of phonetic environment and talker variability",
    venue: "Journal of the Acoustical Society of America 94(3), 1242–1255",
    url: "https://pubmed.ncbi.nlm.nih.gov/8408964/",
  },
  "clopper-2004": {
    authors: "Clopper & Pisoni",
    year: 2004,
    title: "Effects of talker variability on perceptual learning of dialects",
    venue: "Language and Speech 47(3), 207–239",
    url: "https://doi.org/10.1177/00238309040470030101",
  },
  "pederson-2010": {
    authors: "Pederson & Guion-Anderson",
    year: 2010,
    title: "Orienting attention during phonetic training facilitates learning",
    venue: "Journal of the Acoustical Society of America 127(2), EL54–EL59",
    url: "https://doi.org/10.1121/1.3292286",
  },
  /**
   * HOW AN EXERCISE IS SHAPED, as opposed to when it is scheduled.
   *
   * `yang-2021` and `kim-webb-2022` below already carry the two decisions the
   * schedule rests on — space it, and ask rather than show. These four are
   * about the sitting itself: what a question should do when the answer is
   * wrong, which direction to ask a word in, and whether mixing the kinds up
   * actually helps. Every one of them is cited on `/practice`, where the
   * learner can check the claim rather than take it.
   *
   * `brunmair-richter-2019` is here as the counterweight and is deliberately
   * not summarised as "interleaving works". It does not always; the moderator
   * is how similar the material is. Citing a meta-analysis and then ignoring
   * what it moderates on would be the same failure as citing nothing.
   */
  "rawson-dunlosky-2011": {
    authors: "Rawson & Dunlosky",
    year: 2011,
    title: "Optimizing schedules of retrieval practice for durable and efficient learning: How much is enough?",
    venue: "Journal of Experimental Psychology: General 140(3), 283–302",
    url: "https://doi.org/10.1037/a0023956",
  },
  "butler-roediger-2008": {
    authors: "Butler & Roediger",
    year: 2008,
    title: "Feedback enhances the positive effects and reduces the negative effects of multiple-choice testing",
    venue: "Memory & Cognition 36(3), 604–616",
    url: "https://doi.org/10.3758/MC.36.3.604",
  },
  "bertsch-2007": {
    authors: "Bertsch, Pesta, Wiscott & McDaniel",
    year: 2007,
    title: "The generation effect: A meta-analytic review",
    venue: "Memory & Cognition 35(2), 201–210",
    url: "https://doi.org/10.3758/BF03193441",
  },
  "brunmair-richter-2019": {
    authors: "Brunmair & Richter",
    year: 2019,
    title: "Similarity matters: A meta-analysis of interleaved learning and its moderators",
    venue: "Psychological Bulletin 145(11), 1029–1052",
    url: "https://doi.org/10.1037/bul0000209",
  },
  "yang-2021": {
    authors: "Yang, Luo, Vadillo, Yu & Shanks",
    year: 2021,
    title: "Testing (quizzing) boosts classroom learning: a systematic and meta-analytic review",
    venue: "Psychological Bulletin 147(4), 399–435",
    url: "https://doi.org/10.1037/bul0000309",
  },
  "roediger-marsh-2005": {
    authors: "Roediger & Marsh",
    year: 2005,
    title: "The positive and negative consequences of multiple-choice testing",
    venue: "Journal of Experimental Psychology: Learning, Memory, and Cognition 31(5), 1155–1159",
    url: "https://doi.org/10.1037/0278-7393.31.5.1155",
  },
  "linacre-2006": {
    kind: "reference",
    lang: "en",
    authors: "Linacre",
    year: 2006,
    title: "Computer adaptive tests (CAT), item selection, standard errors and stopping rules",
    venue: "Rasch Measurement Transactions 20(2), 1062",
    url: "https://www.rasch.org/rmt/rmt202f.htm",
  },
  "yang-2023": {
    authors: "Yang, Li, Zhao, Luo & Shanks",
    year: 2023,
    title: "Do practice tests (quizzes) reduce or provoke test anxiety? A meta-analytic review",
    venue: "Educational Psychology Review 35, 87",
    url: "https://doi.org/10.1007/s10648-023-09801-w",
  },
  "holzknecht-harding": {
    authors: "Holzknecht & Harding",
    year: 2024,
    title: "Repeating the listening text: effects on listener performance, metacognitive strategy use and anxiety",
    venue: "TESOL Quarterly 58(1), 451–478",
    url: "https://doi.org/10.1002/tesq.3249",
  },
  "fide-handbuch-2023": {
    kind: "reference",
    lang: "de",
    authors: "fide (SEM / Secrétariat fide)",
    year: 2023,
    title: "fide-Test: Handbuch",
    venue: "fide-info.ch",
    url: "https://fide-info.ch/doc/3151/fide_Test_Handbuch_D_Juli_2023.pdf",
  },
  "kim-webb-2022": {
    authors: "Kim & Webb",
    year: 2022,
    title: "The effects of spaced practice on second language learning: a meta-analysis",
    venue: "Language Learning 72(2), 269–319",
    url: "https://doi.org/10.1111/lang.12479",
  },
  "montero-perez-2013": {
    authors: "Montero Perez, Van Den Noortgate & Desmet",
    year: 2013,
    title: "Captioned video for L2 listening and vocabulary learning: a meta-analysis",
    venue: "System 41(3), 720–739",
    url: "https://doi.org/10.1016/j.system.2013.07.013",
  },
  "sakai-moorman-2018": {
    authors: "Sakai & Moorman",
    year: 2018,
    title: "Can perception training improve the production of second language phonemes?",
    venue: "Applied Psycholinguistics 39(1), 187–224",
    url: "https://doi.org/10.1017/S0142716417000418",
  },
  /**
   * The corpus that shows dialect writing is digitally normal here — and, in
   * the same breath, why Heidi records its own speakers: it is free for
   * academic NON-COMMERCIAL research, like every other Swiss German corpus we
   * found. That licence is the reason `capabilities.licensedAudio` is false.
   */
  "whatsup-uzh": {
    authors: "Stark et al., University of Zurich",
    year: 2020,
    title: "What's up, Switzerland? — a corpus of Swiss WhatsApp messages",
    venue: "617 chats, 944 consenting participants, 5.1M tokens",
    url: "https://whatsup.linguistik.uzh.ch/",
  },
  "bergsma-2014": {
    authors: "Bergsma, Swarte & Gooskens",
    year: 2014,
    title: "Does instruction about phonological correspondences contribute to the intelligibility of a closely related language?",
    venue: "Dutch Journal of Applied Linguistics 3(1), 45–61",
    url: "https://doi.org/10.1075/dujal.3.1.03ber",
  },
  /**
   * SWISS GERMAN LANGUAGE TECHNOLOGY — a third kind of claim again.
   *
   * The acquisition papers above support "this is how people learn"; the
   * atlases support "this form is spoken there". These support "this is what a
   * computer can currently do with this language", which is the subject of the
   * technology page and the evidence behind §8's refusal to claim dialect
   * transcription.
   *
   * Almost none of them have a DOI, and that is not a quality signal: this
   * field publishes at ACL and its workshops, where the Anthology record IS
   * the permanent citable identifier — more stable than most DOIs, and free to
   * read. The reachability test widened to admit those records rather than
   * pretending an arXiv link is a journal.
   *
   * EVERY FIGURE QUOTED FROM THESE ON THE SITE WAS READ FROM THE PAPER, not
   * from its abstract. Where a paper and its distribution page disagree — the
   * exact META-SHARE variant on STT4SG-350 — the site says the general thing
   * both support rather than picking one.
   */
  "archimob": {
    authors: "Samardžić, Scherrer & Glaser",
    year: 2016,
    title: "ArchiMob — A Corpus of Spoken Swiss German",
    venue: "Proceedings of LREC 2016, 4061–4066, Portorož",
    url: "https://aclanthology.org/L16-1641/",
  },
  "swiss-parliaments": {
    authors: "Plüss, Neukom, Scheller & Vogel",
    year: 2021,
    title: "Swiss Parliaments Corpus, an Automatically Aligned Swiss German Speech to Standard German Text Corpus",
    venue: "Proceedings of the Swiss Text Analytics Conference 2021, CEUR-WS Vol-2957",
    url: "https://ceur-ws.org/Vol-2957/",
  },
  "swissdial": {
    authors: "Dogan-Schönberger, Mäder & Hofmann",
    year: 2021,
    // Named as a preprint on purpose: it has no venue, and citing it as a
    // conference paper would be a claim about peer review that is not true.
    title: "SwissDial: Parallel Multidialectal Corpus of Spoken Swiss German",
    venue: "arXiv preprint 2103.11401 — not peer-reviewed",
    url: "https://doi.org/10.48550/arXiv.2103.11401",
  },
  "sds-200": {
    authors: "Plüss, Hürlimann, Cuny, Stöckli, Kapotis, Hartmann, Ulasik, Scheller, Schraner, Jain, Deriu, Cieliebak & Vogel",
    year: 2022,
    title: "SDS-200: A Swiss German Speech to Standard German Text Corpus",
    venue: "Proceedings of LREC 2022, 3250–3256, Marseille",
    url: "https://aclanthology.org/2022.lrec-1.347/",
  },
  "stt4sg-350": {
    authors: "Plüss, Deriu, Schraner, Paonessa, Hartmann, Schmidt, Scheller, Hürlimann, Samardžić, Vogel & Cieliebak",
    year: 2023,
    title: "STT4SG-350: A Speech Corpus for All Swiss German Dialect Regions",
    venue: "Proceedings of ACL 2023 (Short Papers), 1763–1772, Toronto",
    url: "https://doi.org/10.18653/v1/2023.acl-short.150",
  },
  "whisper-gsw": {
    authors: "Dolev, Lutz & Aepli",
    year: 2024,
    title: "Does Whisper Understand Swiss German? An Automatic, Qualitative and Human Evaluation",
    venue: "Proceedings of VarDial 2024, 28–40, Mexico City",
    url: "https://doi.org/10.18653/v1/2024.vardial-1.3",
  },
  "whisper-finetune": {
    authors: "Timmel, Paonessa, Vogel, Perruchoud & Kakooee",
    year: 2025,
    title: "Fine-tuning Whisper on Low-Resource Languages for Real-World Applications",
    venue: "Proceedings of the Swiss Text Analytics Conference 2025",
    url: "https://aclanthology.org/2025.swisstext-1.5/",
  },
  "swissbert": {
    authors: "Vamvas, Graën & Sennrich",
    year: 2023,
    title: "SwissBERT: The Multilingual Language Model for Switzerland",
    venue: "Proceedings of the Swiss Text Analytics Conference 2023, 54–69",
    url: "https://aclanthology.org/2023.swisstext-1.6/",
  },
  "swissbert-gsw": {
    authors: "Vamvas, Aepli & Sennrich",
    year: 2024,
    title: "Modular Adaptation of Multilingual Encoders to Written Swiss German Dialect",
    venue: "Proceedings of the 1st Workshop on Modular and Open Multilingual NLP, 16–23, St Julians",
    url: "https://doi.org/10.18653/v1/2024.moomin-1.3",
  },
  "vardial-2019": {
    authors: "Zampieri, Malmasi, Scherrer, Samardžić, Tyers, Silfverberg, Klyueva, Pan, Huang, Ionescu, Butnaru & Jauhiainen",
    year: 2019,
    title: "A Report on the Third VarDial Evaluation Campaign",
    venue: "Proceedings of VarDial 2019, 1–16, Ann Arbor. Best macro F1 on four Swiss German dialect areas: 0.76",
    url: "https://aclanthology.org/W19-1401/",
  },
  "tts-comparison": {
    authors: "Bollinger, Deriu & Vogel",
    year: 2023,
    title: "Text-to-Speech Pipeline for Swiss German — A Comparison",
    venue: "arXiv preprint 2305.19750 — not peer-reviewed",
    url: "https://doi.org/10.21256/zhaw-30250",
  },
  "tts-voice-adaptation": {
    authors: "Stucki, Deriu & Cieliebak",
    year: 2025,
    title: "Voice Adaptation for Swiss German",
    venue: "arXiv preprint 2505.22054 — submitted, not yet accepted",
    url: "https://doi.org/10.48550/arXiv.2505.22054",
  },
  "apertus": {
    authors: "Project Apertus (EPFL, ETH Zurich & CSCS)",
    year: 2025,
    title: "Apertus: Democratizing Open and Compliant LLMs for Global Language Environments",
    venue: "arXiv preprint 2509.14233. Swiss German appears as 6,000 post-training instruction examples; no dialect evaluation is reported",
    url: "https://doi.org/10.48550/arXiv.2509.14233",
  },
  /**
   * The spelling convention — a REFERENCE, and a proposal rather than a
   * standard.
   *
   * It matters that this is filed as a reference work and described as
   * recommendations: the single most tempting wrong sentence about Swiss
   * German is that it has a standard spelling called Dieth. It does not. The
   * corpora that use it say so in the same breath as reporting that their own
   * transcribers applied it inconsistently.
   */
  "dieth": {
    kind: "reference",
    lang: "gsw",
    authors: "Dieth",
    year: 1986,
    title: "Schwyzertütschi Dialäktschrift",
    venue:
      "2nd edition, Sauerländer, Aarau; first published 1938 as recommendations of a commission of the Neue Helvetische Gesellschaft. Widely used in dialectology, applied inconsistently even within one corpus, and unknown to most writers — a proposal, not an orthographic standard",
    // The same kind of record this file already accepts for the SDS atlas: a
    // standing reference work with no DOI, described where a reader can check
    // the claim. A library catalogue was tried first and redirected away.
    url: "https://de.wikipedia.org/wiki/Dieth-Schreibung",
  },
  "clarke-garrett-2004": {
    authors: "Clarke & Garrett",
    year: 2004,
    title: "Rapid adaptation to foreign-accented English",
    venue: "Journal of the Acoustical Society of America 116(6), 3647–3658",
    url: "https://doi.org/10.1121/1.1815131",
  },
  /**
   * WHAT A LEARNER ALREADY HAS, beyond the sibling language: the three
   * sources behind «Weitere Sprachen» in the profile. Each abstract was
   * opened on 3 December 2026 (the publisher's page for Rothman, the Crossref
   * record for the other two, whose publisher pages refused the request).
   *
   * What they carry, and no more: de Groot & Keijzer is ONE experiment (60
   * word pairs, experienced learners, a retest after a week) in which
   * cognates were easier to learn and less forgotten. Rothman and Bardel &
   * Falk are about the transfer of GRAMMAR into a third language and disagree
   * on which known language transfers; neither is about single words, and the
   * page that cites them says that applying them to words is our judgement.
   * Two papers on the cognate facilitation effect in word recognition (Costa
   * et al. 2000; Lemhöfer et al. 2004) are deliberately NOT here: their
   * abstracts could not be opened.
   */
  "de-groot-keijzer-2000": {
    authors: "de Groot & Keijzer",
    year: 2000,
    title:
      "What is hard to learn is easy to forget: the roles of word concreteness, cognate status, and word frequency in foreign-language vocabulary learning and forgetting",
    venue: "Language Learning 50(1), 1–56",
    url: "https://doi.org/10.1111/0023-8333.00110",
  },
  "rothman-2015": {
    authors: "Rothman",
    year: 2015,
    title:
      "Linguistic and cognitive motivations for the Typological Primacy Model (TPM) of third language (L3) transfer: timing of acquisition and proficiency considered",
    venue: "Bilingualism: Language and Cognition 18(2), 179–190",
    url: "https://doi.org/10.1017/S136672891300059X",
  },
  "bardel-falk-2007": {
    authors: "Bardel & Falk",
    year: 2007,
    title: "The role of the second language in third language acquisition: the case of Germanic syntax",
    venue: "Second Language Research 23(4), 459–484",
    url: "https://doi.org/10.1177/0267658307080557",
  },
  /**
   * THE DICTIONARIES THE KIN WAS READ IN (`lib/variety/packs/gsw-zh-kin.ts`):
   * what a French, Italian or English word means is a claim about THAT
   * language, so it cites that language's dictionary, by entry.
   */
  "wiktionary-fr": {
    kind: "reference",
    lang: "fr",
    authors: "Wiktionnaire contributors",
    year: 2026,
    title: "Wiktionnaire",
    venue: "The French Wiktionary; the entry of each French word named, read on 3 December 2026",
    url: "https://fr.wiktionary.org/",
  },
  "wiktionary-it": {
    kind: "reference",
    lang: "it",
    authors: "Wikizionario contributors",
    year: 2026,
    title: "Wikizionario",
    venue: "The Italian Wiktionary; the entry of each Italian word named, read on 3 December 2026",
    url: "https://it.wiktionary.org/",
  },
  "wiktionary-en": {
    kind: "reference",
    lang: "en",
    authors: "Wiktionary contributors",
    year: 2026,
    title: "Wiktionary",
    venue: "The English Wiktionary; the entry of each English word named, read on 3 and 24 December 2026",
    url: "https://en.wiktionary.org/",
  },
  "wiktionary-de": {
    kind: "reference",
    lang: "de",
    authors: "Wiktionary contributors",
    year: 2026,
    title: "Wiktionary (Deutsch)",
    venue:
      "The German Wiktionary; the entry of each German word named, read on 10 December 2026. It labels register (derb, umgangssprachlich, familiär, Medizin) and lists synonyms",
    url: "https://de.wiktionary.org/",
  },
  /**
   * SWISS STANDARD GERMAN, the course written for learners from zero (A09).
   *
   * The Federal Chancellery's house rules are the closest thing Switzerland
   * has to an official statement of how it writes German: no ß, «Velo»,
   * «parkieren», «Ferien», «innert», 14.30 Uhr, Fr. 15.40, the letter's
   * opening and closing. Each convention the course teaches cites its
   * Randziffer (`variety/packs/de-ch-conventions.ts`); the course's lines
   * name it as the authority for what makes them Swiss.
   */
  schreibweisungen: {
    kind: "reference",
    lang: "de",
    authors: "Schweizerische Bundeskanzlei",
    year: 2013,
    title: "Schreibweisungen. Weisungen der Bundeskanzlei zur Schreibung und zu Formulierungen in den deutschsprachigen amtlichen Texten des Bundes",
    venue: "2nd, updated edition 2013 (corrected 2015); the federal administration's rules for written German in Switzerland",
    venueIn: {
      de: "2., aktualisierte Auflage 2013 (korrigierte Ausgabe 2015); die Regeln der Bundesverwaltung für geschriebenes Deutsch in der Schweiz",
    },
    url: "https://www.bk.admin.ch/dam/de/sd-web/YVHazXZRkqKn/schreibweisungen.pdf",
  },
  /** The genders, forms and meanings of the Swiss Standard German word list; it marks Swiss words «schweizerisch». */
  "duden-online": {
    kind: "reference",
    lang: "de",
    authors: "Dudenredaktion",
    year: 2026,
    title: "Duden online: Wörterbuch",
    venue: "The online edition of the Duden dictionary, read on 16 December 2026; it gives each noun's gender and marks Swiss usage «schweizerisch»",
    url: "https://www.duden.de/woerterbuch",
  },
  /**
   * SWISS ITALIAN (`it-CH`, the course `it-ch`, building). The words of
   * Standard Italian as it is written and said in Ticino and Italian-speaking
   * Graubünden, and the Swiss words (elvetismi) it has beside Italy's. Each
   * was opened on 16 December 2026 and is cited only for what it says.
   */
  "treccani-vocabolario": {
    kind: "reference",
    lang: "it",
    authors: "Istituto della Enciclopedia Italiana",
    year: 2026,
    title: "Vocabolario Treccani",
    venue: "The online dictionary of Standard Italian; it vouches for the ordinary Italian words of the Swiss Italian course's lines, not for anything Swiss",
    url: "https://www.treccani.it/vocabolario/",
  },
  "pandolfi-casoni-2009": {
    kind: "reference",
    lang: "it",
    authors: "Pandolfi, E. M. & Casoni, M.",
    year: 2009,
    title: "Aspetti dell'italiano in Svizzera",
    venue:
      "Osservatorio linguistico della Svizzera italiana, presentation for the Federal Chancellery (2009): classes of elvetismi and the elvetismi in the Zingarelli 2005 and 2007 (slides 13–17), among them azione, autopostale, cancelleria, Natel, nota, vignetta and trattanda",
    url: "https://www.bk.admin.ch/dam/it/sd-web/wUwCoSQs19m1/objekt_26340.pdf",
  },
  "moretti-2011": {
    kind: "reference",
    lang: "it",
    authors: "Moretti, B.",
    year: 2011,
    title: "Svizzera, italiano di",
    venue: "Enciclopedia dell'Italiano, Istituto della Enciclopedia Italiana (Treccani); the lexicon section names cassa malati, auto postale, nota, classatore, mappetta, vignetta and trattanda",
    url: "https://www.treccani.it/enciclopedia/italiano-di-svizzera_%28Enciclopedia-dell%27Italiano%29/",
  },
  "wikipedia-italiano-svizzera": {
    kind: "reference",
    lang: "it",
    authors: "Wikipedia contributors",
    year: 2026,
    title: "Lingua italiana in Svizzera",
    venue:
      "The Italian Wikipedia, revision of 24 October 2026, read on 16 December 2026; secondary, citing Lo Svizzionario (2002). Its table of words from the other national languages (licenza di condurre, ribasso, ritorno, classatore) and the section on public institutions (NPA, Postomat)",
    url: "https://it.wikipedia.org/wiki/Lingua_italiana_in_Svizzera",
  },
  "ch-licenza-di-condurre": {
    kind: "reference",
    lang: "it",
    authors: "Confederazione Svizzera (ch.ch)",
    year: 2026,
    title: "Ottenere la licenza di condurre",
    venue: "The federal portal for the public: «licenza di condurre» as the official Swiss Italian term for a driving license",
    url: "https://ch.ch/it/veicoli-e-traffico/licenze-di-condurre/ottenere-la-licenza-di-condurre",
  },
  "lugano-controllo-abitanti": {
    kind: "reference",
    lang: "it",
    authors: "Città di Lugano",
    year: 2026,
    title: "Controllo abitanti",
    venue: "The City of Lugano's page for its residents' office, read on 16 December 2026: «Controllo abitanti», «Cancelleria comunale», «annuncio arrivo», «certificato domicilio», «cambiamenti di attinenza», «tassa sul sacco». The words a Ticino Comune uses, not a statement of any procedure",
    url: "https://www.lugano.ch/it/la-mia-citta/amministrazione/dicasteri-divisioni/dicastero-istituzioni/amministrazione-generale/controllo-abitanti.html",
  },
  "co-art-257a": {
    kind: "reference",
    lang: "it",
    authors: "Confederazione Svizzera",
    year: 1911,
    title: "Codice delle obbligazioni (RS 220), art. 257a",
    venue: "The Swiss Code of Obligations in Italian: «Le spese accessorie sono la remunerazione dovuta per le prestazioni fornite dal locatore o da un terzo in relazione all'uso della cosa»; read in the bilingual edition of the official text",
    url: "https://www.droit-bilingue.ch/it-en/2/22/220-257a-287.html",
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

/**
 * What follows the title, for this reader. An article's journal and pages are
 * the same in every language. What a reference work has there is a sentence
 * ABOUT it, written in English: it is shown in the reader's language or not
 * at all, never as an English sentence on a German page.
 */
function venueFor(s: Source, locale?: string): string | null {
  if (!locale || locale === "en" || s.kind !== "reference") return (locale && s.venueIn?.[locale]) || s.venue;
  return s.venueIn?.[locale] ?? null;
}

/** The reference as a reader expects to see it: authors, year, title, venue. */
export function citation(id: SourceId, locale?: string): string {
  const s: Source = SOURCES[id];
  const venue = venueFor(s, locale);
  return `${s.authors} ${s.year}. ${s.title}.${venue ? ` ${venue}.` : ""}`;
}

/**
 * The language this reference is printed in, where it is not the page's: English for an article, a
 * work's own for a title that stands alone. Undefined where its note is in the reader's language.
 */
export function citedIn(id: SourceId, locale?: string): string | undefined {
  const s: Source = SOURCES[id];
  const venue = venueFor(s, locale);
  if (venue === null) return s.lang;
  return venue === s.venue ? "en" : undefined;
}

/** Short form for a dense list — "Clopper & Pisoni 2004". */
export function shortCitation(id: SourceId): string {
  const s = SOURCES[id];
  return `${s.authors} ${s.year}`;
}
