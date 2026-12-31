import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getDictionary } from "./index.ts";
import {
  DEFAULT_LOCALE,
  GROUP_ORDER,
  LOCALES,
  LOCALE_NAMES,
  LOCALE_TAGS,
  MENU_ORDER,
  isLocale,
  localeDirection,
  localesInGroup,
  negotiate,
  writingDirectionForTag,
} from "./locales.ts";
import { INDEXED_ROUTES, NAV_ROUTES, ROUTES, href } from "./routes.ts";
import { BYOK_PROVIDERS } from "../domain/model/providers.ts";
import { MOVE_IDS, REPHRASE_AXES } from "../domain/chat/moves.ts";

test("German is the default, not English", () => {
  // The site is about living in a German-speaking city. Defaulting to English
  // quietly concedes that you never really arrive.
  assert.equal(DEFAULT_LOCALE, "de");
});

test("all four national languages plus English and Russian are present", () => {
  for (const l of ["de", "fr", "it", "rm", "en", "ru"]) assert.ok(LOCALES.includes(l as never), `${l} missing`);
});

test("every locale belongs to exactly one switcher group", () => {
  // A locale missing from LOCALE_GROUP would silently vanish from the menu
  // while still being reachable by URL.
  const grouped = GROUP_ORDER.flatMap((g) => localesInGroup(g));
  assert.equal(grouped.length, LOCALES.length);
  assert.deepEqual([...grouped].sort(), [...LOCALES].sort());
});

test("the Swiss national languages are grouped apart from the others", () => {
  // Switzerland has exactly four national languages. Swiss German is not one
  // of them, and this assertion is what stops it being quietly added back.
  assert.deepEqual(localesInGroup("national"), ["de", "fr", "it", "rm"]);
  assert.deepEqual(localesInGroup("dialect"), ["gsw"]);
  assert.deepEqual(localesInGroup("other"), ["en", "ru"]);
});

test("the dialect comes first in every list of languages", () => {
  // It is what the site teaches; a reader who can read it should not have to
  // scan past four national languages to reach it.
  assert.equal(GROUP_ORDER[0], "dialect");
  assert.equal(MENU_ORDER[0], "gsw");
  assert.deepEqual([...MENU_ORDER].sort(), [...LOCALES].sort());
});

test("Russian is negotiated from an Accept-Language header", () => {
  assert.equal(negotiate("ru-RU,ru;q=0.9"), "ru");
});

test("every locale has a name, a BCP-47 tag and a writing direction", () => {
  for (const l of LOCALES) {
    assert.ok(LOCALE_NAMES[l], `${l} has no endonym`);
    assert.ok(LOCALE_TAGS[l], `${l} has no tag`);
    assert.equal(localeDirection(l), "ltr", `${l} is an LTR locale`);
  }
  assert.equal(writingDirectionForTag("ar"), "rtl");
  assert.equal(writingDirectionForTag("ar-EG"), "rtl");
  assert.equal(writingDirectionForTag("he-IL"), "rtl");
  assert.equal(writingDirectionForTag("de-CH"), "ltr");
  assert.equal(writingDirectionForTag("da"), "ltr");
  assert.equal(writingDirectionForTag("ja"), "ltr");
});

test("every locale's dictionary has the same shape as German", () => {
  // The types enforce this at build time; this catches a dictionary that
  // type-checks because someone widened a type to make it compile.
  const walk = (a: unknown, b: unknown, path: string): void => {
    if (Array.isArray(a)) {
      assert.ok(Array.isArray(b), `${path} should be an array`);
      assert.equal((b as unknown[]).length, a.length, `${path} has a different number of entries`);
      a.forEach((item, i) => walk(item, (b as unknown[])[i], `${path}[${i}]`));
      return;
    }
    if (a && typeof a === "object") {
      assert.ok(b && typeof b === "object", `${path} should be an object`);
      for (const key of Object.keys(a as object)) {
        walk((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], `${path}.${key}`);
      }
      return;
    }
    assert.equal(typeof b, "string", `${path} is missing or not a string`);
    assert.ok((b as string).length > 0, `${path} is empty`);
  };

  const source = getDictionary("de");
  for (const locale of LOCALES) walk(source, getDictionary(locale), locale);
});

