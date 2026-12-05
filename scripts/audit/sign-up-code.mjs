/**
 * Do Sign in and Create account both show the code field after «Email me a link»?
 *
 * WHY. 0806475 shipped the field and live it never appeared; #472 then made
 * «Email me a link instead» on Create account throw (`'[object Promise]' is not
 * a valid HTTP method`) and send nothing. Plain-object tests and a script that
 * clicked the wrong button (`form button[type=button]` is the password-reveal
 * control) let both through. Only a real page against the real client finds
 * that. No mail is sent: the link request is answered in the page by route
 * interception.
 *
 *   pnpm run dev                                     # in another terminal
 *   BASE=http://localhost:3000 node scripts/audit/sign-up-code.mjs
 *   node scripts/audit/sign-up-code.mjs              # https://fragheidi.ch
 */
import { chromium } from "playwright";

const BASE = (process.env.BASE ?? "https://fragheidi.ch").replace(/\/$/, "");
const LOCALE = process.env.LOCALE ?? "en";

const browser = await chromium.launch();
let failed = false;

for (const screen of ["sign-in", "sign-up"]) {
  const page = await browser.newPage();
  const problems = [];
  const consoleErrors = [];
  page.on("pageerror", (e) => consoleErrors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && consoleErrors.push(`console: ${m.text()}`));
  let posts = 0;
  await page.route("**/api/auth/sign-in/magic-link", async (route) => {
    if (route.request().method() === "POST") posts += 1;
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ status: true, code: true }) });
  });
  let notice = "";
  let field = 0;
  let submit = 0;
  try {
    await page.goto(`${BASE}/${LOCALE}/${screen}`, { waitUntil: "networkidle" });
    await page.locator("#acct-email").fill("audit@example.invalid");
    await page.getByRole("button", { name: /email me a (sign-in )?link/i }).click();
    await page.waitForSelector("[role=status]", { timeout: 10_000 });
    await page.waitForSelector("#acct-sign-in-code", { timeout: 10_000 });
    field = await page.locator("#acct-sign-in-code").count();
    submit = await page.locator("#acct-sign-in-code").locator("xpath=ancestor::form//button[@type='submit']").count();
    notice = (await page.locator("[role=status]").first().innerText()).replace(/\s+/g, " ").slice(0, 80);
  } catch (e) {
    problems.push(`flow: ${String(e.message).split("\n")[0]}`);
  }
  if (posts !== 1) problems.push(`magic-link POSTs: ${posts}`);
  if (field !== 1) problems.push(`code field: ${field}`);
  if (submit !== 1) problems.push(`submit buttons: ${submit}`);
  if (!notice) problems.push("no [role=status] notice");
  if (consoleErrors.length) problems.push(`errors: ${consoleErrors.join(" | ").slice(0, 300)}`);
  console.log(`${problems.length ? "FAIL" : "PASS"} ${BASE}/${LOCALE}/${screen}: post=${posts} code_field=${field} submit=${submit} notice="${notice}"${problems.length ? ` :: ${problems.join("; ")}` : ""}`);
  if (problems.length) failed = true;
  await page.close();
}

await browser.close();
process.exit(failed ? 1 : 0);
