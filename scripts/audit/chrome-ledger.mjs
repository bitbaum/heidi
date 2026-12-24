/**
 * The header and footer, photographed and measured: the evidence for a
 * parity ledger when the chrome changes (`.github/workflows/chrome-ledger.yml`).
 *
 *   node scripts/audit/chrome-ledger.mjs <base> <out-dir>
 *
 * Four pages (the home page, a dialect area's page with its area header, the
 * same page in French, the French home page), six widths, light and dark,
 * the phone menu and a section panel and the language list open, the footer,
 * and the skip link. Every screenshot has a measured counterpart in
 * `<out-dir>/result.json`: heights, what the bar holds in which order, what
 * is marked current, what the menus hold, where Tab goes, whether Escape and
 * Back close things, the footer's columns, and the chrome's data hooks.
 *
 * It reads both the old hand-built header and @bitbaum/sitekit's, so the same
 * script measures the live site before a change and the built one after it.
 */
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = (process.argv[2] ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const OUT = process.argv[3] ?? "chrome-ledger";
const PAGES = { home: "/de", area: "/de/dialect/baerndueuetsch", fr: "/fr/dialect/baerndueuetsch", frhome: "/fr" };
const WIDTHS = [360, 390, 768, 1024, 1280, 1440];
mkdirSync(OUT, { recursive: true });

// Old header, then sitekit's.
const SEL = {
  menuButton: 'button[aria-controls="site-menu"], .sk-grouped-menu--narrow > summary',
  sheet: "#site-menu, .sk-grouped-menu--narrow[open] .sk-grouped-panel",
  trigger: 'button[aria-controls="mega-menu"], .sk-panel > summary',
  panel: "#mega-menu, .sk-panel[open] .sk-panel-sheet",
  scrim: '.bg-scrim\\/30, .sk-panel-scrim',
  lang: 'header button[aria-haspopup="true"], .sk-locale-switch > summary',
};

const result = {};
const browser = await chromium.launch();

const visibleFirst = async (page, selector) => {
  for (const el of await page.locator(selector).all()) if (await el.isVisible()) return el;
  return null;
};

async function headerFacts(page) {
  return page.evaluate(() => {
    const h = document.querySelector("body > header, header.sk-masthead, header");
    const cs = getComputedStyle(h);
    const vis = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
    };
    const controls = [...h.querySelectorAll("a, button, summary")]
      .filter(vis)
      .filter((el) => !el.closest("#site-menu, #mega-menu, .sk-grouped-panel, .sk-panel-sheet, .sk-locale-list"))
      .map((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return {
          tag: el.tagName,
          text: (el.innerText || "").trim().replace(/\s+/g, " ").slice(0, 40),
          aria: el.getAttribute("aria-label"),
          cur: el.getAttribute("aria-current"),
          exp: el.getAttribute("aria-expanded"),
          x: Math.round(r.left),
          w: Math.round(r.width),
          h: Math.round(r.height),
          color: s.color,
          weight: s.fontWeight,
          size: s.fontSize,
          border: s.borderTopWidth !== "0px" && s.borderTopColor !== "rgba(0, 0, 0, 0)" ? `${s.borderTopWidth} ${s.borderTopColor}` : "",
          deco: s.textDecorationLine,
          decoColor: s.textDecorationColor,
          offset: s.textUnderlineOffset,
          data: [...el.attributes].filter((a) => a.name.startsWith("data-")).map((a) => a.name).join(","),
        };
      });
    const mark = h.querySelector("a svg");
    return {
      height: h.getBoundingClientRect().height,
      position: cs.position,
      z: cs.zIndex,
      bg: cs.backgroundColor,
      backdrop: cs.backdropFilter,
      border: cs.borderBottom,
      scrollW: document.documentElement.scrollWidth,
      innerW: innerWidth,
      brandMark: mark ? mark.getBoundingClientRect().width : null,
      collapsed: h.hasAttribute("data-sk-collapsed"),
      controls,
    };
  });
}

