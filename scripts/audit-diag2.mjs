import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage();
page.on("console", m => console.log("CONSOLE", m.type(), m.text().slice(0,300)));
page.on("pageerror", e => console.log("PAGEERROR", String(e).slice(0,400)));
page.on("response", r => { if (/auth/.test(r.url())) console.log("RESP", r.status(), r.url()); });
await page.route("**/api/auth/**", async (route) => {
  const url = route.request().url();
  console.log("ROUTE", route.request().method(), url);
  if (url.includes("magic-link")) {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ status: true, code: true }) });
  } else await route.continue();
});
await page.goto("https://fragheidi.ch/en/sign-up", { waitUntil: "networkidle" });
await page.locator("#acct-email").fill("audit@example.invalid");
await page.getByRole("button", { name: /email me a link/i }).click();
await page.waitForTimeout(5000);
console.log("still on", page.url());
console.log("code field", await page.locator("#acct-sign-in-code").count());
await browser.close();
