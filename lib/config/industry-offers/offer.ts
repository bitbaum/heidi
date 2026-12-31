import type { Figure, LeadSource } from "../../kits/crm/segments.ts";
import type { IndustryId } from "../../situations/industries/names.ts";
import type { Copy } from "../sectors.ts";

/**
 * WHAT AN INDUSTRY IS OFFERED, in one record. From it follow
 *
 *   its page and its place in the list (`sectors.ts`), with the situations
 *   every open course has for the industry (`situations/industries`),
 *   its customer type in the back office's market (`segments.ts`),
 *   and what to say on the phone (`call-guide.ts`).
 *
 * These four used to be typed in four files, so a new kind of customer was
 * a day's work and usually missed one. Now it is a file here and one entry
 * in `index.ts`.
 *
 * THE RULE OF `sectors.ts` HOLDS HERE: nothing claimed that is not true
 * today. No customer, no result, no price; `unknown` is a real question.
 * German says «Sie», French «vous», Italian «voi», Russian «вы».
 */
export type IndustryOffer = {
  id: IndustryId;
  /** The moment the problem happens: a scene its people recognise, two or three sentences. */
  moment: Copy;
  /** What it costs them. */
  stake: Copy;
  /** What exists for it today: its situations, in the present tense. */
  offer: Copy;
  /** What we would have to learn from them. */
  unknown: Copy;
  /** What a pilot looks like here. */
  pilot: Copy;
  /** For whoever sells it, in German: whom to write to, and what to say on the phone. */
  sell: {
    /** Who reads the mail, as a plural noun phrase: «Personalentwicklung und … von Banken …». */
    audience: string;
    /** Job titles to look for. */
    roles: readonly string[];
    /** «Wer kümmert sich bei Ihnen um …?» */
    who: string;
    /** «Es geht um …» */
    topic: string;
    /** The question that lets them talk about their own day. */
    question: string;
    /** What to listen for in the answer. */
    listen: string;
    /** Who takes part in a pilot. */
    team: string;
    /** What a mail or a call must not claim here, beside the general list. */
    avoid?: readonly string[];
  };
  /** Official figures, each read at its source: how many organisations there are first. */
  figures?: readonly Figure[];
  /** Where its organisations are listed, and what the list's terms allow. */
  sources?: readonly LeadSource[];
};
