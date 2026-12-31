// The back office, signed in, on a phone.
//
// No other browser check here can open `/manage`: it needs an account with a
// role, and the layout audits visit as a stranger. So every fault on it was
// found by a person. This runs inside the shared account journey
// (`scripts/audit/account.mjs`), which has a synthetic person signed in on a
// built site with a database of its own, and gives them a role there.
//
//   AS AN ADMIN   every screen in every language of the back office: it
//                 answers, no script error, nothing wider than the screen;
//                 and an invitation is written in the invited person's language
//   AS A HELPER   the whole way through «Spread the word» with nobody's help:
//                 choose a place, do the first step, get the next, a ready
//                 post, the sheet to print; and what a helper may not open
//                 stays shut
//
// A picture of every Russian screen goes to the run's evidence, and every
// line on one that is not in Russian is listed.
import assert from "node:assert/strict";
import { mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";
import { findUnmatched } from "./controls.mjs";

const LOCALES = ["ru", "en", "de"];
const PICTURES = join(process.env.AUTH_TEST_ARTIFACTS ?? "auth-journey-artifacts", "manage");

/** Every screen that opens without knowing which row: the folders are the list, so a new one is walked by itself. */
function screens(dir, at) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return e.name.startsWith("[") || e.name === "join" || e.name === "sheet" ? [] : screens(join(dir, e.name), `${at}/${e.name}`);
    return e.name === "page.tsx" ? [at] : [];
  });
}

/** What is on the page in Latin letters, said by an element that claims to be Russian. Runs in the page. */
function notRussian() {
  const found = new Set();
  const walker = document.createTreeWalker(document.querySelector("main") ?? document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.textContent.replace(/\s+/g, " ").trim();
    const el = walker.currentNode.parentElement;
    if (!el?.checkVisibility() || el.closest("script, style, code, pre")) continue;
    if (!(el.closest("[lang]")?.getAttribute("lang") ?? "").startsWith("ru")) continue;
    if (!/\p{Script=Cyrillic}/u.test(text) && (text.match(/\p{Script=Latin}{3,}/gu) ?? []).length >= 2) found.add(text.slice(0, 140));
  }
  return [...found];
}

export async function run({ page: signedIn, base, userId: me }) {
  assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname), "the back office check runs only against a local test app");
  mkdirSync(PICTURES, { recursive: true });
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  const page = await signedIn.context().newPage();
  await page.setViewportSize({ width: 390, height: 844 });
  let errors = [];
  page.on("pageerror", (e) => errors.push(e.message.split("\n")[0].slice(0, 200)));
  const become = (role) => db.query(`update users set role = $1 where id = $2`, [role, me]);
  const shot = (name) => page.screenshot({ path: join(PICTURES, `${name}.png`), fullPage: true });
  const problems = [];

  /** Opens a screen and says what a person would notice. */
  async function look(path, name) {
    errors = [];
    const answer = await page.goto(`${base}${path}`, { waitUntil: "load" });
    if (!answer?.ok()) problems.push(`${path}: HTTP ${answer?.status() ?? "none"}`);
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => undefined);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 1) problems.push(`${path}: ${wide}px wider than the screen`);
    for (const e of errors) problems.push(`${path}: script error: ${e}`);
    for (const f of await page.evaluate(findUnmatched)) console.log(`  controls ${path}: ${f.kind} ${f.text}`);
    if (path.startsWith("/ru/")) {
      for (const line of await page.evaluate(notRussian)) console.log(`  not Russian ${path}: ${line}`);
      if (name) await shot(name);
    }
  }

  try {
    await become("admin");
    const all = [...screens("app/[locale]/manage", "manage"), ...screens("app/[locale]/owner", "owner")];
    for (const locale of LOCALES) for (const at of all) await look(`/${locale}/${at}`, at.replaceAll("/", "-"));

    // An admin who reads German invites somebody who reads Russian.
    await page.goto(`${base}/de/manage/people`);
    await page.locator("[data-people-in] input[value=ru]").check();
    await page.locator("[data-people-form] button[type=submit]").click();
    await page.locator("[data-people-invite]").waitFor();
    const link = (await page.content()).match(/\/ru\/manage\/join\?t=[\w%.-]+/)?.[0];
    assert.ok(link, "the invitation does not open in the language that was chosen");
    const stranger = await signedIn.context().browser().newContext({ viewport: { width: 390, height: 844 } });
    try {
      const view = await stranger.newPage();
      await view.goto(`${base}${link}`);
      await view.locator("[data-join=signed-out]").waitFor();
      assert.equal(await view.locator("[data-join-languages] a").count(), LOCALES.length - 1, "the invitation offers no other language");
      await view.screenshot({ path: join(PICTURES, "invitation.png"), fullPage: true });
    } finally {
      await stranger.close();
    }

    // A helper, from the front page of the back office to the second step, alone.
    await become("staff");
    await page.goto(`${base}/ru/manage`);
    await page.locator("[data-manage-promote=where] a").click();
    await page.locator("form[data-promote=where] button[value=us]").click();
    await page.locator("[data-promote=try]").waitFor();
    await shot("promote-1");
    await page.waitForLoadState("networkidle");
    await page.locator("#promote-note").fill("Кнопку было трудно найти.");
    await page.locator("[data-promote-done]").click();
    await page.locator("[data-promote-saved]").waitFor();
    assert.equal(await page.locator("[data-promote]").getAttribute("data-promote"), "friends", "the next step did not follow");
    assert.match(await page.locator("[data-promote-log]").innerText(), /Кнопку было трудно найти/);
    await shot("promote-2");
    await look("/ru/manage/promote?step=group", "promote-group");
    assert.notEqual(await page.locator("[data-promote-post]").getAttribute("data-promote-post"), "none", "no ready post");
    await look("/ru/manage/promote?step=visit", "promote-visit");
    await look("/ru/manage/promote/sheet?place=us", "promote-sheet");
    await page.locator("[data-poster] svg").waitFor();
    await look("/ru/manage", "helper-overview");
    await look("/ru/manage/growth", "helper-growth");
    for (const shut of ["money", "people", "orgs"]) {
      await page.goto(`${base}/ru/manage/${shut}`);
      assert.equal(await page.locator(`[data-manage=${shut}]`).count(), 0, `a helper may open ${shut}`);
    }
  } finally {
    // The journey goes on with this person, who may be deleted at its end.
    await become("customer");
    await db.query(`delete from growth_events`);
    await db.end();
    await page.close();
  }
  assert.deepEqual(problems, [], "the back office on a phone");
  console.log(`PASS back office at 390px: every screen in ${LOCALES.join(", ")}, an invitation in Russian, and a helper's first steps`);
}