test("no locale left a German string in place of a translation", () => {
  // Catches a copy-paste that never got translated. The dialect examples are
  // deliberately identical across locales — they are Zurich German, not UI —
  // so they are exempt.
  const de = getDictionary("de");
  for (const locale of LOCALES) {
    if (locale === "de") continue;
    const dict = getDictionary(locale);
    assert.notEqual(dict.home.headline, de.home.headline, `${locale} headline is untranslated`);
    // nav.method is exempt: "Methode" is genuinely the word in Züridütsch as
    // well as in German. A translation test that forbids agreement would be
    // demanding difference for its own sake.
    if (locale !== "gsw") {
      assert.notEqual(dict.nav.method, de.nav.method, `${locale} nav is untranslated`);
    }
    assert.notEqual(dict.research.lead, de.research.lead, `${locale} research lead is untranslated`);
  }
});

test("dialect examples stay identical across locales; instructions get translated", () => {
  // The example list deliberately mixes two kinds of prompt. The dialect ones
  // are the thing being LEARNED — translating them would destroy the example.
  // The instruction one ("tell them I am late") is something the reader says
  // in their own language, so it must NOT stay German.
  //
  // This used to read examples[0] and examples[2] by POSITION, which meant the
  // list's meaning lived in a test rather than in the data, and the UI could
  // not tell the two kinds apart at all — it rendered three identical grey
  // boxes for what are actually the product's two different modes. The kind is
  // on the entry now; this checks the kinds rather than the slots.
  const de = getDictionary("de");
  for (const locale of LOCALES) {
    const examples = getDictionary(locale).chat.examples;
    assert.deepEqual(
      examples.map((e) => e.kind),
      de.chat.examples.map((e) => e.kind),
      `${locale} changed which examples are dialect`,
    );
    assert.ok(
      examples.some((e) => e.kind === "dialect") && examples.some((e) => e.kind === "compose"),
      `${locale} must offer both something to understand and something to say`,
    );
    for (const [i, example] of examples.entries()) {
      const source = de.chat.examples[i];
      if (example.kind === "dialect") {
        assert.equal(example.text, source.text, `${locale} translated a dialect example`);
      } else if (locale !== "de") {
        assert.notEqual(example.text, source.text, `${locale} left the instruction untranslated`);
      }
    }
  }
});

test("Swiss Standard German uses no ß anywhere", () => {
  // The dialect gate rejects ß; the site around it must be coherent.
  const flat = JSON.stringify(getDictionary("de"));
  assert.equal(flat.includes("ß"), false, "ß found in the German dictionary");
});

test("negotiate prefers the reader's language and falls back to German", () => {
  assert.equal(negotiate("fr-CH,fr;q=0.9,en;q=0.8"), "fr");
  assert.equal(negotiate("it-IT,it;q=0.9"), "it");
  assert.equal(negotiate("en-US,en;q=0.9"), "en");
  assert.equal(negotiate("rm"), "rm");
  assert.equal(negotiate("es-ES,es;q=0.9"), DEFAULT_LOCALE, "an unsupported language falls back");
  assert.equal(negotiate(null), DEFAULT_LOCALE);
  assert.equal(negotiate(""), DEFAULT_LOCALE);
});

test("negotiate respects quality ordering rather than position", () => {
  assert.equal(negotiate("en;q=0.2,it;q=0.9"), "it");
});

test("isLocale rejects anything not offered", () => {
  assert.equal(isLocale("de"), true);
  assert.equal(isLocale("es"), false);
  assert.equal(isLocale(""), false);
  assert.equal(isLocale("DE"), false);
});

