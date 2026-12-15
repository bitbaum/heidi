import type { ModelMeasurement } from "../../variety/pack.ts";
import { belowFloor, standing, type Measurements } from "./measured.ts";

/**
 * A measured model as a reader may see it: by who made it and how large it
 * is, never by its identifier.
 *
 * WHY NO IDENTIFIER. The owner's rule: no model identifier in anything a
 * reader is shown or a repository holds beyond the measurement data itself.
 * An identifier is a vendor's product code, changes with every release, and
 * says nothing a learner can act on; «OpenAI, 120 billion parameters» says
 * who and how large, which is what a reader weighs.
 *
 * DERIVED, NOT TYPED. The maker is the namespace the host files the model
 * under (the part before «/»), and the size is the parameter count the
 * identifier itself states («…-7b»). A model whose host names no maker is
 * shown as «maker not named by the host», never guessed. Only the maker's
 * display name is written here, once per namespace.
 */
const MAKERS: Readonly<Record<string, string>> = {
  openai: "OpenAI",
  qwen: "Qwen",
  "meta-llama": "Meta",
  google: "Google",
  mistralai: "Mistral AI",
  moonshotai: "Moonshot AI",
  deepseek: "DeepSeek",
};

export type ModelDescription = {
  /** Who made it, as the host files it; null when the host names nobody. */
  maker: string | null;
  /** Billions of parameters, when the identifier states them; else null. */
  billions: number | null;
};

export function describeModel(id: string): ModelDescription {
  const slash = id.indexOf("/");
  const namespace = slash > 0 ? id.slice(0, slash).toLowerCase() : null;
  const maker = namespace ? (MAKERS[namespace] ?? namespace) : null;
  const size = /(?:^|[-_/])(\d+(?:\.\d+)?)b(?:$|[-_])/i.exec(slash > 0 ? id.slice(slash + 1) : id);
  return { maker, billions: size ? Number(size[1]) : null };
}

export type RatedModel = ModelDescription & {
  /** 1 is the best measured model of the course. */
  rank: number;
  measured: ModelMeasurement;
  belowFloor: boolean;
};

/**
 * Every measured model of the course, best first by the course's own Swiss
 * German rating (`standing`), each described by maker and size. The numbers
 * are the measurement's own: nothing here is typed.
 */
export function ratedModels(measured: Measurements | undefined): RatedModel[] {
  if (!measured) return [];
  return Object.keys(measured)
    .sort((a, b) => standing(a, measured) - standing(b, measured))
    .map((id, i) => ({ ...describeModel(id), rank: i + 1, measured: measured[id]!, belowFloor: belowFloor(id, measured) }));
}
