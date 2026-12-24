import type { Authored } from "../../../authored.ts";
import { REPLY } from "./reply.ts";

/** The English course's hand-written questions: «Which reply fits?» over lines its scenes already say. */
export const ENGLISH_AUTHORED: Authored = { reply: REPLY, gist: [], transform: [], clock: [] };
