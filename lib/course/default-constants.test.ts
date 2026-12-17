import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import ts from "typescript";

/**
 * NO PAGE OR COMPONENT READS THE DEFAULT COURSE'S CONSTANTS (A06).
 *
 * A build used to serve one course, so its data were module constants:
 * `VARIETY`, `DISPLAY`, `SCENES`, `PACK_ITEMS`, `ACTIVE_COURSE` and everything
 * computed from them at module load. With `HEIDI_MULTI_COURSE` on, a learner's
 * course comes from the request, and a page that imports one of those
 * constants renders the default course to a learner of another: the server
 * sent Zurich German `lang` tags and words to a Swiss French learner, and the
 * browser then rendered French over them (64 client components, overnight
 * 2026-12-16).
 *
 * So a page reads its request's course (`pageCourseData()`), a client
 * component its provider's (`useDisplay()`, `useScenes()`), and an API route
 * its request's (`routeCourse`, `courseData`). This test finds every constant
 * of the default course — not from a list somebody keeps, but by following
 * what each module-level value in `lib/` is computed from, back to
 * `ACTIVE_COURSE` — and fails when a file under `app/` imports one, unless the
 * allowlist below says why that file may.
 */

const ROOT = new URL("../../", import.meta.url).pathname;

/** Where the default course enters: everything computed from these is the default course's. */
const ROOTS: readonly (readonly [string, string])[] = [
  ["lib/course/registry.ts", "ACTIVE_COURSE"],
  ["lib/variety/active.ts", "COURSE"],
];

/**
 * Files under `app/` that may import a default-course constant, each with the
 * reason. Keyed by path, so a file that stops needing its entry fails the
 * test below until the entry goes.
 */
const ATLAS =
  "The dialect atlas and its parts: the Swiss German family's areas, word grid and register (DISPLAY.areas, GRID, CELLS), which only the default course has. Open: a per-course atlas (docs/engineering/multi-course.md).";
const CULTURE = "Culture records and their dialect map are the default course's content (contentFor(VARIETY).culture). Open: per-course culture.";
const GAMES = "Games lane (claude/games owns play/** and the Stammtisch): to move to useDisplay()/pageCourseData() there.";
const ADMIN = "Admin portal lane (another session owns app/[locale]/manage/**).";
const SITE = "A page about the product and its flagship course, the same for every visitor: not a learner's course page.";
const SECTORS = "Sectors for organisations: the B2B offer is built on the default course's situations (config/sectors.ts). Open: sectors per course.";
const ROUTE = "API route still on the default course. Open: read routeCourse(request) (docs/engineering/multi-course.md, «What is left»).";
const BUILD = "Built before any request exists (sitemap, default social card): the deployment's own course.";

