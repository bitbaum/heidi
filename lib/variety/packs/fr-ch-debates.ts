import type { DebateCard, DebateDeck, DebateLine } from "../../domain/debate/cards.ts";

/**
 * The Swiss French course's debate cards (I03, `lib/domain/debate/cards.ts`).
 *
 * OPINIONS, SO NO SOURCE; NEUTRAL, SO NO SIDE. Each statement is a plain
 * claim people argue about over a coffee, with no «évidemment», no
 * «enfin», nothing that tells the reader which side is right. Politics
 * stays local and harmless (shops on Sunday, dogs on the bus).
 *
 * THE COURSE'S OWN WORDS where Romandie has them: «natel», «le dîner» for
 * the midday meal, «le déjeuner» for breakfast (`fr-ch-words.ts`, with their
 * sources), never «petit déjeuner» or «soixante-dix», which the course's
 * gate marks (`debates.test.ts` runs it over every line).
 *
 * NOT YET REVIEWED BY A NATIVE SPEAKER. Written 2026-12-17 in plain French,
 * informal where a person speaks («on», «ça»); until somebody from Romandie
 * has been through them, they are practice in giving an opinion, not a model
 * to copy word for word. Meanings are English, as the pack's are.
 */

const line = (said: string, meaning: string): DebateLine => ({ said, meaning });

const card = (id: string, topic: DebateCard["topic"], statement: DebateLine, pro: DebateLine, contra: DebateLine, keep: DebateLine): DebateCard => ({
  id,
  topic,
  statement,
  sides: { for: pro, against: contra },
  keep,
});

