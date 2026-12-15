import { freeOrder } from "../domain/model/chain.ts";
import { belowFloor } from "../domain/model/measured.ts";
import { ratedModels, type RatedModel } from "../domain/model/describe.ts";
import { VARIETY } from "../variety/active.ts";
import type { ModelMeasurement } from "../variety/pack.ts";

/**
 * Which models answer you, in the order they are asked, with what we measured.
 *
 * WHY THIS EXISTS. `/technology` publishes what the field can do with Swiss
 * German, with the numbers, so a reader can check our claims against it. The
 * question it never answered is the one a reader actually asks next: and which
 * model is answering ME, and how good is it at this language?
 *
 * READ FROM THE CHAT'S OWN ORDER AT RENDER (`chain.freeOrder`), not written
 * down here. Since the measured floor (`measured.ts`) the free tier asks its
 * models best to worst by the course's own rating, so the order IS a ranking,
 * and the page used to say the opposite while listing the kit's raw order
 * (two models the chat never asks among them). One function now decides the
 * order for both, and `engine.test.ts` holds them together.
 *
 * THE NUMBERS are the course pack's runs of `pnpm run model:eval`
 * (`measuredModels`), shown as measured, with their line count and date; a
 * model never measured says so instead of borrowing a reputation.
 *
 * WHAT IS DELIBERATELY NOT PUBLISHED:
 *
 *   — The environment variable names. They are not secrets and printing them
 *     is still free reconnaissance, and nothing a reader wants is in them.
 *   — Any claim about what a model CAN do beyond the measured numbers.
 */

export type EngineRow = {
  /** The provider's id in the chain — `groq`, `openrouter`. */
  provider: string;
  /** The host that actually receives the request. A privacy fact, so it ships. */
  host: string;
  model: string;
  /** The course's own measurement of this model, or null when it was never measured. */
  measured: ModelMeasurement | null;
  /** Measured clearly behind the best: asked only after every other free model. */
  belowFloor: boolean;
};

/**
 * The free tier's order as a reader may see it.
 *
 * Pure projection, like `lib/variety/display.ts`: it drops everything a page
 * has no business rendering and keeps what a reader has a right to know —
 * who receives the request, what is asked of them, and how it measured.
 */
export function engineOrder(env: Record<string, string | undefined> = process.env): EngineRow[] {
  const measured = VARIETY.measuredModels;
  return freeOrder(env).map((link) => ({
    provider: link.provider.id,
    host: hostOf(link.provider.baseUrl),
    model: link.model,
    measured: measured?.[link.model] ?? null,
    belowFloor: belowFloor(link.model, measured),
  }));
}

/**
 * The hostname, or the raw value when it will not parse.
 *
 * Falling back rather than throwing: a malformed base URL is a configuration
 * problem, and it must not be the reason a page about honesty fails to render.
 */
function hostOf(baseUrl: string): string {
  try {
    return new URL(baseUrl).hostname;
  } catch {
    return baseUrl;
  }
}

/**
 * The course's own Swiss German rating: every model it measured, best first,
 * by maker and size (`describe.ts`). The page's second list, beside the chain:
 * a model measured and then dropped from the chain still has its result.
 */
export function courseRating(): RatedModel[] {
  return ratedModels(VARIETY.measuredModels);
}
