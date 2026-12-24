import type { Authored } from "../../../authored.ts";
import { careGist } from "../care-gist.ts";
import { hospitalGist } from "../hospital-gist.ts";
import { employersGist } from "../employers-gist.ts";
import { schoolGist } from "../school-gist.ts";
import { relocationGist } from "../relocation-gist.ts";
import { REPLY } from "./reply.ts";

/** The hand-written questions of the Swiss French course. Content, like the pack beside it. */
export const SWISS_FRENCH_AUTHORED: Authored = { reply: REPLY, gist: [...careGist("fr-ch"), ...hospitalGist("fr-ch"), ...schoolGist("fr-ch"), ...relocationGist("fr-ch"), ...employersGist("fr-ch")], transform: [], clock: [] };