async function footerFacts(page) {
  return page.evaluate(() => {
    const f = document.querySelector("footer");
    if (!f) return null;
    const headings = [...f.querySelectorAll("h2")].map((hd) => {
      const r = hd.getBoundingClientRect();
      const s = getComputedStyle(hd);
      const box = hd.parentElement;
      return {
        heading: hd.innerText.trim(),
        x: Math.round(r.left),
        y: Math.round(r.top + scrollY),
        style: `${s.fontFamily.slice(0, 14)} ${s.fontSize} ${s.fontWeight} ${s.textTransform} ${s.letterSpacing} ${s.color}`,
        links: [...box.querySelectorAll("a, button")].map((a) => (a.innerText || "").trim()),
      };
    });
    const a = f.querySelector("h2 ~ a, h2 + ul a");
    const as = a && getComputedStyle(a);
    const ar = a && a.getBoundingClientRect();
    const rows = [...f.querySelectorAll("nav, [role=navigation]")].map((n) => ({
      label: n.getAttribute("aria-label") || n.getAttribute("aria-labelledby"),
      links: [...n.querySelectorAll("a, button")].map((x) => (x.innerText || "").trim()).filter(Boolean).length,
    }));
    const r = f.getBoundingClientRect();
    return {
      bg: getComputedStyle(f).backgroundColor,
      border: getComputedStyle(f).borderTop,
      paddingTop: getComputedStyle(f).paddingTop,
      height: Math.round(r.height),
      headings,
      rows,
      link: a && `${as.fontSize} ${as.color} h=${Math.round(ar.height)}`,
      text: f.innerText.replace(/\n+/g, " | ").slice(-260),
      hooks: [...f.querySelectorAll("[data-footer-welcome]")].map((e) => e.textContent.trim()),
    };
  });
}

