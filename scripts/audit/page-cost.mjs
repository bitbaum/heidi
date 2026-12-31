/**
 * WHAT A PAGE COSTS THE SERVER, the first time and after that.
 *
 * Node renders on one thread: until one page is worked out nobody else is
 * answered. The box is about ten times slower than a laptop, so half a second
 * here is a site that stands still for five (measured live, 2026-12-31: pages
 * of 1 to 9 s and pauses of 36 s as one person walked through the site).
 *
 * Starts nothing: point it at a server started with `--inspect` and it also
 * says WHERE the time went.
 *
 *   PORT=3100 node --inspect=9229 .next/standalone/server.js
 *   BASE=http://127.0.0.1:3100 INSPECT=9229 node scripts/audit/page-cost.mjs
 *
 * LIMIT_MS makes it a check: a page whose THIRD answer takes longer fails.
 */
import { COURSE_COOKIE, selectableCourses } from "../../lib/course/choice.ts";

const base = process.env.BASE ?? "http://127.0.0.1:3000";
const limit = Number(process.env.LIMIT_MS ?? 0);
const pages = (process.env.PAGES ?? ",practice,practice/path,situations,vocabulary,reading,exams,exams/citizenship,speaking,play,chat,grammar,listen,progress,organisations,plans,paper,me").split(",");
const courses = (process.env.COURSES ?? selectableCourses(true).map((course) => course.id).join(",")).split(",");
const inspector = process.env.INSPECT ? await connect(Number(process.env.INSPECT)) : null;

async function connect(port) {
  const [target] = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
  let id = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    waiting.get(message.id)?.(message.result);
    waiting.delete(message.id);
  };
  const send = (method, params) =>
    new Promise((resolve) => {
      waiting.set(++id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
  await send("Profiler.enable");
  return { send, close: () => socket.close() };
}

/** The functions a profile spent its time in, most first: with what they call, and alone. */
function where(profile, top = 14) {
  const nodes = new Map(profile.nodes.map((node) => [node.id, node]));
  const parent = new Map(profile.nodes.flatMap((node) => (node.children ?? []).map((child) => [child, node.id])));
  const name = ({ callFrame: f }) => `${f.functionName || "(anonymous)"} ${f.url.split("/").at(-1).slice(-40)}:${f.lineNumber + 1}:${f.columnNumber}`;
  const total = new Map();
  const alone = new Map();
  profile.samples.forEach((sample, i) => {
    const ms = profile.timeDeltas[i] / 1000;
    if (nodes.get(sample).callFrame.functionName === "(idle)") return;
    const own = name(nodes.get(sample));
    alone.set(own, (alone.get(own) ?? 0) + ms);
    const seen = new Set();
    for (let at = sample; at !== undefined; at = parent.get(at)) {
      const n = name(nodes.get(at));
      if (seen.has(n)) continue;
      seen.add(n);
      total.set(n, (total.get(n) ?? 0) + ms);
    }
  });
  const list = (map) =>
    [...map]
      .sort((a, b) => b[1] - a[1])
      .slice(0, top)
      .map(([n, ms]) => `      ${Math.round(ms)} ${n}`)
      .join("\n");
  return `    with what it calls\n${list(total)}\n    alone\n${list(alone)}`;
}

const over = [];
for (const course of courses) {
  for (const page of pages) {
    const url = `${base}/de${page ? `/${page}` : ""}`;
    const get = async () => {
      const from = performance.now();
      const response = await fetch(url, { headers: { cookie: `${COURSE_COOKIE}=${course}` } });
      const size = (await response.arrayBuffer()).byteLength;
      return { ms: Math.round(performance.now() - from), kb: Math.round(size / 1024), status: response.status };
    };
    if (inspector) await inspector.send("Profiler.start");
    const first = await get();
    const profile = inspector ? (await inspector.send("Profiler.stop")).profile : null;
    await get();
    const again = await get();
    console.log(`${course.padEnd(7)} ${`/${page}`.padEnd(20)} ${again.status} first ${String(first.ms).padStart(5)} ms  then ${String(again.ms).padStart(4)} ms  ${again.kb} KB`);
    if (profile && first.ms > Number(process.env.PROFILE_OVER ?? 400)) console.log(where(profile));
    if (limit && again.ms > limit) over.push(`${course} /${page}: ${again.ms} ms`);
  }
}
inspector?.close();
if (over.length) {
  console.log(`\nOver ${limit} ms:\n${over.join("\n")}`);
  process.exitCode = 1;
}
