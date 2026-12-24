import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
const [B, OUT] = [process.argv[2], process.argv[3]];
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
for (const [mode, vp] of [["phone", { width: 390, height: 844 }], ["web", { width: 1366, height: 800 }]]) for (const scheme of ["dark", "light"]) {
  const x = await b.newContext({ viewport: vp, isMobile: mode === "phone", hasTouch: mode === "phone", colorScheme: scheme, permissions: ["microphone"] });
  await x.addCookies([{ name: "heidi-course", value: "en", url: B }]);
  const p = await x.newPage();
  const shot = async (n) => { await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/${mode}-${scheme}-${n}.png` }); };
  for (const [n, u] of [["home", "/de"], ["speaking", "/de/speaking"], ["situations", "/de/situations"], ["languages", "/de/languages"], ["employers", "/de/organisations/employers"], ["practice", "/de/practice"], ["chat", "/de/chat"]]) { await p.goto(B + u, { waitUntil: "load" }); await shot(n); }
  await p.goto(B + "/de/practice"); await p.evaluate(() => document.querySelector("[data-practice-rooms]")?.scrollIntoView()); await shot("rooms");
  await p.goto(B + "/de/speaking"); await p.waitForTimeout(800);
  const rec = p.locator('button:has-text("Aufnehmen")').first(); await rec.click().catch((e) => console.log(String(e).slice(0, 200))); await p.waitForTimeout(2500); await shot("recording");
  await p.locator('button:has-text("Fertig")').first().click().catch(() => {}); await p.waitForTimeout(2500); await shot("taken");
  await x.close();
}
await b.close();
