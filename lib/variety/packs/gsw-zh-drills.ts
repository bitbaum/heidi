import type { GrammarDrill, GrammarTopic } from "../pack.ts";

/**
 * The drill sets of the Zurich German grammar topics (`GrammarDrill`).
 *
 * WHY A SIBLING FILE. The grammar page shows a topic's two or three
 * `examples` and must stay that short; practice needs depth. G, 2026-12-06,
 * after training the modal verbs: "all the questions there are the same,
 * there are very few of them … it's too easy … there is zero thought put
 * into them." The topic had three examples, so a sitting had six questions.
 * These are the sentences a sitting draws from instead, kept out of
 * `gsw-zh.ts` so the pack's topic list still reads as a list of topics.
 *
 * HOW THEY WERE WRITTEN. By hand, one situation each (tram, shop, office,
 * day care, doctor, flat share, pool, restaurant, counter), no two on one
 * frame. Spelling is the pack's own: every form here is one the vocabulary,
 * the paradigms or a published scene line already writes (nöd, hät, gaht,
 * mues/müend, cha/chönd, wott/wänd, darf/dörfed, söll/sött, möcht), and
 * two words are not in the pack yet («sin», «mitmache»). Like the rest of
 * the pack they still await a native Zurich reviewer; the lines the author
 * was least sure of were listed for that reader when the set was added.
 *
 * WHAT EACH WAY OF ASKING IS FOR.
 *   choose  a form: the person, the neighbouring modal, the participle. The
 *           wrong options are the real mistakes: another person's form, the
 *           word next door, and the German form somebody reaches for.
 *   build   word order: the infinitive at the end, the modal before it in a
 *           subordinate clause («wänn ich söll ufhöre», a published line),
 *           «ha nöd chönne cho». One extra tile is the German form.
 *   write   the whole sentence. Typed, it is Hard.
 *
 * IDS ARE PERMANENT. A drill's id is part of its question's id, which keys a
 * learner's history; reword a sentence freely, never rename it.
 */
const choose = (id: string, target: string, bridge: string, gap: string, decoys: readonly [string, string, string]): GrammarDrill => ({
  id,
  target,
  bridge,
  ask: "choose",
  gap,
  decoys,
});
const build = (id: string, target: string, bridge: string, ...decoys: string[]): GrammarDrill => ({ id, target, bridge, ask: "build", decoys });
const write = (id: string, target: string, bridge: string): GrammarDrill => ({ id, target, bridge, ask: "write" });

