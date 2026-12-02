/**
 * The pass page's opening paragraph, in the words of one locale.
 *
 * The read-aloud voice is a benefit only where there is a server voice: a
 * Gemini key AND the paid opt-ins (`serverVoiceConfigured`). Without them a
 * pass holder is read to by their own browser like everybody else, so the
 * sentence that promises Heidi's voice is left out rather than softened.
 * The model sentence is likewise only said while a pass model is configured.
 */
export type PassLeadWords = { lead: string; leadVoice: string; leadSame: string; leadModel: string };

export function passLead(words: PassLeadWords, on: { voice: boolean; model: boolean }): string {
  return [words.lead, on.voice ? words.leadVoice : "", words.leadSame, on.model ? words.leadModel : ""].filter(Boolean).join(" ");
}
