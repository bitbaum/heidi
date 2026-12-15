import { createBrowserStore } from "./store.ts";
import { decodePrepare } from "../domain/prepare/prepare.ts";

/**
 * The events a learner prepared for and kept (L09), created ONCE. Declared on
 * the privacy page; never leaves the browser. A note the learner chose not to
 * keep is never written here.
 */
export const prepareStore = createBrowserStore("heidi.prepare.v1", decodePrepare);
