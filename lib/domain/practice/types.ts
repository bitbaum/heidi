import type { Level } from "../vocabulary/distance.ts";
/**
 * Practice — the part where the learner is asked rather than shown.
 *
 * WHY THIS IS NOT A GAME, AND WHY IT IS STILL MEANT TO BE ENJOYABLE.
 *
 * `review.ts` already refuses streaks, points and days-active, and it is right
 * to: §8's rule is that the product measures how much of an unfamiliar Zurich
 * speaker you understand, and a streak measures how much Heidi you consumed
 * while looking like it measures learning. Nothing here adds a score.
 *
 * But "not gamified" was never the same claim as "not enjoyable". What makes
 * this worth opening is meant to come from the design rather than from points:
 * sessions short enough to finish, items that vary so the next one is not the
 * last one again, material that is the learner's OWN — words they kept from
 * their own messages — and an answer that arrives immediately. Those are the
 * things the evidence in `review.ts` already supports; a leaderboard is not.
 *
 * THE TWO KINDS OF MARKING, AND WHY THE SPLIT IS PRINCIPLED.
 *
 * `objective` — the item has a right answer that this product can prove. Only
 *   one kind qualifies: choosing between a Zurich form and a form from another
 *   dialect, because the deterministic gate already defines which is which and
 *   the rule that generated the item is the same rule the checker enforces. No
 *   model is asked, so no model can be wrong.
 *
 * `self` — the learner says whether they knew it. Everything involving
 *   spelling or production is marked this way, and that is not laziness. Zurich
 *   German has no standard orthography (§6), so marking a typed answer means
 *   deciding whether a near-miss counts — and getting that wrong tells a
 *   learner they were wrong when they were not, in a variety where nobody can
 *   tell them otherwise. `ReviewPanel` already made this argument for words;
 *   it holds identically for a grammar form.
 *
 * Anything that would need a model to mark it is simply not an exercise type.
 */

/** Where an item came from, so a wrong one can be traced to its source. */
export type ItemOrigin =
  /** A rule in the variety pack — the same list the gate enforces. */
  | { kind: "rule"; rule: string }
  /** A grammar topic in the pack. Carries the id so the page can link to it. */
  | { kind: "grammar"; topic: string }
  /** A word the learner kept themselves. */
  | { kind: "saved" }
  /**
   * A rung of a register ladder (`lib/lexicon`): the same thing said bluntly
   * and politely. Carries the concept id so progress can be kept per concept
   * («to vomit») across every language that has the ladder.
   */
  | { kind: "ladder"; ladder: string; area: string }
  /**
   * How Switzerland writes Standard German (`variety/packs/de-ch-conventions.ts`):
   * a convention (`topic`: spelling, quotes, numbers, money, time, date,
   * letters) or a Swiss word (`topic`: its field: transport, work, food…).
   * Carries the entry's id.
   */
  | { kind: "convention"; entry: string; topic: string }
  /**
   * A vocabulary entry in the pack.
   *
   * `group` rides along so a session can be SCOPED to one part of the
   * vocabulary page without the scope filter having to re-derive it from the
   * pack. An item saying where it came from is the same principle the rest of
   * `ItemSource` already keeps; this is the field that lets "practise these
   * words" mean the words the reader is looking at.
   */
  | { kind: "word"; word: string; group: string }
  /**
   * A line from a situation pack, carrying the scene id so the page can link
   * back to the moment it belongs to.
   *
   * Worth its own kind rather than reusing `grammar`: a learner who gets this
   * wrong is better served by the SCENE than by the topic — the sentence they
   * failed on is one of ten in a handover, and the other nine are the context
   * that makes it stick. The topic is one click further on from there.
   */
  | {
      kind: "situation";
      scene: string;
      /**
       * WHICH line of the scene, as its index in `phrases`.
       *
       * What makes "I can follow this situation" a checkable claim rather than
       * a feeling. Without it the model knows only that twelve questions about
       * the handover were answered — which is equally true of twelve askings
       * of the same sentence and of one asking each of twelve. The first is
       * not understanding a situation and the second is, and a page that
       * cannot tell them apart has to keep quiet about both.
       *
       * OPTIONAL, because one item kind honestly has no single line: a
       * `gaptext` passage spans several at once. Those count toward the
       * scene and not toward per-line coverage, which is the truthful
       * accounting — the learner did meet those lines, but not one at a time
       * in a way that says anything about each.
       *
       * The index, not the sentence. `phrases` is ordered and the order is
       * content, so the index is the line's identity; keying on the text would
       * silently reset a learner's progress the day somebody fixed a typo.
       */
      line?: number;
      /**
       * The grammar topic the line turns on, when it has one.
       *
       * This is what makes "practise this topic" worth pressing. Without it, a
       * topic session can only ask about the two or three example sentences
       * the pack wrote to ILLUSTRATE the rule — and a learner who has just met
       * `am-progressive` three times in one shift is better served by those
       * three real lines than by a fourth invented demonstration.
       */
      topic?: string;
    };