export const FR_CH_DEBATES: DebateDeck = {
  openers: {
    for: [line("Je suis pour.", "I'm for it."), line("Je trouve que c'est une bonne idée.", "I think it's a good idea."), line("Je suis d'accord.", "I agree.")],
    against: [line("Je suis contre.", "I'm against it."), line("Je ne vois pas les choses comme ça.", "I don't see it that way."), line("Je ne suis pas d'accord.", "I don't agree.")],
  },
  cards: [
    // Sport
    card(
      "mountains-winter",
      "sport",
      line("La montagne, c'est mieux en hiver qu'en été.", "The mountains are better in winter than in summer."),
      line("En hiver, on peut skier et tout est blanc.", "In winter you can ski and everything is white."),
      line("En été, on peut marcher partout et il fait chaud.", "In summer you can walk everywhere and it's warm."),
      line("on peut marcher partout", "you can walk everywhere"),
    ),
    card(
      "football-hockey",
      "sport",
      line("Le football est plus passionnant que le hockey sur glace.", "Football is more exciting than ice hockey."),
      line("Au football, tout peut changer jusqu'à la dernière minute.", "In football everything can change until the last minute."),
      line("Au hockey, tout va beaucoup plus vite.", "In hockey everything goes much faster."),
      line("jusqu'à la dernière minute", "until the last minute"),
    ),
    card(
      "bike-winter",
      "sport",
      line("On devrait aller au travail à vélo, même en hiver.", "People should cycle to work, even in winter."),
      line("Avec de bons habits, ce n'est pas un problème.", "With good clothes it's not a problem."),
      line("Avec la neige et la glace, c'est trop dangereux.", "With snow and ice it's too dangerous."),
      line("c'est trop dangereux", "it's too dangerous"),
    ),
    card(
      "stadium-home",
      "sport",
      line("Un match, c'est mieux au stade qu'à la maison.", "A match is better at the stadium than at home."),
      line("Au stade, l'ambiance est vraiment différente.", "At the stadium the atmosphere is really different."),
      line("À la maison, on voit mieux et ça ne coûte rien.", "At home you see better and it costs nothing."),
      line("l'ambiance", "the atmosphere"),
    ),
    card(
      "club-every-child",
      "sport",
      line("Chaque enfant devrait faire partie d'un club de sport.", "Every child should belong to a sports club."),
      line("Dans un club, on apprend à jouer en équipe.", "In a club you learn to play as a team."),
      line("Les enfants ont aussi besoin de temps libre.", "Children also need free time."),
      line("jouer en équipe", "play as a team"),
    ),
    card(
      "lake-pool",
      "sport",
      line("Nager dans le lac, c'est mieux qu'à la piscine.", "Swimming in the lake is better than at the pool."),
      line("Dans le lac, on a de la place et une belle vue.", "In the lake you have space and a nice view."),
      line("À la piscine, l'eau est plus chaude et plus propre.", "At the pool the water is warmer and cleaner."),
      line("une belle vue", "a nice view"),
    ),
    // Food
    card(
      "midday-meal",
      "food",
      line("Le repas principal devrait être le dîner, à midi.", "The main meal should be lunch, at midday."),
      line("À midi, on a tout l'après-midi pour digérer.", "At midday you have the whole afternoon to digest."),
      line("Le soir, on mange ensemble en famille.", "In the evening the family eats together."),
      line("en famille", "as a family"),
    ),
    card(
      "fondue-raclette",
      "food",
      line("La fondue est meilleure que la raclette.", "Fondue is better than raclette."),
      line("La fondue, on la partage tous ensemble.", "Fondue is something everybody shares."),
      line("Avec la raclette, chacun mange à son rythme.", "With raclette everybody eats at their own pace."),
      line("à son rythme", "at your own pace"),
    ),
    card(
      "cook-every-day",
      "food",
      line("On devrait cuisiner soi-même tous les jours.", "People should cook for themselves every day."),
      line("On sait ce qu'on mange, et c'est moins cher.", "You know what you're eating, and it's cheaper."),
      line("Après le travail, on n'a souvent pas le temps.", "After work there often isn't time."),
      line("pas le temps", "no time"),
    ),
    card(
      "less-meat",
      "food",
      line("On devrait manger moins de viande.", "People should eat less meat."),
      line("C'est meilleur pour la santé et pour la planète.", "It's better for your health and for the planet."),
      line("Chacun devrait décider ce qu'il mange.", "Everybody should decide what they eat."),
      line("pour la santé", "for your health"),
    ),
    card(
      "local-products",
      "food",
      line("Ça vaut la peine de payer plus pour des produits de la région.", "It's worth paying more for local products."),
      line("Les produits de la région n'ont pas fait des milliers de kilomètres.", "Local products haven't travelled thousands of kilometres."),
      line("Pour une famille, les prix comptent beaucoup.", "For a family, prices matter a lot."),
      line("les prix comptent", "prices matter"),
    ),
    card(
      "breakfast",
      "food",
      line("Le déjeuner est le repas le plus important de la journée.", "Breakfast is the most important meal of the day."),
      line("Sans déjeuner, on n'a pas d'énergie le matin.", "Without breakfast you have no energy in the morning."),
      line("Beaucoup de gens n'ont pas faim le matin.", "Lots of people aren't hungry in the morning."),
      line("pas faim", "not hungry"),
    ),
    // Work
    card(
      "home-office",
      "work",
      line("On travaille mieux à la maison qu'au bureau.", "People work better at home than at the office."),
      line("À la maison, c'est calme et on ne perd pas de temps dans les transports.", "At home it's quiet and you don't lose time commuting."),
      line("Au bureau, on peut parler directement avec les collègues.", "At the office you can talk to colleagues directly."),
      line("parler directement", "talk directly"),
    ),
    card(
      "four-day-week",
      "work",
      line("Une semaine de quatre jours serait mieux pour tout le monde.", "A four-day week would be better for everybody."),
      line("Avec trois jours libres, on se repose vraiment.", "With three days off you really rest."),
      line("En quatre jours, il faudrait faire le même travail.", "In four days you'd have to do the same work."),
      line("trois jours libres", "three days off"),
    ),
    card(
      "tu-at-work",
      "work",
      line("Au travail, tout le monde devrait se tutoyer.", "At work, everybody should say «tu» to each other."),
      line("Avec le «tu», l'ambiance est plus simple.", "With «tu» the atmosphere is simpler."),
      line("Le «vous» montre du respect, surtout avec les clients.", "«Vous» shows respect, especially with clients."),
      line("l'ambiance est plus simple", "the atmosphere is simpler"),
    ),
    card(
      "lunch-break",
      "work",
      line("Une heure de pause à midi, c'est trop court.", "An hour's lunch break is too short."),
      line("Pour bien manger et sortir un peu, il faut plus de temps.", "To eat properly and get out a bit, you need more time."),
      line("Avec une pause plus courte, on rentre plus tôt le soir.", "With a shorter break you get home earlier in the evening."),
      line("on rentre plus tôt", "you get home earlier"),
    ),
    card(
      "evening-emails",
      "work",
      line("On ne devrait pas lire ses e-mails de travail le soir.", "People shouldn't read work emails in the evening."),
      line("Le soir, c'est le temps pour la famille et les amis.", "The evening is time for family and friends."),
      line("Parfois, une réponse rapide évite des problèmes le lendemain.", "Sometimes a quick answer avoids problems the next day."),
      line("une réponse rapide", "a quick answer"),
    ),
    card(
      "open-plan",
      "work",
      line("Un bureau ouvert, c'est mieux qu'un bureau fermé.", "An open-plan office is better than a closed office."),
      line("Dans un bureau ouvert, on se parle plus facilement.", "In an open-plan office people talk to each other more easily."),
      line("Dans un bureau fermé, on peut se concentrer.", "In a closed office you can concentrate."),
      line("se concentrer", "concentrate"),
    ),
    // Family
    card(
      "natel-twelve",
      "family",
      line("Les enfants ne devraient pas avoir de natel avant douze ans.", "Children shouldn't have a mobile phone before the age of twelve."),
      line("Avant douze ans, les enfants ont besoin de jouer dehors.", "Before twelve, children need to play outside."),
      line("Avec un natel, les parents peuvent appeler leur enfant.", "With a mobile, parents can call their child."),
      line("jouer dehors", "play outside"),
    ),
    card(
      "grandparents",
      "family",
      line("Les grands-parents devraient garder les petits-enfants une fois par semaine.", "Grandparents should look after the grandchildren once a week."),
      line("Les enfants et les grands-parents passent du temps ensemble.", "Children and grandparents spend time together."),
      line("Les grands-parents ont aussi droit à leur liberté.", "Grandparents have a right to their freedom too."),
      line("passent du temps ensemble", "spend time together"),
    ),
    card(
      "sunday-family",
      "family",
      line("Le dimanche, on devrait manger en famille.", "On Sundays, families should eat together."),
      line("C'est le seul jour où tout le monde a le temps.", "It's the only day everybody has time."),
      line("Le dimanche, chacun a envie de faire ce qu'il veut.", "On Sunday everybody wants to do what they like."),
      line("tout le monde a le temps", "everybody has time"),
    ),
    card(
      "homework",
      "family",
      line("À l'école primaire, les enfants ne devraient pas avoir de devoirs.", "In primary school, children shouldn't have homework."),
      line("Après l'école, les enfants ont besoin de jouer.", "After school, children need to play."),
      line("Avec les devoirs, les parents voient ce que l'enfant apprend.", "With homework, parents see what the child is learning."),
      line("ce que l'enfant apprend", "what the child is learning"),
    ),
    card(
      "live-near",
      "family",
      line("C'est mieux d'habiter près de sa famille.", "It's better to live near your family."),
      line("Quand on a besoin d'aide, la famille est là.", "When you need help, the family is there."),
      line("Loin de la famille, on est plus libre.", "Far from the family you're freer."),
      line("la famille est là", "the family is there"),
    ),
    card(
      "pets",
      "family",
      line("Chaque enfant devrait grandir avec un animal.", "Every child should grow up with a pet."),
      line("Avec un animal, un enfant apprend à s'occuper de quelqu'un.", "With a pet, a child learns to look after someone."),
      line("Un animal, c'est beaucoup de travail pour les parents.", "A pet is a lot of work for the parents."),
      line("beaucoup de travail", "a lot of work"),
    ),
    // Politics
    card(
      "vote-sixteen",
      "politics",
      line("On devrait pouvoir voter à seize ans.", "People should be able to vote at sixteen."),
      line("À seize ans, on a déjà des idées sur l'avenir.", "At sixteen you already have ideas about the future."),
      line("À seize ans, on a d'autres choses en tête.", "At sixteen you have other things on your mind."),
      line("des idées sur l'avenir", "ideas about the future"),
    ),
    card(
      "shops-sunday",
      "politics",
      line("Les magasins devraient être ouverts le dimanche.", "Shops should be open on Sundays."),
      line("Le dimanche, beaucoup de gens ont le temps de faire leurs courses.", "On Sunday lots of people have time to do their shopping."),
      line("Le personnel des magasins a aussi besoin d'un jour de repos.", "Shop staff need a day of rest too."),
      line("un jour de repos", "a day of rest"),
    ),
    card(
      "dogs-bus",
      "politics",
      line("Les chiens devraient pouvoir monter dans tous les bus.", "Dogs should be allowed on every bus."),
      line("Pour beaucoup de gens, le chien fait partie de la famille.", "For many people the dog is part of the family."),
      line("Certaines personnes ont peur des chiens ou y sont allergiques.", "Some people are afraid of dogs or allergic to them."),
      line("fait partie de la famille", "is part of the family"),
    ),
    card(
      "free-transport",
      "politics",
      line("Les transports publics devraient être gratuits.", "Public transport should be free."),
      line("Plus de gens laisseraient leur voiture à la maison.", "More people would leave their car at home."),
      line("Quelqu'un doit quand même payer les trains et les bus.", "Somebody still has to pay for the trains and buses."),
      line("leur voiture à la maison", "their car at home"),
    ),
    card(
      "car-free-centre",
      "politics",
      line("Le centre-ville devrait être sans voitures.", "The town centre should be car-free."),
      line("Sans voitures, on se promène plus tranquillement.", "Without cars you can stroll more calmly."),
      line("Les personnes âgées ont besoin de leur voiture pour venir en ville.", "Older people need their car to come into town."),
      line("sans voitures", "without cars"),
    ),
    // Culture
    card(
      "book-film",
      "culture",
      line("Un livre est toujours mieux que le film.", "A book is always better than the film."),
      line("Dans un livre, on imagine tout soi-même.", "In a book you imagine everything yourself."),
      line("Un bon film montre des choses qu'un livre ne peut pas montrer.", "A good film shows things a book can't."),
      line("on imagine tout", "you imagine everything"),
    ),
    card(
      "free-museums",
      "culture",
      line("Les musées devraient être gratuits une fois par mois.", "Museums should be free once a month."),
      line("Comme ça, tout le monde peut découvrir l'art.", "That way everybody can discover art."),
      line("Les musées ont besoin de cet argent.", "Museums need that money."),
      line("découvrir l'art", "discover art"),
    ),
    card(
      "live-recorded",
      "culture",
      line("Un concert en direct vaut plus qu'un enregistrement.", "A live concert is worth more than a recording."),
      line("En direct, on vit la musique avec les autres.", "Live, you share the music with other people."),
      line("Avec un enregistrement, on écoute quand on veut.", "With a recording you listen when you like."),
      line("quand on veut", "when you like"),
    ),
    card(
      "two-languages",
      "culture",
      line("En Suisse, tout le monde devrait parler deux langues nationales.", "In Switzerland, everybody should speak two national languages."),
      line("Comme ça, on se comprend d'une région à l'autre.", "That way people understand each other from one region to the next."),
      line("L'anglais suffit souvent pour se comprendre.", "English is often enough to understand each other."),
      line("pour se comprendre", "to understand each other"),
    ),
    card(
      "village-festival",
      "culture",
      line("Les fêtes de village sont plus sympas que les grands festivals.", "Village festivals are nicer than big festivals."),
      line("À une fête de village, on connaît du monde.", "At a village festival you know people."),
      line("Les grands festivals ont les meilleurs artistes.", "Big festivals have the best artists."),
      line("on connaît du monde", "you know people"),
    ),
  ],
};
