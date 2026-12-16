import { test } from "node:test";
import assert from "node:assert/strict";
import { refuseProduction } from "../../scripts/lib/production-guard.mjs";

test("production is refused unless a person says they mean it", () => {
  for (const base of ["https://fragheidi.ch", "https://www.fragheidi.ch/", "https://heidi.orangecat.ch", "HTTPS://FRAGHEIDI.CH"]) {
    assert.ok(refuseProduction(base, {}), base);
    assert.equal(refuseProduction(base, { I_MEAN_PRODUCTION: "1" }), null, base);
  }
});

test("local and staging builds run", () => {
  for (const base of ["http://localhost:3000", "https://heidi-staging.orangecat.ch"]) assert.equal(refuseProduction(base, {}), null, base);
  assert.ok(refuseProduction("not a url", {}));
});