/**
 * Where an item came from, and how far its Zurich German is from German.
 *
 * `level` (1 like German, 2 by a sound rule, 3 different — see
 * `vocabulary/distance.ts`) is computed once, on the server, when the pack's
 * items are generated (`levels.ts`), and rides here so the browser can track
 * and order by it without the pack. A learner's own kept words have none.
 */
export type ItemSource = ItemOrigin & { level?: Level };

/**
 * Which one is the Zurich form?
 *
 * The flagship item, and the only objective one. Generated from a pack rule
 * that names both a foreign form and the Zurich form it should have been —
 * `nid` → `nöd`, `güet` → `guet` — so the answer is defined by the checker
 * rather than by anybody's opinion.
 *
 * It also happens to train the exact discrimination the product exists for: a
 * learner who cannot tell Bernese from Zurich German is the person §2
 * describes, and this is the only exercise that measures it directly.
 */
export type PairItem = {
  id: string;
  kind: "pair";
  marking: "objective";
  /**
   * WHICH question this pair asks, because they are two different questions
   * and conflating them would teach something false.
   *
   * `target` — which of these is ZURICH German, the other being Bernese or
   *   Basel. Judged by the dialect gate.
   * `bridge` — which of these is SWISS written German, the other being
   *   Germany's. Judged by the sibling's rules.
   *
   * `Velo` is not Zurich German as opposed to Swiss German; it is the Swiss
   * word, used in both. Labelling it `target` would tell a learner it belongs
   * to the dialect, which is exactly the kind of quiet falsehood this product
   * refuses elsewhere.
   */
  variety: "target" | "bridge";
  /** Both forms, in a fixed order decided at generation. */
  options: readonly [string, string];
  /** Index into `options`. */
  answer: 0 | 1;
  /** Where the wrong one is from — "Bern", "Basel" — when the rule says. */
  origin?: string;
  source: ItemSource;
};

/**
 * A kept word, asked in the direction the learner will meet it.
 *
 * Dialect form first, meaning revealed second — recognition before production,
 * which is the order §1 argues and the direction a message actually arrives in.
 */
export type RecallItem = {
  id: string;
  kind: "recall";
  marking: "self";
  prompt: string;
  answer: string;
  /** A sentence it was seen in, when there is one. */
  context?: string;
  source: ItemSource;
};

/**
 * One word missing from a sentence, with the German beside it.
 *
 * Self-marked, for the orthography reason above: there is no correct spelling
 * to check a typed answer against.
 */
export type ClozeItem = {
  id: string;
  kind: "cloze";
  marking: "self";
  /** The target sentence with the blank already cut into it. */
  prompt: string;
  /** The word that was removed. */
  answer: string;
  /** The same sentence in the bridge variety — the clue, not the answer. */
  bridge: string;
  source: ItemSource;
};

