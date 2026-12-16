import type { DebateCard, DebateDeck, DebateLine } from "../../domain/debate/cards.ts";

/**
 * The Zurich course's debate cards (I03, `lib/domain/debate/cards.ts`).
 *
 * OPINIONS, SO NO SOURCE; NEUTRAL, SO NO SIDE. Each statement is something
 * people in Zurich argue about over a coffee, and is worded as a plain claim:
 * no «natürlich», no «endlich», nothing that tells the reader which side is
 * right. Politics stays local and harmless (dogs on the tram, shops on
 * Sunday), as the owner asked.
 *
 * NOT YET REVIEWED BY A NATIVE SPEAKER. Written in the spelling the rest of
 * this pack uses (`sött`, `si`, `nöd`, plural `-ed`), and every line passes
 * the dialect gate (`debates.test.ts`), which catches Standard German and
 * other dialects but not every unidiomatic turn. Until a Zurich reader has
 * been through them, they are offered as practice in giving an opinion, not
 * as a model to copy word for word.
 *
 * Each card: the claim, one reason per side (what the learner can tap to
 * say, and what Heidi answers with from the other side), and one phrase to
 * keep from its own lines. Meanings are Swiss Standard German, as the pack's
 * other glosses are.
 */
const line = (said: string, meaning: string): DebateLine => ({ said, meaning });

const card = (id: string, topic: DebateCard["topic"], statement: DebateLine, pro: DebateLine, contra: DebateLine, keep: DebateLine): DebateCard => ({
  id,
  topic,
  statement,
  sides: { for: pro, against: contra },
  keep,
});