test("href never produces a double or trailing slash", () => {
  assert.equal(href("de", ""), "/de");
  assert.equal(href("fr", "method"), "/fr/method");
  for (const route of ROUTES) {
    for (const locale of LOCALES) {
      const path = href(locale, route.segment);
      assert.ok(!path.includes("//"), `${path} has a double slash`);
      assert.ok(!path.endsWith("/"), `${path} has a trailing slash`);
    }
  }
});

test("every navigable route has a label in every language", () => {
  for (const locale of LOCALES) {
    const dict = getDictionary(locale);
    for (const route of NAV_ROUTES) {
      assert.ok(dict.nav[route.key]?.length > 0, `${locale} has no label for ${route.key}`);
    }
  }
});

test("nothing private is in the sitemap", () => {
  // Each of these is noindex. A sitemap that advertises one contradicts the
  // page's own robots meta, and search engines distrust both signals when they
  // disagree. The portal, the map of what you know (`progress`) and settings
  // are personal; the investor room is
  // password-gated, and listing it would be a sign on the door.
  // `models` is this deployment's own numbers, which move every hour.
  // `pass` only redirects (to `plans`), so it is not advertised either.
  const PRIVATE = ["portal", "progress", "settings", "investors", "channels", "models", "pass", "prepare"] as const;
  for (const key of PRIVATE) {
    assert.ok(!INDEXED_ROUTES.some((r) => r.key === key), `${key} must not be indexed`);
  }
  assert.equal(INDEXED_ROUTES.length, ROUTES.length - PRIVATE.length);

  // Privacy and the legal notice ARE indexed, deliberately: an institution
  // checking whether this is a serious project looks for exactly those two.
  assert.ok(INDEXED_ROUTES.some((r) => r.key === "privacy"));
  assert.ok(INDEXED_ROUTES.some((r) => r.key === "impressum"));
});

test("every provider a visitor can choose is named in the allowlist", () => {
  // The dropdown renders labels only, so a provider with no label would be an
  // empty option the person cannot reason about.
  for (const provider of BYOK_PROVIDERS) assert.ok(provider.label.length > 0);
});

