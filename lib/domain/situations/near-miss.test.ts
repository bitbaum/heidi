import { test } from "node:test";
import assert from "node:assert/strict";
import { nearMisses } from "./near-miss.ts";
import { bridgeGrammar } from "../../variety/pack.ts";
import { VARIETY } from "../../variety/active.ts";

const DE = bridgeGrammar(VARIETY)?.nearMiss;
import { RUN_SCENES } from "./scenes.ts";

const made = (line: string) => nearMisses(line, "k", DE);

test("the line from the phone: the negation out, and the day moved", () => {
  const got = made("Am Sonntag wird nicht gewaschen.");
  assert.equal(got[0], "Am Sonntag wird gewaschen.");
  assert.match(got[1]!, /^Am (Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag) wird nicht gewaschen\.$/);
});

test("the care lines: not yet, how often, how she slept, which one, when", () => {
  assert.ok(made("Hast du das schon aufgeschrieben?").includes("Hast du das noch nicht aufgeschrieben?"));
  assert.ok(made("Frau Keller hat in der Nacht zweimal geläutet.").includes("Frau Keller hat in der Nacht dreimal geläutet."));
  assert.ok(made("Sie hat die Nacht gut geschlafen.").includes("Sie hat die Nacht schlecht geschlafen."));
  assert.ok(made("Den blauen, bitte.").includes("Den roten, bitte."));
  assert.ok(made("Die Tochter kommt am Nachmittag vorbei.").includes("Die Tochter kommt am Vormittag vorbei."));
  assert.ok(made("Den Rücken kann ich nicht mehr selbst waschen.").includes("Den Rücken kann ich noch selbst waschen."));
  assert.ok(made("Die Küche ist schon geschlossen.").includes("Die Küche ist noch nicht geschlossen."));
});

test("what was read and thrown out stays out", () => {
  // Each of these was made by an earlier table and is broken German or gives itself away.
  const never: [string, RegExp][] = [
    ["Kein Problem, das kann passieren.", /^Ein Problem/],
    ["Ich habe keinen Hunger.", /einen Hunger/],
    ["Das Kind hat heute ein bisschen geweint.", /morgen|gestern/],
    ["Der Chef ist heute im Homeoffice.", /gestern|morgen/],
    ["Er war am Morgen schon wach.", /am Heute/],
    ["Schauen Sie einmal, ist es recht so?", /zweimal/],
    ["Das dauert etwa zwei bis drei Wochen.", /drei bis drei|zwei bis zwei/],
    ["Das ist noch meine Maschine, nicht wahr.", /, wahr/],
    ["Nein, überhaupt nicht.", /überhaupt\.$/],
    ["Wir haben das gerade nicht mehr.", /gerade mehr/],
    ["Wir haben uns noch nicht kennengelernt.", /uns noch kennengelernt/],
    ["Frau Keller hat heute fast nichts gegessen.", /fast etwas/],
    ["Das kann schon eine Woche dauern.", /noch nicht eine/],
    ["Wie lange wohnen Sie schon in der Schweiz?", /noch nicht/],
    ["Gut, dann kommt es am Samstag.", /^Schlecht/],
    ["Komm gut nach Hause!", /schlecht/],
    ["Es ist schon gut, ich bin satt.", /schon schlecht/],
    ["Guten Morgen, Frau Meier.", /Schlechten/],
    ["Das hat man schon immer so gemacht.", /nie|noch nicht/],
  ];
  for (const [line, bad] of never) assert.ok(!made(line).some((m) => bad.test(m)), `${line} → ${made(line).join(" | ")}`);
});

test("nothing to turn, nothing made; German only; the same key gives the same options", () => {
  assert.deepEqual(made("Grüezi zusammen."), []);
  assert.deepEqual(nearMisses("Am Sonntag wird nicht gewaschen.", "k", undefined), []);
  assert.deepEqual(made("Nicht."), []);
  assert.deepEqual(nearMisses("Am Sonntag wird nicht gewaschen.", "a", DE), nearMisses("Am Sonntag wird nicht gewaschen.", "a", DE));
});

test("across the whole pack a near miss is a different sentence, tidy, and never doubles a word", () => {
  let count = 0;
  for (const scene of RUN_SCENES) {
    for (const line of scene.lines) {
      if (line.direction !== "hear") continue;
      for (const m of nearMisses(line.bridge, scene.id, DE)) {
        count += 1;
        assert.notEqual(m, line.bridge);
        assert.doesNotMatch(m, /\s{2,}|\s[.,!?]|^\s|\s$/, `untidy: «${m}»`);
        assert.doesNotMatch(m, /(?<![\p{L}])([\p{L}]{3,}) \1(?![\p{L}])/u, `a doubled word: «${m}»`);
        assert.match(m, /^[\p{Lu}\d]/u, `no capital: «${m}»`);
      }
    }
  }
  assert.ok(count > 100, `${count} near misses`);
});
