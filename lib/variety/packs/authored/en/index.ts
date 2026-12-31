import type { Authored } from "../../../authored.ts";
import { CARE_GIST_EN } from "./care-gist.ts";
import { EMPLOYERS_GIST_EN } from "./employers-gist.ts";
import { REPLY } from "./reply.ts";

/** The English course's hand-written questions: «Which reply fits?» and «What is meant?» over lines its scenes already say. */
export const ENGLISH_AUTHORED: Authored = { reply: REPLY, gist: [...EMPLOYERS_GIST_EN, ...CARE_GIST_EN], transform: [], clock: [] };
