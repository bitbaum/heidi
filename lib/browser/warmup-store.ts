import { createBrowserStore } from "./store.ts";
import { decodeWarmup } from "../domain/warmup/run.ts";

/**
 * The warm-up's record, created ONCE — see `practice-stores.ts` for why two
 * stores over one key is a bug. Declared on the privacy page; never leaves the
 * browser.
 */
export const warmupStore = createBrowserStore("heidi.warmup.v1", decodeWarmup);
