import type { AreaFact } from "../pack.ts";

/**
 * A few things worth knowing per dialect area (`AreaFact`).
 *
 * Every sentence was checked on 2026-12-14 against the source it names: the
 * dialect forms are spelled as the source spells them, and nothing is said
 * that the source does not say. Two claims from the research did not survive
 * that check and are not here: «Bliili» is not Glarus-only (SRF: «Blii» for
 * lead is common in many Alpine dialects), and a claim about Basel's r, whose
 * wording on the page could not be pinned down.
 *
 * Written by hand in German, English, French, Italian and Russian; Romansh
 * and Swiss German pages show the German.
 */
export const GSW_AREA_FACTS: Readonly<Record<string, readonly AreaFact[]>> = {
  zueriduetsch: [
    {
      kind: "fact",
      source: "wikipedia-zuerichdeutsch",
      text: {
        de: "«Siech» ist heute ein derbes Wort für einen Kerl. Ursprünglich hiess es: ein kranker Mensch.",
        en: "«Siech» is a rough word for a bloke today. It originally meant a sick person.",
        fr: "«Siech» désigne aujourd’hui, crûment, un type. À l’origine, le mot voulait dire : un malade.",
        it: "«Siech» oggi è un modo rude per dire «tizio». In origine significava: un malato.",
        ru: "«Siech» сегодня — грубое «тип, мужик». Изначально слово означало «больной человек».",
      },
    },
    {
      kind: "fact",
      source: "wikipedia-zuerichdeutsch",
      text: {
        de: "Wer in Winterthur «Pünt» für den Schrebergarten sagt, verrät sich als Einheimischer. «Chrottepösche» für Löwenzahn gibt es schweizweit nur rund um die Stadt Zürich, den Zürichsee und das mittlere Glatttal.",
        en: "Say «Pünt» for an allotment garden and Winterthur knows you are local. «Chrottepösche» for dandelion exists only around the city of Zurich, the lake and the middle Glatt valley.",
        fr: "Dire «Pünt» pour un jardin ouvrier trahit l’habitant de Winterthour. «Chrottepösche» pour le pissenlit n’existe qu’autour de la ville de Zurich, du lac et de la moyenne vallée de la Glatt.",
        it: "Chi a Winterthur dice «Pünt» per l’orto urbano si tradisce come del posto. «Chrottepösche» per il dente di leone esiste solo attorno alla città di Zurigo, al lago e alla media valle della Glatt.",
        ru: "Кто называет садовый участок «Pünt», того в Винтертуре узнают как местного. «Chrottepösche» (одуванчик) говорят только вокруг города Цюриха, Цюрихского озера и средней долины Глатта.",
      },
    },
  ],
  baerndueuetsch: [
    {
      kind: "fact",
      source: "wikipedia-berndeutsch",
      text: {
        de: "Aus l wird u: «Milch» heisst «Miuch».",
        en: "An l turns into u: «Milch» (milk) is «Miuch».",
        fr: "Le l devient u : «Milch» (lait) se dit «Miuch».",
        it: "La l diventa u: «Milch» (latte) si dice «Miuch».",
        ru: "l превращается в u: «Milch» (молоко) звучит как «Miuch».",
      },
    },
    {
      kind: "fact",
      source: "wikipedia-berndeutsch",
      text: {
        de: "Man siezt wie auf Französisch, mit «Dihr» (Ihr): «Was weit’er trinke?» heisst «Was wollen Sie trinken?».",
        en: "Politeness works as in French, with «Dihr» (you, plural): «Was weit’er trinke?» is «What would you like to drink?».",
        fr: "On vouvoie comme en français, avec «Dihr» (vous) : «Was weit’er trinke?», c’est «Que voulez-vous boire ?».",
        it: "Il «Lei» si fa come in francese, con «Dihr» (voi): «Was weit’er trinke?» vuol dire «Che cosa desidera bere?».",
        ru: "На «вы» обращаются как во французском — «Dihr» (вы, мн. ч.): «Was weit’er trinke?» — «Что вы будете пить?».",
      },
    },
    {
      kind: "fact",
      source: "wikipedia-mattenenglisch",
      text: {
        de: "Im Matte-Quartier sprach man früher «Mattenenglisch», eine Geheimsprache: Aus «Bärn» wird «Irnbe».",
        en: "Bern’s Matte quarter had a secret play language, «Mattenenglisch»: «Bärn» becomes «Irnbe».",
        fr: "Le quartier de la Matte avait une langue secrète, le «Mattenenglisch» : «Bärn» y devient «Irnbe».",
        it: "Il quartiere della Matte aveva una lingua segreta, il «Mattenenglisch»: «Bärn» diventa «Irnbe».",
        ru: "В бернском квартале Матте был тайный язык «Mattenenglisch»: «Bärn» превращается в «Irnbe».",
      },
    },
    {
      // Added 2026-12-15; re-read on the article that day (section «Stadt Bern»).
      kind: "history",
      source: "wikipedia-berndeutsch",
      text: {
        de: "Noch Mitte des 20. Jahrhunderts sprachen die Berner Patrizier ein eigenes, dem Standarddeutschen näheres Berndeutsch, ohne die Berner l-Vokalisierung: «Milch» statt «Miuch», «Esel» statt «Esu».",
        en: "As late as the mid-20th century, Bern's patricians spoke their own Bernese, closer to Standard German and without Bern's vocalised l: «Milch» rather than «Miuch», «Esel» rather than «Esu».",
        fr: "Jusqu’au milieu du XXe siècle, les patriciens bernois parlaient leur propre bernois, plus proche de l’allemand standard et sans le l vocalisé de Berne : «Milch» plutôt que «Miuch», «Esel» plutôt que «Esu».",
        it: "Ancora a metà del XX secolo i patrizi bernesi parlavano un loro bernese, più vicino al tedesco standard e senza la l vocalizzata di Berna: «Milch» invece di «Miuch», «Esel» invece di «Esu».",
        ru: "Ещё в середине XX века бернские патриции говорили на своём бернском, ближе к литературному немецкому и без бернской вокализации l: «Milch», а не «Miuch», «Esel», а не «Esu».",
      },
    },
  ],
  baseldytsch: [
    {
      kind: "fact",
      source: "wikipedia-baseldeutsch",
      text: {
        de: "Baseldeutsch ist der einzige Deutschschweizer Dialekt, der zum Niederalemannischen gezählt werden kann oder zumindest viele seiner Merkmale teilt.",
        en: "Basel German is the only Swiss German dialect that can be counted as Low Alemannic, or at least shares many of its features.",
        fr: "Le bâlois est le seul dialecte alémanique de Suisse qu’on peut rattacher à l’alémanique inférieur, ou qui en partage du moins beaucoup de traits.",
        it: "Il basilese è l’unico dialetto svizzero tedesco che si può ascrivere all’alemanno inferiore, o che ne condivide almeno molti tratti.",
        ru: "Базельский — единственный швейцарский немецкий диалект, который можно отнести к нижнеалеманнским или который по крайней мере разделяет многие их черты.",
      },
    },
    {
      // Added 2026-12-15; re-read on the article that day (section on the social strata).
      kind: "history",
      source: "wikipedia-baseldeutsch",
      text: {
        de: "Was heute als «altes, korrektes» Baseldeutsch gilt, ist der Dialekt der gehobenen Kreise, des «Daig», um das Ende des 19. Jahrhunderts. In den sozial niedrigeren Kreisen wurde es nie in dieser Form gesprochen.",
        en: "What passes today for «old, correct» Basel German is the dialect of the upper circles, the «Daig», around the end of the 19th century. The lower social circles never spoke it in that form.",
        fr: "Ce qui passe aujourd’hui pour le bâlois «ancien et correct» est le dialecte des milieux aisés, le «Daig», vers la fin du XIXe siècle. Les milieux plus modestes ne l’ont jamais parlé sous cette forme.",
        it: "Ciò che oggi passa per il basilese «antico e corretto» è il dialetto degli ambienti altolocati, il «Daig», verso la fine del XIX secolo. Gli ambienti più modesti non lo hanno mai parlato in questa forma.",
        ru: "То, что сегодня считают «старым, правильным» базельским, — это диалект высших кругов, «Daig», конца XIX века. Простые слои общества никогда не говорили на нём в таком виде.",
      },
    },
  ],
  innerschwyzertuetsch: [
    {
      kind: "fact",
      source: "srf-zentralschweiz-mundart",
      text: {
        de: "Ein schönes Haus: «es scheens Hüüs» in Uri, «es scheens Huis» in Ob- und Nidwalden, und nur in Engelberg «es schööns Höis».",
        en: "A nice house: «es scheens Hüüs» in Uri, «es scheens Huis» in Obwalden and Nidwalden, and only in Engelberg «es schööns Höis».",
        fr: "Une belle maison : «es scheens Hüüs» à Uri, «es scheens Huis» en Obwald et Nidwald, et seulement à Engelberg «es schööns Höis».",
        it: "Una bella casa: «es scheens Hüüs» a Uri, «es scheens Huis» in Obvaldo e Nidvaldo, e solo a Engelberg «es schööns Höis».",
        ru: "«Красивый дом»: «es scheens Hüüs» в Ури, «es scheens Huis» в Обвальдене и Нидвальдене и только в Энгельберге — «es schööns Höis».",
      },
    },
  ],
  ostschwiizertuetsch: [
    {
      kind: "fact",
      source: "srf-appenzell-toggenburg",
      text: {
        de: "In Appenzell Innerrhoden fällt das r oft weg: «Moon am Moge gang i z Beg.»",
        en: "In Appenzell Innerrhoden the r often disappears: «Moon am Moge gang i z Beg.» (Tomorrow morning I go up the mountain.)",
        fr: "En Appenzell Rhodes-Intérieures, le r tombe souvent : «Moon am Moge gang i z Beg.» (Demain matin, je monte à la montagne.)",
        it: "In Appenzello Interno la r spesso cade: «Moon am Moge gang i z Beg.» (Domattina salgo in montagna.)",
        ru: "В Аппенцелль-Иннерродене r часто пропадает: «Moon am Moge gang i z Beg.» (Завтра утром иду в горы.)",
      },
    },
    {
      kind: "fact",
      source: "srf-appenzell-toggenburg",
      text: {
        de: "Der Schmetterling heisst in Innerrhoden «Flickflaude», in Ausserrhoden traditionell «Fifolter».",
        en: "A butterfly is «Flickflaude» in Innerrhoden and, traditionally, «Fifolter» in Ausserrhoden.",
        fr: "Le papillon s’appelle «Flickflaude» en Rhodes-Intérieures et, traditionnellement, «Fifolter» en Rhodes-Extérieures.",
        it: "La farfalla è «Flickflaude» in Appenzello Interno e, tradizionalmente, «Fifolter» in Appenzello Esterno.",
        ru: "Бабочка в Иннеррродене — «Flickflaude», а в Ауссерродене по традиции — «Fifolter».",
      },
    },
  ],
  aargauerdueuetsch: [
    {
      kind: "fact",
      source: "srf-aargauerdeutsch",
      text: {
        de: "Ein Bonbon heisst im Freiamt «Zückerli», im Nordostaargau «Zältli», im Fricktal «Gutsi» oder «Chröömli» und im Südwesten «Täfeli», entlang der alten Herrschaftsgrenzen.",
        en: "A sweet is «Zückerli» in the Freiamt, «Zältli» in the north-east, «Gutsi» or «Chröömli» in the Fricktal and «Täfeli» in the south-west: along the old borders of rule.",
        fr: "Un bonbon, c’est «Zückerli» dans le Freiamt, «Zältli» au nord-est, «Gutsi» ou «Chröömli» dans le Fricktal et «Täfeli» au sud-ouest : le long des anciennes frontières de seigneurie.",
        it: "Una caramella è «Zückerli» nel Freiamt, «Zältli» a nord-est, «Gutsi» o «Chröömli» nel Fricktal e «Täfeli» a sud-ovest: lungo gli antichi confini dei domini.",
        ru: "Конфета во Фрайамте — «Zückerli», на северо-востоке — «Zältli», во Фриктале — «Gutsi» или «Chröömli», на юго-западе — «Täfeli»: по старым границам владений.",
      },
    },
  ],
  glarnertueuetsch: [
    {
      kind: "fact",
      source: "srf-glarner-mundartwoerter",
      text: {
        de: "Im «Zigerbrüüt» steckt nicht das Brot, sondern die Braut. Warum, weiss niemand.",
        en: "The «Brüüt» in «Zigerbrüüt» (toast with butter mixed with grated Schabziger cheese) is not bread but a bride. Nobody knows why.",
        fr: "Dans «Zigerbrüüt» (pain grillé à la «Zigerbutter», beurre mêlé de schabziger râpé), «Brüüt» n’est pas le pain mais la mariée. Personne ne sait pourquoi.",
        it: "In «Zigerbrüüt» (pane tostato con «Zigerbutter», burro misto a schabziger grattugiato) «Brüüt» non è il pane ma la sposa. Nessuno sa perché.",
        ru: "В «Zigerbrüüt» (тост с маслом, смешанным с тёртым сыром шабцигер) «Brüüt» — не хлеб, а невеста. Почему — никто не знает.",
      },
    },
  ],
  solothurnerdueuetsch: [
    {
      kind: "fact",
      source: "wikipedia-solothurner-dialekt",
      text: {
        de: "Nur im Schwarzbubenland wird o zu u: «gluffe» statt «gloffe» (gelaufen).",
        en: "Only in the Schwarzbubenland does o become u: «gluffe» instead of «gloffe» (walked).",
        fr: "Seul le Schwarzbubenland change le o en u : «gluffe» au lieu de «gloffe» (marché).",
        it: "Solo nello Schwarzbubenland la o diventa u: «gluffe» invece di «gloffe» (camminato).",
        ru: "Только в Шварцбубенланде o переходит в u: «gluffe» вместо «gloffe» («ходил»).",
      },
    },
    {
      kind: "fact",
      source: "wikipedia-solothurner-dialekt",
      text: {
        de: "Elf heisst «öuf», auf Berndeutsch dagegen «e-uf».",
        en: "Eleven is «öuf»; in Bernese it is «e-uf».",
        fr: "Onze se dit «öuf» ; en bernois, «e-uf».",
        it: "Undici si dice «öuf»; in bernese «e-uf».",
        ru: "Одиннадцать — «öuf», а по-бернски — «e-uf».",
      },
    },
  ],
  seyslerdueuetsch: [
    {
      kind: "fact",
      source: "wikipedia-senslerdeutsch",
      text: {
        de: "Der Regenschirm heisst «Pärisou», vom französischen «parasol».",
        en: "An umbrella is «Pärisou», from French «parasol».",
        fr: "Le parapluie se dit «Pärisou», du français «parasol».",
        it: "L’ombrello si dice «Pärisou», dal francese «parasol».",
        ru: "Зонт — «Pärisou», от французского «parasol».",
      },
    },
    {
      kind: "history",
      source: "wikipedia-senslerdeutsch",
      text: {
        de: "Bis in die 1960er-Jahre war der Sensebezirk eine Sprachinsel, zwischen französischsprachigen und reformierten Bernern, mit kaum Kontakt. Darum hat das Senslerdeutsche viel Altes bewahrt. Man schätzt mindestens 30 000 Sprecherinnen und Sprecher.",
        en: "Until the 1960s the Sense district was a language island, wedged between French speakers and Protestant Bernese, with little contact either way. That is why its dialect kept so much that is old. At least 30,000 people are estimated to speak it.",
        fr: "Jusque dans les années 1960, le district de la Singine était un îlot linguistique, entre francophones et Bernois réformés, sans grand contact. D’où les nombreux archaïsmes du singinois. On estime qu’au moins 30 000 personnes le parlent.",
        it: "Fino agli anni Sessanta il distretto della Sense fu un’isola linguistica, tra francofoni e bernesi riformati, quasi senza contatti. Per questo il suo dialetto ha conservato molto di antico. Lo parlano almeno 30 000 persone, secondo le stime.",
        ru: "До 1960-х годов округ Зензе был языковым островом между франкоязычными соседями и бернцами-протестантами, почти без контактов. Поэтому диалект сохранил много старого. По оценкам, на нём говорят не меньше 30 000 человек.",
      },
    },
  ],
  buendnerdueuetsch: [
    {
      kind: "fact",
      source: "wikipedia-buendnerdeutsch",
      text: {
        de: "Im Churer Rheintal heisst das «Chuchichäschtli» «Gghuhigghäschtli».",
        en: "In the Chur Rhine valley, «Chuchichäschtli» (kitchen cupboard) comes out as «Gghuhigghäschtli».",
        fr: "Dans la vallée du Rhin autour de Coire, «Chuchichäschtli» (le buffet de cuisine) devient «Gghuhigghäschtli».",
        it: "Nella valle del Reno attorno a Coira, «Chuchichäschtli» (la credenza) diventa «Gghuhigghäschtli».",
        ru: "В долине Рейна у Кура «Chuchichäschtli» (кухонный шкафчик) звучит как «Gghuhigghäschtli».",
      },
    },
    {
      kind: "fact",
      source: "wikipedia-buendnerdeutsch",
      text: {
        de: "In Samnaun spricht man keinen alemannischen, sondern einen tirolischen Dialekt.",
        en: "Samnaun does not speak an Alemannic dialect at all, but a Tyrolean one.",
        fr: "À Samnaun, on ne parle pas un dialecte alémanique mais un dialecte tyrolien.",
        it: "A Samnaun non si parla un dialetto alemanno, ma uno tirolese.",
        ru: "В Самнауне говорят не на алеманнском, а на тирольском диалекте.",
      },
    },
    {
      kind: "history",
      source: "wikipedia-walser",
      text: {
        de: "Walser aus dem Wallis siedelten sich in Hochtälern Graubündens an. Ihre Siedlung Juf gilt als höchstgelegener dauernd bewohnter Weiler Europas.",
        en: "Walser from the Valais settled the high valleys of Graubünden. Their hamlet of Juf is called the highest permanently inhabited one in Europe.",
        fr: "Des Walser venus du Valais ont peuplé les hautes vallées des Grisons. Leur hameau de Juf passe pour le plus haut habité à l’année en Europe.",
        it: "I Walser arrivati dal Vallese si insediarono nelle alte valli dei Grigioni. La loro frazione di Juf è considerata la più alta d’Europa abitata tutto l’anno.",
        ru: "Вальзеры из Вале заселили высокогорные долины Граубюндена. Их хутор Юф считается самым высоким постоянно обитаемым в Европе.",
      },
    },
  ],
  wallisertitsch: [
    {
      kind: "fact",
      source: "wikipedia-walliserdeutsch",
      text: {
        de: "Adjektive werden sogar nach «isch» gebeugt: «dr Maa isch aalte», wörtlich «der Mann ist alter» (Visperterminen).",
        en: "Adjectives take endings even after «is»: «dr Maa isch aalte», literally «the man is old-er-ending» (Visperterminen).",
        fr: "L’adjectif s’accorde même après «est» : «dr Maa isch aalte», littéralement «l’homme est vieux» avec une terminaison (Visperterminen).",
        it: "L’aggettivo si declina anche dopo «è»: «dr Maa isch aalte», letteralmente «l’uomo è vecchio» con desinenza (Visperterminen).",
        ru: "Прилагательное склоняется даже после «есть»: «dr Maa isch aalte» — дословно «мужчина есть старый» с окончанием (Фиспертерминен).",
      },
    },
    {
      kind: "fact",
      source: "wikipedia-walliserdeutsch",
      text: {
        de: "Im Lötschental heisst die Maus «Muis», im übrigen Wallis «Müüs».",
        en: "In the Lötschental a mouse is «Muis»; in the rest of the Valais, «Müüs».",
        fr: "Dans le Lötschental, la souris est «Muis» ; dans le reste du Valais, «Müüs».",
        it: "Nel Lötschental il topo è «Muis»; nel resto del Vallese «Müüs».",
        ru: "В Лёченталь мышь — «Muis», в остальном Вале — «Müüs».",
      },
    },
    {
      kind: "history",
      source: "wikipedia-walliserdeutsch",
      text: {
        de: "Um das Jahr 1000 wurden in fast allen deutschen Mundarten die unbetonten Endsilben zu einem schwachen «e», im Walliserdeutschen nicht. Und selbst viele andere Deutschschweizer verstehen es nicht immer leicht, vor allem wegen seiner anderen Sprachmelodie.",
        en: "Around the year 1000, unstressed endings weakened to a faint «e» in almost all German dialects, but not in the Valais. Even many other German-speaking Swiss do not always find it easy to follow, above all because of its different speech melody.",
        fr: "Vers l’an 1000, les finales atones se sont affaiblies en un «e» presque muet dans presque tous les dialectes allemands, mais pas en Valais. Même bien des Suisses alémaniques ne le comprennent pas toujours facilement, surtout à cause de sa mélodie différente.",
        it: "Attorno all’anno 1000 le sillabe finali atone si indebolirono in una «e» quasi muta in quasi tutti i dialetti tedeschi, ma non nel Vallese. Anche molti altri svizzeri tedeschi non lo capiscono sempre facilmente, soprattutto per la sua diversa melodia.",
        ru: "Около 1000 года безударные окончания почти во всех немецких диалектах ослабли до краткого «е», но не в Вале. Даже многим другим немецкоязычным швейцарцам его не всегда легко понять — прежде всего из-за иной мелодики речи.",
      },
    },
    {
      // Added 2026-12-15; re-read on the article that day (section «Walliserdeutsch und Walserdeutsch»).
      kind: "history",
      source: "wikipedia-walliserdeutsch",
      text: {
        de: "Im 13. und 14. Jahrhundert wanderten Walser aus dem Wallis aus und gründeten an zahlreichen Orten im Alpenraum Siedlungen. Sprachlich gibt es keine klaren Unterschiede zwischen ihren Dialekten und denen im Wallis.",
        en: "In the 13th and 14th centuries Walser left the Valais and founded settlements in many places across the Alps. Linguistically there are no clear differences between their dialects and those of the Valais.",
        fr: "Aux XIIIe et XIVe siècles, des Walser quittèrent le Valais et fondèrent des établissements en de nombreux endroits des Alpes. Sur le plan linguistique, il n’y a pas de différence nette entre leurs dialectes et ceux du Valais.",
        it: "Nel XIII e XIV secolo i Walser lasciarono il Vallese e fondarono insediamenti in numerosi luoghi delle Alpi. Dal punto di vista linguistico non ci sono differenze nette tra i loro dialetti e quelli del Vallese.",
        ru: "В XIII–XIV веках вальзеры уходили из Вале и основывали поселения во многих местах Альп. Лингвистически между их диалектами и диалектами Вале нет чётких различий.",
      },
    },
  ],
  liechtensteinerisch: [
    {
      kind: "fact",
      source: "wikipedia-liechtensteinische-mundarten",
      text: {
        de: "Liechtenstein hat drei Dialekte, und man hört es schon am Landesnamen: «Füarschtatum Liachtaschtoo» im Unterland, «Förschtatum Liachtaschtaa» im Oberland, «Fürschtatum Liachtaschtei» bei den Walsern in Triesenberg.",
        en: "Liechtenstein has three dialects, and you can hear it in the country's own name: «Füarschtatum Liachtaschtoo» in the Unterland, «Förschtatum Liachtaschtaa» in the Oberland, «Fürschtatum Liachtaschtei» among the Walser of Triesenberg.",
        fr: "Le Liechtenstein a trois dialectes, et cela s’entend déjà dans le nom du pays : «Füarschtatum Liachtaschtoo» dans l’Unterland, «Förschtatum Liachtaschtaa» dans l’Oberland, «Fürschtatum Liachtaschtei» chez les Walser de Triesenberg.",
        it: "Il Liechtenstein ha tre dialetti, e lo si sente già nel nome del paese: «Füarschtatum Liachtaschtoo» nell’Unterland, «Förschtatum Liachtaschtaa» nell’Oberland, «Fürschtatum Liachtaschtei» tra i Walser di Triesenberg.",
        ru: "В Лихтенштейне три диалекта, и это слышно уже в названии страны: «Füarschtatum Liachtaschtoo» в Унтерланде, «Förschtatum Liachtaschtaa» в Оберланде, «Fürschtatum Liachtaschtei» у вальзеров в Тризенберге.",
      },
    },
    {
      kind: "fact",
      source: "hlfl-sprache",
      text: {
        de: "In Liechtenstein heisst es «Kind» mit k, wo Schweizerdeutsch «Chind» sagt. Gleich halten es Vorarlberg, Chur und Basel.",
        en: "Liechtenstein says «Kind» with a k where Swiss German says «Chind». So do Vorarlberg, Chur and Basel.",
        fr: "Au Liechtenstein, on dit «Kind» avec un k, là où le suisse allemand dit «Chind». Le Vorarlberg, Coire et Bâle font de même.",
        it: "In Liechtenstein si dice «Kind» con la k, dove lo svizzero tedesco dice «Chind». Lo stesso fanno il Vorarlberg, Coira e Basilea.",
        ru: "В Лихтенштейне говорят «Kind» с «k», где швейцарский немецкий говорит «Chind». Так же говорят в Форарльберге, Куре и Базеле.",
      },
    },
    {
      kind: "fact",
      source: "hlfl-sprache",
      text: {
        de: "Im Bergdorf Triesenberg lebt seit der Einwanderung der Walser um 1280 eine eigene Walsermundart: «böösch» für böse, «Öpfelti» für Äpfelchen.",
        en: "In the mountain village of Triesenberg a Walser dialect has lived on since the Walser arrived around 1280: «böösch» for evil, «Öpfelti» for little apple.",
        fr: "Dans le village de montagne de Triesenberg survit un dialecte walser depuis l’arrivée des Walser vers 1280 : «böösch» pour méchant, «Öpfelti» pour petite pomme.",
        it: "Nel villaggio di montagna di Triesenberg vive un dialetto walser dall’arrivo dei Walser verso il 1280: «böösch» per cattivo, «Öpfelti» per piccola mela.",
        ru: "В горной деревне Тризенберг со времени переселения вальзеров около 1280 года живёт свой вальзерский говор: «böösch» — «злой», «Öpfelti» — «яблочко».",
      },
    },
    {
      kind: "fact",
      source: "srf-liechtensteinerisch",
      text: {
        de: "Wie in Vorarlberg fährt man in Liechtenstein «Rad», nicht «Velo», und die Gemeinde führt ein «Gemeindevorsteher», kein Gemeindepräsident.",
        en: "As in Vorarlberg, Liechtenstein rides a «Rad», not a «Velo», and a municipality is led by a «Gemeindevorsteher», not a Gemeindepräsident.",
        fr: "Comme au Vorarlberg, on roule au Liechtenstein en «Rad», pas en «Velo», et la commune est dirigée par un «Gemeindevorsteher», pas un Gemeindepräsident.",
        it: "Come nel Vorarlberg, in Liechtenstein si va in «Rad», non in «Velo», e il comune è guidato da un «Gemeindevorsteher», non da un Gemeindepräsident.",
        ru: "Как и в Форарльберге, в Лихтенштейне ездят на «Rad», а не на «Velo», а общину возглавляет «Gemeindevorsteher», а не Gemeindepräsident.",
      },
    },
    // Added 2026-12-15 from docs/research/liechtenstein-german-2026-12-14.md;
    // each sentence re-read on the source's page that day.
    {
      kind: "fact",
      source: "hlfl-ruefen",
      text: {
        de: "In Liechtensteiner Ortsnamen heissen sie «Röfe» und «Röfi» (Balzner Röfe, Nendler Röfi): Gebirgsbäche, die nur bei Schneeschmelze oder langem, starkem Regen Wasser führen. Die «Rüfenot» ist, mit den Rheinüberschwemmungen und dem Föhn, eine der drei «Landesnöte».",
        en: "In Liechtenstein's place names they are «Röfe» and «Röfi» (Balzner Röfe, Nendler Röfi): mountain streams that only carry water when the snow melts or after long, heavy rain. The «Rüfenot» is, with the Rhine floods and the Föhn, one of the country's three «Landesnöte».",
        fr: "Dans les noms de lieux du Liechtenstein, ce sont les «Röfe» et «Röfi» (Balzner Röfe, Nendler Röfi) : des torrents qui ne coulent qu’à la fonte des neiges ou après de longues et fortes pluies. La «Rüfenot» est, avec les crues du Rhin et le foehn, l’une des trois «Landesnöte».",
        it: "Nei nomi di luogo del Liechtenstein si chiamano «Röfe» e «Röfi» (Balzner Röfe, Nendler Röfi): torrenti che portano acqua solo con lo scioglimento delle nevi o dopo piogge lunghe e forti. La «Rüfenot» è, con le piene del Reno e il favonio, una delle tre «Landesnöte».",
        ru: "В названиях мест Лихтенштейна они зовутся «Röfe» и «Röfi» (Balzner Röfe, Nendler Röfi): горные ручьи, в которых вода бывает только при таянии снега или после долгих сильных дождей. «Rüfenot» вместе с разливами Рейна и фёном — одна из трёх «Landesnöte».",
      },
    },
    {
      kind: "history",
      source: "hlfl-sprache",
      text: {
        de: "Bevor hier Deutsch gesprochen wurde, lebte ein romanisches Volk im Land. Mit deutschem Adel, Handel und alemannischer Zuwanderung wurde es erst zweisprachig, dann allmählich deutsch: Gegen Ende des 13. Jahrhunderts hatte sich die deutsche Sprache durchgesetzt.",
        en: "Before German was spoken here, the people of the land spoke a Romance language. With German nobility, trade and Alemannic settlers it first became bilingual, then gradually German: by the end of the 13th century German had prevailed.",
        fr: "Avant qu’on y parle allemand, le pays était peuplé de Romans. Avec la noblesse allemande, le commerce et l’arrivée d’Alamans, il devint d’abord bilingue, puis peu à peu allemand : vers la fin du XIIIe siècle, l’allemand s’était imposé.",
        it: "Prima che vi si parlasse tedesco, il paese era abitato da un popolo romanzo. Con la nobiltà tedesca, i commerci e l’immigrazione alemanna divenne dapprima bilingue, poi a poco a poco tedesco: verso la fine del XIII secolo il tedesco si era imposto.",
        ru: "До того как здесь заговорили по-немецки, страну населял романоязычный народ. С немецкой знатью, торговлей и переселенцами-алеманнами она стала сначала двуязычной, а потом постепенно немецкой: к концу XIII века немецкий язык утвердился.",
      },
    },
    {
      kind: "history",
      source: "wikipedia-triesenberg",
      text: {
        de: "Romanische Flurnamen wie Guflina, Runggelina und Lavadina zeigen, dass das Gebiet von Triesenberg schon vor den Walsern genutzt wurde.",
        en: "Romance field names such as Guflina, Runggelina and Lavadina show that the land around Triesenberg was used before the Walser came.",
        fr: "Des noms de lieux-dits romans comme Guflina, Runggelina et Lavadina montrent que le territoire de Triesenberg était exploité avant l’arrivée des Walser.",
        it: "Toponimi romanzi come Guflina, Runggelina e Lavadina mostrano che il territorio di Triesenberg era già sfruttato prima dei Walser.",
        ru: "Романские названия угодий — Guflina, Runggelina, Lavadina — показывают, что земли Тризенберга использовались ещё до прихода вальзеров.",
      },
    },
    {
      kind: "history",
      source: "hlfl-walser",
      text: {
        de: "Die Walser auf Triesenberg werden zum ersten Mal 1355 erwähnt, in einem Schiedsspruch: Sieben «Walliser» übernahmen einen Teil des Alpgebiets bei Malbun als Erblehen.",
        en: "The Walser of Triesenberg are first mentioned in 1355, in an arbitration ruling: seven «Walliser» took over part of the alpine pastures near Malbun as a hereditary lease.",
        fr: "Les Walser de Triesenberg sont mentionnés pour la première fois en 1355, dans une sentence arbitrale : sept «Walliser» reprirent en fief héréditaire une partie des alpages près de Malbun.",
        it: "I Walser di Triesenberg sono menzionati per la prima volta nel 1355, in un lodo arbitrale: sette «Walliser» presero in feudo ereditario una parte degli alpeggi presso Malbun.",
        ru: "Вальзеры Тризенберга впервые упоминаются в 1355 году, в третейском решении: семеро «Walliser» получили часть альпийских пастбищ у Мальбуна в наследственное держание.",
      },
    },
    {
      kind: "history",
      source: "hlfl-rheinberger",
      text: {
        de: "1896 schrieb der Komponist Josef Gabriel Rheinberger ein «Wörterbuch des liechtensteinischen Dialekts».",
        en: "In 1896 the composer Josef Gabriel Rheinberger wrote a «Wörterbuch des liechtensteinischen Dialekts», a dictionary of the Liechtenstein dialect.",
        fr: "En 1896, le compositeur Josef Gabriel Rheinberger écrivit un «Wörterbuch des liechtensteinischen Dialekts», un dictionnaire du dialecte liechtensteinois.",
        it: "Nel 1896 il compositore Josef Gabriel Rheinberger scrisse un «Wörterbuch des liechtensteinischen Dialekts», un dizionario del dialetto del Liechtenstein.",
        ru: "В 1896 году композитор Йозеф Габриэль Райнбергер написал «Wörterbuch des liechtensteinischen Dialekts» — словарь лихтенштейнского диалекта.",
      },
    },
  ],
};
