import type { CourseBank } from "../domain/practice/published.ts";
import type { RunScene } from "../domain/situations/scene.ts";

/**
 * A COURSE'S QUESTIONS, WORKED OUT WHEN THE RELEASE IS BUILT.
 *
 * A bank takes seconds to work out, and Node answers nobody meanwhile. With
 * five courses of sixty situations every release left the site standing for
 * ten minutes, up to forty seconds at a time (measured live, 2026-12-31).
 * The result is plain data and never changes within a release, so
 * `scripts/prepare-courses.mjs` works it out once, before `next build`, and
 * the server reads a file: 20 ms instead of 14 s for the largest course.
 *
 * Read only in production, where the files were made from the same commit a
 * moment before (`HEIDI_PREPARED=on` elsewhere, `off` to refuse). In
 * development and in tests the questions are worked out from the source, so a
 * changed line is a changed question. A missing file costs the old seconds
 * and nothing else. `pnpm run test` makes the files first and reads them too:
 * every test file used to work the default course out again.
 *
 * One file per course, because its parts share their questions: a run's
 * question IS the one practice asks, and `v8` keeps it one object.
 */
export type PreparedCourse = {
  bank: CourseBank;
  /** The true claims the question standard chose with the bank (`questions/bank.ts`). */
  claims: readonly string[];
  runScenes: readonly RunScene[];
};

/** Beside the server, in the release and in the repository alike. */
export const PREPARED_DIR = "prepared";

const read = new Map<string, PreparedCourse | null>();

export function preparedCourse(id: string): PreparedCourse | null {
  const known = read.get(id);
  if (known !== undefined) return known;
  const found = load(id);
  read.set(id, found);
  return found;
}

function load(id: string): PreparedCourse | null {
  const wanted = process.env.HEIDI_PREPARED ?? (process.env.NODE_ENV === "production" ? "on" : "off");
  // Asked of the process rather than imported: some of the modules that lead here are also bundled for the browser, which has neither.
  const node = globalThis.process?.getBuiltinModule;
  if (wanted !== "on" || !node) return null;
  try {
    const file = node("node:path").join(process.cwd(), PREPARED_DIR, `${id}.bin`);
    return node("node:v8").deserialize(node("node:fs").readFileSync(file)) as PreparedCourse;
  } catch {
    return null;
  }
}
