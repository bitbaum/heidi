import { test } from "node:test";
import assert from "node:assert/strict";
import { inRequestCourse } from "./request-pack.ts";
import { packInScope } from "./scope.ts";
import { closedCourse } from "../course/closed-course.fixture.ts";
import { VARIETY } from "./active.ts";
import { SWISS_FRENCH } from "./packs/fr-ch.ts";

const withCourse = (course: string) => new Request("http://localhost/api/chat", { headers: { cookie: `heidi-course=${course}` } });

/**
 * A route that answers with the chat engine runs in its request's course
 * (A06), across the model's awaits. The saved-conversation and group routes
 * once ran without it and answered a Swiss French learner in Zurich German.
 */
test("a route's work reads its request's course, after an await too, and a course this deployment does not offer is never reached", async () => {
  const saved = { multi: process.env.HEIDI_MULTI_COURSE, preview: process.env.HEIDI_COURSES_PREVIEW };
  closedCourse("rm");
  process.env.HEIDI_MULTI_COURSE = "1";
  process.env.HEIDI_COURSES_PREVIEW = "fr-ch";
  try {
    const seen = await inRequestCourse(withCourse("fr-ch"), async () => {
      await new Promise((r) => setTimeout(r, 1));
      return packInScope();
    });
    assert.equal(seen, SWISS_FRENCH);
    // Not in the preview list: a cookie naming it reaches the deployment's own course, not its pack.
    assert.equal(await inRequestCourse(withCourse("rm"), async () => packInScope()), VARIETY);
    assert.equal(packInScope(), VARIETY, "outside the route, the build's own course");
  } finally {
    for (const [key, value] of [["HEIDI_MULTI_COURSE", saved.multi], ["HEIDI_COURSES_PREVIEW", saved.preview]] as const) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
