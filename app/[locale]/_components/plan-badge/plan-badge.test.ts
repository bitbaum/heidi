import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const read = (name: string) => readFileSync(fileURLToPath(new URL(name, import.meta.url)), "utf8");
const SOURCE = read("./plan-badge.tsx");

/**
 * Rendered for real, the way `sign-up-code.test.ts` does it: this repo has no
 * DOM library, so TypeScript turns the file into a module and it is loaded
 * from a data URL. That also proves the point of the file: it loads with
 * nothing of Heidi's around it.
 */
async function load(): Promise<{ PlanBadge: (props: Record<string, unknown>) => unknown }> {
  const out = ts.transpileModule(SOURCE, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const pointed = out.replace(/from "([^"./][^"]*)"/g, (_m, spec: string) => `from "${import.meta.resolve(spec)}"`);
  return import(`data:text/javascript;base64,${Buffer.from(pointed).toString("base64")}`);
}

const render = async (props: Record<string, unknown>) => {
  const { PlanBadge } = await load();
  return renderToStaticMarkup(createElement(PlanBadge as never, { upgradeLabel: "Upgrade", ...props }));
};

describe("the component can leave Heidi", () => {
  test("imports nothing of the app's", () => {
    const imports = [...SOURCE.matchAll(/^\s*import[^;]*from\s+"([^"]+)"/gm)].map((m) => m[1]);
    for (const spec of imports) {
      assert.ok(!spec!.startsWith("@/") && !spec!.startsWith("."), `plan-badge.tsx imports ${spec}`);
    }
  });
});

describe("guests see nothing new", () => {
  test("the badge is built only after the signed-out return", () => {
    const control = read("../shell/account-control.tsx");
    const signedOut = control.indexOf("if (!session?.actorId) return <SignInCorner");
    assert.ok(signedOut > 0);
    assert.ok(control.indexOf("planFactsOf(") > signedOut);
    assert.ok(control.indexOf("<PlanBadgeLive") > signedOut);
    assert.doesNotMatch(control.slice(control.indexOf("function SignInCorner")), /PlanBadge/);
  });
  test("the account page redirects a guest before reading a plan", () => {
    const page = read("../../account/page.tsx");
    assert.ok(page.indexOf("redirect(signInPath") < page.indexOf("planFactsOf("));
  });
});

describe("PlanBadge renders", () => {
  test("the plan name and Upgrade to its href", async () => {
    const html = await render({ planName: "Free", status: "free", upgradeHref: "/en/plans", caption: "Your plan" });
    assert.match(html, /data-plan-badge="free"/);
    assert.match(html, />Free</);
    assert.match(html, />Your plan</);
    assert.match(html, /<a href="\/en\/plans"[^>]*data-plan-upgrade=""[^>]*>Upgrade<\/a>/);
    assert.equal((html.match(/<a /g) ?? []).length, 1, "one control");
  });

  test("on the highest plan: no Upgrade, and no href at all", async () => {
    const html = await render({ planName: "Heidi Max", status: "active", upgradeHref: null });
    assert.match(html, />Heidi Max</);
    assert.doesNotMatch(html, /data-plan-upgrade/);
    assert.doesNotMatch(html, /href=/);
    assert.doesNotMatch(html, /Upgrade/);
  });

  test("a pass with its end, and expires-soon", async () => {
    const html = await render({ planName: "Heidi Pass", status: "expires-soon", upgradeHref: "/de/plans", detail: "bis 9. Dezember 2026" });
    assert.match(html, /data-plan-badge="expires-soon"/);
    assert.match(html, /data-plan-detail=""[^>]*>bis 9\. Dezember 2026</);
  });

  test("org and own key", async () => {
    assert.match(await render({ planName: "Organisation", status: "org", upgradeHref: "/en/plans" }), /data-plan-badge="org"[\s\S]*>Organisation</);
    assert.match(await render({ planName: "Free · own key", status: "own-key", upgradeHref: "/en/plans" }), /data-plan-badge="own-key"/);
  });

  test("no detail, no caption: nothing empty rendered", async () => {
    const html = await render({ planName: "Free", status: "free", upgradeHref: "/en/plans" });
    assert.doesNotMatch(html, /data-plan-detail/);
    assert.doesNotMatch(html, /tracking-caps/);
  });

  test("fits a phone: the row wraps and the name may shrink", () => {
    assert.match(SOURCE, /flex min-w-0 flex-wrap/);
    assert.match(SOURCE, /max-w-full/);
  });
});