/**
 * Which article the noun takes.
 *
 * OBJECTIVE, and the second kind that can be: the answer set is closed at three
 * and the answer itself is a field in the pack, so nothing is inferred and no
 * model is asked. It is also the error a German reader is least able to avoid —
 * gender is carried by a word they never had to learn, so *der Velo* survives a
 * hundred correct readings of the noun.
 *
 * All of the variety's articles are always offered, in a fixed order. Offering only the
 * plausible two would leak the answer, and shuffling would make the session
 * irreproducible for no gain.
 */
export type ArticleItem = {
  id: string;
  kind: "article";
  marking: "objective";
  /** The noun, bare. */
  noun: string;
  bridge: string;
  /**
   * The grammar topic that explains this question, from `pack.explains`.
   *
   * SEPARATE FROM `source`, which stays `word` — because the two answer
   * different questions and conflating them would break the scope filter.
   * `source` is "where did this item come from", and it is what `?group=`
   * matches on; this is "where is this kind of question explained". A noun's
   * article came from the noun; the reason it is `s` and not `das` is a page
   * about the article system.
   */
  explains?: string;
  /** Every article the pack declares, same order every time. */
  options: readonly string[];
  /** Index into `options`. */
  answer: number;
  source: ItemSource;
};

/**
 * Which form of the verb goes with this person.
 *
 * OBJECTIVE, and the distractors are what make it so: they are the SAME verb's
 * other forms, taken from the pack. A learner choosing between `bi`, `bisch`
 * and `isch` is doing the thing a paradigm is for — nothing is invented to
 * distract them, and no plausible-looking wrong form had to be made up, which
 * is where a generated drill would otherwise start writing the language.
 *
 * Needs at least three forms on the entry. Two would be a coin toss and one is
 * not a question, so a thinner entry produces no item.
 */
export type FormItem = {
  id: string;
  kind: "form";
  marking: "objective";
  /** The headword, so the learner knows which verb is being asked about. */
  word: string;
  bridge: string;
  /**
   * The asked form in the bridge language («macht» for «er»). Not shown: a
   * reader of the bridge has it already, from the infinitive and the person,
   * so the standard tries the options against it (`questions/bank.ts`).
   */
  german?: string;
  /** Which person is wanted — a closed key the dictionary renders. */
  label: string;
  /**
   * The subject pronoun of the taught variety, when the label names a person.
   *
   * Carried ON THE ITEM rather than looked up in the view, because the view
   * has no business holding a table of a language's pronouns — that is pack
   * data, and a second copy of it in the browser is a copy that drifts. Absent
   * for `plural` and `past`, which are categories with no pronoun; the view
   * falls back to the reader-language label for those, which is correct.
   */
  subject?: string;
  /** As on `ArticleItem`: the topic that names this verb in its `words`. */
  explains?: string;
  /** The verb's own distinct forms, in pack order. */
  options: readonly string[];
  answer: number;
  /**
   * Present only for a verb with a whole paradigm (`VarietyPack.paradigms`):
   * what the Tap and Type ways of answering need, all of it the pack's.
   * `accepted` are the spellings a typed answer may take (the form itself and
   * its listed variants); `pronouns` every subject of the paradigm, for the
   * tiles; `source` the cells' citations, shown nowhere but kept with the item.
   */
  drill?: {
    accepted: readonly string[];
    pronouns: readonly string[];
    /** Other ways the pack writes this person's pronoun (`VarietyPack.subjectVariants`). */
    subjectAlso?: readonly string[];
  };
  source: ItemSource;
};

