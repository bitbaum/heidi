import type { DebateCard, DebateDeck, DebateLine } from "../../domain/debate/cards.ts";

/**
 * The Swiss Italian course's debate cards (I03, `lib/domain/debate/cards.ts`).
 *
 * OPINIONS, SO NO SOURCE; NEUTRAL, SO NO SIDE. Each statement is a plain
 * claim people argue about over a coffee, with no «ovviamente», no
 * «finalmente», nothing that tells the reader which side is right. Politics
 * stays local and harmless (shops on Sunday, dogs on the bus).
 *
 * STANDARD ITALIAN, WITH THE COURSE'S SWISS WORD where it has one: «Natel»
 * (`it-ch.ts`, with its source); no dialect. Every line passes the course's
 * gate (`debates.test.ts`). The impersonal «si» throughout, and nothing that
 * guesses the reader's gender.
 *
 * NOT YET REVIEWED BY A NATIVE SPEAKER. Written 2026-12-17; until somebody
 * from Ticino has been through them, they are practice in giving an opinion,
 * not a model to copy word for word. Meanings are English, as the pack's are.
 */

const line = (said: string, meaning: string): DebateLine => ({ said, meaning });

const card = (id: string, topic: DebateCard["topic"], statement: DebateLine, pro: DebateLine, contra: DebateLine, keep: DebateLine): DebateCard => ({
  id,
  topic,
  statement,
  sides: { for: pro, against: contra },
  keep,
});