export const GSW_ZH_DRILLS: Readonly<Record<string, readonly GrammarDrill[]>> = {
  /**
   * MODALS. Every person (ich, du, er/si/es, mir, ihr, si, Sie) of chönne,
   * müesse, wele, dörfe and sölle, with möcht; the infinitive at the end; the
   * modal in a subordinate clause; «mues nöd» (need not) against «darf nöd»
   * (must not); the past, which is the perfect with two infinitives («ha nöd
   * chönne cho»); and the polite forms (chönnted Sie, möchted Sie, sött).
   */
  modals: [
    // The form for the person.
    choose("billett-chaufe", "Ich mues no es Billett chaufe.", "Ich muss noch eine Fahrkarte kaufen.", "mues", ["muesch", "müend", "muss"]),
    choose("churz-haelfe", "Chasch mir churz hälfe?", "Kannst du mir kurz helfen?", "Chasch", ["Cha", "Chönd", "Kannst"]),
    choose("marco-buero", "De Marco cha hüt nöd is Büro cho.", "Marco kann heute nicht ins Büro kommen.", "cha", ["chasch", "chönd", "kann"]),
    choose("frei-neh", "Si wott am Mäntig frei neh.", "Sie will am Montag frei nehmen.", "wott", ["wotsch", "wänd", "will"]),
    choose("umstiige", "Mir müend am Hauptbahnhof umstiige.", "Wir müssen am Hauptbahnhof umsteigen.", "müend", ["mues", "chönd", "müssen"]),
    choose("garderobe", "Ihr chönd d Jagge i de Garderobe lah.", "Ihr könnt die Jacken in der Garderobe lassen.", "chönd", ["chasch", "chönne", "könnt"]),
    choose("nachbere-fescht", "D Nachbere wänd am Samschtig es Fescht mache.", "Die Nachbarn wollen am Samstag ein Fest machen.", "wänd", ["wott", "händ", "wollen"]),
    choose("parkiere", "Dörfed Sie da parkiere?", "Dürfen Sie hier parkieren?", "Dörfed", ["Darf", "Darfsch", "Dürfen"]),
    choose("underschriibe", "Sie müend da underschriibe.", "Sie müssen hier unterschreiben.", "müend", ["mues", "dörfed", "müssen"]),
    choose("cha-passiere", "Das cha scho mal passiere.", "Das kann schon mal passieren.", "cha", ["chasch", "chönd", "müend"]),
    choose("glace", "Wotsch au es Glace?", "Willst du auch ein Eis?", "Wotsch", ["Wott", "Wänd", "Willst"]),
    choose("no-nöd-is-wasser", "Ihr dörfed no nöd is Wasser.", "Ihr dürft noch nicht ins Wasser.", "dörfed", ["darf", "chönd", "dürft"]),
    // Which modal: must not against need not, should against must, would like.
    choose("trottoir", "Mit em Velo darfsch nöd uf s Trottoir.", "Mit dem Fahrrad darfst du nicht aufs Trottoir.", "darfsch", ["muesch", "darf", "darfst"]),
    choose("nöd-warte", "Du muesch nöd warte, ich chume grad.", "Du brauchst nicht zu warten, ich komme gleich.", "muesch", ["darfsch", "mues", "musst"]),
    choose("bitte-zale", "Ich möcht bitte zale.", "Ich möchte bitte zahlen.", "möcht", ["möchted", "mag", "möchte"]),
    choose("chind-abhole", "Wer söll hüt d Chind abhole?", "Wer soll heute die Kinder abholen?", "söll", ["sölled", "sött", "soll"]),
    choose("weniger-schaffe", "Er sött weniger schaffe, seit de Dokter.", "Er sollte weniger arbeiten, sagt der Arzt.", "sött", ["söll", "mues", "sollte"]),
    choose("gruess-uusrichte", "Ich söll dir en Gruess vo de Anna uusrichte.", "Ich soll dir von Anna einen Gruss ausrichten.", "söll", ["sött", "mues", "soll"]),
    // The polite forms.
    choose("dusse-hocke", "Möchted Sie lieber dusse hocke?", "Möchten Sie lieber draussen sitzen?", "Möchted", ["Möcht", "Dörfed", "Möchten"]),
    choose("formular-erchlaere", "Chönnted Sie mir das Formular erchläre?", "Könnten Sie mir das Formular erklären?", "Chönnted", ["Chönd", "Chönnt", "Könnten"]),
    // Word order: the infinitive at the end, the modal before it in a subordinate clause.
    build("sitzig-cho", "Ich cha morn leider nöd a d Sitzig cho.", "Ich kann morgen leider nicht an die Sitzung kommen.", "kommen"),
    build("wil-poschte", "Ich chume spööter, wil ich no mues poschte.", "Ich komme später, weil ich noch einkaufen muss.", "muss"),
    build("oeb-cho", "Ich weiss nöd, öb ich morn cha cho.", "Ich weiss nicht, ob ich morgen kommen kann.", "kann"),
    build("dass-schaffe", "Si seit, dass si hüt lang mues schaffe.", "Sie sagt, dass sie heute lange arbeiten muss.", "muss"),
    build("wo-usstiige", "Chasch du mir säge, wo ich mues usstiige?", "Kannst du mir sagen, wo ich aussteigen muss?", "muss"),
    build("finke-mitbringe", "Müend mir d Finke sälber mitbringe?", "Müssen wir die Hausschuhe selbst mitbringen?", "müssen"),
    build("nöd-choche", "Du muesch hüt nöd choche.", "Du brauchst heute nicht zu kochen.", "darfsch"),
    build("wott-nöd-mues", "Ich wott nöd, aber ich mues.", "Ich will nicht, aber ich muss.", "will"),
    // The past: the perfect with two infinitives.
    build("nummere-zieh", "Mir händ zerscht e Nummere müesse zieh.", "Wir haben zuerst eine Nummer ziehen müssen.", "müend"),
    build("chrank-nöd-cho", "Er hät nöd chönne cho, wil er chrank isch.", "Er hat nicht kommen können, weil er krank ist.", "cha"),
    build("chind-use", "D Chind händ nöd dörfe use.", "Die Kinder durften nicht hinaus.", "dörfed"),
    build("dokter-erreiche", "Ich ha de Dokter nöd chönne erreiche.", "Ich habe den Arzt nicht erreichen können.", "cha"),
    build("hett-nöd-zale", "Das hett er nöd müesse zale.", "Das hätte er nicht bezahlen müssen.", "hät"),
    build("formular-usfülle", "Si händ s Formular nöd wele usfülle.", "Sie wollten das Formular nicht ausfüllen.", "wänd"),
    // Written whole.
    write("tram-verwütsche", "Ich ha s Tram nöd chönne verwütsche.", "Ich habe das Tram nicht erwischen können."),
    write("samschtig-iispringe", "Si hät am Samschtig müesse iispringe.", "Sie hat am Samstag einspringen müssen."),
    write("nöd-unhöflich", "Mir händ nöd wele unhöflich si.", "Wir wollten nicht unhöflich sein."),
    write("nöd-mitmache", "Er hät nöd dörfe mitmache.", "Er durfte nicht mitmachen."),
    write("langsamer-rede", "Chönnted Sie bitte langsamer rede?", "Könnten Sie bitte langsamer sprechen?"),
    write("öppis-frage", "Darf ich öppis frage?", "Darf ich etwas fragen?"),
    write("möcht-aber-cha-nöd", "Ich möcht gärn, aber ich cha nöd.", "Ich möchte gern, aber ich kann nicht."),
    write("muesch-nöd-wotsch", "Du muesch nöd, wänn du nöd wotsch.", "Du musst nicht, wenn du nicht willst."),
    write("dörfed-nöd-ine", "Mir dörfed da nöd ine.", "Wir dürfen hier nicht hinein."),
    write("morn-ufstah", "Wänn muesch du morn ufstah?", "Wann musst du morgen aufstehen?"),
    write("schue-abzieh", "Ihr müend d Schue abzieh.", "Ihr müsst die Schuhe ausziehen."),
    write("öppis-mitbringe", "Söll ich dir öppis mitbringe?", "Soll ich dir etwas mitbringen?"),
    write("sött-mer-nöd", "Das sött mer nöd mache.", "Das sollte man nicht machen."),
    write("summer-zügle", "Si wänd im Summer zügle.", "Sie wollen im Sommer umziehen."),
    write("lieber-hei", "Wotsch nöd lieber hei gah?", "Willst du nicht lieber nach Hause gehen?"),
    write("kreisbüro", "Chönd Sie mir säge, wo s Kreisbüro isch?", "Können Sie mir sagen, wo das Kreisbüro ist?"),
  ],

  /**
   * VERB ORDER. Two or three verbs at the end of the clause, in the order
   * German does not use: the modal or «lah» first, as an infinitive (never a
   * participle), then the verb it governs.
   */
  "verb-order": [
    choose("nöd-chönne-schaffe", "Er hät hüt nöd chönne schaffe.", "Er hat heute nicht arbeiten können.", "chönne", ["chönnt", "chönd", "können"]),
    choose("wohnig-lah-putze", "Mir händ d Wohnig lah putze.", "Wir haben die Wohnung reinigen lassen.", "lah", ["laht", "glaa", "lassen"]),
    choose("zug-müesse-neh", "Si hät de Zug müesse neh.", "Sie hat den Zug nehmen müssen.", "müesse", ["mues", "müend", "müssen"]),
    choose("nöd-wele-säge", "Ich ha das nöd wele säge.", "Ich habe das nicht sagen wollen.", "wele", ["wott", "wänd", "wollen"]),
    build("nöd-chönne-iichaufe", "Ich ha geschter nöd chönne iichaufe.", "Ich habe gestern nicht einkaufen können.", "können"),
    build("termin-lah-gä", "Ich ha mir en Termin lah gä.", "Ich habe mir einen Termin geben lassen.", "lassen"),
    build("früe-is-bett", "D Chind händ früe müesse is Bett.", "Die Kinder mussten früh ins Bett.", "müend"),
    build("nöd-lang-sueche", "Ich ha nöd lang müesse sueche.", "Ich habe nicht lange suchen müssen.", "suchen"),
    build("auto-müesse-lah-flicke", "Si hät s Auto müesse lah flicke.", "Sie hat das Auto flicken lassen müssen.", "lassen"),
    build("dass-nöd-häsch-chönne", "Ich weiss, dass du nöd häsch chönne cho.", "Ich weiss, dass du nicht hast kommen können.", "kommen"),
    write("lang-müesse-warte", "Ich ha lang müesse warte.", "Ich habe lange warten müssen."),
    write("nöd-wele-warte", "Er hät nöd wele warte.", "Er hat nicht warten wollen."),
    write("chönne-schlafe", "Häsch chönne schlafe?", "Hast du schlafen können?"),
    write("nöd-dörfe-säge", "Mir händ s nöd dörfe säge.", "Wir haben es nicht sagen dürfen."),
    write("lah-si", "Ich ha s lah si.", "Ich habe es sein lassen."),
  ],

  /**
   * PARTICIPLES. «ge-» is «g-» (gsi, gha, gseit, gfunde) and is gone before
   * k/ch, p, t and g (cho, kauft, trunke, gange). The German participle is
   * always one of the wrong options, the infinitive another.
   */
  participles: [
    choose("wo-gsi", "Wo bisch geschter gsi?", "Wo bist du gestern gewesen?", "gsi", ["gha", "si", "gewesen"]),
    choose("schöne-tag-gha", "Häsch en schöne Tag gha?", "Hast du einen schönen Tag gehabt?", "gha", ["gsi", "ha", "gehabt"]),
    choose("hei-gange", "Si isch scho hei gange.", "Sie ist schon nach Hause gegangen.", "gange", ["gah", "cho", "gegangen"]),
    choose("bier-trunke", "Mir händ zäme es Bier trunke.", "Wir haben zusammen ein Bier getrunken.", "trunke", ["trinke", "gesse", "getrunken"]),
    choose("wer-gseit", "Wer hät das gseit?", "Wer hat das gesagt?", "gseit", ["säge", "gseh", "gesagt"]),
    choose("schlüssel-gfunde", "Ich ha de Schlüssel nöd gfunde.", "Ich habe den Schlüssel nicht gefunden.", "gfunde", ["finde", "gsuecht", "gefunden"]),
    build("brot-kauft", "Ich ha s Brot scho kauft.", "Ich habe das Brot schon gekauft.", "gekauft"),
    build("zmittag-gesse", "Händ er scho Zmittag gesse?", "Habt ihr schon zu Mittag gegessen?", "gegessen"),
    build("bus-cho", "De Bus isch grad cho.", "Der Bus ist gerade gekommen.", "gekommen"),
    build("päckli-bracht", "Si hät s Päckli uf d Poscht bracht.", "Sie hat das Paket auf die Post gebracht.", "gebracht"),
    build("go-wandere-gange", "Mir sind am Sunntig go wandere gange.", "Wir sind am Sonntag wandern gegangen.", "gegangen"),
    write("nüme-dört-gsi", "Ich bi scho lang nüme dört gsi.", "Ich bin schon lange nicht mehr dort gewesen."),
    write("was-gmacht", "Was häsch gmacht?", "Was hast du gemacht?"),
    write("nüt-gesse", "Er hät nüt gesse.", "Er hat nichts gegessen."),
    write("bus-verpasst", "Ich ha de Bus verpasst.", "Ich habe den Bus verpasst."),
    write("guet-gschlafe", "Häsch guet gschlafe?", "Hast du gut geschlafen?"),
    write("z-spaat-cho", "Si sind z spaat cho.", "Sie sind zu spät gekommen."),
  ],

  /**
   * POSSESSION. The owner in the dative, then «sis / sini / sin» or «ihri»;
   * a thing takes «vo». No genitive: the German one is the wrong option.
   */
  "possessive-dative": [
    choose("marco-velo", "Em Marco sis Velo staht im Keller.", "Marcos Fahrrad steht im Keller.", "sis", ["sin", "sini", "sein"]),
    choose("lea-mueter", "De Lea ihri Mueter chunt us Bern.", "Leas Mutter kommt aus Bern.", "ihri", ["ihre", "sini", "ihr"]),
    choose("chef-tochter", "Em Chef sini Tochter schafft au da.", "Die Tochter des Chefs arbeitet auch hier.", "sini", ["sis", "sin", "seine"]),
    choose("noah-platz", "Das isch em Noah sin Platz.", "Das ist Noahs Platz.", "em", ["de", "d", "dem"]),
    choose("tür-vom-büro", "D Tür vom Büro isch zue.", "Die Tür des Büros ist zu.", "vom", ["em", "vo", "des"]),
    build("meier-täsche", "Das isch de Frau Meier ihri Täsche.", "Das ist Frau Meiers Tasche.", "Meiers"),
    build("luca-handy", "Em Luca sis Handy isch ewäg.", "Lucas Handy ist weg.", "Lucas"),
    build("reto-jagge", "Wo isch em Reto sini Jagge?", "Wo ist Retos Jacke?", "Retos"),
    build("nachber-päckli", "Ich ha em Nachber sis Päckli aagnoh.", "Ich habe das Paket des Nachbarn angenommen.", "des"),
    build("schlüssel-wohnig", "De Schlüssel vo de Wohnig liit uf em Tisch.", "Der Schlüssel der Wohnung liegt auf dem Tisch.", "der"),
    write("peter-frau", "Em Peter sini Frau schafft im Spital.", "Peters Frau arbeitet im Spital."),
    write("sandra-wohnig", "De Sandra ihri Wohnig isch gross.", "Sandras Wohnung ist gross."),
    write("auto-vom-chef", "S Auto vom Chef staht vor em Huus.", "Das Auto des Chefs steht vor dem Haus."),
    write("chind-znüni", "Das isch em Chind sis Znüni.", "Das ist das Znüni des Kindes."),
  ],

  /**
   * NAMES. A first name takes the article, in the case the sentence needs:
   * de / d, and em / de in the dative. German says the bare name.
   */
  "names-article": [
    choose("sandra-znacht", "Hüt chunt d Sandra zum Znacht.", "Heute kommt Sandra zum Abendessen.", "d", ["de", "s", "die"]),
    choose("reto-tram", "Ich ha de Reto im Tram troffe.", "Ich habe Reto im Tram getroffen.", "de", ["d", "em", "den"]),
    choose("em-noah", "Gib das bitte em Noah.", "Gib das bitte Noah.", "em", ["de", "d", "dem"]),
    choose("mit-de-lea", "Ich gang mit de Lea go poschte.", "Ich gehe mit Lea einkaufen.", "de", ["d", "em", "der"]),
    choose("herr-huber", "De Herr Huber isch nöd da.", "Herr Huber ist nicht da.", "De", ["D", "Em", "Der"]),
    build("mia-gseit", "Ich ha s de Mia scho gseit.", "Ich habe es Mia schon gesagt.", "der"),
    build("elena-wohnt", "Weisch, wo d Elena wohnt?", "Weisst du, wo Elena wohnt?", "die"),
    build("vreni-peter", "D Vreni und de Peter chömed au.", "Vreni und Peter kommen auch.", "der"),
    build("velo-ghört-luca", "Das Velo ghört em Luca.", "Dieses Fahrrad gehört Luca.", "dem"),
    write("wo-lea", "Wo isch d Lea?", "Wo ist Lea?"),
    write("noah-chrank", "De Noah isch chrank.", "Noah ist krank."),
    write("säg-anna", "Säg s de Anna.", "Sag es Anna."),
    write("mit-reto-gredt", "Ich ha mit em Reto gredt.", "Ich habe mit Reto gesprochen."),
  ],

  /**
   * THE SMALL WORDS. Chosen and built, never written whole: which particle a
   * German «eben» or «doch» becomes is the speaker's stance, and a typed
   * answer judged to the letter would call a fair choice wrong.
   * Never a spelling of the answer as a wrong option («gell» beside «gäll»,
   * «denk» beside «dänk»; 2026-12-16): Zurich German has no fixed spelling.
   */
  "modal-particles": [
    choose("morn-gäll", "Mir gsehnd eus morn, gäll?", "Wir sehen uns morgen, nicht wahr?", "gäll", ["halt", "dänk", "äbe"]),
    choose("tram-halt", "S Tram isch halt scho wider z spaat.", "Das Tram ist eben schon wieder zu spät, da kann man nichts machen.", "halt", ["gäll", "dänk", "eben"]),
    choose("chume-dänk", "Ich chume dänk au mit!", "Ich komme natürlich auch mit!", "dänk", ["gäll", "halt", "drum"]),
    choose("äbe-drum", "Äbe, drum frag ich ja.", "Eben, darum frage ich ja.", "Äbe", ["Gäll", "Halt", "Eben"]),
    choose("choschtet-halt", "Das choschtet halt öppis.", "Das kostet eben etwas, da kann man nichts machen.", "halt", ["gäll", "drum", "eben"]),
    choose("novak-gäll", "Sie sind d Frau Novak, gäll?", "Sie sind Frau Novak, nicht wahr?", "gäll", ["halt", "äbe", "dänk"]),
    build("schlüssel-debii", "Du häsch de Schlüssel debii, gäll?", "Du hast den Schlüssel dabei, oder?", "nicht"),
    build("halt-z-fuess", "Dänn gönd mir halt z Fuess.", "Dann gehen wir eben zu Fuss.", "eben"),
    build("dänk-klar", "Das isch dänk klar.", "Das ist doch klar.", "eben"),
    build("äbe-nöd-gwüsst", "Ich ha s äbe nöd gwüsst.", "Ich habe es eben nicht gewusst.", "eben"),
    build("halt-kei-ziit", "Mir händ halt kei Ziit gha.", "Wir hatten eben keine Zeit.", "eben"),
    build("äbe-sandra", "Äbe, das meint d Sandra au.", "Eben, das meint Sandra auch.", "Eben"),
  ],

  /**
   * THE AUXILIARY. Movement and a change of state take «si»; so do sitting
   * and standing (isch ghocket, isch gstande), where northern German says
   * «hat». The other auxiliary is always among the wrong options, and so is
   * the German form of the right one (bin, ist, hat): the German sentence
   * underneath names the auxiliary, so what is asked is the Zurich form of it.
   */
  "perfect-auxiliary": [
    choose("am-tisch-ghocket", "De Peter isch lang am Tisch ghocket.", "Peter ist lange am Tisch gesessen.", "isch", ["hät", "ist", "sind"]),
    choose("perron-gstande", "Ich bi am Perron gstande.", "Ich bin auf dem Perron gestanden.", "bi", ["ha", "bin", "bisch"]),
    choose("ganz-tag-gschaffet", "Si hät de ganz Tag gschaffet.", "Sie hat den ganzen Tag gearbeitet.", "hät", ["isch", "hat", "händ"]),
    choose("z-fuess-cho", "Bisch du z Fuess cho?", "Bist du zu Fuss gekommen?", "Bisch", ["Häsch", "Isch", "Hast"]),
    choose("was-passiert", "Was isch passiert?", "Was ist passiert?", "isch", ["hät", "ist", "sind"]),
    build("am-sächsi-ufgstande", "Ich bi am sächsi ufgstande.", "Ich bin um sechs aufgestanden.", "ha"),
    build("hauptbahnhof-umgstige", "Mir sind am Hauptbahnhof umgstige.", "Wir sind am Hauptbahnhof umgestiegen.", "händ"),
    build("im-räge-gstande", "Er isch lang im Räge gstande.", "Er ist lange im Regen gestanden.", "hät"),
    build("bus-gwartet", "Si händ uf de Bus gwartet.", "Sie haben auf den Bus gewartet.", "sind"),
    build("schuel-gloffe", "D Chind sind i d Schuel gloffe.", "Die Kinder sind in die Schule gelaufen.", "händ"),
    write("umgheit", "Ich bi umgheit.", "Ich bin umgefallen."),
    write("deheim-blibe", "Si isch deheim blibe.", "Sie ist zu Hause geblieben."),
    write("guet-gesse", "Mir händ guet gesse.", "Wir haben gut gegessen."),
  ],

  /**
   * «WO». One relative word for every gender, number and case; the German
   * pronoun (der, die, das, in dem) is the wrong option.
   */
  "wo-relative": [
    choose("frau-näbe-mir", "D Frau, wo näbe mir wohnt, isch sehr nett.", "Die Frau, die neben mir wohnt, ist sehr nett.", "wo", ["die", "d", "wele"]),
    choose("tram-jetzt", "S Tram, wo jetzt chunt, fahrt nöd wiiter.", "Das Tram, das jetzt kommt, fährt nicht weiter.", "wo", ["das", "s", "was"]),
    choose("maa-ghulfe", "Das isch de Maa, wo mir ghulfe hät.", "Das ist der Mann, der mir geholfen hat.", "wo", ["der", "de", "wele"]),
    choose("büro-schaffe", "S Büro, wo ich schaffe, isch z Wiedike.", "Das Büro, in dem ich arbeite, ist in Wiedikon.", "wo", ["dem", "im", "das"]),
    build("buech-sueche", "Das isch s Buech, wo ich sueche.", "Das ist das Buch, das ich suche.", "welches"),
    build("päckli-hüt-cho", "Wo isch s Päckli, wo hüt cho isch?", "Wo ist das Paket, das heute gekommen ist?", "das"),
    build("lüt-wohned", "D Lüt, wo da wohned, sind sehr ruehig.", "Die Leute, die hier wohnen, sind sehr ruhig.", "die"),
    build("bus-spital", "Das isch de Bus, wo zum Spital fahrt.", "Das ist der Bus, der zum Spital fährt.", "der"),
    write("frau-da-schafft", "Ich kenn d Frau, wo da schafft.", "Ich kenne die Frau, die hier arbeitet."),
    write("huus-wohne", "Das isch s Huus, wo ich wohne.", "Das ist das Haus, in dem ich wohne."),
    write("chind-dusse", "D Chind, wo dusse spiled, sind lut.", "Die Kinder, die draussen spielen, sind laut."),
  ],

  /**
   * DIRECTIONS. Built from tiles, with the German hin-/her- word as the tile
   * that does not belong: one word here for both.
   */
  directions: [
    build("stäge-ufe", "Gang bitte d Stäge ufe.", "Geh bitte die Treppe hinauf.", "hinauf"),
    build("schnäll-abe", "Chumm schnäll abe, s Ässe isch parat.", "Komm schnell herunter, das Essen ist bereit.", "herunter"),
    build("churz-use", "Mir gönd nach em Znacht no churz use.", "Wir gehen nach dem Abendessen noch kurz hinaus.", "hinaus"),
    build("wider-zrugg", "Ich chume am sächsi wider zrugg.", "Ich komme um sechs wieder zurück.", "zurück"),
    build("keller-abe", "Stell s Velo bitte in Keller abe.", "Stell das Fahrrad bitte in den Keller hinunter.", "hinunter"),
    build("tür-ine", "Si isch grad zur Tür ine cho.", "Sie ist gerade zur Tür hereingekommen.", "herein"),
  ],
};

/** Each topic with its drill set attached; a topic without one is returned as it is. */
export function withDrills(topics: readonly GrammarTopic[], drills: Readonly<Record<string, readonly GrammarDrill[]>> = GSW_ZH_DRILLS): GrammarTopic[] {
  return topics.map((topic) => (drills[topic.id] ? { ...topic, drills: drills[topic.id] } : topic));
}