/**
 * Four dialect words, four meanings, joined up.
 *
 * WHY THIS ONE WAS WORTH ADDING, when the standing rule is that anything
 * needing a model to mark it is not an exercise type. Nothing here needs a
 * model: each pair is a row of the pack's own vocabulary, so the answer key is
 * data, and every distractor is a REAL word of the variety rather than a
 * plausible-looking form somebody made up. It is the one classic exercise
 * shape that survives this product's constraints untouched.
 *
 * AND IT IS THE ONE THAT IS ACTUALLY PLEASANT TO DO. §8 refuses streaks,
 * points and levels, and that refusal stands — but "not gamified" was never
 * the same claim as "not enjoyable", and the enjoyment has to come from the
 * design instead. A four-by-four grid that empties as you get it right is
 * satisfying for reasons that have nothing to do with a score: the board
 * visibly shrinks, each correct pair makes the next one easier, and the whole
 * thing is over in fifteen seconds.
 *
 * FOUR, NOT SIX OR EIGHT. Six pairs is a puzzle and eight is a chore; four is
 * one glance. It also keeps the last pair from being free — with four, getting
 * three right leaves one, which is a gift; the grid is therefore marked on the
 * three real decisions and the walkover is not counted against anybody.
 */
export type MatchItem = {
  id: string;
  kind: "match";
  marking: "objective";
  /** The dialect side, in a fixed order. */
  targets: readonly string[];
  /**
   * The meanings, in a DIFFERENT fixed order — shuffled at generation by a
   * stable property rather than a dice roll, so a test sees the same board
   * twice and a learner does not see the answer down the diagonal.
   */
  bridges: readonly string[];
  /** `answer[i]` is the index in `bridges` that `targets[i]` belongs to. */
  answer: readonly number[];
  /**
   * Meanings that belong to NONE of the words, hardest first: what a harder
   * board adds to the other column (`match-decoys.ts`). Chosen at generation
   * from the pack (the same field of meaning, words that sound alike, the
   * wrong form of a right meaning), never at random. Not shown until a board
   * asks for them (`withDecoys`).
   */
  decoys?: readonly string[];
  source: ItemSource;
};

/**
 * Four verbs, each sorted into its auxiliary: «er ___ gange», «er ___ gmacht».
 *
 * FOUR AT ONCE, because one verb alone is two options — a coin toss. Four
 * decisions together are one chance in sixteen of a lucky guess, and the four
 * side by side invite the comparison that teaches the rule: movement and
 * position (`gange`, `ghocket`) take `si`, nearly everything else `ha`.
 *
 * Everything shown is pack data: the participle and the auxiliary are the two
 * halves of the verb's `past` form, and the options are the auxiliaries that
 * occur there. Nothing is invented to distract with.
 */
export type AuxiliaryItem = {
  id: string;
  kind: "auxiliary";
  marking: "objective";
  /** The subject the rows are printed with, from the pack (`er`). */
  subject?: string;
  verbs: readonly { word: string; bridge: string; participle: string }[];
  /** The auxiliaries in the er-form, alphabetical: `hät`, `isch`. */
  options: readonly string[];
  /** `answer[i]` is the index in `options` that `verbs[i]` takes. */
  answer: readonly number[];
  /** As on `ArticleItem`: the topic behind this kind of question. */
  explains?: string;
  source: ItemSource;
};

/**
 * A short passage with several words taken out, and the words offered back.
 *
 * WHY A PASSAGE AND NOT A SENTENCE, when `cloze` already exists. Because a
 * sentence in isolation is the one thing a learner never meets. A handover is
 * four sentences that refer to each other — who slept, who ate, who is
 * waiting, who you should look in on — and the word that fills a gap is often
 * decidable only from the line before it. This is the first exercise here that
 * asks somebody to follow more than one sentence at a time, which is the
 * actual skill the product exists for.
 *
 * WHY A WORD BANK, AND WHY THAT MAKES IT OBJECTIVE. `cloze` is self-marked
 * because Zurich German has no settled spelling and grading a typed answer
 * means deciding whether a near-miss counts. Handing back the exact words that
 * were removed dissolves that problem completely: the learner chooses rather
 * than spells, every option is a real form from the passage, and the answer
 * key is which hole each one came out of. No model, no orthography, no
 * judgement call — and a harder question than the same gap with the answer
 * typed, because the distractors are all plausible and all present.
 *
 * THE BANK IS EXACTLY THE REMOVED WORDS. Not padded with extras: a decoy would
 * be a word this product asserted belongs nowhere in the passage, which is a
 * claim about the language made to make an exercise harder. With three gaps
 * and three words, getting two right settles the third — the same walkover the
 * matching grid has, handled the same way, by only counting the decisions that
 * were real.
 */
