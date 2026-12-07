/**
 * What a caller of `metered` (`gate.ts`) is told when the billed call was not
 * made, and what an answer carries to the screen for it. Nothing is imported
 * here, so a component can read the shape without pulling the meter in.
 *
 *   spent        the last thirty days have no room; `resetsAt` is when the
 *                oldest spending leaves the window
 *   unavailable  the meter could not be asked, so nothing billed was run
 */
export type MeterNote = { state: "spent" | "unavailable"; resetsAt: string | null };
