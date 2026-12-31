import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { guideProblems, voiceLines } from "@bitbaum/sitekit/guide";
import { ADMIN_LANGS } from "../../i18n/admin-lang.ts";
import { GUIDE_VOICES } from "../voices.ts";
import { GUIDE_ID } from "./id.ts";
import { MANAGE_GUIDES } from "./index.ts";

const at = (path: string) => fileURLToPath(new URL(`../../../${path}`, import.meta.url));

/** Every `data-guide` in the back office. */
function marked(): string[] {
  const files = readdirSync(at("app/[locale]/manage"), { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));
  return files.flatMap((f) => [...readFileSync(at(`app/[locale]/manage/${f}`), "utf8").matchAll(/data-guide="([a-z -]+)"/g)].flatMap((m) => m[1]!.split(" ")));
}

test("the walkthrough points at what is there, and says aloud what it shows, in every language", () => {
  assert.deepEqual(Object.keys(GUIDE_VOICES).sort(), [...ADMIN_LANGS].sort());
  for (const lang of ADMIN_LANGS) {
    const guides = { [GUIDE_ID]: MANAGE_GUIDES[lang] };
    const index = at(`public/guide/${lang}/index.json`);
    assert.ok(existsSync(index), `${lang}: not recorded. Run the «Audio» workflow on this branch.`);
    assert.deepEqual(guideProblems(guides, { marked: marked(), spoken: JSON.parse(readFileSync(index, "utf8")) }), [], lang);
    for (const file of Object.keys(voiceLines(guides))) assert.ok(existsSync(at(`public/guide/${lang}/${file}.m4a`)), `${lang}: ${file} has no recording`);
  }
});

test("every language walks the same way over the same screens", () => {
  const way = (lang: (typeof ADMIN_LANGS)[number]) => MANAGE_GUIDES[lang].steps.map(({ path, spot, shots }) => ({ path, spot, shots }));
  for (const lang of ADMIN_LANGS) assert.deepEqual(way(lang), way("de"), lang);
});
