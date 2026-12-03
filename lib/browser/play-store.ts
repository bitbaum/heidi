import { createBrowserStore } from "./store.ts";
import { decodePlayDevice } from "../domain/play/device.ts";

/** Playing together on this device: a nickname and the secrets of the rooms it is in (`play/device.ts`). */
export const playStore = createBrowserStore("heidi.play.v1", decodePlayDevice);
