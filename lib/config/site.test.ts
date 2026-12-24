import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { CONTACT_EMAIL, OPERATOR_ORG, SITE_HOST, SITE_ORIGINS, SITE_URL, mainAddressFor, resolveSiteUrl, trustedSiteOrigins } from "./site.ts";
import { getDictionary } from "../i18n/index.ts";
import { siteUrl as buildSiteUrl } from "../../next.config.mjs";
import { LOCALES } from "../i18n/locales.ts";

/**
 * The address a legal notice publishes has to be one that receives mail.
 *
 * WHAT THIS EXISTS FOR. `CONTACT_EMAIL` was `heidi@fleetcrown.orangecat.ch`
 * for months. `fleetcrown.orangecat.ch` is the fleet's verified SENDER domain
 * and has no MX record at all — `dig MX fleetcrown.orangecat.ch` returns
 * nothing — so every message sent to it bounced. It was published on the
 * legal notice, the privacy page, the contribute page and the data room: the
 * four pages whose entire purpose is being reachable.
 *
 * Nothing failed. No test went red, no page 404'd, no log filled up. A
 * send-only domain looks exactly like a working one from inside the
 * repository, which is why this check is about the DOMAIN rather than about
 * the string being non-empty.
 *
 * WHY AN ALLOW-LIST RATHER THAN A DNS LOOKUP. A test that resolves MX records
 * fails on a plane, in CI without egress, and whenever the resolver is slow —
 * and a flaky test about contact details is a test somebody deletes. The
 * allow-list encodes the fact that was checked by hand, with the command to
 * re-check it in the comment. Adding a domain here is then a deliberate act
 * that requires running `dig` first.
 */

/**
 * Domains verified to accept mail, and how that was verified.
 *
 *   orangecat.ch   `dig +short MX orangecat.ch` → 5 mta-gw.infomaniak.ch.
 *                  Checked 2026-09-24.
 *
 * Deliberately NOT here: every `*.orangecat.ch` subdomain. The fleet's
 * sending domains live under subdomains and none of them has an MX record.
 * That is the whole bug this file is about.
 */
const RECEIVES_MAIL = ["orangecat.ch"];

