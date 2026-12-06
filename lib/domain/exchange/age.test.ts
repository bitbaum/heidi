import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { adultGate, ageOn, isAdult, latestAdultBorn, parseBorn } from "./age.ts";

/** The age gate (safety minimum: 18+ only, a date of birth at opt-in and the statement). */
describe("the age gate", () => {
  const now = Date.UTC(2026, 11, 6, 12);

  test("a missing date of birth is refused", () => {
    assert.deepEqual(adultGate({ adult: true }, now), { ok: false, error: "dob" });
    assert.deepEqual(adultGate({ born: "", adult: true }, now), { ok: false, error: "dob" });
    assert.deepEqual(adultGate({ born: null, adult: true }, now), { ok: false, error: "dob" });
  });

  test("a date that is no date, or in the future, is refused as missing", () => {
    for (const born of ["2001-02-30", "06.12.2000", "2000-13-01", "1899-01-01", "2030-01-01", 20001206]) {
      assert.deepEqual(adultGate({ born, adult: true }, now), { ok: false, error: "dob" }, String(born));
    }
  });

  test("under 18 is refused, even by one day, even with the statement ticked", () => {
    assert.deepEqual(adultGate({ born: "2008-12-07", adult: true }, now), { ok: false, error: "minor" });
    assert.deepEqual(adultGate({ born: "2015-01-01", adult: true }, now), { ok: false, error: "minor" });
  });

  test("18 today is an adult, but only with the statement", () => {
    assert.deepEqual(adultGate({ born: "2008-12-06", adult: false }, now), { ok: false, error: "statement" });
    assert.deepEqual(adultGate({ born: "2008-12-06" }, now), { ok: false, error: "statement" });
    assert.deepEqual(adultGate({ born: "2008-12-06", adult: true }, now), { ok: true, born: "2008-12-06" });
  });

  test("ages and the latest adult birthday", () => {
    assert.equal(ageOn("2000-12-06", now), 26);
    assert.equal(ageOn("2000-12-07", now), 25);
    assert.equal(latestAdultBorn(now), "2008-12-06");
    assert.equal(isAdult(latestAdultBorn(now), now), true);
    assert.equal(isAdult("2008-12-07", now), false);
    assert.equal(isAdult(null, now), false);
    // 29 February: 18 on 1 March in a year without one.
    assert.equal(latestAdultBorn(Date.UTC(2026, 1, 28)), "2008-02-28");
    assert.equal(parseBorn("2004-02-29", now), "2004-02-29");
  });
});
