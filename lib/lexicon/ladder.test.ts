import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { SOURCES } from "../research/sources.ts";
import { STYLES, entriesOfStyle, ladderFor, safeFormFor, stylesOf, unchecked, type LadderPack } from "./ladder.ts";
import { DE_BODY } from "./packs/de-body.ts";
import { DE_HEALTH } from "./packs/de-health.ts";
import { GSW_ZH_BODY, GSW_ZH_BODY_CANDIDATES } from "./packs/gsw-zh-body.ts";

/**
 * The contract every register-ladder pack keeps. Add a pack to PACKS and it is
 * held to all of this without writing a new test — which is what lets a French
 * or Italian pack arrive as one file.
 */
const PACKS: readonly LadderPack[] = [DE_BODY, DE_HEALTH, GSW_ZH_BODY];

describe("every ladder pack", () => {
  for (const pack of PACKS) {
    describe(pack.id, () => {
      test("declares a variety and a date", () => {
        assert.ok(pack.variety.trim());
        assert.match(pack.accessed, /^\d{4}-\d{2}-\d{2}$/);
      });

      test("concept ids are unique, lowercase and hyphenated", () => {
        const ids = pack.ladders.map((l) => l.id);
        assert.equal(new Set(ids).size, ids.length);
        for (const id of ids) assert.match(id, /^[a-z]+(-[a-z]+)*$/);
      });

      test("every ladder has an English title and at least one entry", () => {
        for (const ladder of pack.ladders) {
          assert.ok(ladder.title.en.trim(), `${ladder.id}: no English title`);
          assert.ok(ladder.entries.length > 0, `${ladder.id}: an empty ladder is a heading`);
        }
      });

      test("every entry has a known style, an English gloss and a real source", () => {
        for (const ladder of pack.ladders) {
          for (const entry of ladder.entries) {
            assert.ok((STYLES as readonly string[]).includes(entry.style), `${ladder.id}/${entry.form}: unknown style`);
            assert.ok(entry.gloss.en.trim(), `${ladder.id}/${entry.form}: no English gloss`);
            assert.ok(entry.source in SOURCES, `${ladder.id}/${entry.form}: source «${entry.source}» is not in the registry`);
          }
          for (const trap of ladder.traps ?? []) {
            assert.ok(trap.source in SOURCES, `${ladder.id}: trap source «${trap.source}» is not in the registry`);
            assert.notEqual(trap.wrong, trap.right);
          }
        }
      });

      test("a form appears once per ladder", () => {
        for (const ladder of pack.ladders) {
          const forms = ladder.entries.map((e) => e.form);
          assert.equal(new Set(forms).size, forms.length, `${ladder.id}: duplicate form`);
        }
      });

      test("every ladder has a form that is safe with a stranger", () => {
        for (const ladder of pack.ladders) {
          assert.ok(safeFormFor(ladder), `${ladder.id}: only blunt forms, nothing to say to a stranger`);
        }
      });

      test("a checked entry names where in its source it was read", () => {
        for (const ladder of pack.ladders) {
          for (const entry of ladder.entries) {
            if (entry.checked) assert.ok(entry.locator?.trim(), `${ladder.id}/${entry.form}: checked but no locator`);
          }
        }
      });
    });
  }
});

describe("ladder helpers", () => {
  const urinate = ladderFor(DE_BODY, "urinate")!;

  test("styles come out blunt first", () => {
    assert.deepEqual(stylesOf(urinate), ["coarse", "casual", "child", "euphemism", "medical"]);
  });

  test("entriesOfStyle filters", () => {
    assert.deepEqual(entriesOfStyle(urinate, "casual").map((e) => e.form), ["pinkeln"]);
  });

  test("the safe form prefers polite", () => {
    assert.equal(safeFormFor(urinate)?.form, "Wasser lassen");
    assert.equal(safeFormFor(ladderFor(DE_HEALTH, "die")!)?.form, "versterben");
    assert.equal(safeFormFor(ladderFor(DE_BODY, "defecate")!)?.form, "groß müssen");
  });
});

describe("the owner's German lesson, as data", () => {
  const forms = (id: string) => ladderFor(DE_BODY, id)!.entries.map((e) => e.form);

  test("carries the nine verbs", () => {
    for (const verb of ["pinkeln", "kacken", "sich übergeben", "rülpsen", "furzen", "niesen", "husten", "schwitzen", "Schluckauf haben"]) {
      const all = DE_BODY.ladders.flatMap((l) => l.entries.map((e) => e.form));
      assert.ok(all.includes(verb), `missing ${verb}`);
    }
  });

  test("the politeness ladder is in the right order", () => {
    // Blunt to polite: coarse, casual, child, then what you say to a nurse.
    assert.deepEqual(forms("urinate").slice(0, 4), ["pissen", "pinkeln", "Pipi machen", "Wasser lassen"]);
    assert.ok(forms("defecate").includes("Stuhlgang haben") && forms("defecate").includes("groß müssen"));
    assert.ok(forms("fart").includes("pupsen") && forms("fart").includes("Blähungen haben"));
    assert.ok(forms("burp").includes("aufstoßen"));
    assert.ok(forms("vomit").includes("sich übergeben"));
  });

  test("the reflexive trap is taught", () => {
    const trap = ladderFor(DE_BODY, "vomit")!.traps![0]!;
    assert.equal(trap.wrong, "Ich muss übergeben.");
    assert.equal(trap.right, "Ich muss mich übergeben.");
  });

  test("the lesson's three doctor sentences are examples", () => {
    const examples = DE_BODY.ladders.flatMap((l) => l.entries).flatMap((e) => (e.example ? [e.example.target] : []));
    for (const s of ["Ich habe Durchfall und muss mich übergeben.", "Ich schwitze nachts sehr stark.", "Ich huste seit einer Woche."]) {
      assert.ok(examples.includes(s), `missing example: ${s}`);
    }
  });
});

describe("unfinished work is visible, never hidden", () => {
  test("every unchecked German form is listed", () => {
    const queue = unchecked(DE_BODY);
    assert.ok(queue.length > 0 === DE_BODY.ladders.some((l) => l.entries.some((e) => !e.checked)));
    // Print the queue so a reader of the test log sees what still needs a source.
    console.log(`de-body: ${queue.length} forms still to check against a source`);
  });

  test("Zurich German carries no unreviewed entries, only candidates", () => {
    assert.equal(GSW_ZH_BODY.ladders.length, 0);
    assert.ok(GSW_ZH_BODY_CANDIDATES.length > 0);
    for (const c of GSW_ZH_BODY_CANDIDATES) {
      assert.ok(ladderFor(DE_BODY, c.ladder), `candidate for unknown concept ${c.ladder}`);
      assert.match(c.ref, /^\d+,\d+$/);
    }
  });
});