export type GapTextItem = {
  id: string;
  kind: "gaptext";
  marking: "objective";
  /**
   * The passage, in the order it is said. A line with `gap` has one blank in
   * it; the number is which gap it is, counting from the top.
   */
  lines: readonly { prompt: string; bridge: string; gap?: number }[];
  /** The removed words, in a stable shuffled order. */
  bank: readonly string[];
  /** `answer[g]` is the index in `bank` belonging to gap `g`. */
  answer: readonly number[];
  source: ItemSource;
};

/**
 * A real sentence with one word taken out, and four real words offered.
 *
 * THE KIND THE MATERIAL WAS ASKING FOR. Measured before it existed: the pack's
 * twenty-six function words produced SIX questions between them, because they
 * carry no article and no paradigm, so the only thing that could touch them
 * was a matching grid. They are the words the vocabulary page argues buy the
 * most comprehension, and they were the least practised thing in the product.
 *
 * WHY IT IS OBJECTIVE, WHICH IS THE WHOLE DESIGN. Several of the options will
 * make a grammatical sentence — «Ich mag hüt au ufstah» is perfectly good
 * Zurich German. What makes exactly ONE of them correct is the bridge sentence
 * printed underneath: the question is not "which word fits" but "which word
 * makes this mean THAT". A learner can check the answer against the German
 * themselves, which is the property that lets this be marked at all.
 *
 * THE DISTRACTORS ARE CHOSEN, NOT SAMPLED. Every one is a real word of the
 * variety — nothing is invented — and each is filtered so its own gloss does
 * NOT appear in the bridge sentence. Without that rule the generator will
 * eventually offer `nüme` («nicht mehr») against a German line containing
 * "nicht mehr", and mark a defensible answer wrong. See `pick.ts`.
 */
export type PickItem = {
  id: string;
  kind: "pick";
  marking: "objective";
  /** The sentence, with the word already cut out of it. */
  prompt: string;
  /** The German. This is what makes exactly one option right. */
  bridge: string;
  options: readonly string[];
  answer: number;
  /** Other fair sets of wrong options, one drawn per showing (`present.ts`; as on `QuestionItem`). */
  alternatives?: readonly (readonly string[])[];
  /**
   * The scene the sentence is a line of, when it is one.
   *
   * The item is about a WORD (`source`), so nothing else on it says where the
   * sentence came from — and a sitting on one scene asks the words said in it.
   * Without this, "practise the handover" asked «nöd» inside «Händ Sie s ____
   * chliiner?», a line from the till. `sittingPool` reads it to keep a scene's
   * sitting to the scene's own lines.
   */
  scene?: string;
  source: ItemSource;
};

/**
 * Say the whole sentence in Zurich German, in writing.
 *
 * THE ONE KIND THAT ASKS FOR PRODUCTION, and it is deliberately alone in its
 * mode. Typing was previously an optional field bolted onto two other kinds,
 * which meant a text box turned up every third question whatever the learner
 * had sat down to do. It is now a thing you choose.
 *
 * SELF-MARKED, AND THAT IS NOT A CLIMBDOWN. §6: the variety has no settled
 * orthography, so an automatic comparison would eventually mark a defensible
 * spelling wrong, at somebody who cannot tell that it did. What the learner
 * sees is what they wrote and what the pack says, one above the other, and
 * they decide. The retrieval — the part that actually teaches — already
 * happened before either string was on the screen.
 */
export type TranslateItem = {
  id: string;
  kind: "translate";
  marking: "self";
  /** The bridge sentence. This is the question. */
  prompt: string;
  /** The primary answer the pack teaches. */
  answer: string;
  acceptedAnswers?: readonly string[];
  source: ItemSource;
};

