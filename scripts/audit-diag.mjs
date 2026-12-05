import { chromium } from "playwright";
const BASE = "https://fragheidi.ch";
const browser = await chromium.launch();
const page = await browser.newPage();
const reqs = [];
page.on("request", r => { if (/auth|sign|magic/i.test(r.url())) reqs.push(r.method()+" "+r.url()); });
await page.route("**/api/auth/**", async (route) => {
  const url = route.request().url();
  reqs.push("INTERCEPT "+route.request().method()+" "+url);
  if (url.includes("magic-link")) {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ status: true, code: true }) });
  } else {
    await route.continue();
  }
});
await page.goto(BASE+"/en/sign-up", { waitUntil: "networkidle" });
await page.locator("#acct-email").fill("audit@example.invalid");
const link = page.getByRole("button", { name: /email me a link/i });
console.log("link button count", await link.count());
await link.click();
await page.waitForTimeout(4000);
console.log("REQS", reqs);
console.log("role=status", await page.locator("[role=status]").count(), "text=", (await page.locator("[role=status]").allInnerTexts()).join(" | ").slice(0,200));
console.log("#acct-sign-in-code", await page.locator("#acct-sign-in-code").count());
const submit = await page.locator("#acct-sign-in-code").locator("xpath=ancestor::form//button[@type='submit']").count();
console.log("code-form submit", submit);
console.log("BODY", (await page.locator("body").innerText()).slice(0,1800));
await page.screenshot({ path: "/tmp/signup-after-link.png", fullPage: true });
await browser.close();
const ok = reqs.some(r => r.includes("magic-link")) && (await 1) && true;
console.log(ok ? "clicked the real link button" : "no magic-link request");
