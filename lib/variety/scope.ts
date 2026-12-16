import { VARIETY } from "./active.ts";
import type { VarietyPack } from "./pack.ts";
import { SITUATIONS, situationsFor } from "../situations/active.ts";
import type { SituationPack } from "../situations/pack.ts";

/**
 * WHICH PACK THE CODE BELOW IS WORKING FOR, WHILE IT WORKS (A06).
 *
 * The question generator, the situation runs and the checks were written for
 * one pack per build and read `VARIETY` (and its bridge grammar, and
 * `SITUATIONS`) wherever they needed it: a few dozen functions, several of
 * them deep inside a run's word questions. Threading a pack argument through
 * every one of them would touch every caller for no change in behaviour, so
 * those modules ask THIS instead (`packInScope()`, `situationsInScope()`),
 * and whoever builds another course's data runs the build inside
 * `inPack(pack, …)`.
 *
 * The scope is synchronous on purpose: every build here is (no `await`
 * inside), so it cannot leak into another request's work. Outside any
 * `inPack` the scope is the build's own course, which is exactly what those
 * modules read before, so the default course behaves as it always did.
 *
 * `memo` keeps what a scope derived once (the question standard, the set of
 * written words, the listening check's held lines) per pack, so a second
 * course never sees the first one's.
 */
type Scope = { pack: VarietyPack; situations: readonly SituationPack[]; memo: Map<string, unknown> };

const DEFAULT_SCOPE: Scope = { pack: VARIETY, situations: SITUATIONS, memo: new Map() };
const scopes = new Map<string, Scope>([[VARIETY.tag, DEFAULT_SCOPE]]);
/** Set by `inPack` while a build runs; null outside one. */
let building: Scope | null = null;

/**
 * Where the pack of an ASYNC piece of work comes from: the request's course
 * on the server (`request-pack.ts` registers an AsyncLocalStorage here), so
 * a chat turn that awaits a model still reads its own course's pack. Absent
 * in the browser and in a build, where `inPack` is enough.
 */
let ambient: (() => VarietyPack | undefined) | null = null;

export function setAmbientPack(read: () => VarietyPack | undefined): void {
  ambient = read;
}

function active(): Scope {
  if (building) return building;
  const pack = ambient?.();
  return pack ? scopeFor(pack) : DEFAULT_SCOPE;
}

function scopeFor(pack: VarietyPack): Scope {
  let scope = scopes.get(pack.tag);
  if (!scope) {
    scope = { pack, situations: situationsFor(pack), memo: new Map() };
    scopes.set(pack.tag, scope);
  }
  return scope;
}

/** Run `build` with `pack` as the pack in scope; the previous scope is restored after, also on a throw. */
export function inPack<T>(pack: VarietyPack, build: () => T): T {
  const previous = building;
  building = scopeFor(pack);
  try {
    return build();
  } finally {
    building = previous;
  }
}

/** The pack being worked for: the build's own outside any `inPack`. */
export function packInScope(): VarietyPack {
  return active().pack;
}

/** The situation packs written in the pack in scope. */
export function situationsInScope(): readonly SituationPack[] {
  return active().situations;
}

/** Something derived once per pack: built the first time it is asked for in that pack's scope, then kept. */
export function scopedMemo<T>(key: string, build: () => T): T {
  const memo = active().memo;
  if (memo.has(key)) return memo.get(key) as T;
  const value = build();
  memo.set(key, value);
  return value;
}
