import { test, describe, before, after, mock } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { ACTIVE_COURSE, COURSES, courseById, offered } from "./registry.ts";
import { accessCourse, courseAccess, courseOptions, multiCourse, selectableCourses } from "./choice.ts";
import { namedCourse, previewAccess, routeAccess, routeCourse } from "./route.ts";
import { PASS_MS, PREVIEW_COOKIE, passFor, passHolder } from "./preview-pass.ts";
import { COURSE_HEADER, courseOfRequest } from "../domain/progress/sync.ts";

/**
 * AN ADMIN'S PREVIEW PASS, AND WHAT IT MUST NOT OPEN FOR ANYBODY ELSE (A06).
 *
 * With `HEIDI_MULTI_COURSE` off (production), a request is in the
 * deployment's own course whatever its `heidi-course` cookie says. A valid
 * pass makes that one request multi-course with every registered course; a
 * forged, expired or altered pass is no pass. Pages and API routes decide on
 * the same rule, so the cookie alone reaches no building course anywhere.
 */
const SECRET = "a-session-secret-of-forty-characters-xx";
const ENV = { BETTER_AUTH_SECRET: SECRET };
const FRENCH = courseById("it-ch")!; // the closed course these tests use; it was French until that opened (2026-12-24)
const BUILDING = COURSES.filter((c) => !offered(c));
const now = Date.now();
const valid = passFor(SECRET, "admin-1", now)!;
const [user, expires, mac] = valid.split(".");
const NOT_PASSES: Record<string, string> = {
  forged: `${Buffer.from("intruder").toString("base64url")}.${expires}.${mac}`,
  expired: passFor(SECRET, "admin-1", now - PASS_MS - 1)!,
  tampered: `${user}.${expires}.${mac.slice(0, -1)}${mac.endsWith("A") ? "B" : "A"}`,
  "another secret": passFor("another-secret-also-forty-characters-yy", "admin-1", now)!,
  garbage: "not-a-pass",
};
const asking = (cookie?: string) => ({ headers: new Headers(cookie ? { cookie } : {}) });

describe("who may choose which course", () => {
  test("there is something to preview: building courses are registered", () => {
    assert.ok(BUILDING.length >= 2, BUILDING.map((c) => c.id).join());
    assert.equal(offered(FRENCH), false);
  });

  test("without a pass, access is exactly the switches' (off, on, on with a preview list)", () => {
    for (const env of [{}, { HEIDI_MULTI_COURSE: "0" }, { HEIDI_MULTI_COURSE: "1" }, { HEIDI_MULTI_COURSE: "1", HEIDI_COURSES_PREVIEW: "it-ch" }, { HEIDI_COURSES_PREVIEW: "rm" }] as Record<string, string>[]) {
      const access = courseAccess(false, env);
      const multi = multiCourse(env);
      assert.deepEqual(access, { multi, courses: selectableCourses(multi, COURSES, new Set((env.HEIDI_COURSES_PREVIEW ?? "").split(",").filter(Boolean))), pass: false }, JSON.stringify(env));
    }
    assert.deepEqual(courseAccess(false, { HEIDI_MULTI_COURSE: "0" }).courses, [ACTIVE_COURSE]);
  });

  test("a valid pass: a menu with every registered course, building ones marked as previews", () => {
    const access = previewAccess(valid, ENV, now);
    assert.deepEqual(access, { multi: true, courses: COURSES, pass: true });
    const options = courseOptions("en", access.multi, access.courses);
    assert.deepEqual(options.map((o) => o.id), COURSES.map((c) => c.id));
    for (const o of options) assert.equal(o.preview === true, BUILDING.some((c) => c.id === o.id), o.id);
  });

  test("a forged, expired, altered or foreign pass is no pass", () => {
    for (const [name, token] of Object.entries(NOT_PASSES)) {
      assert.equal(passHolder(SECRET, token, now), null, name);
      assert.deepEqual(previewAccess(token, ENV, now), courseAccess(false, ENV), name);
    }
    // A real pass is no pass where the server has no secret to check it with.
    assert.deepEqual(previewAccess(valid, {}, now), courseAccess(false, {}));
  });

  test("the course follows the access: the cookie chooses only among what the request may choose", () => {
    const off = courseAccess(false, { HEIDI_MULTI_COURSE: "0" });
    for (const stored of ["fr-ch", "rm", "de-ch", "it-ch", "gsw-zh", "nope", undefined]) assert.equal(accessCourse(off, stored), ACTIVE_COURSE, String(stored));
    const pass = courseAccess(true, {});
    for (const course of COURSES) assert.equal(accessCourse(pass, course.id), course);
    assert.equal(accessCourse(pass, "nope"), ACTIVE_COURSE);
    assert.equal(accessCourse(pass, undefined), ACTIVE_COURSE, "a pass alone changes no course: the learner chooses one");
  });
});

