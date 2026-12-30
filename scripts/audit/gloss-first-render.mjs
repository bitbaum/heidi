// A learner must see the meaning before the browser's glossary chunk arrives.
// The target sentence is French; its explanation must be Russian on /ru.
import { chromium } from "playwright";

const base = process.env.BASE ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
try {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, locale: "ru" });
  await context.addCookies([{ name: "heidi-course", value: "fr-ch", url: base }]);
  const page = await context.newPage();
  const response = await page.goto(`${base}/ru/situations/bakery/lines`, { waitUntil: "domcontentloaded" });
  if (!response?.ok()) throw new Error(`Bakery reference returned HTTP ${response?.status() ?? "no response"}`);
  const main = await page.locator("main").innerText();
  if (!main.includes("Здравствуйте, что я могу вам предложить?")) throw new Error("Russian explanation is not visible on first render");
  if (main.includes("Hello, what can I get you?")) throw new Error("English explanation leaked into the Russian reference page");
  console.log("Russian bakery explanations are visible on first render.");
} finally {
  await browser.close();
}
