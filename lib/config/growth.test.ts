import { test } from "node:test";
import assert from "node:assert/strict";
import { problemsOf } from "../domain/growth/compose.ts";
import { CADENCE } from "../domain/growth/pipeline.ts";
import { postProblems } from "../domain/growth/posts.ts";
import { draftFor, POSITIONING, posts, PROSPECTS } from "./growth.ts";

test("every touch to every prospect is a draft the engine would show as ready", () => {
  for (const prospect of PROSPECTS) {
    for (let step = 0; step < CADENCE.length; step++) {
      for (const name of [undefined, "Muster"]) {
        const draft = draftFor(prospect, step, { from: "Heidi", name });
        assert.deepEqual(problemsOf(draft), [], `${prospect.id} step ${step}: ${problemsOf(draft).join(", ")}\n${draft.body}`);
        assert.ok(draft.body.includes(`utm_content=${prospect.id}-${step}`) || step === 1, `${prospect.id} step ${step} carries its own tracked link`);
      }
    }
  }
});

test("prospects: unique ids that key the log, a known segment, and every signal sourced and dated", () => {
  const ids = PROSPECTS.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  const segments = new Set(POSITIONING.map((p) => p.segment));
  for (const p of PROSPECTS) {
    assert.match(`prospect:${p.id}`, /^prospect:[a-z0-9:._-]{1,120}$/);
    assert.ok(segments.has(p.segment as never), `${p.id}: segment ${p.segment}`);
    assert.ok(p.hook.trim() && p.ask.trim().endsWith("?"), `${p.id}: a hook and an ask that is a question`);
    if (p.contact.name) assert.ok(p.contact.source?.startsWith("https://"), `${p.id}: a name only with the page it was read on`);
    for (const s of p.signals) {
      assert.ok(s.url.startsWith("https://"), `${p.id}: signal without a source`);
      assert.match(s.seen, /^\d{4}-\d{2}-\d{2}$/);
    }
  }
});

test("positioning never promises what is not true today", () => {
  for (const p of POSITIONING) {
    assert.ok(p.avoid.length > 0);
    assert.doesNotMatch(p.promise + p.pain, /\d+\s*(%|Prozent)/, "no outcome figures in the promise");
  }
});

test("every post fits its channel, links back, names its source, and ids are unique", () => {
  const all = posts();
  assert.ok(all.some((p) => p.id.startsWith("ladder:")), "ladder posts exist");
  assert.ok(all.some((p) => p.id.startsWith("scene:")), "scene posts exist");
  assert.equal(new Set(all.map((p) => p.id)).size, all.length);
  for (const post of all) {
    assert.deepEqual(postProblems(post), [], `${post.id}: ${postProblems(post).join(", ")}`);
    assert.ok(post.source.trim(), `${post.id}: no source`);
    assert.match(post.link, /utm_source=/);
  }
});