describe("API routes: the course cookie alone reaches no building course", () => {
  let saved: string | undefined;
  before(() => {
    saved = process.env.BETTER_AUTH_SECRET;
    process.env.BETTER_AUTH_SECRET = SECRET;
  });
  after(() => {
    if (saved === undefined) delete process.env.BETTER_AUTH_SECRET;
    else process.env.BETTER_AUTH_SECRET = saved;
  });

  test("routeCourse and namedCourse: only a valid pass opens a building course", () => {
    // The switch is on unless the environment says no, as in production.
    assert.equal(routeAccess(asking()).multi, multiCourse(process.env));
    for (const course of BUILDING) {
      assert.equal(routeCourse(asking(`heidi-course=${course.id}`), courseAccess(false, {})), ACTIVE_COURSE, course.id);
      assert.equal(namedCourse(asking(), course.id, courseAccess(false, {})), ACTIVE_COURSE, course.id);
      for (const [name, token] of Object.entries(NOT_PASSES)) {
        const request = asking(`${PREVIEW_COOKIE}=${token}; heidi-course=${course.id}`);
        assert.equal(routeCourse(request, previewAccess(token, ENV)), ACTIVE_COURSE, `${name} pass, ${course.id}`);
      }
      const holder = asking(`${PREVIEW_COOKIE}=${valid}; heidi-course=${course.id}`);
      assert.equal(routeCourse(holder), course, course.id);
      assert.equal(namedCourse(asking(`${PREVIEW_COOKIE}=${valid}`), course.id), course);
    }
    // A cookie that does not decode is no course, and no error.
    assert.equal(routeCourse(asking(`${PREVIEW_COOKIE}=${valid}; heidi-course=%E0`)), ACTIVE_COURSE);
  });

  test("progress sync takes a building course's records only from a pass holder", () => {
    const syncing = (cookie?: string) => new Request("https://x/api/progress", { headers: { [COURSE_HEADER]: FRENCH.id, ...(cookie ? { cookie } : {}) } });
    // What app/api/progress does (`syncedCourse`): only a course this request may choose.
    const accepted = (request: Request) => {
      const access = routeAccess(request);
      return courseOfRequest(request, access.multi, access.courses);
    };
    assert.match(readFileSync(new URL("../../app/api/progress/route.ts", import.meta.url), "utf8"), /courseOfRequest\(request, access\.multi, access\.courses\)/);
    assert.equal(accepted(syncing()), null);
    assert.equal(accepted(syncing("heidi-course=it-ch")), null);
    assert.equal(accepted(syncing(`${PREVIEW_COOKIE}=${NOT_PASSES.forged}`)), null);
    assert.equal(accepted(syncing(`${PREVIEW_COOKIE}=${valid}`)), FRENCH);
  });

  test("a real route (/api/check) answers a closed course's cookie in Zurich German, and in that course only with a pass", async () => {
    const { POST } = await import("../../app/api/check/route.ts");
    let ip = 0;
    const check = async (text: string, cookie?: string) => {
      ip += 1;
      const headers = { "content-type": "application/json", "x-forwarded-for": `198.51.100.${ip}`, ...(cookie ? { cookie } : {}) };
      const response = await POST(new Request("https://x/api/check", { method: "POST", headers, body: JSON.stringify({ text }) }));
      assert.equal(response.status, 200);
      return response.json();
    };
    const standard = "Ich habe heute keine Zeit";
    const zurich = await check(standard);
    assert.equal(zurich.ok, false, "the default course refuses Standard German");
    for (const cookie of ["heidi-course=it-ch", "heidi-course=rm", ...Object.values(NOT_PASSES).map((t) => `${PREVIEW_COOKIE}=${t}; heidi-course=it-ch`)]) {
      assert.deepEqual(await check(standard, cookie), zurich, cookie.slice(0, 60));
    }
    // An offered course answers to the cookie alone; a closed one only with a pass.
    const french = await check("Bonjour, je n'ai pas le temps", "heidi-course=fr-ch");
    assert.ok(french.reading.known.some((k: { form: string }) => k.form === "Bonjour"), JSON.stringify(french));
    assert.notDeepEqual(await check(standard, `${PREVIEW_COOKIE}=${valid}; heidi-course=it-ch`), zurich);
  });
});

