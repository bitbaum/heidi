import type { ModelMeasurement } from "../pack.ts";

/** `pnpm run model:eval -- --vendor groq --n 40`, 2026-12-14 (docs/product/model-evaluation-2026-12-14.md). */
export const GSW_ZH_MEASURED: Readonly<Record<string, ModelMeasurement>> = {
  "openai/gpt-oss-120b": { ranAt: "2026-12-14", lines: 40, answered: 80 / 80, writeNoLeak: 0.65, writeChrf: 69.2, understandChrf: 88.7 },
  "openai/gpt-oss-20b": { ranAt: "2026-12-14", lines: 40, answered: 73 / 80, writeNoLeak: 0.58, writeChrf: 56.2, understandChrf: 86.7 },
  "qwen/qwen3.8-27b": { ranAt: "2026-12-14", lines: 40, answered: 80 / 80, writeNoLeak: 0.53, writeChrf: 49.3, understandChrf: 83.0 },
  "allam-2-7b": { ranAt: "2026-12-14", lines: 40, answered: 80 / 80, writeNoLeak: 0.18, writeChrf: 27.9, understandChrf: 47.0 },
};
