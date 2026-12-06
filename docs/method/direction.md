# Which way a question is asked, and who decides

> "what is that thing on top that says choose, build it, write? I don't understand … there should be a possibility to choose the right words and construct the sentence from those words … which direction is more useful" (G, 2026-12-06)

There is no switch. Heidi picks how each question is answered from the learner's own record, one rung at a time. The code is `lib/domain/practice/ladder.ts`; `ladder.test.ts` holds it to this page.

## The ladder

Every word and every sentence has one record (`stats.ts`, keyed by `subjectOf`: the word, or the line), whichever question asked it. Its right answers put it on a rung:

| Rung | From | What is asked | Direction | Level, usually |
|---|---|---|---|---|
| 0 recognise | new | the Zurich word is shown; choose what it means | receptive (Zurich German → your language) | Easy |
| 1 choose | 1 right | the meaning is shown; choose the Zurich word among words of the same field (`say:` questions) | productive | Easy–Medium |
| 2 tiles | 2 right | build the Zurich sentence from its words and a few close decoys (`tiles.ts`) | productive | Medium |
| 3 type | 4 right | write the Zurich sentence | productive | Hard |

A word's flash card is the same rung 0: the planner seats whichever of a word's questions has its day, which is usually a card, and once the word has a right answer the card gives its seat to the productive question the rung wants (`withLadder`). A word with no productive question keeps its card, and a card run (`?mode=card`) stays cards.

A miss steps the subject down one rung, so a word that slipped is built from tiles before it is typed again. Where the course has no question for a rung (a cognate has no fair «what does it mean?», some words have no example sentence), the next rung that exists is asked. A verb of the conjugation drill climbs the same way: choose the form, build it, type it. A scene's line in a situation run is built from tiles until it is known, then written.

Once a word is known (rung 3), about 70 in 100 of its questions are productive (typed) and 30 receptive (its meaning). Which one is decided by a stable hash of the word and the day, so a sitting does not flip under the learner.

## Why receptive first, then quickly productive

- **Recognition is the easier half, and comes first.** Laufer & Goldstein (2004) separate four ways of knowing a word; recalling its form from its meaning is the hardest of them and recognising its meaning the easiest ([doi:10.1111/j.0023-8333.2004.00260.x](https://doi.org/10.1111/j.0023-8333.2004.00260.x)). A word nobody has met yet cannot be produced, so its first question shows it.
- **Producing is what is remembered.** Retrieving an answer is a stronger lesson than seeing it again (Roediger & Karpicke 2006, «Test-Enhanced Learning», [doi:10.1111/j.1467-9280.2006.01693.x](https://doi.org/10.1111/j.1467-9280.2006.01693.x)); generating it yourself beats reading it (the generation effect, Bertsch et al. 2007, [doi:10.3758/BF03193441](https://doi.org/10.3758/BF03193441)); and what is produced, said or written, is remembered better than what is only read (the production effect, MacLeod et al. 2010, [doi:10.1037/a0018785](https://doi.org/10.1037/a0018785)). So the ladder spends one rung on recognition and three on production.
- **Understanding still decays.** Heidi's first promise is following what is said around you. A known word keeps coming back receptively about three times in ten.

## What the learner sees

One question, one primary button, and a small chip saying how hard the question is, answered the way it is asked (`Easy`, `Medium`, `Hard`, translated; computed by `lib/domain/mastery/difficulty.ts`, see `docs/difficulty.md`). The sitting's settings sheet says once how Heidi picks the way. Easy right answers count towards Easy only; mastery needs Hard (`docs/mastery.md`).