/**
 * A word on one side, what it means on the other.
 *
 * WHY A CARD, WHEN `recall` ALREADY REVEALS THINGS. Because `recall` asks
 * about the learner's OWN kept words, of which a new account has none — so the
 * single most ordinary way anybody has ever learned vocabulary was, in this
 * product, available only to people who had already used it for a week. The
 * pack has eighty-three words with glosses, articles and example sentences
 * sitting behind a page you read rather than answer.
 *
 * TWO DIRECTIONS, AND THE ORDER IS §1's. `recognise` shows the dialect and
 * asks what it means — the direction a message actually arrives in, and the
 * one this product exists for. `produce` shows the meaning and asks for the
 * word. Both are generated; the session draws recognition first because that
 * is the order the method argues, and a learner who only ever wants the easy
 * direction can pick the mode and keep going.
 *
 * THE BACK CARRIES THE SENTENCE, when the entry has one. A word met only ever
 * as a gloss is learned as a gloss; the example is what makes it a word.
 */
export type CardItem = {
  id: string;
  kind: "card";
  marking: "self";
  /** What is on the front — dialect or bridge, depending on the direction. */
  prompt: string;
  /** What is on the back. */
  answer: string;
  direction: "recognise" | "produce";
  /** The article, for a noun that has one. Part of the word, so part of it. */
  article?: string;
  /** One sentence the word lives in, both sides. Shown on the back. */
  example?: { target: string; bridge: string };
  /**
   * Where the word stands among the pack's words, most heard first: 0 is the
   * word the most lines of the situation scenes say. Between cards that are
   * otherwise equally due, the session asks in this order (`session.ts`).
   */
  order: number;
  source: ItemSource;
};

/**
 * One question, four options, one right answer — the shape every AUTHORED
 * exercise takes, and the generated ones that fit it.
 *
 * WHY ONE SHAPE FOR FIVE KINDS. "Which reply fits", "what does she mean",
 * "which sentence says exactly this", "what time is that" and "what does this
 * word mean" differ in what the question SAYS and agree completely on what
 * answering looks like: read, tap, be told why. One item type means one view,
 * one keyboard handler and one verdict, and a new kind of authored question is
 * a line in `templates/` rather than a file in `app/`.
 *
 * WHY THEY ARE STILL FIVE KINDS rather than one kind with a label. The
 * session draws round-robin by kind, so a kind is the unit of variety: five
 * kinds is five turns in a sitting; one kind would be one turn, however many
 * hundred items sat behind it.
 *
 * OBJECTIVE BY CONSTRUCTION. Every option is either a checked line from the
 * packs, a written line that passes the gate and cites its lexis, a German
 * sentence, or a number — and the template layer refuses a question whose
 * wrong answers do not differ from the right one in MEANING (see
 * `templates/validate.ts`). Nuance is taught in the lesson, never tested.
 */
export type QuestionKind = "reply" | "gist" | "transform" | "clock" | "meaning" | "register" | "convention";

export type QuestionItem = {
  id: string;
  kind: QuestionKind;
  marking: "objective";
  /** The Zurich line the question is about — what was heard, or a word in its sentence. */
  said?: string;
  /** Standard German shown AS the question (`transform`): say exactly this. */
  german?: string;
  /**
   * The Zurich article of the word asked about, for a `meaning` item whose
   * word is a noun with a checked article: shown with the word when it stands
   * alone («s Velo»), because a noun is learnt with its article.
   */
  focusArticle?: string;
  /** Which word of `said` is being asked about, for a `meaning` item. */
  focus?: string;
  /** A same-language vocabulary question about meaning in a defined sense. */
  relation?: "synonym" | "antonym";
  options: readonly string[];
  /**
   * What the options are written in. Decides the `lang` a screen reader
   * announces and whether the gate reads them. `plain` is digits — a time or a
   * price, the same in every language.
   */
  optionsIn: "target" | "bridge" | "plain";
  answer: number;
  /**
   * Other sets of wrong options, each of which meets the standard on its own
   * (`questions/standard.ts`), so a question that comes back is not the same
   * four options again (owner, 2026-12-16). One set is drawn per showing
   * (`present.ts`); `options` holds the first, which the bank is balanced on.
   */
  alternatives?: readonly (readonly string[])[];
  /**
   * The teaching point, as a closed key every dictionary renders
   * (`practice.lessons`). Never prose on the item: `display.test.ts` walks
   * these for exactly that, because English on an item reaches a French
   * reader.
   */
  lesson: LessonId;
  /**
   * What to listen for in THIS item: one Zurich word or phrase from the
   * question and what it means in German. Language-neutral data, so it needs
   * no translation, and it is what makes the feedback specific rather than a
   * rule restated.
   */
  listen?: { word: string; means: string };
  /** Values for the lesson's `{placeholders}` — pack strings only. */
  slots?: Readonly<Record<string, string>>;
  /** As on `ArticleItem`: the topic behind this kind of question, from `pack.explains`. */
  explains?: string;
  source: ItemSource;
};