describe("the site's own identity", () => {
  test("the contact address is on a domain that accepts mail", () => {
    const domain = CONTACT_EMAIL.split("@")[1];
    assert.ok(domain, `${CONTACT_EMAIL} has no domain`);
    assert.ok(
      RECEIVES_MAIL.includes(domain),
      `${CONTACT_EMAIL} is on "${domain}", which is not known to accept mail. ` +
        `Run \`dig +short MX ${domain}\` — if it answers, add it to RECEIVES_MAIL with the date.`,
    );
  });

  test("no page writes an address out instead of importing the constant", () => {
    /**
     * The duplication that hid the bug. `organisations/page.tsx` and
     * `roles.ts` each had `cato@orangecat.ch` written in by hand, so the site
     * published TWO different contact addresses and `site.ts` was authoritative
     * for neither. The irony was that the `MailLink` component next to one of
     * them carries a comment about why a second copy is dangerous.
     */
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        if (entry === "node_modules" || entry === ".next") continue;
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(ts|tsx)$/.test(entry) && !entry.endsWith(".test.ts")) files.push(path);
      }
    };
    walk("app");
    walk("lib");

    for (const path of files) {
      // The brand file is where it is written down; `site.ts` passes it on
      // (and its doc comment tells the story of the old address).
      if (path.endsWith(join("lib", "config", "brand.ts")) || path.endsWith(join("lib", "config", "site.ts"))) continue;
      const text = readFileSync(path, "utf8");

      for (const [index, line] of text.split("\n").entries()) {
        // A doc comment may discuss the old address; only real code counts.
        const code = line.split("//")[0];
        if (!/@[a-z0-9.-]*orangecat\.ch/.test(code)) continue;
        assert.fail(
          `${path}:${index + 1} writes an address instead of importing CONTACT_EMAIL\n  ${line.trim()}`,
        );
      }
    }
  });

  test("the origin has no trailing slash, because everything concatenates onto it", () => {
    assert.ok(SITE_URL.startsWith("https://"), "the canonical origin should be https");
    assert.ok(!SITE_URL.endsWith("/"), `${SITE_URL} would produce a double slash in every built URL`);
  });

  test("the address comes from SITE_URL, then AUTH_URL, then NEXT_PUBLIC_SITE_URL, else the current host", () => {
    assert.equal(resolveSiteUrl({}), "https://heidi.orangecat.ch");
    assert.equal(resolveSiteUrl({ AUTH_URL: "https://heidi.orangecat.ch", NEXT_PUBLIC_APP_URL: "https://x.example" }), "https://heidi.orangecat.ch");
    assert.equal(resolveSiteUrl({ AUTH_URL: "https://fragheidi.ch/", NEXT_PUBLIC_SITE_URL: "https://b.example" }), "https://fragheidi.ch");
    assert.equal(resolveSiteUrl({ SITE_URL: "https://fragheidi.ch", AUTH_URL: "https://heidi.orangecat.ch" }), "https://fragheidi.ch");
    assert.equal(resolveSiteUrl({ SITE_URL: "  ", AUTH_URL: "", NEXT_PUBLIC_SITE_URL: "https://c.example///" }), "https://c.example");
  });

  test("a value that is not an https origin never becomes the address", () => {
    for (const bad of ["http://fragheidi.ch", "fragheidi.ch", "https://fragheidi.ch/de", "javascript:alert(1)"]) {
      assert.equal(resolveSiteUrl({ SITE_URL: bad }), "https://heidi.orangecat.ch", bad);
    }
  });

  // The account-lifecycle check (fleet shared-auth-journey) runs the built site
  // on http://localhost:3000. Falling back to the production host there made
  // sign-in refuse the test's own requests (403 on registration) from #457
  // until 2026-12-14 — unseen while that check did not run.
  test("a loopback address on plain http is kept, so a local or CI server trusts itself", () => {
    assert.equal(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000" }), "http://localhost:3000");
    assert.equal(resolveSiteUrl({ SITE_URL: "http://127.0.0.1:3000/" }), "http://127.0.0.1:3000");
    assert.equal(resolveSiteUrl({ SITE_URL: "http://localhost.evil.example" }), "https://heidi.orangecat.ch");
  });

  // next.config.mjs keeps a copy (it cannot import TypeScript) and inlines its
  // answer into the build. Fixing only this one left the built site pinned to
  // production, so the account check stayed 403.
  test("the build's copy of the rule gives the same address for every input", () => {
    const inputs: Record<string, string | undefined>[] = [
      {},
      { SITE_URL: "https://fragheidi.ch/" },
      { AUTH_URL: "https://heidi.orangecat.ch", NEXT_PUBLIC_SITE_URL: "https://b.example" },
      { SITE_URL: "  ", NEXT_PUBLIC_SITE_URL: "https://c.example///" },
      { NEXT_PUBLIC_SITE_URL: "http://localhost:3000" },
      { SITE_URL: "http://127.0.0.1:3000/" },
      { SITE_URL: "http://localhost.evil.example" },
      { SITE_URL: "http://fragheidi.ch" },
      { SITE_URL: "https://fragheidi.ch/de" },
      { SITE_URL: "javascript:alert(1)" },
    ];
    for (const values of inputs) {
      assert.equal(buildSiteUrl(values), resolveSiteUrl(values), JSON.stringify(values));
    }
  });

  test("both hosts are known, and the host is the one in SITE_URL", () => {
    assert.deepEqual([...SITE_ORIGINS], ["https://heidi.orangecat.ch", "https://fragheidi.ch"]);
    assert.equal(SITE_HOST, new URL(SITE_URL).host);
  });

  test("extra trusted origins must be https", () => {
    assert.deepEqual(trustedSiteOrigins(undefined), [...SITE_ORIGINS]);
    assert.deepEqual(trustedSiteOrigins("https://a.example, http://b.example,nonsense,https://fragheidi.ch/"), [...SITE_ORIGINS, "https://a.example"]);
  });

  test("the operator is the Heidi project under bitbaum, in every language, and never a person or an address", () => {
    // The owner's decision: no private name and no postal address on the
    // legal notice, and none invented. Every language names the project and
    // the organisation, and none promises an address that is not coming.
    for (const locale of LOCALES) {
      const t = getDictionary(locale).impressum;
      assert.ok(t.operator.includes("Heidi"), `${locale}: the operator line does not name Heidi`);
      assert.ok(t.operator.includes(OPERATOR_ORG), `${locale}: the operator line does not name ${OPERATOR_ORG}`);
      assert.ok(t.statusNote.includes(OPERATOR_ORG), `${locale}: the legal form does not say whose project this is`);
    }
  });
});

describe("one host serves pages", () => {
  const OLD = "https://heidi.orangecat.ch";
  const NEW = "https://fragheidi.ch";

  test("a page on the other known host goes to the same page on the main one", () => {
    assert.equal(
      mainAddressFor("fragheidi.ch", "/de/sign-in?next=%2Fde%2Fportal", OLD),
      "https://heidi.orangecat.ch/de/sign-in?next=%2Fde%2Fportal",
    );
  });

  test("the direction turns when the site address moves", () => {
    assert.equal(mainAddressFor("heidi.orangecat.ch", "/de", NEW), "https://fragheidi.ch/de");
    assert.equal(mainAddressFor("fragheidi.ch", "/de", NEW), null);
  });

  test("the main host, an unknown host and no host stay where they are", () => {
    assert.equal(mainAddressFor("heidi.orangecat.ch", "/de", OLD), null);
    assert.equal(mainAddressFor("HEIDI.orangecat.ch", "/de", OLD), null);
    assert.equal(mainAddressFor("localhost:3000", "/de", OLD), null);
    assert.equal(mainAddressFor("evil.example", "/de", OLD), null);
    assert.equal(mainAddressFor(null, "/de", OLD), null);
  });

  test("a path cannot name another host", () => {
    assert.equal(mainAddressFor("fragheidi.ch", "//evil.example/x", OLD), "https://heidi.orangecat.ch/evil.example/x");
  });
});
