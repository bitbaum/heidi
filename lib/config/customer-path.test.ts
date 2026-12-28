import { test } from "node:test";
import assert from "node:assert/strict";
import { problemsOf } from "@bitbaum/adminkit/growth";
import { customerPath } from "./customer-path.ts";
import { GUIDE_TYPES } from "./call-guide.ts";

test("the path of every customer type: each step once, with real mails and pages of ours", () => {
  for (const type of GUIDE_TYPES) {
    for (const lang of ["de", "en"] as const) {
      const steps = customerPath(type, lang, { from: "Muster\nHeidi" });
      assert.equal(new Set(steps.map((s) => s.id)).size, steps.length);
      for (const s of steps) {
        assert.ok(s.when && s.title, s.id);
        if (s.link) assert.match(s.link.href, /^https:\/\/[^/]+\/(de|en)\/organisations/, `${type} ${s.id}`);
        if (s.mail) assert.doesNotMatch(`${s.mail.subject}\n${s.mail.body}`, /undefined|\{\w+\}/, `${type} ${s.id}`);
        // What a person sends passes the checks of what a person sends.
        if (s.who === "you" && s.mail) assert.deepEqual(problemsOf(s.mail), [], `${type} ${s.id}`);
      }
    }
  }
});
