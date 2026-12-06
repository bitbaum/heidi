import assert from "node:assert/strict";
import { test } from "node:test";
import { memoryGauge, memoryLine, startMemoryLog } from "./memory.ts";

const MB = 1024 * 1024;

test("the gauge is whole megabytes and seconds", () => {
  const g = memoryGauge({ rss: 300.4 * MB, heapUsed: 120.6 * MB, heapTotal: 160 * MB, external: 40 * MB, arrayBuffers: 12 * MB }, 3600.7);
  assert.deepEqual(g, { rssMb: 300, heapUsedMb: 121, heapTotalMb: 160, externalMb: 40, arrayBuffersMb: 12, uptimeS: 3601 });
});

test("the gauge reads this process when given nothing", () => {
  const g = memoryGauge();
  assert.ok(g.rssMb > 0);
  assert.ok(g.heapUsedMb <= g.heapTotalMb);
  for (const v of Object.values(g)) assert.ok(Number.isInteger(v));
});

test("the log line starts with the tag the journal is grepped for", () => {
  const line = memoryLine({ rssMb: 300, heapUsedMb: 121, heapTotalMb: 160, externalMb: 40, arrayBuffersMb: 12, uptimeS: 3601 });
  assert.equal(line, "[heidi/mem] rss=300MB heap=121/160MB ext=40MB ab=12MB up=3601s");
});

test("the log starts once, logs immediately, and a second start does not double it", () => {
  const lines: string[] = [];
  const stop = startMemoryLog((l) => lines.push(l), 60_000);
  startMemoryLog((l) => lines.push(l), 60_000);
  assert.equal(lines.length, 1);
  assert.match(lines[0]!, /^\[heidi\/mem\] rss=\d+MB /u);
  stop();
  const again: string[] = [];
  startMemoryLog((l) => again.push(l), 60_000)();
  assert.equal(again.length, 1, "after stop it can start again");
});
