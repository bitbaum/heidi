import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { exchangeEnabled } from "./enabled.ts";

test("the exchange is off unless HEIDI_EXCHANGE_ENABLED is 1 or true: unset, empty and anything else fail closed", () => {
  for (const value of [undefined, "", " ", "0", "false", "off", "no", "yes", "on", "enabled", "2", "truthy", "1 1"]) {
    assert.equal(exchangeEnabled(value === undefined ? {} : { HEIDI_EXCHANGE_ENABLED: value }), false, String(value));
  }
  for (const value of ["1", "true", "TRUE", " true "]) assert.equal(exchangeEnabled({ HEIDI_EXCHANGE_ENABLED: value }), true, value);
  // The tutors' switch does not turn the exchange on.
  assert.equal(exchangeEnabled({ HEIDI_TUTORS_ENABLED: "1" }), false);
});

test("every exchange route, and the writing route, asks the switch before anything else; every exchange page asks it too", () => {
  const root = new URL("../../../", import.meta.url);
  const read = (file: string) => readFileSync(new URL(file, root), "utf8");
  const routes = [
    "app/api/stammtisch/assist/route.ts",
    ...readdirSync(new URL("app/api/stammtisch/exchange/", root), { recursive: true })
      .map(String)
      .filter((f) => f.endsWith("route.ts"))
      .map((f) => `app/api/stammtisch/exchange/${f}`),
  ];
  assert.ok(routes.length >= 10, routes.join(", "));
  for (const file of routes) {
    const handlers = read(file).split(/\nexport async function (?=GET|POST|PATCH|DELETE|PUT)/).slice(1);
    assert.ok(handlers.length > 0, file);
    for (const handler of handlers) {
      const body = handler.slice(handler.indexOf("{\n") + 2);
      const first = body.trimStart().split("\n").slice(0, 2).join("\n");
      assert.match(first, /^const off = await (exchangeGate|tutorsGate|callsGate)\(\);\n\s*if \(off\) return off;/, `${file}: ${handler.slice(0, 12)} must ask the switch first`);
    }
  }
  // The tutors' door is shut by either switch.
  assert.match(read("lib/domain/exchange/tutors.ts"), /\(value === "1" \|\| value === "true"\) && exchangeEnabled\(env\)/);
  // And so is the calls' door (PRD T05): its own switch, and the exchange's.
  assert.match(read("lib/domain/exchange/call.ts"), /\(value === "1" \|\| value === "true"\) && exchangeEnabled\(env\)/);

  for (const page of ["app/[locale]/stammtisch/exchange/page.tsx", "app/[locale]/stammtisch/exchange/[id]/page.tsx"]) {
    assert.match(read(page), /if \(!exchangeEnabled\(\).*\) notFound\(\);/, page);
  }
  assert.match(read("app/[locale]/stammtisch/tutors/page.tsx"), /if \(!tutorsEnabled\(\).*\) notFound\(\);/);
  // The way in from the Stammtisch, and the writing buttons at its tables, are shown only while it is on.
  assert.match(read("app/[locale]/stammtisch/page.tsx"), /exchange=\{exchangeEnabled\(\)\}/);
  assert.match(read("app/[locale]/_components/stammtisch/lobby.tsx"), /\{exchange && \(\s*<Link href=\{href\(locale, "stammtisch\/exchange"\)\}/);
  assert.match(read("app/[locale]/stammtisch/[id]/page.tsx"), /assist=\{exchangeEnabled\(\)\}/);
  assert.match(read("app/[locale]/_components/stammtisch/table.tsx"), /\{assist && <AssistButtons /);
});

test("reading the exchange is limited, far above what an open conversation asks", async () => {
  const { exchangeRead } = await import("../limits.ts");
  const root = new URL("../../../", import.meta.url);
  // What one open tab asks: the open conversation and the list, each on its own beat (`exchange/messenger-transport.ts`).
  const { OPEN_EVERY_MS, LIST_EVERY_MS } = await import("../../exchange/messenger-transport.ts");
  const perWindow = exchangeRead.rule.windowMs / OPEN_EVERY_MS + exchangeRead.rule.windowMs / LIST_EVERY_MS;
  assert.ok(exchangeRead.rule.limit >= perWindow * 10, `ten tabs polling at once stay under it (${exchangeRead.rule.limit} vs ${perWindow} a tab)`);
  assert.ok(exchangeRead.rule.limit <= 600);
  for (const file of ["app/api/stammtisch/exchange/route.ts", "app/api/stammtisch/exchange/conversations/route.ts", "app/api/stammtisch/exchange/conversations/[id]/route.ts", "app/api/stammtisch/exchange/tutors/route.ts"]) {
    const source = readFileSync(new URL(file, root), "utf8");
    assert.match(source, /who\(request, exchangeRead, "exchange-read"\)/, file);
    assert.doesNotMatch(source, /who\(request, null/, file);
  }
});
