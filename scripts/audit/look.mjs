import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const [B, OUT] = [process.argv[2], process.argv[3]];
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const fake = (lang) => {
  const said = (window.__said = []);
  const voice = { lang, name: `Test ${lang}`, localService: true, default: true, voiceURI: "test" };
  const synth = { getVoices: () => [voice], speaking: false, pending: false, paused: false, cancel() {}, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}, speak(u) { said.push(`${u.voice?.lang}: ${u.text}`); setTimeout(() => { u.onstart?.({}); setTimeout(() => u.onend?.({}), 50); }, 10); } };
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
};
const stamp = Date.now();
for (const [course, lang, sector] of [["en", "en-GB", "employers"], ["fr-ch", "fr-CH", "care"], ["de-ch", "de-CH", "schools"], ["none", "xx", "employers"]]) {
  const x = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: "dark", baseURL: B });
  await x.addCookies([{ name: "heidi-course", value: course === "none" ? "en" : course, url: B }]);
  await x.addInitScript(fake, lang);
  const p = await x.newPage();
  p.on("pageerror", (e) => console.log(course, "PAGEERROR", String(e).slice(0, 200)));
  const up = await x.request.post(B + "/api/auth/sign-up/email", { headers: { origin: B }, data: { email: `look-${course}-${stamp}@example.com`, password: `audit ${stamp} grüezi`, name: "Look" } });
  console.log(course, "sign-up", up.status());
  await p.goto(`${B}/de/check/${sector}`, { waitUntil: "load" }); await p.waitForTimeout(1500);
  const box = p.locator("[data-listen]"); console.log(course, "listening section", await box.count(), (await box.innerText().catch(() => "")).replace(/\n+/g, " | "));
  await box.scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${OUT}/${course}-start.png` });
  const start = p.locator("[data-listen-start]"); if (!(await start.count()) || (await start.isDisabled())) { console.log(course, "start not possible"); await x.close(); continue; }
  await start.click(); await p.locator("[data-listen-run]").waitFor();
  for (let i = 0; await p.locator("[data-listen-run]").count(); i++) {
    await p.locator("[data-listen-play]").click(); await p.waitForTimeout(150);
    const o = await p.locator("[data-listen-option]").allInnerTexts(); console.log(course, i, JSON.stringify(await p.evaluate(() => window.__said.at(-1))), JSON.stringify(o));
    if (i === 0) await p.screenshot({ path: `${OUT}/${course}-question.png` });
    await p.locator("[data-listen-option]").first().click(); await p.waitForTimeout(400); if (i > 12) break;
  }
  await p.waitForTimeout(800); await p.locator("[data-listen-done]").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${OUT}/${course}-done.png` });
  await x.close();
}
for (const scheme of ["dark", "light"]) { const x = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, colorScheme: scheme }); const p = await x.newPage(); await p.goto(B + "/de/organisations"); await p.waitForTimeout(1000); await p.screenshot({ path: `${OUT}/orgs-${scheme}.png`, fullPage: true }); console.log("orgs height", await p.evaluate(() => document.documentElement.scrollHeight), "wide", await p.evaluate(() => document.documentElement.scrollWidth)); await x.close(); }
await b.close();
