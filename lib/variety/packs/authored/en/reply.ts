import type { LineRef, ReplyTemplate } from "../../../../domain/practice/templates/template.ts";

/**
 * «Which reply fits?» for the English course (`../fr-ch/reply.ts` for the
 * rules): every sentence is a line a scene already says, and each wrong reply
 * answers another question.
 */
const L = (scene: string, line: number): LineRef => ({ scene, line });

export const REPLY: readonly ReplyTemplate[] = [
  // Yes or no first.
  { id: "find-us-all-right", heard: L("at-work", 2), right: L("at-work", 3), wrong: [L("restaurant", 9), L("doctor", 6), L("job-interview", 9)], lesson: "yes-no", listen: { word: "find", means: "finden" } },
  { id: "join-us", heard: L("at-work", 10), right: L("at-work", 11), wrong: [L("doctor", 8), L("asking-the-way", 11), L("office-phone", 11)], lesson: "yes-no", listen: { word: "join us", means: "mitkommen" } },
  { id: "fancy-a-coffee", heard: L("coffee-break", 0), right: L("coffee-break", 1), wrong: [L("doctor", 3), L("asking-the-way", 11), L("office-phone", 7)], lesson: "yes-no", listen: { word: "Fancy", means: "Lust auf" } },
  { id: "speak-english", heard: L("asking-the-way", 0), right: L("asking-the-way", 1), wrong: [L("small-talk", 11), L("airport", 7), L("hotel", 13)], lesson: "yes-no", listen: { word: "speak", means: "sprechen" } },
  { id: "walking-distance", heard: L("asking-the-way", 4), right: L("asking-the-way", 5), wrong: [L("asking-the-way", 7), L("doctor", 3), L("restaurant", 1)], lesson: "yes-no", listen: { word: "walking distance", means: "zu Fuss erreichbar" } },
  { id: "take-euros", heard: L("asking-the-way", 10), right: L("asking-the-way", 11), wrong: [L("doctor", 8), L("small-talk", 9), L("job-interview", 11)], lesson: "yes-no", listen: { word: "take", means: "annehmen" } },
  { id: "bags-in", heard: L("airport", 2), right: L("airport", 3), wrong: [L("small-talk", 11), L("hotel", 1), L("doctor", 6)], lesson: "yes-no", listen: { word: "bags", means: "Gepäck" } },
  { id: "checking-in", heard: L("hotel", 0), right: L("hotel", 1), wrong: [L("restaurant", 1), L("airport", 3), L("asking-the-way", 7)], lesson: "yes-no", listen: { word: "checking in", means: "einchecken" } },
  { id: "a-reservation", heard: L("restaurant", 0), right: L("restaurant", 1), wrong: [L("hotel", 1), L("doctor", 8), L("asking-the-way", 7)], lesson: "yes-no", listen: { word: "reservation", means: "Reservation" } },
  { id: "when-you-swallow", heard: L("doctor", 2), right: L("doctor", 3), wrong: [L("asking-the-way", 5), L("small-talk", 9), L("job-interview", 11)], lesson: "yes-no", listen: { word: "hurt", means: "wehtun" } },
  { id: "taking-anything", heard: L("doctor", 5), right: L("doctor", 6), wrong: [L("small-talk", 11), L("airport", 3), L("asking-the-way", 5)], lesson: "yes-no", listen: { word: "taking", means: "nehmen" } },
  { id: "any-allergies", heard: L("doctor", 7), right: L("doctor", 8), wrong: [L("asking-the-way", 7), L("coffee-break", 1), L("restaurant", 1)], lesson: "yes-no", listen: { word: "should know", means: "wissen muss" } },
  { id: "mind-travelling", heard: L("job-interview", 10), right: L("job-interview", 11), wrong: [L("asking-the-way", 11), L("doctor", 3), L("restaurant", 1)], lesson: "yes-no", listen: { word: "mind", means: "etwas ausmachen" } },
  { id: "chase-them", heard: L("team-meeting", 3), right: L("team-meeting", 4), wrong: [L("doctor", 8), L("asking-the-way", 7), L("coffee-break", 1)], lesson: "yes-no", listen: { word: "chase", means: "nachhaken" } },
  { id: "drop-off-at-ten", heard: L("video-call", 12), right: L("video-call", 13), wrong: [L("team-meeting", 4), L("restaurant", 9), L("coffee-break", 11)], lesson: "yes-no", listen: { word: "summary", means: "Zusammenfassung" } },
  // The question word decides.
  { id: "how-was-weekend", heard: L("coffee-break", 2), right: L("coffee-break", 3), wrong: [L("review-talk", 1), L("restaurant", 11), L("job-interview", 9)], lesson: "question-word", listen: { word: "How was", means: "Wie war" } },
  { id: "what-do-you-do", heard: L("small-talk", 4), right: L("small-talk", 5), wrong: [L("small-talk", 3), L("small-talk", 1), L("coffee-break", 3)], lesson: "question-word", listen: { word: "What do you do", means: "Was machst du beruflich" } },
  { id: "made-you-apply", heard: L("job-interview", 4), right: L("job-interview", 5), wrong: [L("job-interview", 3), L("job-interview", 9), L("job-interview", 7)], lesson: "question-word", listen: { word: "apply", means: "sich bewerben" } },
  { id: "how-do-you-cope", heard: L("job-interview", 6), right: L("job-interview", 7), wrong: [L("job-interview", 3), L("job-interview", 5), L("job-interview", 9)], lesson: "question-word", listen: { word: "cope", means: "damit umgehen" } },
  { id: "when-could-you-start", heard: L("job-interview", 8), right: L("job-interview", 9), wrong: [L("job-interview", 7), L("job-interview", 3), L("job-interview", 5)], lesson: "question-word", listen: { word: "When", means: "Wann" } },
  { id: "the-trouble", heard: L("doctor", 0), right: L("doctor", 1), wrong: [L("hotel", 11), L("job-interview", 3), L("coffee-break", 3)], lesson: "question-word", listen: { word: "trouble", means: "Beschwerden" } },
  { id: "a-bite-to-eat", heard: L("asking-the-way", 8), right: L("asking-the-way", 9), wrong: [L("asking-the-way", 7), L("asking-the-way", 3), L("restaurant", 9)], lesson: "question-word", listen: { word: "a bite to eat", means: "eine Kleinigkeit essen" } },
  { id: "what-do-you-suggest", heard: L("team-meeting", 7), right: L("team-meeting", 8), wrong: [L("team-meeting", 2), L("team-meeting", 4), L("job-interview", 5)], lesson: "question-word", listen: { word: "suggest", means: "vorschlagen" } },
];