describe("the switch in settings: POST /api/course/preview", () => {
  type Who = { userId: string; actorId: string; role: "admin" | "staff"; name: null; email: null } | null;
  let who: Who | "throws" = null;
  let route: typeof import("../../app/api/course/preview/route.ts");
  let saved: string | undefined;
  before(async () => {
    saved = process.env.BETTER_AUTH_SECRET;
    process.env.BETTER_AUTH_SECRET = SECRET;
    mock.module(new URL("../domain/admin/access.ts", import.meta.url).href, {
      namedExports: {
        caller: async () => {
          if (who === "throws") throw new Error("no database");
          return who;
        },
      },
    });
    route = await import("../../app/api/course/preview/route.ts");
  });
  after(() => {
    mock.reset();
    if (saved === undefined) delete process.env.BETTER_AUTH_SECRET;
    else process.env.BETTER_AUTH_SECRET = saved;
  });
  const person = (role: "admin" | "staff") => ({ userId: `${role}-id`, actorId: `${role}-actor`, role, name: null, email: null });
  const tokenOf = (response: Response) => /heidi-preview=([^;]*)/.exec(response.headers.get("set-cookie") ?? "")?.[1];

  test("an admin gets a pass for their own user, HttpOnly, for 30 days", async () => {
    who = person("admin");
    const response = await route.POST();
    assert.equal(response.status, 204);
    const line = response.headers.get("set-cookie") ?? "";
    assert.match(line, /HttpOnly/);
    assert.match(line, /SameSite=Lax/);
    assert.match(line, /Max-Age=2592000/);
    assert.equal(passHolder(SECRET, tokenOf(response), Date.now()), "admin-id");
    assert.equal(response.headers.get("cache-control"), "no-store");
    // And that pass opens a closed course on the API.
    assert.equal(routeCourse(asking(`${PREVIEW_COOKIE}=${tokenOf(response)}; heidi-course=it-ch`)), FRENCH);
  });

  test("staff, a learner signed out, or a failing role check: 404 and no cookie", async () => {
    for (const w of [person("staff"), null, "throws"] as const) {
      who = w;
      const response = await route.POST();
      assert.equal(response.status, 404, JSON.stringify(w));
      assert.equal(response.headers.get("set-cookie"), null);
    }
  });

  test("turning it off clears the cookie, for anybody", async () => {
    who = null;
    const response = await route.DELETE();
    assert.equal(response.status, 204);
    assert.match(response.headers.get("set-cookie") ?? "", /^heidi-preview=; Path=\/; Max-Age=0; HttpOnly; SameSite=Lax/);
  });
});

describe("one rule everywhere", () => {
  const ROOT = join(import.meta.dirname, "..", "..");
  const read = (path: string) => readFileSync(join(ROOT, path), "utf8");
  const files = (dir: string): string[] =>
    readdirSync(join(ROOT, dir)).flatMap((name) => {
      const path = join(dir, name);
      if (statSync(join(ROOT, path)).isDirectory()) return files(path);
      return /\.tsx?$/.test(name) && !name.endsWith(".test.ts") ? [path] : [];
    });

  test("pages read the course through the same access as routes", () => {
    const request = read("lib/course/request.ts");
    assert.match(request, /previewAccess\(/);
    assert.match(request, /accessCourse\(/);
    assert.doesNotMatch(request, /multiCourse\(|selectableCourses\(/);
  });

  test("nothing under app/ reads the switches or the course cookie itself", () => {
    const direct = files("app").filter((path) => /\bmultiCourse\(|\bselectableCourses\(|\bpreviewCourses\(|\bresolveCourse\(|\bcourseCookieOf\(|COURSE_COOKIE/.test(read(path).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "")));
    assert.deepEqual(direct.map((p) => relative(ROOT, join(ROOT, p))), [], "read requestAccess()/requestCourse() in a page, routeAccess()/routeCourse() in a route");
  });
});
