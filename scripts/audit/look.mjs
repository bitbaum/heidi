import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
const B = process.env.SITE_URL ?? "http://127.0.0.1:3000", out = process.env.OUT ?? "chrome-ledger";
mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const english = /\b(the|you|is|are|my|have|please|what|your|would|with)\b/i;
const jobs = [["de-ch", "fr"], ["de-ch", "it"], ["de-ch", "ru"], ["en", "fr"], ["en", "it"], ["gsw-zh", "ru"]];
await Promise.all(jobs.map(async ([course, loc]) => {
  const x = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: loc === "gsw" ? "light" : "dark" });
  await x.addCookies([{ name: "heidi-course", value: course, url: B }]);
  const p = await x.newPage(); const err = []; p.on("pageerror", (e) => err.push(e.message.slice(0, 120)));
  p.on("console", (m) => m.type() === "error" && console.log("CONSOLE", course, loc, m.text().slice(0, 300)));
  p.on("requestfailed", (q) => console.log("FAILED", course, loc, q.url().slice(-70), q.failure()?.errorText));
  p.on("response", async (q) => { if (!q.url().includes("/_next/")) return; const body = await q.text().catch(() => ""); if (q.status() >= 400 || body.includes("was darf es sein")) console.log("CHUNK", course, loc, p.url().slice(-40), q.status(), q.url().slice(-40), body.length); });
  const shot = (n) => p.screenshot({ path: `${out}/${course}-${loc}-${n}.png` });
  for (const [n, u] of [["bakery", "situations/bakery"], ["run", "situations/bakery/run"], ["session", "practice/session"], ["scene", "practice/session?scene=repair"], ["words", "vocabulary"], ["test", "situations/pharmacy/lesson?step=test"], ["run2", "situations/pharmacy/run"], ["check", "check/employers"]]) {
    const r = await p.goto(`${B}/${loc}/${u}`, { waitUntil: "load" }).catch((e) => ({ status: () => String(e).slice(0, 80) }));
    await p.waitForTimeout(n === "run" ? 250 : 1200);
    await shot(n);
    const seen = [];
    if (["run2", "check", "run", "session", "scene", "test"].includes(n)) {
      for (let i = 0; i < 14; i++) {
        seen.push((await p.locator("main, body").first().innerText()).replace(/\s*\n+\s*/g, " | ").slice(0, 420));
        const go = p.locator("main button:visible:not([disabled]), [role=dialog] button:visible:not([disabled])");
        const names = await go.allInnerTexts();
        let at = names.findIndex((t) => /^(weiter|next|continue|wiiter|los|start|prüfen|check|ich weiss|zeig|show|lösung|verstanden|stimmt|right)/i.test(t.trim()));
        if (at < 0) at = names.length > 2 ? 2 : names.length - 1;
        if (at < 0) break;
        await go.nth(at).click({ timeout: 2000 }).catch(() => {});
        await p.waitForTimeout(450);
        if (i === 3) await shot(n + "-4");
      }
    } else seen.push((await p.locator("main").innerText()).replace(/\s*\n+\s*/g, " | ").slice(0, 900));
    console.log("STATE", n, await p.evaluate(() => [document.documentElement.lang, document.documentElement.dataset.heidiCourse, JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([k]) => /bridge|profile/i.test(k)))).slice(0, 300)]));
    const left = loc === "en" ? [] : seen.flatMap((s) => s.split(" | ")).filter((s) => english.test(s));
    console.log(`## ${course} ${loc} ${n} ${r.status()} gate=${await p.locator("[data-meaning-gate]").count()} english=${JSON.stringify([...new Set(left)].slice(0, 8))}`);
    for (const s of seen.slice(0, 8)) console.log("   ", s);
  }
  console.log("errors", course, loc, err);
  await x.close();
}));
await b.close();