test("route segments are the same in every language", () => {
  // Translated URLs would break every shared link the moment a translation is
  // reworded. The content translates; the address does not.
  assert.deepEqual(
    ROUTES.map((r) => r.segment),
    // `check` was removed as a page: it asked the visitor to paste Zurich
    // German, which is the one thing Heidi's learner cannot yet produce. The
    // rule list lives on `method` now, and `/:locale/check` redirects there.
    // `research` merged into `method`: it was the evidence FOR the method, and
    // a reader met the two as peers with no way to tell which was which.
    // /:locale/research redirects to /:locale/method#facts.
    // `technology` is new: what a computer can and cannot do with this
    // language, beside the method rather than inside it. It is the public form
    // of §8's refusal to claim dialect transcription — the evidence, so a
    // reader can check our claims rather than take them.
    //
    // `speaking` sits beside the chat under `use`: it is the other thing you
    // DO here rather than something looked up. Its segment stays English like
    // every other one.
    // `listen` is new: where a learner can actually hear this language today,
    // with the one fact nobody else supplies — whether each programme is
    // dialect or Swiss Standard German. Under `use` rather than `reference`,
    // because you go there and spend twenty minutes, not four seconds.
    // `practice` sits beside the chat too, and for the same reason: the chat
    // is where a word is met and kept, practice is where it comes back. Under
    // `reference` it would read as one more list to look things up in, which
    // is what `vocabulary` already is and what this is not.
    //
    // `situations` is new, and it is `reference` for two reasons that happen
    // to agree. The header test caps the `use` group at five — a sixth link
    // there is the sideways-scrolling bar this repo has already shipped once,
    // and the test says in as many words that the next one goes in a panel.
    // And the doing part of a situation is `/practice`, which every scene
    // links into; what lives at this address is the scene, which is looked up.
    // The segment stays English like every other one.
    [
      "",
      "chat",
      "speaking",
      "practice",
      // `warmup` is new: eight lines that tell a newcomer where starting pays
      // off. Out of the menu (it is offered on home, dashboard and practice),
      // English like every other segment.
      "warmup",
      // `prepare` (L09): what is coming up, matched to scenes in the browser.
      // Personal, so out of the menu and the sitemap.
      "prepare",
      "listen",
      // `stammtisch` and `play`: the two pages for learning with other
      // people, in the menu under «Together» since 2026-12-06. Both existed;
      // nothing in the navigation led to them.
      "stammtisch",
      "play",
      // `channels` is personal — the YouTube channels one learner follows —
      // and out of the menu like the dashboard; reached from `listen`.
      "channels",
      // `situations` leads the material group now: it answers "what will
      // actually be said to me", which is the question somebody arrives with,
      // where grammar and the word list answer "what is this language like".
      "situations",
      // `exams`: what a permit, the passport or a job asks for, and how to practise it.
      "exams",
      // `culture`: what a line means beyond its words. English like every
      // other segment, not `/gepflogenheiten`.
      "culture",
      // `reading` sits beside the situations: the same moments read rather
      // than heard, then prose by people who write the dialect. English like
      // every other segment — not `/lesen`.
      "reading",
      "grammar",
      "dialect",
      "vocabulary",
      // The five languages of the country: which one is taught, which are
      // planned. English like every other segment — not `/sprachen`.
      "languages",
      // `essays` is new: the long-form half of the same argument the method
      // page makes in short. The dialect pages are deliberately made of data,
      // so prose about how the dialect landscape came to be needs a home where
      // it can be dated and sourced rather than translated seven times as a
      // caption. Under `why`, where a reader goes to ask why any of this is
      // like this.
      "essays",
      /**
       * The public record, added together because they are one decision.
       *
       * `paper` is the argument for why the SOFTWARE is shaped like this —
       * the gate, the variety as data, the overclaim register — which is the
       * one question `/method`, `/technology` and `/about` between them do
       * not answer. `roadmap` carries the standing refusals next to the
       * plans, because a roadmap listing only what we want to build is a wish
       * list. `changelog` is the record, including the rows that are
       * embarrassing, since `/about` promises we publish those.
       *
       * Segments stay English like every other one.
       */
      "paper",
      "roadmap",
      "changelog",
      "method",
      "technology",
      "contribute",
      "about",
      "portal",
      "settings",
      "progress",
      // The two pages an institution looks for, and the gated room.
      "privacy",
      "impressum",
      // `help`: the questions people have, linked from the footer.
      "help",
      // `organisations` is its own door since 2026-12-01: Heidi for
      // organisations beside Heidi for learners, not a row under `about`.
      "organisations",
      "investors",
      // `pass` only redirects to `plans` now; the checkout lives below it.
      "pass",
      // `plans`: Free, Heidi Pass, Organisations, and where a pass is bought.
      "plans",
      // `gift`: a pass bought for somebody else, linked from the plans page.
      "gift",
      // `models`: the chat's model sheet links here to compare before picking.
      "models"
    ],
  );
});