/**
 * A sentence the learner SAYS, built from its own words: the German meaning
 * is shown, the Zurich words lie shuffled below (with one that does not
 * belong), and the learner taps them into order.
 *
 * WHY. Every other way to produce a whole sentence was self-marked
 * (`translate`): type it, see the answer, say whether you knew. Building is
 * production the product can mark itself — the words are the pack's, so the
 * only question is the order, and order is exactly what a German speaker
 * gets wrong in Zurich German. Only lines of three to nine words.
 */
export type BuildItem = {
  id: string;
  kind: "build";
  marking: "objective";
  /** The bridge sentence: what to say. */
  prompt: string;
  /** The line's words, in the order they are said. */
  words: readonly string[];
  /** A word from elsewhere in the same scene that does not belong here. */
  extra: readonly string[];
  /** The full line, as the pack writes it. */
  answer: string;
  source: ItemSource;
};

/**
 * "Stimmt das?" — a line that is HEARD, with a German meaning beside it, and
 * two buttons: right, or not.
 *
 * WHY. The fastest honest check of understanding there is: one glance, one
 * tap, and the verdict before the thought has finished. Half are true; the
 * false ones carry the meaning of another line from the SAME scene, so the
 * wrong reading is a plausible one, not a joke.
 */
export type VerifyItem = {
  id: string;
  kind: "verify";
  marking: "objective";
  /** The Zurich line. */
  said: string;
  /** The meaning offered — right or not. */
  meaning: string;
  /** What the line does mean. */
  truth: string;
  /** Whether `meaning` is the right one. */
  correct: boolean;
  /**
   * The line's meaning with one thing turned, whenever one can be made —
   * shown when the claim is false, held back when it is true. A true claim is
   * asked alone only where it has one: then «true» and «false» are equally
   * likely on the same kind of line, and only the dialect word decides.
   */
  near?: string;
  source: ItemSource;
};

/**
 * «Find the German word»: a Zurich line of the course in which exactly one
 * word has been put back into Standard German, and the learner taps it.
 *
 * WHY. The owner asked for questions that are actually difficult, and the
 * mistake a German reader cannot see is a line that is almost Zurich German:
 * «Was machen Sie beruflich?» reads as fine to anybody who has only ever
 * read German. Spotting the one word that is not the dialect is the skill
 * they need the day they write a message themselves.
 *
 * WRONG BY CONSTRUCTION (`lookalike.ts`, standard kind only): the word put
 * in is one the gate refuses, or the course's own Standard German for that
 * Zurich word where the course never writes it in Zurich German. No Zurich
 * form is made; the line is the pack's, with one word of German.
 */
export type SpotItem = {
  id: string;
  kind: "spot";
  marking: "objective";
  /** The line with one German word in it, as tiles in order. */
  words: readonly string[];
  /** Which tile is the German word. */
  answer: number;
  /** The Zurich word it replaced, shown after answering. */
  right: string;
  /** The real Zurich line. */
  line: string;
  /** Its German meaning, shown after answering. */
  bridge: string;
  source: ItemSource;
};

