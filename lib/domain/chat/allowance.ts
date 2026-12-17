import { caps } from "../../config/caps.ts";
import { guestTurns } from "./guest.ts";

/**
 * THE TWO NUMBERS THE COPY ABOUT AN ACCOUNT NAMES: how many chat answers a
 * free account gets a day (`caps().freeDaily`) and how many a visitor gets
 * without one (`guestTurns()`, the guest teaser in `guest.ts`).
 *
 * «Translating needs no account» stopped being true the day guests got two
 * answers (content audit, 2026-12-17), and the sign-up page did not name the
 * main thing an account now adds. Read from the settings, never typed into a
 * dictionary, so the sentence moves with the setting.
 *
 * Null where there is nothing honest to say with them: either count is off
 * (`0`), or the guest gets as many as an account (no teaser to speak of).
 */
export type Allowance = { daily: number; guest: number };

export function chatAllowance(env: Record<string, string | undefined> = process.env): Allowance | null {
  const daily = caps(env).freeDaily;
  const guest = guestTurns(env);
  return daily > 0 && guest > 0 && guest < daily ? { daily, guest } : null;
}