const ALLOWED: Readonly<Record<string, string>> = {
  "app/[locale]/_components/dialect/area-around.tsx": ATLAS,
  "app/[locale]/_components/dialect/area-cards.tsx": ATLAS,
  "app/[locale]/_components/dialect/area-compared.tsx": ATLAS,
  "app/[locale]/_components/dialect/area-grid.tsx": ATLAS,
  "app/[locale]/_components/dialect/correspondence-figure.tsx": ATLAS,
  "app/[locale]/_components/dialect/dialect-apart.tsx": ATLAS,
  "app/[locale]/_components/dialect/dialect-reader.tsx": ATLAS,
  "app/[locale]/_components/dialect/highlighted-text.tsx": ATLAS,
  "app/[locale]/_components/dialect/language-map.tsx": ATLAS,
  "app/[locale]/_components/dialect/lesson-hrefs.ts": ATLAS,
  "app/[locale]/_components/dialect/rule-check.tsx": ATLAS,
  "app/[locale]/_components/dialect/word-dialects.tsx": ATLAS,
  "app/[locale]/_components/vocabulary/dialect-switch.tsx": ATLAS,
  "app/[locale]/_components/vocabulary/lexicon-words.tsx": ATLAS,
  "app/[locale]/dialect/[area]/page.tsx": ATLAS,
  "app/[locale]/dialect/page.tsx": ATLAS,
  "app/[locale]/vocabulary/dialects/[area]/page.tsx": ATLAS,
  "app/[locale]/culture/[id]/page.tsx": CULTURE,
  "app/[locale]/culture/page.tsx": CULTURE,
  "app/[locale]/_components/play/challenge-play.tsx": GAMES,
  "app/[locale]/_components/play/duo-game.tsx": GAMES,
  "app/[locale]/_components/play/heard-question.tsx": GAMES,
  "app/[locale]/_components/stammtisch/exchange/exchange.tsx": GAMES,
  "app/[locale]/_components/stammtisch/exchange/names.ts": GAMES,
  "app/[locale]/_components/stammtisch/exchange/tutors.tsx": GAMES,
  "app/[locale]/_components/stammtisch/table.tsx": GAMES,
  "app/api/owner/stammtisch/rules/route.ts": GAMES,
  "app/api/owner/stammtisch/try/route.ts": GAMES,
  "app/[locale]/manage/content/page.tsx": ADMIN,
  "app/[locale]/manage/orgs/page.tsx": ADMIN,
  "app/[locale]/manage/recordings.tsx": ADMIN,
  "app/[locale]/manage/reviewers.tsx": ADMIN,
  "app/[locale]/_components/essays/essay-body.tsx": SITE,
  "app/[locale]/_components/home/trust-section.tsx": SITE,
  "app/[locale]/home-view.tsx": SITE,
  "app/[locale]/about/page.tsx": SITE,
  "app/[locale]/investors/page.tsx": SITE,
  "app/[locale]/method/page.tsx": SITE,
  "app/[locale]/models/bench-cases.ts": SITE,
  "app/[locale]/models/page.tsx": SITE,
  "app/[locale]/paper/page.tsx": SITE,
  "app/[locale]/technology/page.tsx": SITE,
  "app/[locale]/_components/shell/menu-sheet.tsx": SECTORS,
  "app/[locale]/organisations/[sector]/page.tsx": SECTORS,
  "app/[locale]/organisations/page.tsx": SECTORS,
  "app/api/organisations/request/route.ts": SECTORS,
  "app/api/groups/[id]/team/route.ts": `${SECTORS} The team report's checks are the default course's sectors.`,
  "app/api/usage/route.ts": "Usage counts for the owner: counted against the default course's questions and sectors.",
  "app/api/coach/route.ts": ROUTE,
  "app/api/cron/reading/route.ts": "Scheduled: retells the day's news in the deployment's own course; articles carry no course yet (the article page answers 404 in another course).",
  "app/api/videos/[id]/questions/route.ts": ROUTE,
  "app/api/videos/[id]/transcript/route.ts": ROUTE,
  "app/opengraph-image.tsx": BUILD,
  "app/sitemap.ts": BUILD,
};

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (entry === "node_modules") return [];
    if (statSync(path).isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [path] : [];
  });
}

