import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { memoryLine, memorySnapshot, startMemoryLog, stopMemoryLog } from "./memory.ts";

afterEach(() => stopMemoryLog());

test("the snapshot is finite, non-negative numbers only", () => {
  const s = memorySnapshot();
  assert.deepEqual(Object.keys(s).sort(), ["arrayBuffersMB", "externalMB", "heapTotalMB", "heapUsedMB", "rssMB", "uptimeMin"]);
  for (const [k, v] of Object.entries(s)) {
    assert.equal(typeof v, "number", k);
    assert.ok(Number.isFinite(v) && v >= 0, `${k}=${v}`);
  }
  assert.ok(s.rssMB > 0);
});

test("the line names rss, heap, external and uptime", () => {
  const line = memoryLine({ rssMB: 300, heapUsedMB: 90, heapTotalMB: 120, externalMB: 12.5, arrayBuffersMB: 3, uptimeMin: 61.2 });
  assert.match(line, /^\[heidi\/mem\] rss=300MB heap=90\/120MB external=12\.5MB .*uptime=61\.2m$/u);
});

test("the timer is unref'd, so it never keeps the process alive", () => {
  const t = startMemoryLog(60_000, () => {});
  assert.equal(t.hasRef(), false);
});

test("it is started once per process", () => {
  const a = startMemoryLog(60_000, () => {});
  const b = startMemoryLog(10, () => assert.fail("a second timer started"));
  assert.equal(a, b);
});

test("it logs one line per interval, and stop clears it", async () => {
  const lines: string[] = [];
  startMemoryLog(10, (l) => lines.push(l));
  await new Promise((r) => setTimeout(r, 35));
  stopMemoryLog();
  const n = lines.length;
  assert.ok(n >= 1, "at least one line");
  assert.match(lines[0], /^\[heidi\/mem\] rss=/u);
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(lines.length, n, "no line after stop");
  // A fresh start after stop is a new timer.
  const t = startMemoryLog(60_000, () => {});
  assert.equal(t.hasRef(), false);
});