export type PracticeItem =
  | SpotItem
  | PairItem
  | RecallItem
  | ClozeItem
  | ArticleItem
  | FormItem
  | MatchItem
  | AuxiliaryItem
  | GapTextItem
  | PickItem
  | TranslateItem
  | CardItem
  | QuestionItem
  | BuildItem
  | VerifyItem;

/**
 * Every teaching point an authored or template-built question can end on.
 *
 * A CLOSED LIST, joined to the dictionaries by the type system: the practice
 * view reads `t.lessons` as `Record<LessonId, string>`, so a lesson added here
 * and missing from `de.ts` is a type error, and `de.ts` types the other six.
 * `templates/templates.test.ts` catches the other direction — a lesson every
 * dictionary translates that no question uses.
 */
export const LESSON_IDS = [
  "false-friend",
  "word",
  "word-close",
  "word-rule",
  "convention-rule",
  "convention-word",
  "clock-half",
  "clock-quarter",
  "price",
  "either-or",
  "yes-no",
  "offer",
  "request",
  "question-word",
  "past",
  "since",
  "indirect-no",
  "mag",
  "es-haet",
  "person",
  "verb-frame",
  "small-word",
  "whose",
  "relative",
  "thanks-sorry",
  "comfort",
  "wish",
  "clitic",
  "modal-past",
  "direction",
  "name-role",
  "homograph",
  // A homograph whose sense the line shows by a rule the pack names
  // (`VarietyPack.homographOther[word].lesson`): by the verb's number and
  // the case (`role`), or as the verb after a modal (`modal`).
  "homograph-role",
  "homograph-modal",
  // The blunt word and what to say instead, to a nurse, a doctor or a
  // stranger (`kinds/register.ts`). `{word}` is the blunt form, `{means}` the
  // polite one.
  "register-polite",
] as const;

export type LessonId = (typeof LESSON_IDS)[number];

/** How many options a `QuestionItem` offers. Four, for `PICK_OPTIONS`'s reason. */
export const QUESTION_OPTIONS = 4;

/**
 * How many words a `pick` offers, and how many sentences one word may claim.
 *
 * FOUR options: three is a coin toss with a spare and five is a reading
 * exercise. TWO sentences per word, because `nöd` occurs in dozens of pack
 * lines and without a cap it would own the whole exercise pool — the same
 * balance problem the session's round-robin exists to prevent, one level
 * further up.
 */
export const PICK_OPTIONS = 4;
export const PICK_PER_WORD = 2;

/**
 * How many lines of a scene make a passage, and how many gaps go in it.
 *
 * FOUR LINES because that is where a handover stops being a list and starts
 * being an exchange, and it still fits a phone without scrolling mid-question.
 * THREE GAPS because two is not a passage exercise and four in four lines is a
 * sieve — the reader loses the thread they are supposed to be using.
 */
export const PASSAGE_LINES = 4;
export const PASSAGE_GAPS = 3;

/**
 * How many pairs a matching grid holds. See `MatchItem` — four is one glance.
 */
export const MATCH_SIZE = 4;

/** How many verbs an auxiliary question sorts. See `AuxiliaryItem`. */
export const AUXILIARY_SIZE = 4;

/**
 * How many forms an entry needs before its paradigm is worth asking about.
 *
 * Three: two options is a coin toss, and the distractors have to be the verb's
 * own forms rather than invented ones.
 */
export const MIN_FORMS_TO_ASK = 3;

/** How an answer came back. `skipped` is a real outcome, not a failure. */
export type Outcome = "right" | "wrong" | "skipped";

/**
 * How many items one sitting holds.
 *
 * Small on purpose. A session you can finish in a tram stop is one you open
 * again tomorrow; twenty items is a lesson, and a lesson is the thing people
 * mean to do later. There is no setting for it — an option here would be the
 * product asking the learner to design their own practice.
 */
export const SESSION_SIZE = 8;