test("no page counts its own contents in its lead", () => {
  /**
   * The grammar lead said "Vier Dinge" / "Four things" / "Quatre choses" in all
   * seven languages, and every one of them became false on the day a fifth
   * topic was written — silently, because nothing connects the sentence to the
   * list it describes.
   *
   * A count in body copy is a fact with no owner. The fix is not to remember:
   * it is that the copy must not state one, and this is what holds it to that.
   *
   * The list is deliberately the counting words, not digits, because a digit
   * in a lead would be odd anyway and a spelled number is what actually got
   * written. `sei` is left out on purpose — it is six in Italian and also an
   * ordinary verb form in three of these languages, and a guard that cries
   * wolf gets deleted.
   *
   * `set` is out for the same reason, and it took a false positive to notice:
   * it is seven in Romansh AND an everyday English noun, so "a short set of
   * questions" tripped a check that exists to catch "eight questions". The
   * cost is that a Romansh lead could say `set` unseen; the alternative is a
   * guard whose failures are usually wrong, which is the one that gets
   * switched off.
   */
  const COUNTS = [
    "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "nün", "zäh",
    "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "deux", "trois", "quatre", "cinq", "sept", "huit", "neuf",
    "due", "tre", "quattro", "cinque", "sette", "otto", "nove", "dieci",
    "dus", "trais", "quatter", "tschintg", "otg", "nov", "diesch",
    "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять",
  ];

  /**
   * THE PRACTICE LEAD IS HERE TOO, AND IT WAS WRONG IN A WORSE WAY.
   *
   * It promised "eight questions" — in seven languages, with "another eight"
   * on the button under it. That was never stale copy waiting for content to
   * grow past it; it was false ON ARRIVAL for any scoped sitting, because a
   * session is `min(SESSION_SIZE, whatever the scope holds)`. `?topic=
   * question-words` is four questions and `?group=greetings` is ONE, under a
   * page that had just said eight.
   *
   * Reported from the live site, which is the third time a number in body copy
   * has been wrong and the second time it was found by a person rather than by
   * this suite. The lesson is the same as the grammar lead's and the guard is
   * now the same guard: copy does not state a count it does not own.
   */
  const LEADS = (locale: (typeof LOCALES)[number]) => {
    const dict = getDictionary(locale);
    return [
      { where: "grammar lead", text: dict.grammar.lead },
      { where: "practice lead", text: dict.practice.lead },
      { where: "practice restart button", text: dict.practice.restart },
    ];
  };

  for (const locale of LOCALES) {
    for (const { where, text } of LEADS(locale)) {
      const lowered = text.toLocaleLowerCase();
      for (const count of COUNTS) {
        assert.ok(
          !new RegExp(`(^|[^\\p{L}])${count}([^\\p{L}]|$)`, "u").test(lowered),
          `${locale} ${where} says "${count}" — it states a count nothing maintains, and a scoped session may not match it`,
        );
      }
    }
  }
});

test("the headline promises an order, not a pair of features", () => {
  // The method's whole claim is that comprehension comes first and production
  // comes later. A headline joined by a bare "and" quietly contradicts it: it
  // reads as two features sold side by side. Four locales said "then" and three
  // said "and" for weeks, German among them, because key-parity tests compare
  // shapes and no shape was wrong. This compares the promise.
  const sequence: Record<string, readonly string[]> = {
    de: ["Dann"],
    gsw: ["Dänn"],
    en: ["Then"],
    fr: ["Puis"],
    it: ["E poi"],
    rm: ["E lura"],
    ru: ["А потом"],
  };
  for (const locale of LOCALES) {
    const headline = getDictionary(locale).home.headline;
    const second = headline.split(/(?<=\.)\s+/)[1];
    assert.ok(second, `${locale}: headline is not two sentences`);
    assert.ok(
      sequence[locale].some((word) => second.startsWith(word)),
      `${locale}: second sentence opens "${second.slice(0, 12)}…" — it must state a sequence (${sequence[locale].join(" / ")}), not join two claims`,
    );
    assert.ok(getDictionary(locale).home.ctaTry.trim(), `${locale}: the hero has no button`);
  }
});

