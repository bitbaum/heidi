/**
 * Does Create account show the code field after «send me a link»?
 *
 * WHY. 0806475 shipped the field and its tests, and live it never appeared:
 * the tests used plain objects for the auth client, the real one is a chain of
 * proxies over functions, and the wrapper that listens for `{ code: true }`
 * ignored it. Only a real page against the real client finds that. No mail is
 * sent: the link request is answered in the page by route interception.
 *
 *   pnpm run dev                                     # in another terminal
 *   node scripts/audit/sign-up-code.mjs
 *   BASE=https://fragheidi.ch node scripts/audit/sign-up-code.mjs
 */
import { chromium } from "playwright";

const BASE = (process.env.BASE ?? "http://localhost:3000").replace(/\/$/, "");
const LOCALE = process.env.LOCALE ?? "en";

const browser = await chromium.launch();
const page = await browser.newPage();
let intercepted = 0;
await page.route("**/api/auth/sign-in/magic-link", async (route) => {
  intercepted += 1;
  await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ status: true, code: true }) });
});
await page.goto(`${BASE}/${LOCALE}/sign-up`, { waitUntil: "networkidle" });
await page.locator("#acct-email").fill("audit@example.invalid");
// The link button is the quiet one under «Create account»; it is the only other button of the form.
await page.locator("form button[type=button]").first().click();
await page.waitForSelector("[role=status]", { timeout: 10_000 });
const field = await page.locator("#acct-sign-in-code").count();
const submit = await page.locator("#acct-sign-in-code").locator("xpath=ancestor::form//button[@type='submit']").count();
const notice = (await page.locator("[role=status]").first().innerText()).slice(0, 120);
await browser.close();

const ok = intercepted === 1 && field === 1 && submit === 1;
console.log(JSON.stringify({ base: BASE, locale: LOCALE, link_request_intercepted: intercepted, code_field: field, submit_button: submit, notice }, null, 1));
console.log(ok ? "PASS: the sign-up waiting state shows the code field" : "FAIL: no code field after the send");
process.exit(ok ? 0 : 1);
