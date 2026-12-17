"use client";

import { playStore } from "@/lib/browser/play-store";
import { withMade } from "@/lib/domain/play/device";
import type { ChallengeFormat } from "@/lib/domain/play/listening";
import { send, type Sent } from "./api";

/**
 * Make a challenge and remember on this device that it was made here
 * (`play/device.ts`): the maker's secret, which marks the maker's own go,
 * and the subject, for «N new players finished your challenge» on the Play
 * page. One function for «Create a challenge» and «Challenge back».
 */
export async function makeChallenge(subject: string, format: ChallengeFormat, solo = false): Promise<Sent<{ id: string; creatorSecret?: string }>> {
  const sent = await send<{ id: string; creatorSecret?: string }>("/api/play/challenges", { subject, format });
  if (sent.ok)
    playStore.write(
      withMade(playStore.read(), sent.body.id, { subject, ...(sent.body.creatorSecret ? { secret: sent.body.creatorSecret } : {}), ...(solo ? { solo: true as const } : {}) }, Date.now()),
    );
  return sent;
}