test("the home page shows one sentence as the title and a button under it", () => {
  // The two sentences stay one promise in the dictionary. On the page they are
  // not one heading: the first is the title, the second the line under it, and
  // a button sits there because the title used to be the only thing in that
  // column you could not press.
  const page = readFileSync(new URL("../../app/[locale]/home-view.tsx", import.meta.url), "utf8");
  // The split is `leadParts` (`shared/scene.tsx`), the one every scene uses.
  assert.match(page, /\[headline, subheadline\] = leadParts\(t\.headline\)/);
  // Somebody who has not chosen a course reads the front page for all of them (`FrontDoor`); the course's own sentence is for the others.
  assert.match(page, /title=\{front \? t\.front\.title : headline\}/);
  // Under the title: who it is for (`home.sub`). The headline's second
  // sentence, the promise, opens the section with the chat (2026-11-28).
  assert.match(page, /lead=\{front \? t\.front\.lead : t\.sub\}/);
  assert.match(page, /\{subheadline\}/);
  // ONE button for a new visitor, and since 2026-12-17 it is the warm-up
  // (eight lines, two minutes, no account), with what it costs under it.
  // Talking to Heidi and pasting a message are the quiet links under that;
  // the plans are in the header and the footer.
  // Where the course has no warm-up ladder (`course/offers.ts`), the same
  // button starts a practice round: never a link to an empty page.
  assert.match(page, /href=\{offers\.warmup \? `\$\{href\(locale, "warmup"\)\}\/session` : `\$\{href\(locale, "practice"\)\}\/session`\}/);
  assert.match(page, /className=\{SCENE_ACTION\}/);
  assert.match(page, /\{offers\.warmup \? t\.ctaWarmup : dict\.chat\.dock\.practise\}/);
  assert.match(page, /\{t\.trustLine\}/);
  assert.match(page, /<a href="#try"[^>]*data-hero-try>/);
  assert.equal((page.match(/className=\{SCENE_ACTION\}/g) ?? []).length, 1, "a second button on the opener: the scene has one action");
  assert.doesNotMatch(page, /href=\{href\(locale, "plans"\)\}/, "the plans page is not a door on the opener");
  // The chat's own invitation must not say "testen": «Test» is a mode of
  // practice elsewhere, and a button with that word is read as it.
  for (const locale of ["de", "gsw"] as const) {
    assert.doesNotMatch(getDictionary(locale).home.ctaTry, /test/i, `${locale}: the hero button reads as the practice test`);
  }
  // Since 2026-12-03 a call to the learner, like every door that starts something.
  assert.equal(getDictionary("de").home.ctaTry, "Füg eine Nachricht ein und versteh sie");
  assert.equal(getDictionary("de").home.headline.split(/(?<=\.)\s+/)[0], "Schweizerdeutsch verstehen.");
  assert.equal(getDictionary("de").home.headline.split(/(?<=\.)\s+/)[1], "Dann schreiben wie jemand von hier.");
});

test("every next-move has wording in every language", () => {
  // The guard on the closed vocabulary. The model picks ids and the dictionary
  // supplies the words, so an id with no entry is a blank button that does
  // nothing when pressed — in six languages, silently, because German would
  // have been the one the author checked.
  const keys = [...MOVE_IDS.filter((id) => id !== "rephrase"), ...REPHRASE_AXES];

  for (const locale of LOCALES) {
    const moves = getDictionary(locale).chat.moves;
    for (const key of keys) {
      const wording = moves[key as keyof typeof moves];
      assert.ok(wording, `${locale} has no wording for the "${key}" move`);
      assert.ok(typeof wording === "object" && wording.label.trim(), `${locale}.${key} has no label`);
      assert.ok(typeof wording === "object" && wording.say.trim(), `${locale}.${key} has nothing to say`);
    }
    assert.ok(moves.title.trim(), `${locale} has no heading for the moves`);
  }
});

test("a move's label and the message it sends are DIFFERENT strings", () => {
  // They do different jobs: the label is a button and has to be short, the
  // message lands in the transcript and has to read as a sentence somebody
  // would have typed. Making them the same is how a chat fills up with turns
  // reading "Shorter".
  for (const locale of LOCALES) {
    const moves = getDictionary(locale).chat.moves;
    for (const key of REPHRASE_AXES) {
      const wording = moves[key as keyof typeof moves];
      if (typeof wording !== "object") continue;
      assert.notEqual(wording.label, wording.say, `${locale}.${key} sends its own button label as the message`);
    }
  }
});
