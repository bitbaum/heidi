import type { GuideSet } from "@bitbaum/sitekit/guide";

/** The walkthrough of the back office in English. What it is and how it is kept: `index.ts`. */
export const GUIDES: GuideSet = {
  helper: {
    problem: "Where do you start if you have never done anything like this?",
    steps: [
      {
        path: "/manage",
        spot: "next",
        shots: ["next", "next", "next-open"],
        task: "See what comes next",
        text: "Your next step stands here, always just one. First you choose a place, then the steps come by themselves. This button opens everything you need.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "step",
        shots: ["step-what", "step-how", "step-how"],
        task: "Do one step",
        text: "This is what a step looks like: what to do, why, and how many minutes it takes. Then it goes in order, in plain words. Do it whenever it suits you.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "words",
        shots: ["words", "words-means", "words-send"],
        task: "Send words that are ready",
        text: "You do not have to think of anything, the message is written. If it is in another language, you can look up what it says. You send it, from your own phone.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "after",
        shots: ["after-note", "after-note", "after-done"],
        task: "Tell us how it went",
        text: "Tap the microphone and just say what people answered. That decides what we build next. Then press “Done”, and the next step appears.",
      },
      {
        path: "/manage/promote?step=friends",
        spot: "answers",
        shots: ["answers", "answers", "stuck"],
        task: "Know what to answer",
        text: "People will ask what it costs and whether they have to download anything. Tap a question to see an honest answer. And if something is unclear, just write to us.",
      },
    ],
  },
};
