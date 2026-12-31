import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chatMicTag, practiceTag } from "./chat-mic.ts";
import { COURSES, offered, type CourseId } from "../../course/registry.ts";
import { displayFor } from "../../variety/display.ts";
import { LOCALES, LOCALE_TAGS, isLocale } from "../../i18n/locales.ts";
import { de } from "../../i18n/dictionaries/de.ts";
import { en } from "../../i18n/dictionaries/en.ts";
import { fr } from "../../i18n/dictionaries/fr.ts";
import { gsw } from "../../i18n/dictionaries/gsw.ts";
import { it } from "../../i18n/dictionaries/it.ts";
import { rm } from "../../i18n/dictionaries/rm.ts";
import { ru } from "../../i18n/dictionaries/ru.ts";

/**
 * The chat's microphone listened in the language the site is read in, also
 * where the learner speaks what they are learning. On the live site
 * (2026-12-29) a French course line heard as Russian came back as Russian
 * words that mean nothing; heard as French it came back as said.
 */
const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

/** What each offered course is heard in when it is spoken; null where no recogniser hears it and the page's language stays. A new course adds its row here. */
const HEARD: Partial<Record<CourseId, string | null>> = { "gsw-zh": "de", "de-ch": "de", "fr-ch": "fr", "it-ch": "it", en: "en", rm: null };

const spoken = COURSES.filter(offered).map((course) => {
  const display = displayFor(course);
  return { id: course.id, target: display.practice.find((v) => v.id === "target"), bridgeTag: display.bridgeTag };
});

test("a conversation in the language being learned is heard in it, whatever the site is read in", () => {
  for (const course of spoken) {
    const heard = HEARD[course.id];
    assert.ok(heard !== undefined, `${course.id} has no row in HEARD`);
    for (const page of LOCALES) {
      assert.equal(chatMicTag(page, true, course.target, course.bridgeTag), heard ?? LOCALE_TAGS[page], `${course.id} on the ${page} site`);
      assert.equal(practiceTag(true, course.target, course.bridgeTag), heard);
    }
  }
});

test("a question in the ordinary chat is heard in the reader's own language", () => {
  for (const course of spoken) {
    for (const page of LOCALES) {
      assert.equal(chatMicTag(page, false, course.target, course.bridgeTag), LOCALE_TAGS[page], `${course.id} on the ${page} site`);
      assert.equal(practiceTag(false, course.target, course.bridgeTag), null);
    }
  }
});

test("a course no recogniser hears keeps the reader's language: a recogniser guessing writes another one", () => {
  const unheard = { recognised: false, transcribable: false, recognitionLang: "rm" };
  assert.equal(practiceTag(true, unheard, "en"), null);
  assert.equal(chatMicTag("ru", true, unheard, "en"), LOCALE_TAGS.ru);
  assert.equal(chatMicTag("ru", true, undefined, "en"), LOCALE_TAGS.ru);
});

test("the server leg takes what the chat sends: the tag's first part is a site language", () => {
  // chatkit posts the first part of `lang` as `locale`, and the route reads a site language from it.
  for (const heard of Object.values(HEARD)) {
    if (heard === null) continue;
    assert.ok(heard, "every other row of HEARD names a language");
    assert.ok(isLocale(heard.split("-")[0]!.toLowerCase()), `${heard} is not a site language: /api/transcribe would hear German`);
  }
  const route = source("../../../app/api/transcribe/route.ts");
  assert.match(route, /form\.get\("locale"\)/);
  assert.match(route, /isLocale\(rawLocale\) \? rawLocale : DEFAULT_LOCALE/);
  assert.match(route, /language: line \?\? locale/);
});

test("the chat is wired to the rule, and the microphone says which language it listens for", () => {
  const workspace = source("../../../app/[locale]/_components/chat/workspace.tsx");
  assert.match(workspace, /practiceTag\(converse, display\.practice\.find\(\(v\) => v\.id === "target"\), display\.bridgeTag\)/);
  assert.match(workspace, /composerOptions\(\{[^}]*\bpracticeIn\b[^}]*\}\)/);
  const composer = source("../../../app/[locale]/_components/chat/composer.tsx");
  assert.match(composer, /lang: heardIn \?\? LOCALE_TAGS\[locale\]/);
  assert.match(composer, /micVoice\(locale, practiceIn\)/);
  assert.match(source("../../../app/[locale]/_components/chat/composer-labels.ts"), /listening: practising \? t\.micListeningCourse : t\.micListening/);
  for (const [locale, dict] of Object.entries({ de, en, fr, gsw, it, rm, ru })) {
    assert.match(dict.chat.micListeningCourse, /\{variety\}/, `${locale}: the course's name comes from the course`);
    assert.doesNotMatch(dict.chat.micListening, /\{/, `${locale}: the reader's own language is written out`);
  }
});
