/**
 * Report, block, unblock, show again, and «delete conversation», as a signed-in
 * person does them, at a phone's and a desk's width.
 *
 * WHY. Three defects lived on the site while every unit test passed (QA,
 * 26 Dec 2026): after a report without a block there was no way to block once
 * the page was reloaded; the person's row stayed in the list after the
 * confirmation said they were gone; and a deleted conversation with no line in
 * it came back on the next load. All three are only visible on a page that is
 * clicked and then reloaded.
 *
 * It creates two accounts per width and deletes them at the end, which takes
 * their conversations, blocks and reports with them (`account/erase.ts`).
 * Local by default; another BASE needs ACCOUNTS=1, said on purpose, because
 * for a minute the two are real profiles there. Their address check then goes
 * to the mail service's own test inbox, never to an address that bounces.
 *
 *   SITE_URL=http://localhost:3000 HEIDI_EXCHANGE_ENABLED=1 pnpm run dev   # another terminal, with DATABASE_URL and BETTER_AUTH_SECRET
 *   node scripts/audit/exchange-safety.mjs
 *   SHOTS=/some/dir node scripts/audit/exchange-safety.mjs
 */
import { randomBytes } from "node:crypto";
import { chromium } from "playwright";

const BASE = (process.env.BASE ?? "http://localhost:3000").replace(/\/$/, "");
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE);
if (!LOCAL && process.env.ACCOUNTS !== "1") {
  console.error(`exchange-safety.mjs makes accounts: set ACCOUNTS=1 to run it against ${BASE}.`);
  process.exit(2);
}
/** What counts as «at once»: far below the list's own 15-second poll. */
const AT_ONCE = 3_000;
const LIST = `${BASE}/de/stammtisch/exchange`;
const NOTE = "QA TEST, delete me";
const stamp = Date.now().toString(36);
const browser = await chromium.launch();
let failed = false;

