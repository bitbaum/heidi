import { test } from "node:test";
import assert from "node:assert/strict";
import { newKinds, ownerAddresses, renderErrorAlert } from "./error-alert.ts";

const now = new Date("2026-12-16T10:19:00Z");
const kind = (firstSeen: string, message = "boom") => ({ route: "/api/chat", name: "TypeError", message, count: 3, firstSeen, lastSeen: now.toISOString() });

test("only kinds first seen in the last hour are news; an old kind that recurs is not", () => {
  const got = newKinds([kind("2026-12-16T09:30:00Z", "new"), kind("2026-12-10T09:30:00Z", "old"), kind("2026-12-16T09:18:00Z", "just outside")], now);
  assert.deepEqual(got.map((k) => k.message), ["new"]);
});

test("owner addresses: the listed ones that can receive mail", () => {
  assert.deepEqual(ownerAddresses({ OWNER_EMAILS: " a@b.ch, nope, x@orangecat.invalid ,c@d.org" }), ["a@b.ch", "c@d.org"]);
  assert.deepEqual(ownerAddresses({}), []);
});

test("the mail lists each kind and escapes what the sink kept", () => {
  const mail = renderErrorAlert([kind("2026-12-16T09:30:00Z", "<url> failed <n>")], "https://fragheidi.ch");
  assert.equal(mail.subject, "Heidi: 1 new kind of error");
  assert.ok(mail.text.includes("/api/chat · TypeError · <url> failed <n> (3×)"));
  assert.ok(mail.html.includes("&lt;url&gt;") && !mail.html.includes("<url>"));
  assert.ok(mail.text.includes("https://fragheidi.ch/en/manage/health"));
});