for (const scheme of ["light", "dark"]) {
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 860 }, colorScheme: scheme, locale: "de-CH" });
    const page = await ctx.newPage();
    for (const [name, path] of Object.entries(PAGES)) {
      if (scheme === "dark" && name !== "home") continue;
      if (name === "frhome" && w !== 390 && w !== 1280) continue;
      const key = `${scheme}-${w}-${name}`;
      await page.goto(BASE + path, { waitUntil: "networkidle" });
      await page.waitForTimeout(400);
      const r = (result[key] = { header: await headerFacts(page) });
      await page.screenshot({ path: `${OUT}/${key}-header.png`, clip: { x: 0, y: 0, width: w, height: name === "area" ? 700 : 160 } });

      await page.evaluate(() => scrollTo(0, 1500));
      await page.waitForTimeout(200);
      r.scrolledTop = await page.evaluate(() => document.querySelector("header").getBoundingClientRect().top);
      await page.evaluate(() => scrollTo(0, 0));

      const menuButton = await visibleFirst(page, SEL.menuButton);
      if (menuButton) {
        await menuButton.click();
        await page.waitForTimeout(350);
        r.menu = await page.evaluate((sel) => {
          const m = document.querySelector(sel.sheet);
          if (!m) return { open: false };
          const rr = m.getBoundingClientRect();
          const btn = document.querySelector(sel.menuButton.split(", ").find((s) => document.querySelector(s)));
          return {
            open: true,
            rect: [rr.top, rr.bottom, rr.width].map(Math.round),
            overflow: `${getComputedStyle(document.documentElement).overflow}/${getComputedStyle(document.body).overflow}`,
            inert: document.querySelectorAll("[inert]").length,
            buttonName: btn ? (btn.getAttribute("aria-label") || btn.innerText).trim().replace(/\s+/g, " ") : null,
            rows: [...m.querySelectorAll("h2, a, summary, button")]
              .filter((e) => e.getBoundingClientRect().height > 0)
              .map((e) => `${e.tagName}${e.getAttribute("aria-current") ? "*" : ""}:${(e.innerText || "").trim().replace(/\s+/g, " ").slice(0, 50)}`),
            hooks: [...m.querySelectorAll("[data-menu-account], [data-menu-about], [data-menu-orgs], [data-menu-course]")].map((e) =>
              [...e.attributes].filter((a) => a.name.startsWith("data-menu")).map((a) => a.name).join(),
            ),
          };
        }, SEL);
        if (scheme === "light" && name !== "frhome") await page.screenshot({ path: `${OUT}/${key}-menu-open.png` });
        // Where Tab goes while the menu is open: does it stay in the header?
        const escapes = [];
        for (let i = 0; i < 40; i++) {
          await page.keyboard.press("Tab");
          if (!(await page.evaluate(() => Boolean(document.activeElement?.closest("header"))))) escapes.push(i);
        }
        r.menu.tabEscapes = escapes.length;
        await menuButton.focus();
        await page.keyboard.press("Escape");
        await page.waitForTimeout(200);
        r.menu.afterEscape = await page.evaluate((sel) => ({
          open: Boolean(document.querySelector(sel.sheet)),
          focusOnButton: document.activeElement?.matches(sel.menuButton) ?? false,
        }), SEL);
        await menuButton.click();
        await page.waitForTimeout(250);
        const before = page.url();
        await page.goBack({ waitUntil: "commit" }).catch(() => {});
        await page.waitForTimeout(400);
        r.menu.back = page.url() === before ? "stayed (menu closed: " + !(await page.locator(SEL.sheet).count()) + ")" : "left the page";
      }

      if (w >= 1024 && name !== "frhome" && scheme === "light") {
        await page.goto(BASE + path, { waitUntil: "networkidle" });
        await page.waitForTimeout(300);
        const trigger = await visibleFirst(page, SEL.trigger);
        if (trigger) {
          await trigger.click();
          await page.waitForTimeout(350);
          r.panel = await page.evaluate((sel) => {
            const m = document.querySelector(sel.panel);
            if (!m) return { open: false };
            const rr = m.getBoundingClientRect();
            const scrim = [...document.querySelectorAll(sel.scrim)].some((s) => getComputedStyle(s).display !== "none" && s.getBoundingClientRect().height > 0);
            return {
              open: true,
              rect: [rr.top, rr.height, rr.width].map(Math.round),
              cards: [...m.querySelectorAll("a")].map((a) => `${a.getAttribute("aria-current") ? "*" : ""}${(a.innerText || "").trim().replace(/\s+/g, " ").slice(0, 40)}`),
              scrim,
            };
          }, SEL);
          await page.screenshot({ path: `${OUT}/${key}-mega-open.png` });
          const triggers = page.locator(SEL.trigger);
          await triggers.nth(1).hover();
          await page.waitForTimeout(300);
          r.panel.hoverSwitches = await page.evaluate((sel) => {
            const open = document.querySelector(sel.panel);
            return open ? (open.closest("details")?.querySelector("summary")?.innerText ?? document.querySelector('button[aria-controls="mega-menu"][aria-expanded="true"]')?.innerText ?? "?").trim() : "closed";
          }, SEL);
          await page.keyboard.press("Escape");
          await page.waitForTimeout(200);
          r.panel.afterEscape = await page.evaluate((sel) => ({
            open: Boolean(document.querySelector(sel.panel)),
            focus: (document.activeElement?.innerText ?? "").trim().slice(0, 30),
          }), SEL);
          await page.mouse.move(5, 600);
          await page.waitForTimeout(300);
          await trigger.hover();
          await page.waitForTimeout(500);
          r.panel.hoverOpensCold = Boolean(await page.locator(SEL.panel).count());
          await page.mouse.move(5, 600);
          await page.keyboard.press("Escape");
          await trigger.focus();
          await page.keyboard.press("ArrowRight");
          r.panel.arrowRightTo = await page.evaluate(() => (document.activeElement?.innerText ?? "").trim().slice(0, 30));
        }
        const navLink = page.locator('header nav a:not([aria-current]):visible, .sk-panels > a:not([aria-current]):visible').first();
        if (await navLink.count()) {
          const c0 = await navLink.evaluate((e) => getComputedStyle(e).color);
          await navLink.hover();
          await page.waitForTimeout(250);
          r.navHover = `${c0} -> ${await navLink.evaluate((e) => `${getComputedStyle(e).color} ${getComputedStyle(e).textDecorationLine} bg ${getComputedStyle(e).backgroundColor}`)}`;
        }
        const lang = await visibleFirst(page, SEL.lang);
        if (lang) {
          await page.mouse.move(5, 600);
          await lang.click();
          await page.waitForTimeout(300);
          r.lang = await page.evaluate(() => {
            const list = document.querySelector(".sk-locale-switch[open] .sk-locale-list") ??
              document.getElementById(document.querySelector('header button[aria-haspopup="true"]')?.getAttribute("aria-controls") ?? "");
            if (!list) return { open: false };
            const rr = list.getBoundingClientRect();
            return {
              open: true,
              rect: [rr.left, rr.width].map(Math.round),
              text: list.innerText.replace(/\n+/g, " | ").slice(0, 400),
              links: [...list.querySelectorAll("a")].map((a) => `${a.getAttribute("hreflang")} ${a.getAttribute("href")}${a.getAttribute("aria-current") ? "*" : ""}`),
            };
          });
          await page.screenshot({ path: `${OUT}/${key}-lang-open.png`, clip: { x: 0, y: 0, width: w, height: 600 } });
          await page.keyboard.press("Escape");
        }
        await page.goto(BASE + path, { waitUntil: "networkidle" });
        const order = [];
        for (let i = 0; i < 14; i++) {
          await page.keyboard.press("Tab");
          order.push(
            await page.evaluate(() => {
              const e = document.activeElement;
              const s = getComputedStyle(e);
              return `${(e.innerText || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 26)} [${s.outlineStyle} ${s.outlineWidth} off ${s.outlineOffset}]`;
            }),
          );
        }
        r.tabOrder = order;
      }

      if (name === "home") {
        await page.goto(BASE + path, { waitUntil: "networkidle" });
        r.footer = await footerFacts(page);
        // On a phone a page of the app has no footer on the screen (`lib/phone/frame.ts`).
        if ((scheme === "light" || w === 390) && (await page.locator("body > footer").isVisible())) {
          const footer = page.locator("footer");
          await footer.scrollIntoViewIfNeeded();
          await footer.screenshot({ path: `${OUT}/${key}-footer.png` });
        }
      }
    }
    await ctx.close();
  }
}

