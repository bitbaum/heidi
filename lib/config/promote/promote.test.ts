import { test } from "node:test";
import assert from "node:assert/strict";
import { ADMIN_LANGS } from "../../i18n/admin-lang.ts";
import { linkedCourse } from "../../course/link.ts";
import { writtenIn } from "../../course/read-in.ts";
import { courseData } from "../../course/data.ts";
import { FORBIDDEN_CLAIMS } from "../sectors.ts";
import { postsOf } from "../posts.ts";
import { PLACES, POSTS_FOR, readyText, sheetLink } from "./index.ts";
import { SHEETS } from "./sheet.ts";

/** Every string of every language, with the way to it. */
function words(value: unknown, path: string, out: [string, string][] = []): [string, string][] {
  if (typeof value === "string") out.push([path, value]);
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) words(v, `${path}.${k}`, out);
  return out;
}

test("every place can be followed in every language of the back office, by somebody who has never sold anything", () => {
  // Words of the trade: said plainly or not at all.
  const jargon = /\b(leads?|pipeline|funnel|pitch|prospects?|outreach|conversion|CRM)\b|лид[аы]?(?![а-яё])|воронк|конверси|питч|кейс|онбординг|Pipeline|Akquise/iu;
  for (const place of PLACES) {
    for (const lang of ADMIN_LANGS) assert.ok(place.name[lang] && place.who[lang], `${place.id} ${lang}`);
    for (const [path, text] of words(place, place.id)) {
      if (/\.(url|path|id|source|in|how|answersIn)$/.test(path)) continue;
      assert.ok(text.trim(), path);
      assert.doesNotMatch(text, jargon, path);
      assert.doesNotMatch(text, /ß/, path);
      for (const claim of FORBIDDEN_CLAIMS) assert.doesNotMatch(text, new RegExp(`(?<!\\p{L})${claim}`, "iu"), path);
      if (path.endsWith(".ru")) assert.match(text, /[а-яё]|LinkedIn/iu, `${path} is not Russian`);
    }
    for (const step of place.steps) {
      assert.ok(step.how.length >= 2 && step.how.length <= 4, `${place.id} ${step.id}: ${step.how.length} things to do`);
      assert.ok(step.minutes > 0 && step.minutes <= 60, step.id);
      for (const door of step.doors ?? []) assert.ok(door.url ? /^https:\/\//.test(door.url) : door.path, `${step.id}: a link that opens nothing`);
    }
    assert.equal(new Set(place.steps.map((s) => s.id)).size, place.steps.length);
    for (const step of place.steps) assert.match(`post:do:${place.id}:${step.id}:0123456789`, /^(prospect|post):[a-z0-9:._-]{1,120}$/);
  }
});

test("a text goes out whole: its name and link filled in, its link opening a course explained in its own language", () => {
  for (const place of PLACES)
    for (const step of place.steps)
      for (const ready of step.texts ?? [])
        for (const lang of ADMIN_LANGS) {
          const { text, means, link } = readyText(place.id, step.id, ready, lang, "Anna");
          assert.doesNotMatch(text + (means ?? ""), /[{}]|undefined/, `${place.id} ${step.id} ${ready.id}`);
          assert.equal(means === null, lang === ready.in);
          assert.equal(link !== null, ready.text[ready.in].includes("{link}"), `${ready.id}: a link nobody sees, or a place for one without it`);
          if (!link) continue;
          const course = linkedCourse(new URL(link).searchParams);
          assert.ok(course, `${link} opens no course`);
          assert.ok(writtenIn(course).includes(ready.in), `${ready.id}: sent in ${ready.in}, and ${course} is not explained in it`);
        }
});

test("every place has a sheet and ready posts, and the conversation to try exists", async () => {
  for (const place of PLACES) {
    const sheet = SHEETS[place.id];
    assert.ok(sheet, place.id);
    assert.ok(linkedCourse(new URL(sheetLink(place.id)).searchParams), `${place.id}: the sheet opens no course`);
    const { course, locale } = POSTS_FOR[place.id]!;
    const posts = (await postsOf("conversations", locale)).filter((p) => p.id.startsWith(`talk:${course}:`));
    assert.ok(posts.length >= 8, `${place.id}: ${posts.length} posts`);
    for (const step of place.steps) for (const door of step.doors ?? []) {
      const [, scene, id] = /^situations\/([a-z-]+)\?learn=([a-z-]+)$/.exec(door.path ?? "") ?? [];
      if (door.path) assert.ok(courseData(id as typeof course).situations.some((pack) => pack.situations.some((s) => s.id === scene)), door.path);
    }
  }
});
