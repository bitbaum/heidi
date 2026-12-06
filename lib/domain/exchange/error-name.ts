/**
 * WHAT A FAILURE ON A PRIVATE PATH LEAVES BEHIND: the error's NAME, and
 * nothing else.
 *
 * Not its message, not its stack, not the error itself. A vendor's error can
 * quote the request it refused, a database's the row it failed on, and on
 * these paths (the exchange, its writing help, the send-time tone rewrite, a
 * line said at a table) that is somebody's message. So `errorName` is the
 * whole of what is read from an error, for the console line and for the error
 * sink alike: the sink is handed `nameOnly(error)`, a new and empty error of
 * the same name, never the original.
 *
 * A name is a short identifier (`TypeError`, `ChainExhaustedError`). One that
 * is not (a library that put a sentence there) is `unknown`.
 */
export function errorName(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  return typeof name === "string" && /^[A-Za-z][A-Za-z0-9_.-]{0,59}$/.test(name) ? name : "unknown";
}

/** An error that carries the name and nothing else: what the error sink is given. */
export function nameOnly(error: unknown): Error {
  const bare = new Error("");
  bare.name = errorName(error);
  bare.stack = undefined;
  return bare;
}

/** The one console line a failure on these paths writes: where, and the name. */
export function logFailure(scope: string, where: string, error: unknown): void {
  console.error(`[${scope}/${where}] failed`, errorName(error));
}

/**
 * A coded event on these paths, for counting (`tone_check_retry`,
 * `tone_check_failed`): where, and the code. The code is one of a closed
 * list its caller's type names, never text from a message or an error.
 */
export function logCode(scope: string, where: string, code: string): void {
  console.warn(`[${scope}/${where}] ${code}`);
}
