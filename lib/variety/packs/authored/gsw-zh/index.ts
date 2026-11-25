import type { Authored } from "../../../authored.ts";
import { CLOCK } from "./clock.ts";
import { GIST } from "./gist.ts";
import { REPLY } from "./reply.ts";
import { TRANSFORM } from "./transform.ts";

/** The hand-written questions of the Zurich course. Content, like the pack beside it. */
export const ZURICH_AUTHORED: Authored = { reply: REPLY, gist: GIST, transform: TRANSFORM, clock: CLOCK };
