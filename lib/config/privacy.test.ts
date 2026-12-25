import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { freeChain } from "@bitbaum/ai-kit";
import { BROUGHT_KEY_VENDORS, FLOWS, MODEL_VENDORS, NOT_DONE, VENDOR_PLACES } from "./privacy.ts";
import { BYOK_PROVIDERS } from "../domain/model/providers.ts";
import { declaredKeys, STORAGE_KEY_PATTERN } from "../browser/stores.ts";
import { COURSE_STORES } from "../course/stored.ts";

/**
 * A privacy page is only worth having if it is true, and it is the page most
 * likely to stop being true without anyone noticing.
 *
 * The settings page already proved it: it told readers their conversation
 * "disappears when you close the tab" — it is in `localStorage` and survives —
 * and that nothing of it is on our servers, which is false once they sign in.
 * Nobody wrote that in bad faith; it was true when it was written.
 *
 * These are the claims that can rot, tied to the code that would rot them.
 */

const ROOT = fileURLToPath(new URL("../../", import.meta.url));

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name === ".next" || e.name === ".git") return [];
    const full = join(dir, e.name);
    if (e.isDirectory()) return sources(full);
    return /\.tsx?$/.test(e.name) ? [full] : [];
  });
}

describe("the claims that must stay true", () => {
  test("there is still no analytics, advertising or tracking", () => {
    /**
     * The page says this in so many words. It is unusual enough to be worth
     * saying, and cheap enough for a reader to check — so it has to be kept,
     * not just asserted once.
     *
     * A source scan, because the honest question is whether any such script
     * exists ANYWHERE in what ships, not whether one module imports one.
     */
    const files = [...sources(join(ROOT, "app")), ...sources(join(ROOT, "lib"))].filter(
      (f) => !f.endsWith(".test.ts") && !f.endsWith(".test.tsx"),
    );

    const TRACKERS =
      /\b(gtag|googletagmanager|google-analytics|plausible\.io|posthog|mixpanel|segment\.com|matomo|fathom|hotjar|fbq|clarity\.ms)\b/i;

    const offenders = files.filter((f) => TRACKERS.test(readFileSync(f, "utf8")));
    assert.deepEqual(
      offenders.map((f) => f.slice(ROOT.length)),
      [],
      "the privacy page claims there is no analytics — something here disagrees",
    );
    assert.ok(NOT_DONE.includes("analytics"));
  });

  test("every flow points at something a reader could verify", () => {
    for (const flow of FLOWS) {
      assert.ok(flow.where.trim().length > 0, `${flow.id} does not say where it lives`);
      // A flow that stays on the device cannot have recipients; one that
      // leaves without naming any is the shape of an undisclosed transfer.
      if (!flow.leavesDevice) {
        assert.deepEqual(flow.recipients, [], `${flow.id} never leaves the device but names recipients`);
      }
    }
  });

  test("the browser-storage flows name keys the code actually uses", () => {
    /**
     * The page prints the storage key so a reader can open their own dev tools
     * and check. A key that has been renamed makes that invitation a dead end.
     */
    const code = [...sources(join(ROOT, "app")), ...sources(join(ROOT, "lib"))]
      .map((f) => readFileSync(f, "utf8"))
      .join("\n");

    for (const flow of FLOWS) {
      const key = flow.where.match(STORAGE_KEY_PATTERN)?.[0];
      if (!key) continue;
      assert.ok(code.includes(`"${key}"`), `the page names ${key}, which no longer appears in the code`);
    }
  });

  test("every key the code stores under is on the privacy page", () => {
    /**
     * The other direction, and the one that had failed: `heidi.voice.v1` was
     * written by the chat's voice settings for months with no row on the
     * page, so the page omitted it and "delete everything on this device"
     * (which walks the flows) left it behind.
     *
     * Every `"heidi.…"` string in the code is therefore one of three things:
     * a key a flow declares, the older name of one (read once, to migrate),
     * or a name listed here that is not browser storage at all.
     */
    const NOT_STORAGE: Record<string, string> = {
      "heidi.orangecat.ch": "the site's host name",
      "heidi.db": "a process-wide symbol for the database pool",
      "heidi.spend.sink": "a process-wide symbol: the franc meter listens to model calls once per process",
      "heidi.guest.sink": "a process-wide symbol: the guest count listens to model calls once per process",
      "heidi.usage.sink": "a process-wide symbol: the AI usage record listens to model calls once per process",
      "heidi.model-stats": "a process-wide symbol for the per-model counters on /models",
      "heidi.link-cooldown": "a process-wide symbol for which models just said busy",
      "heidi.link-health": "a process-wide symbol for how fast each model answered lately and which ones sit out",
      "heidi.link-caps": "a process-wide symbol for how many output tokens each model accepts",
      "heidi.free-pool": "a process-wide symbol for whether the day's free model requests are used up",
      "heidi.pay-settings": "a process-wide symbol for the cached payment settings (prices, keys) of «Zahlungen»",
      "heidi.mail.sender": "a process-wide symbol for the mail sender",
      "heidi.investors": "a cookie, declared with the investor page's gate",
      "heidi.memory-log": "a process-wide symbol for the in-process memory gauge log",
      "heidi.native-memory": "a process-wide symbol for the process resident-memory readout",
    };
    const declared = new Set(declaredKeys().map((d) => d.key));
    const legacy = new Set(
      Object.values(COURSE_STORES).flatMap((s: { key: string; legacy?: string }) => (s.legacy ? [s.legacy] : [])),
    );
    const undeclared = new Set<string>();
    for (const file of [...sources(join(ROOT, "app")), ...sources(join(ROOT, "lib"))]) {
      if (file.endsWith(".test.ts")) continue;
      for (const m of readFileSync(file, "utf8").matchAll(/"(heidi\.[a-z0-9.-]+)"/g)) {
        const key = m[1];
        if (!declared.has(key) && !legacy.has(key) && !(key in NOT_STORAGE)) undeclared.add(key);
      }
    }
    assert.deepEqual([...undeclared], [], `stored in the browser and not on the privacy page: ${[...undeclared].join(", ")}`);
  });

  test("every device flow names a key, and no two flows name the same one", () => {
    const device = FLOWS.filter((f) => f.place === "device" && f.where.startsWith("localStorage"));
    for (const flow of device) assert.match(flow.where, STORAGE_KEY_PATTERN, `${flow.id} says localStorage and names no key`);
    const keys = declaredKeys().map((d) => d.key);
    assert.deepEqual(keys.filter((k, i) => keys.indexOf(k) !== i), [], "two flows declare the same key");
  });

  test("the brought-key vendors are the allowlist, not a second copy of it", () => {
    // Naming a vendor the allowlist does not contain would promise a choice
    // that the request-forgery guard in `providers.ts` refuses to honour.
    assert.deepEqual([...BROUGHT_KEY_VENDORS].sort(), BYOK_PROVIDERS.map((p) => p.label).sort());
    assert.ok(BROUGHT_KEY_VENDORS.length >= 3);
  });

  test("no row names the same company twice", () => {
    // «Groq · Google · OpenRouter · Groq» was live on the captions row.
    for (const flow of FLOWS) {
      assert.equal(new Set(flow.recipients).size, flow.recipients.length, `${flow.id} lists a recipient twice`);
    }
  });

  test("every company that answers messages has a country and the page it was read on", () => {
    for (const vendor of MODEL_VENDORS) {
      const place = VENDOR_PLACES[vendor];
      assert.ok(place, `${vendor} has no place`);
      assert.match(place.country, /^[A-Z]{2}( · [A-Z]{2})*$/, `${vendor}: country is not an ISO code`);
      assert.ok(place.source.startsWith("https://"), `${vendor}: no source`);
    }
  });

  test("the free chain's vendors are all disclosed", () => {
    /**
     * Pinned rather than derived at runtime, because `freeChain` reads env to
     * decide which links are USABLE and the page must name everyone who could
     * receive a message on any deployment — not just whoever has a key today.
     * If ai-kit's declared chain grows, this fails and the page gets updated,
     * which is the entire point. Google left with ai-kit 1.26: its API is
     * billed, so it is no link of a chain called free.
     */
    assert.deepEqual([...MODEL_VENDORS], ["Groq", "OpenRouter"]);
    assert.deepEqual(freeChain("HEIDI").map((link) => link.id), ["groq", "openrouter"]);
  });
});
