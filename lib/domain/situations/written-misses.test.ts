import { test } from "node:test";
import assert from "node:assert/strict";
import { courseData } from "../../course/data.ts";
import { COURSES } from "../../course/registry.ts";
import { HEARD_MISSES_DE } from "../../variety/packs/heard-misses-de.ts";
import { HEARD_MISSES_EN } from "../../variety/packs/heard-misses-en.ts";
import { HEARD_MISSES_FR, HEARD_MISSES_IT, HEARD_MISSES_RU } from "../../variety/packs/heard-misses-readers.ts";
import { glossLocales, loadGlosses } from "../../variety/packs/glosses/index.ts";
import { writtenMisses } from "./near-miss.ts";

/** The wrong meanings written by hand (`variety/packs/heard-misses-*.ts`) and the listening checks they fill. */
const LISTS = [HEARD_MISSES_EN, HEARD_MISSES_DE, HEARD_MISSES_FR, HEARD_MISSES_IT, HEARD_MISSES_RU];
const tables = (written: readonly string[]) => ({ days: [], numbers: [], pairs: [], guarded: [], written });

test("each entry has one place in braces: the truth and two others, all different", () => {
  for (const list of LISTS) {
    for (const entry of list) {
      assert.equal(entry.match(/\{/gu)?.length, 1, entry);
      const parts = /\{([^{}]+)\}/u.exec(entry)![1]!.split("|");
      assert.equal(parts.length, 3, entry);
      assert.equal(new Set(parts).size, 3, entry);
    }
    assert.equal(writtenMisses(tables(list)).size, list.length, "two entries turn the same meaning");
  }
});

test("each entry's truth is the meaning of a line some course has, or its gloss: a reworded line takes its entry along", async () => {
  const meanings = new Set(COURSES.flatMap((course) => courseData(course.id).scenes.flatMap((scene) => scene.phrases.map((p) => p.bridge))));
  for (const { id } of COURSES) for (const locale of glossLocales(id)) for (const gloss of Object.values((await loadGlosses(id, locale))!.phrases)) meanings.add(gloss);
  const orphans = LISTS.flatMap((list) => [...writtenMisses(tables(list)).keys()]).filter((m) => !meanings.has(m));
  assert.deepEqual(orphans, []);
});

test("every sector with a reading check has a listening check where a machine may say its lines", () => {
  for (const id of ["de-ch", "fr-ch", "it-ch", "en"] as const) {
    const { bank } = courseData(id);
    for (const sector of bank.checks.keys()) assert.ok(bank.listening.has(sector), `${id}: ${sector} has no listening check`);
  }
});