/** One new account with an exchange profile. In `people` from its first moment, so it is deleted whatever fails after. */
async function person(people, name, viewport, reads, speaks, learns) {
  const context = await browser.newContext({ viewport, locale: "de-CH" });
  const password = randomBytes(18).toString("base64url");
  const api = async (method, path, body) => {
    const response = await context.request.fetch(`${BASE}${path}`, { method, headers: { "content-type": "application/json", origin: BASE }, data: body === undefined ? undefined : JSON.stringify(body), timeout: 60_000 });
    return { status: response.status(), json: await response.json().catch(() => null) };
  };
  const must = async (...ask) => {
    const got = await api(...ask);
    if (got.status !== 200) throw new Error(`${ask[0]} ${ask[1]}: ${got.status} ${JSON.stringify(got.json)}`);
    return got.json;
  };
  const me = { name, context, api, must, publicId: "", starts: "", erase: () => api("POST", "/api/auth/delete-user", { password }) };
  people.push(me);
  await must("POST", "/api/auth/sign-up/email", { email: LOCAL ? `qa-${name.toLowerCase()}@example.com` : `delivered+${name.toLowerCase()}@resend.dev`, password, name });
  // What the untouched form starts with, on the site in the language they read.
  const form = await context.newPage();
  await form.goto(`${BASE}/${reads}/stammtisch/exchange`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await form.locator("[data-lang-chosen]").nth(1).waitFor({ timeout: 60_000 });
  me.starts = await form.locator("[data-lang-chosen]").evaluateAll((all) => all.map((e) => e.dataset.langChosen).join(" > "));
  if (process.env.SHOTS) await form.screenshot({ path: `${process.env.SHOTS}/form-${reads}-${viewport.width}.png`, fullPage: true });
  await form.close();
  const { profile } = await must("POST", "/api/stammtisch/exchange/profile", { born: "1990-04-01", adult: true, handle: name, avatar: "🦉", speaks: [{ lang: speaks, level: "native" }], learns: [{ lang: learns, level: 2 }] });
  me.publicId = profile.publicId;
  return me;
}

async function walk(width, height) {
  const say = (step, ok, detail = "") => {
    if (!ok) failed = true;
    console.log(`${ok ? "PASS" : "FAIL"} ${String(width).padEnd(5)} ${step}${detail ? ` :: ${detail}` : ""}`);
  };
  const people = [];
  try {
    const me = await person(people, `QaMe${width}${stamp}`, { width, height }, "en", "en", "gsw-zh");
    const other = await person(people, `QaOther${width}${stamp}`, { width, height }, "de", "gsw-zh", "en");
    say("a new profile speaks the site's language and learns Zürich German", me.starts === "en > gsw-zh" && other.starts === "de > gsw-zh", `${me.starts}, ${other.starts}`);
    const { id } = await me.must("POST", "/api/stammtisch/exchange/conversations", { to: other.publicId });
    const page = await me.context.newPage();
    page.setDefaultNavigationTimeout(60_000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const row = page.locator("[data-exchange-messenger]").getByText(other.name, { exact: true });
    const load = async (url = LIST) => {
      await page.goto(url, { waitUntil: "domcontentloaded" });
      await page.locator("[data-exchange-list-header], [data-exchange-composer-header]").first().waitFor({ state: "attached", timeout: 60_000 });
    };
    /** Whether the other person is (or is no longer) in the list, within the time given. A row says the name more than once. */
    const listed = async (wanted, within = 20_000) => {
      const until = Date.now() + within;
      while (Date.now() < until) {
        if ((await row.count()) > 0 === wanted) return true;
        await page.waitForTimeout(50);
      }
      return false;
    };
    const reloaded = async () => {
      const answered = page.waitForResponse((r) => r.url().endsWith("/exchange/conversations") && r.ok(), { timeout: 60_000 });
      await Promise.all([answered, load()]);
      await page.waitForTimeout(500);
    };
    const shot = async (name) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${name}-${width}.png` });
    const sheet = async () => {
      await page.locator("[data-exchange-profile-open]").click();
      await page.locator("[data-exchange-me]").waitFor();
    };
    const off = page.locator("[data-exchange-off]");

    // «Gespräch löschen» while nobody has written.
    await reloaded();
    say("an empty conversation is listed", await listed(true));
    await row.first().click();
    await page.locator("[data-exchange-report-open]").waitFor();
    await page.getByRole("button", { name: "Mehr", exact: true }).last().click();
    const patched = page.waitForResponse((r) => r.request().method() === "PATCH" && (r.request().postData() ?? "").includes("clear"), { timeout: 20_000 });
    patched.catch(() => undefined); // awaited below; a step before it may fail first
    await page.getByRole("button", { name: "Gespräch löschen", exact: true }).click();
    // The kit asks once more, with the same word on the button.
    await page.getByText("Für dich löschen?").waitFor();
    await page.getByRole("button", { name: "Gespräch löschen", exact: true }).last().click();
    say("«Gespräch löschen» is taken", (await patched).ok());
    await reloaded();
    say("deleted while empty: gone after a reload", (await row.count()) === 0);
    await reloaded();
    say("and after another", (await row.count()) === 0);

    const wrote = await other.api("POST", `/api/stammtisch/exchange/conversations/${id}`, { text: "Hoi, wie gaht s?" });
    if (wrote.json?.status !== "sent") throw new Error(`the other person's line was not taken: ${wrote.status} ${JSON.stringify(wrote.json)}`);
    await reloaded();
    say("the other person writes: it is back", await listed(true));

    // A report that does not block.
    await row.first().click();
    await page.locator("[data-exchange-report-open]").click();
    await page.locator("[data-exchange-report] input[type=radio]").last().check();
    await page.locator("[data-exchange-report] textarea, [data-exchange-report] input[type=text]").first().fill(NOTE);
    await page.locator("[data-exchange-report-send]").click();
    await page.locator("[data-exchange-block-reported]").waitFor();
    say("reported: the row goes at once", await listed(false, AT_ONCE));
    await shot("reported");
    await reloaded();
    await sheet();
    say("after a reload the reported person has one action, «Wieder anzeigen»", (await off.getByRole("button").allInnerTexts()).join() === "Wieder anzeigen");
    say("and the list says the report stays", (await off.getByText("Deine Meldung bleibt beim Team").count()) === 1);
    await shot("off-reported");
    await me.must("POST", "/api/stammtisch/exchange/report", { profile: other.publicId, block: true });
    await reloaded();
    await sheet();
    await off.getByRole("button", { name: `Blockierung aufheben: ${other.name}` }).waitFor();
    await reloaded();
    say("the block holds for the other person", !(await other.must("GET", "/api/stammtisch/exchange/conversations")).conversations.some((c) => c.id === id));
    await sheet();
    await shot("off-blocked");
    const wide = await page.evaluate(() => [...document.querySelectorAll("[data-exchange-me] *")].some((e) => e.getBoundingClientRect().right > innerWidth + 1));
    say("the sheet fits the screen", !wide);
    await off.getByRole("button", { name: `Blockierung aufheben: ${other.name}` }).click();
    await off.getByRole("button", { name: `Wieder anzeigen: ${other.name}` }).waitFor();
    say("unblocked: the other person has the conversation again", (await other.must("GET", "/api/stammtisch/exchange/conversations")).conversations.some((c) => c.id === id));
    await off.getByRole("button", { name: `Wieder anzeigen: ${other.name}` }).click();
    await off.waitFor({ state: "detached" });
    say("shown again: the row is back at once", await listed(true, AT_ONCE));
    await page.keyboard.press("Escape");
    for (const [who, whom] of [[me, other], [other, me]]) {
      const { partners } = await who.must("GET", "/api/stammtisch/exchange");
      say(`${who.name} has the other among the partners`, partners.some((p) => p.publicId === whom.publicId));
      const line = await who.api("POST", `/api/stammtisch/exchange/conversations/${id}`, { text: "Hoi zäme" });
      say(`${who.name} can write`, line.json?.status === "sent", line.json?.status === "sent" ? "" : `${line.status} ${JSON.stringify(line.json)}`);
    }

    // A block alone, from the other side, and back.
    const theirs = await other.context.newPage();
    theirs.setDefaultNavigationTimeout(60_000);
    theirs.on("pageerror", (e) => errors.push(e.message));
    const mine = theirs.locator("[data-exchange-messenger]").getByText(me.name, { exact: true });
    await theirs.goto(`${LIST}/${id}`, { waitUntil: "domcontentloaded" });
    await theirs.locator("[data-exchange-report-open]").click({ timeout: 60_000 });
    await theirs.locator("[data-exchange-report]").getByRole("button", { name: "Nur blockieren", exact: true }).click();
    await theirs.locator("[data-exchange-report]").waitFor({ state: "detached" });
    await mine.first().waitFor({ state: "detached", timeout: AT_ONCE }).then(() => say("blocked: the row goes at once", true), () => say("blocked: the row goes at once", false));
    await theirs.locator("[data-exchange-profile-open]").click();
    await theirs.getByRole("button", { name: `Blockierung aufheben: ${me.name}` }).click();
    await theirs.locator("[data-exchange-off]").waitFor({ state: "detached" });
    await mine.first().waitFor({ state: "attached", timeout: AT_ONCE }).then(() => say("unblocked: the row is back at once", true), () => say("unblocked: the row is back at once", false));
    say("no errors in the page", errors.length === 0, errors.join(" | ").slice(0, 300));
  } catch (error) {
    say("the walk", false, String(error?.message ?? error).slice(0, 600));
  } finally {
    for (const p of people) {
      const gone = await p.erase().catch((error) => ({ status: 0, json: String(error?.message).slice(0, 200) }));
      say(`${p.name} is deleted again`, gone.status === 200, gone.status === 200 ? "" : `${gone.status} ${JSON.stringify(gone.json)}`);
    }
  }
}

await Promise.all([walk(390, 844), walk(1280, 800)]);
await browser.close();
process.exit(failed ? 1 : 0);