export const IT_CH_DEBATES: DebateDeck = {
  openers: {
    for: [line("Sono d'accordo.", "I agree."), line("Secondo me è una buona idea.", "I think it's a good idea."), line("Sono a favore.", "I'm in favour.")],
    against: [line("Non sono d'accordo.", "I don't agree."), line("La vedo diversamente.", "I see it differently."), line("Non mi convince.", "I'm not convinced.")],
  },
  cards: [
    // Sport
    card(
      "mountains-winter",
      "sport",
      line("La montagna è più bella d'inverno che d'estate.", "The mountains are nicer in winter than in summer."),
      line("D'inverno si può sciare e tutto è bianco.", "In winter you can ski and everything is white."),
      line("D'estate si può camminare ovunque e fa caldo.", "In summer you can walk everywhere and it's warm."),
      line("camminare ovunque", "walk everywhere"),
    ),
    card(
      "football-hockey",
      "sport",
      line("Il calcio è più emozionante dell'hockey su ghiaccio.", "Football is more exciting than ice hockey."),
      line("Nel calcio tutto può cambiare fino all'ultimo minuto.", "In football everything can change until the last minute."),
      line("Nell'hockey tutto è molto più veloce.", "In hockey everything is much faster."),
      line("fino all'ultimo minuto", "until the last minute"),
    ),
    card(
      "bike-winter",
      "sport",
      line("Si dovrebbe andare al lavoro in bicicletta, anche d'inverno.", "People should cycle to work, even in winter."),
      line("Con dei buoni vestiti non è un problema.", "With good clothes it isn't a problem."),
      line("Con la neve e il ghiaccio è troppo pericoloso.", "With snow and ice it's too dangerous."),
      line("troppo pericoloso", "too dangerous"),
    ),
    card(
      "stadium-home",
      "sport",
      line("Una partita si guarda meglio allo stadio che a casa.", "A match is better watched at the stadium than at home."),
      line("Allo stadio l'atmosfera è tutta un'altra cosa.", "At the stadium the atmosphere is something else."),
      line("A casa si vede meglio e non costa niente.", "At home you see better and it costs nothing."),
      line("l'atmosfera", "the atmosphere"),
    ),
    card(
      "club-every-child",
      "sport",
      line("Tutti i bambini dovrebbero far parte di una società sportiva.", "All children should belong to a sports club."),
      line("In una società si impara a giocare in squadra.", "In a club you learn to play as a team."),
      line("I bambini hanno bisogno anche di tempo libero.", "Children also need free time."),
      line("giocare in squadra", "play as a team"),
    ),
    card(
      "lake-pool",
      "sport",
      line("Nuotare nel lago è meglio che in piscina.", "Swimming in the lake is better than in the pool."),
      line("Nel lago c'è spazio e una bella vista.", "In the lake there's space and a nice view."),
      line("In piscina l'acqua è più calda e più pulita.", "In the pool the water is warmer and cleaner."),
      line("una bella vista", "a nice view"),
    ),
    // Food
    card(
      "risotto-polenta",
      "food",
      line("Il risotto è più buono della polenta.", "Risotto is tastier than polenta."),
      line("Il risotto si può fare in mille modi.", "Risotto can be made in a thousand ways."),
      line("La polenta va bene con tutto.", "Polenta goes with everything."),
      line("in mille modi", "in a thousand ways"),
    ),
    card(
      "cook-every-day",
      "food",
      line("Si dovrebbe cucinare da sé ogni giorno.", "People should cook for themselves every day."),
      line("Si sa che cosa si mangia, e costa meno.", "You know what you're eating, and it costs less."),
      line("Dopo il lavoro spesso non c'è tempo.", "After work there often isn't time."),
      line("non c'è tempo", "there isn't time"),
    ),
    card(
      "less-meat",
      "food",
      line("Si dovrebbe mangiare meno carne.", "People should eat less meat."),
      line("È meglio per la salute e per il pianeta.", "It's better for your health and for the planet."),
      line("Ognuno dovrebbe decidere che cosa mangia.", "Everybody should decide what they eat."),
      line("per la salute", "for your health"),
    ),
    card(
      "local-products",
      "food",
      line("Vale la pena pagare di più per i prodotti della regione.", "It's worth paying more for local products."),
      line("I prodotti della regione non fanno migliaia di chilometri.", "Local products don't travel thousands of kilometres."),
      line("Per una famiglia i prezzi contano molto.", "For a family prices matter a lot."),
      line("i prezzi contano", "prices matter"),
    ),
    card(
      "midday-meal",
      "food",
      line("Il pranzo dovrebbe essere il pasto principale della giornata.", "Lunch should be the main meal of the day."),
      line("A mezzogiorno si ha tutto il pomeriggio per digerire.", "At midday you have the whole afternoon to digest."),
      line("La sera si mangia tutti insieme in famiglia.", "In the evening the whole family eats together."),
      line("in famiglia", "as a family"),
    ),
    card(
      "breakfast",
      "food",
      line("La colazione è il pasto più importante della giornata.", "Breakfast is the most important meal of the day."),
      line("Senza colazione non si ha energia la mattina.", "Without breakfast you have no energy in the morning."),
      line("Tante persone la mattina non hanno fame.", "Lots of people aren't hungry in the morning."),
      line("non hanno fame", "aren't hungry"),
    ),
    // Work
    card(
      "home-office",
      "work",
      line("Si lavora meglio a casa che in ufficio.", "People work better at home than at the office."),
      line("A casa c'è silenzio e non si perde tempo nel traffico.", "At home it's quiet and you don't lose time in traffic."),
      line("In ufficio si può parlare direttamente con i colleghi.", "At the office you can talk directly with colleagues."),
      line("parlare direttamente", "talk directly"),
    ),
    card(
      "four-day-week",
      "work",
      line("Una settimana di quattro giorni sarebbe meglio per tutti.", "A four-day week would be better for everyone."),
      line("Con tre giorni liberi ci si riposa davvero.", "With three days off you really rest."),
      line("In quattro giorni bisognerebbe fare lo stesso lavoro.", "In four days you'd have to do the same work."),
      line("tre giorni liberi", "three days off"),
    ),
    card(
      "tu-at-work",
      "work",
      line("Al lavoro tutti dovrebbero darsi del tu.", "At work everybody should use «tu» with each other."),
      line("Con il tu l'atmosfera è più semplice.", "With «tu» the atmosphere is simpler."),
      line("Il Lei mostra rispetto, soprattutto con i clienti.", "«Lei» shows respect, especially with clients."),
      line("l'atmosfera è più semplice", "the atmosphere is simpler"),
    ),
    card(
      "lunch-break",
      "work",
      line("Un'ora di pausa pranzo è troppo poco.", "An hour's lunch break is too little."),
      line("Per mangiare bene e uscire un po' ci vuole più tempo.", "To eat well and get out a bit you need more time."),
      line("Con una pausa più corta si torna a casa prima la sera.", "With a shorter break you get home earlier in the evening."),
      line("a casa prima", "home earlier"),
    ),
    card(
      "evening-emails",
      "work",
      line("La sera non si dovrebbero leggere le e-mail di lavoro.", "People shouldn't read work emails in the evening."),
      line("La sera è il tempo per la famiglia e gli amici.", "The evening is time for family and friends."),
      line("A volte una risposta veloce evita problemi il giorno dopo.", "Sometimes a quick reply avoids problems the next day."),
      line("una risposta veloce", "a quick reply"),
    ),
    card(
      "open-plan",
      "work",
      line("Un ufficio aperto è meglio di un ufficio chiuso.", "An open-plan office is better than a closed office."),
      line("In un ufficio aperto ci si parla più facilmente.", "In an open-plan office people talk to each other more easily."),
      line("In un ufficio chiuso ci si può concentrare.", "In a closed office you can concentrate."),
      line("concentrare", "concentrate"),
    ),
    // Family
    card(
      "natel-twelve",
      "family",
      line("I bambini non dovrebbero avere il Natel prima dei dodici anni.", "Children shouldn't have a mobile phone before the age of twelve."),
      line("Prima dei dodici anni i bambini hanno bisogno di giocare fuori.", "Before twelve, children need to play outside."),
      line("Con il Natel i genitori possono chiamare i figli.", "With a mobile, parents can call their children."),
      line("giocare fuori", "play outside"),
    ),
    card(
      "grandparents",
      "family",
      line("I nonni dovrebbero badare ai nipoti una volta alla settimana.", "Grandparents should look after the grandchildren once a week."),
      line("Così bambini e nonni passano del tempo insieme.", "That way children and grandparents spend time together."),
      line("Anche i nonni hanno diritto alla loro libertà.", "Grandparents have a right to their freedom too."),
      line("del tempo insieme", "time together"),
    ),
    card(
      "sunday-family",
      "family",
      line("La domenica si dovrebbe pranzare in famiglia.", "On Sundays, families should have lunch together."),
      line("È l'unico giorno in cui tutti hanno tempo.", "It's the only day everyone has time."),
      line("La domenica ognuno ha voglia di fare quello che vuole.", "On Sunday everybody wants to do what they like."),
      line("tutti hanno tempo", "everyone has time"),
    ),
    card(
      "homework",
      "family",
      line("Alle elementari i bambini non dovrebbero avere compiti.", "In primary school children shouldn't have homework."),
      line("Dopo la scuola i bambini hanno bisogno di giocare.", "After school children need to play."),
      line("Con i compiti i genitori vedono che cosa imparano i figli.", "With homework, parents see what their children are learning."),
      line("che cosa imparano", "what they are learning"),
    ),
    card(
      "live-near",
      "family",
      line("È meglio abitare vicino alla propria famiglia.", "It's better to live near your family."),
      line("Quando serve aiuto, la famiglia c'è.", "When you need help, the family is there."),
      line("Lontano dalla famiglia si è più liberi.", "Far from the family you're freer."),
      line("la famiglia c'è", "the family is there"),
    ),
    card(
      "pets",
      "family",
      line("Tutti i bambini dovrebbero crescere con un animale.", "Every child should grow up with a pet."),
      line("Con un animale un bambino impara a prendersi cura di qualcuno.", "With a pet a child learns to look after someone."),
      line("Un animale è tanto lavoro per i genitori.", "A pet is a lot of work for the parents."),
      line("tanto lavoro", "a lot of work"),
    ),
    // Politics
    card(
      "vote-sixteen",
      "politics",
      line("Si dovrebbe poter votare a sedici anni.", "People should be able to vote at sixteen."),
      line("A sedici anni si hanno già idee sul futuro.", "At sixteen you already have ideas about the future."),
      line("A sedici anni si hanno altre cose per la testa.", "At sixteen you have other things on your mind."),
      line("idee sul futuro", "ideas about the future"),
    ),
    card(
      "shops-sunday",
      "politics",
      line("I negozi dovrebbero essere aperti la domenica.", "Shops should be open on Sundays."),
      line("La domenica tante persone hanno tempo per fare la spesa.", "On Sunday lots of people have time to do the shopping."),
      line("Anche chi lavora nei negozi ha bisogno di un giorno di riposo.", "People who work in shops need a day of rest too."),
      line("un giorno di riposo", "a day of rest"),
    ),
    card(
      "dogs-bus",
      "politics",
      line("I cani dovrebbero poter salire su tutti i bus.", "Dogs should be allowed on every bus."),
      line("Per tante persone il cane fa parte della famiglia.", "For many people the dog is part of the family."),
      line("Alcune persone hanno paura dei cani o sono allergiche.", "Some people are afraid of dogs or allergic to them."),
      line("fa parte della famiglia", "is part of the family"),
    ),
    card(
      "free-transport",
      "politics",
      line("I trasporti pubblici dovrebbero essere gratuiti.", "Public transport should be free."),
      line("Più persone lascerebbero la macchina a casa.", "More people would leave their car at home."),
      line("Qualcuno deve comunque pagare i treni e i bus.", "Somebody still has to pay for the trains and buses."),
      line("la macchina a casa", "the car at home"),
    ),
    card(
      "car-free-centre",
      "politics",
      line("Il centro città dovrebbe essere senza macchine.", "The town centre should be car-free."),
      line("Senza macchine si passeggia più tranquillamente.", "Without cars you can stroll more calmly."),
      line("Le persone anziane hanno bisogno della macchina per venire in centro.", "Older people need their car to come into town."),
      line("senza macchine", "without cars"),
    ),
    // Culture
    card(
      "book-film",
      "culture",
      line("Un libro è sempre meglio del film.", "A book is always better than the film."),
      line("In un libro si immagina tutto da sé.", "In a book you imagine everything yourself."),
      line("Un buon film mostra cose che un libro non può mostrare.", "A good film shows things a book can't."),
      line("si immagina tutto", "you imagine everything"),
    ),
    card(
      "free-museums",
      "culture",
      line("I musei dovrebbero essere gratuiti una volta al mese.", "Museums should be free once a month."),
      line("Così tutti possono scoprire l'arte.", "That way everyone can discover art."),
      line("I musei hanno bisogno di quei soldi.", "Museums need that money."),
      line("scoprire l'arte", "discover art"),
    ),
    card(
      "live-recorded",
      "culture",
      line("Un concerto dal vivo vale più di una registrazione.", "A live concert is worth more than a recording."),
      line("Dal vivo si vive la musica insieme agli altri.", "Live, you share the music with other people."),
      line("Con una registrazione si ascolta quando si vuole.", "With a recording you listen when you like."),
      line("quando si vuole", "when you like"),
    ),
    card(
      "two-languages",
      "culture",
      line("In Svizzera tutti dovrebbero parlare due lingue nazionali.", "In Switzerland everybody should speak two national languages."),
      line("Così ci si capisce da una regione all'altra.", "That way people understand each other from one region to the next."),
      line("Spesso l'inglese basta per capirsi.", "English is often enough to understand each other."),
      line("per capirsi", "to understand each other"),
    ),
    card(
      "village-festival",
      "culture",
      line("Le feste di paese sono più simpatiche dei grandi festival.", "Village festivals are nicer than big festivals."),
      line("A una festa di paese si conosce gente.", "At a village festival you know people."),
      line("I grandi festival hanno gli artisti migliori.", "Big festivals have the best artists."),
      line("si conosce gente", "you know people"),
    ),
  ],
};
