import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { scanContact } from "./contact.ts";

/** The contact filter (safety minimum: phone, email, links, payment requests, obfuscations included). */
describe("the contact filter", () => {
  const has = (text: string, kind: string) => assert.ok(scanContact(text).includes(kind as never), `${JSON.stringify(text)} → ${scanContact(text).join(",") || "nothing"}, expected ${kind}`);

  test("phone numbers, however they are written", () => {
    for (const text of [
      "079 123 45 67",
      "+41 79 123 45 67",
      "0041791234567",
      "079.123.45.67",
      "079-123-45-67",
      "ruf a: 0 7 9 1 2 3 4 5 6 7",
      "null sieben neun eins zwei drei vier",
      "zero seven nine one two three four",
      "0 7 9 / 12 34 567",
      "07​91234567",
    ]) has(text, "phone");
  });

  test("email addresses, «at» and «dot» included", () => {
    for (const text of ["anna@example.ch", "anna at gmail dot com", "anna(at)example(dot)ch", "anna [at] web [dot] de", "schrib mer uf gmail", "anna ät bluewin punkt ch"]) has(text, "email");
  });

  test("links, bare domains and messengers to move to", () => {
    for (const text of ["https://example.com/x", "www.heidi.ch", "heidi punkt ch", "schrib mer uf WhatsApp", "add me on insta", "t.me/anna"]) has(text, "link");
  });

  test("payment requests: TWINT, IBAN, PayPal and friends", () => {
    for (const text of ["TWINT mir 20 Franke", "chasch mer s per Twint schicke", "IBAN bitte", "CH93 0076 2011 6238 5295 7", "PayPal isch guet", "paypal.me/anna", "Überweisung uf mis Konto", "Revolut?", "переведи на карту"]) has(text, "payment");
  });

  test("ordinary sentences stay clean: dates, times, prices, ages, postcodes", () => {
    for (const text of [
      "Ich bi am 12.03.1990 gebore und ha 3 Chind.",
      "Mir träffed eus am 14:30 bim Bahnhof.",
      "Das Brot choschtet 5 Franke.",
      "Ich wohne sit 2019 in Züri, 8004.",
      "Am 2026-12-24 isch Wiehnacht.",
      "Ich zahle im Restaurant immer bar.",
      "Grüezi! Wie gaht s dir?",
      "Ich bi 34 und schaffe bi de SBB.",
    ]) assert.deepEqual(scanContact(text), [], text);
  });
});
