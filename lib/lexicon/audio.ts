import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Whether a recording is in the build (`public/<path>`). Server only. Read
 * from the project folder rather than `import.meta.url`, which the bundler
 * would take for an asset to bundle.
 */
export function playable(path: string): boolean {
  if (!/^\/audio\/[a-z]+\/[a-z]+-\d+\.mp3$/.test(path)) return false;
  return existsSync(join(process.cwd(), "public", path));
}
