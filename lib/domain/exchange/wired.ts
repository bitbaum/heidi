import { complete } from "@bitbaum/ai-kit";
import { run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import { reportServerError } from "../errors/report.ts";
import { redact } from "../model/byok.ts";
import { llmHealth } from "../model/chain.ts";
import { tableChain } from "../stammtisch/wired.ts";
import { writingCap, type AssistDeps } from "./assist.ts";

/**
 * Help writing, wired to this deployment: the database, the variety, and the
 * FREE chain whatever the person pays for (`tableChain("free")` removes every
 * paid link). The paid route is never asked from here.
 */
export function assistDeps(signal?: AbortSignal, env: Record<string, string | undefined> = process.env): AssistDeps {
  return {
    run,
    pack: VARIETY,
    chain: tableChain("free", env),
    cap: writingCap(env),
    complete,
    health: llmHealth,
    signal,
    onError: (error) => {
      console.error("[exchange/assist]", redact(error instanceof Error ? error.message : String(error)));
      void reportServerError("/api/stammtisch/assist", error);
    },
  };
}