function resolveImport(from: string, spec: string): string | null {
  const base = spec.startsWith("@/") ? join(ROOT, spec.slice(2)) : spec.startsWith(".") ? resolve(dirname(from), spec) : null;
  if (!base) return null;
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

/** One module as this test sees it: its value imports, its top-level values and what each is computed from, its exports. */
type Module = {
  imports: Map<string, { file: string; name: string }>;
  values: Map<string, Set<string>>;
  exports: Map<string, string>;
};

function read(file: string): Module {
  const text = readFileSync(file, "utf8");
  const src = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const mod: Module = { imports: new Map(), values: new Map(), exports: new Map() };
  for (const statement of src.statements) {
    if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier) && !statement.importClause?.isTypeOnly) {
      const from = resolveImport(file, statement.moduleSpecifier.text);
      const named = statement.importClause?.namedBindings;
      if (from && named && ts.isNamedImports(named)) {
        for (const el of named.elements) if (!el.isTypeOnly) mod.imports.set(el.name.text, { file: from, name: (el.propertyName ?? el.name).text });
      }
    } else if (ts.isVariableStatement(statement)) {
      const exported = statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false;
      for (const declaration of statement.declarationList.declarations) {
        if (!ts.isIdentifier(declaration.name) || !declaration.initializer) continue;
        // What the value is computed from at module load. A function's body
        // runs later, with whatever it is handed, so it is not followed.
        const uses = new Set<string>();
        const visit = (node: ts.Node) => {
          if (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) return;
          if (ts.isIdentifier(node)) uses.add(node.text);
          ts.forEachChild(node, visit);
        };
        visit(declaration.initializer);
        mod.values.set(declaration.name.text, uses);
        if (exported) mod.exports.set(declaration.name.text, declaration.name.text);
      }
    } else if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
      const from = statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier) ? resolveImport(file, statement.moduleSpecifier.text) : null;
      for (const el of statement.exportClause.elements) {
        const local = (el.propertyName ?? el.name).text;
        if (from) {
          mod.imports.set(`re-export:${el.name.text}`, { file: from, name: local });
          mod.exports.set(el.name.text, `re-export:${el.name.text}`);
        } else mod.exports.set(el.name.text, local);
      }
    }
  }
  return mod;
}

const modules = new Map([...sources(join(ROOT, "lib")), ...sources(join(ROOT, "app"))].map((file) => [file, read(file)]));

/** `file#name` for every module-level value of the default course in `lib/`. */
const defaults = new Set(ROOTS.map(([file, name]) => `${join(ROOT, file)}#${name}`));

function isDefault(file: string, name: string): boolean {
  if (defaults.has(`${file}#${name}`)) return true;
  const imported = modules.get(file)?.imports.get(name);
  if (!imported) return false;
  const local = modules.get(imported.file)?.exports.get(imported.name);
  return local !== undefined && isDefault(imported.file, local);
}

for (let grew = true; grew; ) {
  grew = false;
  for (const [file, mod] of modules) {
    if (!file.startsWith(join(ROOT, "lib"))) continue;
    for (const [name, uses] of mod.values) {
      if (defaults.has(`${file}#${name}`)) continue;
      if ([...uses].some((used) => used !== name && isDefault(file, used))) {
        defaults.add(`${file}#${name}`);
        grew = true;
      }
    }
  }
}

/** Each file under `app/` and the default-course constants it imports. */
const importers = new Map(
  [...modules]
    .filter(([file]) => file.startsWith(join(ROOT, "app")))
    .map(([file, mod]) => [relative(ROOT, file), [...mod.imports.keys()].filter((name) => isDefault(file, name))] as const)
    .filter(([, names]) => names.length > 0),
);

test("the walk finds the constants everybody knows are the default course's", () => {
  // If this fails the walk is broken, and the test below would pass for nothing.
  const found = new Set([...defaults].map((key) => key.slice(ROOT.length)));
  for (const known of [
    "lib/variety/active.ts#VARIETY",
    "lib/variety/display.ts#DISPLAY",
    "lib/situations/active.ts#SITUATIONS",
    "lib/situations/display.ts#SCENES",
    "lib/domain/practice/published.ts#PACK_ITEMS",
    "lib/domain/practice/pool.ts#PRACTISABLE",
    "lib/domain/situations/scenes.ts#RUN_SCENES",
  ]) {
    assert.ok(found.has(known), `${known} is not found to be the default course's`);
  }
});

test("no page or component imports a default-course constant", () => {
  const offenders = [...importers].filter(([file]) => !(file in ALLOWED)).map(([file, names]) => `${file}: ${names.join(", ")}`);
  assert.deepEqual(
    offenders,
    [],
    "Read the request's course instead: pageCourseData() in a page, useDisplay()/useScenes() in a client component, routeCourse() in a route. " +
      "If the file really serves the default course only, add it to ALLOWED with the reason.",
  );
});

test("every allowlist entry is still needed", () => {
  const stale = Object.keys(ALLOWED).filter((file) => !importers.has(file));
  assert.deepEqual(stale, [], "these no longer import a default-course constant: remove them from ALLOWED");
});