{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 860 } });
  const page = await ctx.newPage();
  await page.goto(BASE + PAGES.area, { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  result.skip = await page.evaluate(() => {
    const e = document.activeElement;
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return { text: e.innerText, href: e.getAttribute("href"), rect: [r.left, r.top, r.width, r.height].map(Math.round), bg: s.backgroundColor, color: s.color };
  });
  await page.screenshot({ path: `${OUT}/skip-link-390.png`, clip: { x: 0, y: 0, width: 390, height: 120 } });
  result.areaHeader = await page.evaluate(() => {
    const h = document.querySelector("main header");
    return h ? { text: h.innerText.replace(/\n+/g, " | ").slice(0, 160), height: Math.round(h.getBoundingClientRect().height), top: Math.round(h.getBoundingClientRect().top) } : null;
  });
  result.dataHooks = await page.evaluate(() => {
    const s = new Set();
    for (const e of document.querySelectorAll("header, header *, footer, footer *, html"))
      for (const a of e.attributes) if (/^data-(header|nav|menu|footer|fc)-/.test(a.name)) s.add(a.name);
    return [...s].sort();
  });
  await ctx.close();
}

// What each page says about itself in <head>: the brand's name reaches the
// title, the share card and the icons, so a brand change is measured here.
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  result.head = {};
  for (const path of [...Object.values(PAGES), "/de/plans", "/en"]) {
    await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
    result.head[path] = await page.evaluate(() => ({
      title: document.title,
      tags: [...document.head.querySelectorAll("meta[name], meta[property], link[rel~=icon], link[rel=apple-touch-icon], link[rel=canonical], link[rel=manifest]")]
        .map((el) =>
          el.tagName === "META"
            ? `${el.getAttribute("name") ?? el.getAttribute("property")}=${el.getAttribute("content")}`
            : `${el.getAttribute("rel")}=${el.getAttribute("href")}`,
        )
        .filter((t) => /^(description|og:|twitter:|icon|apple-touch-icon|canonical|manifest|application-name)/.test(t))
        .sort(),
    }));
  }
  await ctx.close();
}

await browser.close();
writeFileSync(`${OUT}/result.json`, JSON.stringify(result, null, 1));
console.log(`chrome ledger: ${Object.keys(result).length} entries, screenshots in ${OUT}`);
