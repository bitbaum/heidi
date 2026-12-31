import { test } from "node:test";
import assert from "node:assert/strict";
import { postProblems } from "@bitbaum/adminkit/growth";
import { POST_KINDS, POST_LOCALES } from "./post-words.ts";
import { postById, postsOf } from "./posts.ts";
import { linkedCourse } from "../course/link.ts";

for (const kind of POST_KINDS)
  test(`posts for ${kind}: there are some in every language, each fits its channel, names its source and is found again by its id`, async () => {
    for (const locale of POST_LOCALES) {
      const all = await postsOf(kind, locale);
      assert.ok(all.length >= (kind === "work" ? 4 : 8), `${kind} ${locale}: ${all.length}`);
      assert.equal(new Set(all.map((p) => p.id)).size, all.length);
      for (const post of all) {
        assert.deepEqual(postProblems(post), [], post.id);
        assert.ok(post.source.trim() && !post.body.includes("undefined"), post.id);
        assert.match(`post:${post.id}`, /^post:[a-z0-9:._-]{1,120}$/);
        if (kind === "conversations") assert.ok(linkedCourse(new URL(post.link).searchParams), `${post.id}: its link opens no course`);
      }
      assert.equal((await postById(all.at(-1)!.id))?.body, all.at(-1)!.body);
    }
    assert.equal(await postById("nothing:here:de:x"), null);
  });
