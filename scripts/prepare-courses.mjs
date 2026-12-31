#!/usr/bin/env node
/**
 * Works out every course's questions and writes them to `prepared/`, for the
 * server to read (`lib/course/prepared.ts`). Run by `pnpm run build` before
 * `next build`; the folder is build output, never committed.
 *
 * It fails the build when a course cannot be worked out or does not come back
 * from its file as it went in: that would be a broken course.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { fileURLToPath } from "node:url";
import v8 from "node:v8";

// From the source, never from the files of an earlier build.
process.env.HEIDI_PREPARED = "off";
const { COURSES } = await import("../lib/course/registry.ts");
const { courseData } = await import("../lib/course/data.ts");
const { PREPARED_DIR } = await import("../lib/course/prepared.ts");
const { inPack } = await import("../lib/variety/scope.ts");
const { standardInScope } = await import("../lib/domain/questions/bank.ts");

const dir = join(fileURLToPath(new URL("..", import.meta.url)), PREPARED_DIR);
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

for (const { id } of COURSES) {
  const from = performance.now();
  const data = courseData(id);
  const course = { bank: data.bank, runScenes: data.runScenes, claims: inPack(data.pack, () => standardInScope().claims()) };
  const file = v8.serialize(course);
  if (!isDeepStrictEqual(v8.deserialize(file), course)) throw new Error(`${id} does not survive being written to a file`);
  writeFileSync(join(dir, `${id}.bin`), file);
  console.log(`[prepare] ${id}: ${course.bank.asked.length} questions, ${course.runScenes.length} situations, ${(file.length / 1e6).toFixed(1)} MB in ${((performance.now() - from) / 1000).toFixed(1)} s`);
}