export const ZURICH_DEBATES: DebateDeck = {
  openers: {
    for: [line("Ich bi defür.", "Ich bin dafür."), line("Ich finde, das isch e gueti Idee.", "Ich finde, das ist eine gute Idee."), line("Da bi ich iiverstande.", "Da bin ich einverstanden.")],
    against: [line("Ich bi degäge.", "Ich bin dagegen."), line("Ich gseh das andersch.", "Ich sehe das anders."), line("Da bi ich nöd iiverstande.", "Da bin ich nicht einverstanden.")],
  },
  cards: [
    // Sport
    card(
      "football-hockey",
      "sport",
      line("Fuessball isch spannender als Eishockey.", "Fussball ist spannender als Eishockey."),
      line("Bim Fuessball cha bis zum Schluss alles passiere.", "Beim Fussball kann bis zum Schluss alles passieren."),
      line("Im Eishockey gaht alles vill schnäller.", "Im Eishockey geht alles viel schneller."),
      line("Es cha alles passiere.", "Es kann alles passieren."),
    ),
    card(
      "bike-winter",
      "sport",
      line("Mer sött au im Winter mit em Velo is Gschäft fahre.", "Man sollte auch im Winter mit dem Velo zur Arbeit fahren."),
      line("Mit warme Chleider isch das gar kei Problem.", "Mit warmen Kleidern ist das gar kein Problem."),
      line("Bi Schnee und Iis isch das z gföhrlich.", "Bei Schnee und Eis ist das zu gefährlich."),
      line("z gföhrlich", "zu gefährlich"),
    ),
    card(
      "stadium-home",
      "sport",
      line("En Match luegt mer am beschte im Stadion, nöd deheim.", "Einen Match schaut man am besten im Stadion, nicht zu Hause."),
      line("Im Stadion isch d Stimmig eifach anders.", "Im Stadion ist die Stimmung einfach anders."),
      line("Deheim gsehsch meh, und es choschtet nüt.", "Zu Hause siehst du mehr, und es kostet nichts."),
      line("d Stimmig", "die Stimmung"),
    ),
    card(
      "club-every-child",
      "sport",
      line("Jedes Chind sött imene Sportverein si.", "Jedes Kind sollte in einem Sportverein sein."),
      line("Im Verein lernt mer, im Team z spile.", "Im Verein lernt man, im Team zu spielen."),
      line("Chind bruuched au Ziit für sich.", "Kinder brauchen auch Zeit für sich."),
      line("im Team z spile", "im Team zu spielen"),
    ),
    card(
      "winter-games",
      "sport",
      line("D Schwiiz sött nomal Olympischi Winterspiel organisiere.", "Die Schweiz sollte nochmals Olympische Winterspiele organisieren."),
      line("Mir händ d Bärg und d Erfahrig defür.", "Wir haben die Berge und die Erfahrung dafür."),
      line("Das choschtet z vill Gäld.", "Das kostet zu viel Geld."),
      line("Das choschtet z vill.", "Das kostet zu viel."),
    ),
    card(
      "run-morning",
      "sport",
      line("Jogge am Morge isch besser als am Aabig.", "Joggen am Morgen ist besser als am Abend."),
      line("Am Morge bisch no frisch.", "Am Morgen bist du noch frisch."),
      line("Am Aabig hät mer meh Ziit und isch nöd im Stress.", "Am Abend hat man mehr Zeit und ist nicht im Stress."),
      line("am Aabig", "am Abend"),
    ),

    // Food
    card(
      "fondue-winter",
      "food",
      line("Fondue isch nur im Winter guet.", "Fondue ist nur im Winter gut."),
      line("Im Summer isch es eifach z heiss defür.", "Im Sommer ist es einfach zu heiss dafür."),
      line("Fondue gaht s ganze Jahr, wänn mer Luscht hät.", "Fondue geht das ganze Jahr, wenn man Lust hat."),
      line("wänn mer Luscht hät", "wenn man Lust hat"),
    ),
    card(
      "pineapple-pizza",
      "food",
      line("Ananas ghört nöd uf e Pizza.", "Ananas gehört nicht auf eine Pizza."),
      line("Süess und Chäs passed eifach nöd zäme.", "Süss und Käse passen einfach nicht zusammen."),
      line("Probier s emal, es isch überraschend fein.", "Probier es einmal, es ist überraschend fein."),
      line("passed nöd zäme", "passen nicht zusammen"),
    ),
    card(
      "warm-lunch",
      "food",
      line("Am Zmittag sött mer warm ässe.", "Am Mittag sollte man warm essen."),
      line("E warmi Mahlziit git Energie für de Namittag.", "Eine warme Mahlzeit gibt Energie für den Nachmittag."),
      line("Es Sandwich isch schnäller und macht au satt.", "Ein Sandwich ist schneller und macht auch satt."),
      line("am Zmittag", "am Mittag, zum Mittagessen"),
    ),
    card(
      "less-meat",
      "food",
      line("Mer sött weniger Fleisch ässe.", "Man sollte weniger Fleisch essen."),
      line("Das isch besser für d Gsundheit und für d Umwelt.", "Das ist besser für die Gesundheit und für die Umwelt."),
      line("Das söll jedi Person sälber entscheide.", "Das soll jede Person selbst entscheiden."),
      line("sälber entscheide", "selbst entscheiden"),
    ),
    card(
      "gipfeli-bread",
      "food",
      line("Gipfeli sind zum Zmorge besser als Brot.", "Gipfeli sind zum Frühstück besser als Brot."),
      line("Es frischs Gipfeli isch eifach fein.", "Ein frisches Gipfeli ist einfach fein."),
      line("Brot macht länger satt.", "Brot macht länger satt."),
      line("zum Zmorge", "zum Frühstück"),
    ),
    card(
      "tip-always",
      "food",
      line("Im Restaurant sött mer immer Trinkgäld gä.", "Im Restaurant sollte man immer Trinkgeld geben."),
      line("S Personal schafft hart und freut sich.", "Das Personal arbeitet hart und freut sich."),
      line("Für mich isch d Bedienig scho im Priis drin.", "Für mich ist die Bedienung schon im Preis inbegriffen."),
      line("Trinkgäld gä", "Trinkgeld geben"),
    ),

    // Work
    card(
      "four-days",
      "work",
      line("Vier Täg Büez pro Wuche sind gnueg.", "Vier Tage Arbeit pro Woche sind genug."),
      line("Mit eme freie Tag meh isch mer erholt und schafft besser.", "Mit einem freien Tag mehr ist man erholt und arbeitet besser."),
      line("Dänn hät mer a de andere Täg vill meh Stress.", "Dann hat man an den anderen Tagen viel mehr Stress."),
      line("d Büez", "die Arbeit (Mundart)"),
    ),
    card(
      "home-office",
      "work",
      line("Homeoffice isch besser als s Büro.", "Homeoffice ist besser als das Büro."),
      line("Deheim cha mer sich besser konzentriere und spart de Wäg.", "Zu Hause kann man sich besser konzentrieren und spart den Weg."),
      line("Im Büro gsehsch d Kollege und lernsch meh.", "Im Büro siehst du die Kollegen und lernst mehr."),
      line("spart de Wäg", "spart den Weg"),
    ),
    card(
      "du-at-work",
      "work",
      line("Im Gschäft sött mer sich duze.", "Bei der Arbeit sollte man sich duzen."),
      line("Mit Du isch alles eifacher und weniger stiif.", "Mit Du ist alles einfacher und weniger steif."),
      line("S Sie zeigt Reschpäkt, grad gägenüber Chunde.", "Das Sie zeigt Respekt, gerade gegenüber Kunden."),
      line("sich duze", "sich duzen"),
    ),
    card(
      "znueni-break",
      "work",
      line("E Znüni-Pause ghört zu jedem Arbeitstag.", "Eine Znüni-Pause gehört zu jedem Arbeitstag."),
      line("Bim Kafi redt mer mitenand und lernt sich kenne.", "Beim Kaffee redet man miteinander und lernt sich kennen."),
      line("Lieber dure schaffe und früener hei.", "Lieber durcharbeiten und früher nach Hause."),
      line("s Znüni", "die Pause und der Imbiss am Vormittag"),
    ),
    card(
      "talk-pay",
      "work",
      line("Mer sött offe über de Lohn rede.", "Man sollte offen über den Lohn reden."),
      line("So merkt mer, ob es fair isch.", "So merkt man, ob es fair ist."),
      line("Das isch privat und git nur Stritt.", "Das ist privat und gibt nur Streit."),
      line("Das isch privat.", "Das ist privat."),
    ),
    card(
      "apprenticeship",
      "work",
      line("E Lehr isch so guet wie es Studium.", "Eine Lehre ist so gut wie ein Studium."),
      line("Mit ere Lehr chunnt mer früeh i d Praxis und verdient Gäld.", "Mit einer Lehre kommt man früh in die Praxis und verdient Geld."),
      line("Mit eme Studium hät mer spöter meh Möglichkeite.", "Mit einem Studium hat man später mehr Möglichkeiten."),
      line("mit ere Lehr", "mit einer Lehre"),
    ),

    // Family
    card(
      "phone-twelve",
      "family",
      line("Chind söttet bis zwölf kei Handy ha.", "Kinder sollten bis zwölf kein Handy haben."),
      line("Si söttet lieber dusse spile.", "Sie sollten lieber draussen spielen."),
      line("Mit em Handy chönd d Eltere si erreiche.", "Mit dem Handy können die Eltern sie erreichen."),
      line("dusse spile", "draussen spielen"),
    ),
    card(
      "grandparents",
      "family",
      line("Grosseltere söttet regelmässig uf d Grosschind luege.", "Grosseltern sollten regelmässig auf die Enkelkinder aufpassen."),
      line("Das isch guet für beidi Siite.", "Das ist gut für beide Seiten."),
      line("Grosseltere händ au es eigets Läbe.", "Grosseltern haben auch ein eigenes Leben."),
      line("uf d Chind luege", "auf die Kinder aufpassen"),
    ),
    card(
      "sunday-family",
      "family",
      line("De Sunntig ghört de Familie.", "Der Sonntag gehört der Familie."),
      line("Under de Wuche hät mer sowieso z wenig Ziit zäme.", "Unter der Woche hat man sowieso zu wenig Zeit zusammen."),
      line("Jedi Person bruucht au emal en Tag für sich.", "Jede Person braucht auch einmal einen Tag für sich."),
      line("zäme", "zusammen"),
    ),
    card(
      "kids-help",
      "family",
      line("Chind söttet deheim mithälfe, zum Bispil bim Abwäsche.", "Kinder sollten zu Hause mithelfen, zum Beispiel beim Abwaschen."),
      line("So lerned si, Verantwortig z übernäh.", "So lernen sie, Verantwortung zu übernehmen."),
      line("Chind händ mit de Schuel scho gnueg z tue.", "Kinder haben mit der Schule schon genug zu tun."),
      line("mithälfe", "mithelfen"),
    ),
    card(
      "homework",
      "family",
      line("D Schuel sött mit de Ufzgi ufhöre.", "Die Schule sollte mit den Hausaufgaben aufhören."),
      line("Nach de Schuel bruuched Chind Ziit zum spile.", "Nach der Schule brauchen Kinder Zeit zum Spielen."),
      line("Mit Ufzgi lernt mer, sälbständig z schaffe.", "Mit Hausaufgaben lernt man, selbständig zu arbeiten."),
      line("d Ufzgi", "die Hausaufgaben"),
    ),
    card(
      "christmas-family",
      "family",
      line("Wienachte fiiret mer am beschte mit de ganze Familie.", "Weihnachten feiert man am besten mit der ganzen Familie."),
      line("Das isch de einzig Momänt, wo alli zäme sind.", "Das ist der einzige Moment, in dem alle zusammen sind."),
      line("Mit de ganze Familie git s mängisch nur Stress.", "Mit der ganzen Familie gibt es manchmal nur Stress."),
      line("mängisch", "manchmal"),
    ),

    // Politics: local and harmless
    card(
      "tram-dogs",
      "politics",
      line("Hünd söttet i jedem Tram erlaubt si.", "Hunde sollten in jedem Tram erlaubt sein."),
      line("Hünd ghöred zur Familie und müend au mit.", "Hunde gehören zur Familie und müssen auch mit."),
      line("Nöd alli Lüüt händ gern Hünd so nöch.", "Nicht alle Leute haben gern Hunde so nah."),
      line("so nöch", "so nah"),
    ),
    card(
      "sunday-shops",
      "politics",
      line("Am Sunntig söttet d Läde offe ha.", "Am Sonntag sollten die Läden offen haben."),
      line("Wer under de Wuche schafft, hät dänn meh Ziit zum poschte.", "Wer unter der Woche arbeitet, hat dann mehr Zeit zum Einkaufen."),
      line("S Personal bruucht au en freie Tag.", "Das Personal braucht auch einen freien Tag."),
      line("poschte", "einkaufen"),
    ),
    card(
      "old-town-cars",
      "politics",
      line("I de Altstadt sött s kei Auto meh gä.", "In der Altstadt sollte es keine Autos mehr geben."),
      line("Dänn isch es ruhiger, und mer cha sicher laufe.", "Dann ist es ruhiger, und man kann sicher gehen."),
      line("Für Handwärker und alti Lüüt isch das schwierig.", "Für Handwerker und alte Leute ist das schwierig."),
      line("laufe", "gehen, zu Fuss gehen"),
    ),
    card(
      "bike-lanes",
      "politics",
      line("D Gmeind sött meh Velowäg baue.", "Die Gemeinde sollte mehr Velowege bauen."),
      line("Mit em Velo isch mer schnäll, und es git weniger Stau.", "Mit dem Velo ist man schnell, und es gibt weniger Stau."),
      line("Es hät scho jetzt z wenig Platz für Parkplätz.", "Es hat schon jetzt zu wenig Platz für Parkplätze."),
      line("d Gmeind", "die Gemeinde"),
    ),
    card(
      "tram-phone",
      "politics",
      line("Im Tram sött mer nöd telefoniere.", "Im Tram sollte man nicht telefonieren."),
      line("Luut telefoniere stört di andere.", "Laut telefonieren stört die anderen."),
      line("Churz telefoniere isch doch kei Problem.", "Kurz telefonieren ist doch kein Problem."),
      line("di andere", "die anderen"),
    ),
    card(
      "fireworks",
      "politics",
      line("Am Silväschter sött s kei Füürwärk meh gä.", "An Silvester sollte es kein Feuerwerk mehr geben."),
      line("Füürwärk macht Lärm, und d Tier händ Angscht.", "Feuerwerk macht Lärm, und die Tiere haben Angst."),
      line("Füürwärk ghört eifach zum neue Jahr.", "Feuerwerk gehört einfach zum neuen Jahr."),
      line("s Füürwärk", "das Feuerwerk"),
    ),

    // Culture
    card(
      "dialect-school",
      "culture",
      line("Mundart sött mer au i de Schuel schriibe dörfe.", "Mundart sollte man auch in der Schule schreiben dürfen."),
      line("So schriibt mer, wie mer redt.", "So schreibt man, wie man spricht."),
      line("I de Schuel sött mer Hochdütsch lerne.", "In der Schule sollte man Hochdeutsch lernen."),
      line("wie mer redt", "wie man spricht"),
    ),
    card(
      "live-music",
      "culture",
      line("Musik isch live vill besser als über Chopfhörer.", "Musik ist live viel besser als über Kopfhörer."),
      line("Live gspürt mer d Musik richtig.", "Live spürt man die Musik richtig."),
      line("Mit Chopfhörer ghört mer jedes Detail.", "Mit Kopfhörern hört man jedes Detail."),
      line("d Chopfhörer", "die Kopfhörer"),
    ),
    card(
      "book-film",
      "culture",
      line("Es Buech isch immer besser als de Film.", "Ein Buch ist immer besser als der Film."),
      line("Bim Läse macht mer sich sini eigete Bilder.", "Beim Lesen macht man sich seine eigenen Bilder."),
      line("En guete Film zeigt Sache, wo mer sich nöd vorstelle cha.", "Ein guter Film zeigt Dinge, die man sich nicht vorstellen kann."),
      line("bim Läse", "beim Lesen"),
    ),
    card(
      "free-museums",
      "culture",
      line("De Iitritt i Museum sött gratis si.", "Der Eintritt in Museen sollte gratis sein."),
      line("Dänn chönd alli Lüüt Kultur erläbe.", "Dann können alle Leute Kultur erleben."),
      line("Es Museum choschtet Gäld, und das muess öpper zale.", "Ein Museum kostet Geld, und das muss jemand bezahlen."),
      line("öpper muess zale", "jemand muss bezahlen"),
    ),
    card(
      "saechsilueuete",
      "culture",
      line("Am Sächsilüüte söttet alli frei ha.", "Am Sechseläuten sollten alle frei haben."),
      line("Es isch es Fäscht für di ganz Stadt.", "Es ist ein Fest für die ganze Stadt."),
      line("Nöd alli interessiered sich für de Böögg.", "Nicht alle interessieren sich für den Böögg."),
      line("de Böögg", "der Böögg, der Schneemann am Sechseläuten"),
    ),
    card(
      "swiss-radio",
      "culture",
      line("S Radio sött meh Schwiizer Musik spile.", "Das Radio sollte mehr Schweizer Musik spielen."),
      line("Es git so vill gueti Bands us de Schwiiz.", "Es gibt so viele gute Bands aus der Schweiz."),
      line("Gueti Musik chunnt vo überall.", "Gute Musik kommt von überall."),
      line("vo überall", "von überall"),
    ),
  ],
};
