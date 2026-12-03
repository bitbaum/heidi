/**
 * A knowledge map: clusters of things to learn, each a node coloured by how
 * well the learner knows it.
 *
 * WRITTEN TO BE EXTRACTED. Heidi is the first product with one; the second
 * one to need it moves this folder into a kits package (fleet AGENTS.md,
 * "extract on the second use"). So nothing here imports from the app: plain
 * data in, coordinates out. Labels and colours belong to the caller.
 */

/**
 * Where a learner stands on one node, in five steps.
 *
 * `weak` is not a step between `started` and `solid`: it is what any node is
 * once it was answered wrong lately, whatever it was before. The caller
 * decides what "lately" means; the map only draws it.
 */
export type KnowledgeState = "new" | "started" | "weak" | "solid" | "mastered";

/** In the order a legend reads them: from what holds to what has not begun. */
export const KNOWLEDGE_STATES: readonly KnowledgeState[] = ["mastered", "solid", "started", "weak", "new"];

export type MapCluster = { id: string; label: string };

export type MapNode = {
  id: string;
  cluster: string;
  label: string;
  /** How much there is in it, 0 to 1 against the largest of its kind. Sets the radius. */
  weight: number;
};

/** A relation between two nodes, drawn only while one of them is selected. */
export type MapLink = { from: string; to: string };

/** The width of a line of text at a font size, in px. */
export type Measure = (text: string, size: number) => number;

export type Rect = { x: number; y: number; w: number; h: number };

export type LaidNode = {
  id: string;
  cluster: string;
  x: number;
  y: number;
  r: number;
  /** The cell the node owns: its hit area, and no other node's box meets it. */
  box: Rect;
  label: { lines: string[]; x: number; baselines: number[]; rect: Rect };
};

export type LaidCluster = {
  id: string;
  box: Rect;
  heading: { lines: string[]; x: number; baselines: number[]; rect: Rect };
};

export type MapLayout = {
  width: number;
  height: number;
  clusters: LaidCluster[];
  nodes: LaidNode[];
  /** Quiet lines between neighbours of one cluster: what makes it read as one constellation. */
  mesh: [string, string][];
  /** The font sizes and line heights the coordinates were computed for. */
  type: { label: number; labelLine: number; heading: number; headingLine: number };
};
