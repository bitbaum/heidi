import { test } from "node:test";
import assert from "node:assert/strict";
import { learnerLanguage, shownBridgeLevel } from "../../../../lib/domain/meaning/meaning.ts";
import { glossLocales } from "../../../../lib/variety/packs/glosses/index.ts";
import { ACTIVE_COURSE } from "../../../../lib/course/registry.ts";
import { DISPLAY } from "../../../../lib/variety/display.ts";
import { glossColumns } from "./gloss-columns.ts";

// Live QA 5 Dec 20:56: on /ru the chat's gloss card showed a Standard German
// column next to the Russian. Two languages per screen: Zurich German and the
// reader's own, German only when the reader reads German or asked for it.

const gloss = { standard: "Hallo", english: "привет" };
const available = glossLocales(ACTIVE_COURSE.id);

function columnsOn(page: string, german: boolean | null, stored: "good" | "some" | "none" | null = null) {
  const level = shownBridgeLevel(stored, german, learnerLanguage(page, available));
  return glossColumns(gloss, level, DISPLAY.bridgeTag);
}

test("a page with glosses shows the form and the reader's language only, whatever level was stored", () => {
  const glossed = available.filter((l) => l !== "de");
  assert.ok(glossed.length > 0, "the course has glosses in some reader language");
  for (const page of glossed) {
    for (const stored of [null, "good", "some", "none"] as const) {
      const shown = columnsOn(page, null, stored);
      assert.equal(shown.standard, undefined, `${page}/${stored}: no Standard German column`);
      assert.equal(shown.reader, "привет");
      assert.equal(columnsOn(page, false, stored).standard, undefined, `${page}/${stored}: switch off`);
    }
  }
});

test("the explicit «Show Standard German» switch brings the bridge column back", () => {
  for (const page of available.filter((l) => l !== "de")) {
    assert.equal(columnsOn(page, true).standard, "Hallo", page);
  }
});

test("a German reader sees the bridge form, and a gloss that repeats it is said once", () => {
  const shown = glossColumns({ standard: "heute Abend", english: "Heute Abend" }, shownBridgeLevel(null, null, learnerLanguage("de", available)), DISPLAY.bridgeTag);
  assert.deepEqual(shown, { standard: "heute Abend", reader: undefined });
});

test("no level ever invents a column: empty strings show nothing", () => {
  for (const level of ["good", "some", "none"] as const) {
    assert.deepEqual(glossColumns({ standard: " ", english: "" }, level, DISPLAY.bridgeTag), { standard: undefined, reader: undefined });
  }
});
