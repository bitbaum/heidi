# Writing situations

A situation is made of two parts, kept apart so that another language to learn, another interface language or another country is writing and no code.

| Part | Where | Written |
|---|---|---|
| The **moment**: title, what happens, goal, role play, its heading and paths | `lib/situations/moments/` | once, in every interface language |
| The **script**: the lines a course says in it, with the meaning in the course's bridge language, and its «which reply fits?» questions | `lib/situations/scripts/<course>/<moment>.ts` | once per course |
| The **meanings** in further languages | `lib/situations/scripts/<course>/meanings/<locale>.ts` | one file per language, keyed by the bridge meaning |

A course that writes a script gets the moment's title, goal, role play and its place on the shared paths. `lib/situations/scripts/scripts.test.ts` holds all of it.

The older scenes (`lib/situations/packs/`) keep their form; new ones are scripts.

## A new …

- **situation**: a moment, then a script in each course. A course without a script simply does not have it.
- **course**: `scripts/<course>/index.ts`, and one entry in `lib/situations/scripts/index.ts`.
- **interface language**: the type `Moment` asks for its text in every moment; the meanings are one file per course.
- **country**: its own moments. A moment says nothing only true in one language; names, sums and offices belong to the lines.

## Lines

- 12 to 16 lines, a real conversation in the order it happens: somebody wants something, something gets in the way, it is settled. Heard and said take turns.
- Useful before correct-looking: what is really asked in that room, and answers a person could give tomorrow. No filler («That is interesting»), no line only there to show grammar.
- Concrete: a date, a sum, a reason, an example. Different people with different jobs, ages and origins; no clichés, no real company or person.
- A level on every line, honest for the line. A moment has easier and harder lines, so that both a beginner and somebody at B2 have something to do.
- One form of address in a scene, in the line and in its meanings: polite with strangers and at interviews, familiar among colleagues and friends.
- The same thing once: no two lines of a course share a target or a bridge meaning. The meaning is the key further languages are found by.
- The course's spelling and words (its pack in `lib/variety/packs/`). No guessed gender for the learner: «I'm new here», not a form that fits only a man or a woman. Another person may have one.

## Replies

Three to five per script. The heard line is a question or a request, the right one is its answer in the scene, the three wrong ones are lines the learner says elsewhere in the course and which clearly do not answer it. A reply that could also pass is a broken question. `listen` names the word that decides, exactly as it stands in the heard line, with its meaning in the bridge language. The id is permanent.

## Meanings

What the line means in this situation, as a person would say it, not word for word. Same form of address, same punctuation, no added explanation. Swiss usage where there is one (French «septante», no «ß»). Two different meanings stay different.
