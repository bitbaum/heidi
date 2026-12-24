import { withItsArticle } from "../../variety/elision.ts";
import type { PracticeItem } from "./types.ts";

/**
 * The right answer, as one printable string, whatever kind of item it was.
 *
 * Used only in the end-of-session list, where the question is gone and the
 * answer is the thing worth carrying away. Every branch returns something the
 * variety actually says — never a paraphrase and never a label — because this
 * line is the last dialect a learner reads before closing the page.
 */
export function answerOf(item: PracticeItem, read: (bridge: string) => string = (bridge) => bridge): string {
  switch (item.kind) {
    case "pair":
      return item.options[item.answer] ?? "";
    // The form WITH its pronoun, the way it is said: «du gaasch», never «gaasch» alone.
    case "form":
      return `${item.subject ? `${item.subject} ` : ""}${item.options[item.answer] ?? ""}`.trim();
    // The article WITH its noun, as it is said: «s Velo», not «s».
    case "article":
      return withItsArticle(item.options[item.answer] ?? "", item.noun).trim();
    case "pick":
    case "reply":
    case "gist":
    case "transform":
    case "clock":
    case "meaning":
    case "register":
    case "convention": {
      const answer = item.options[item.answer] ?? "";
      return "optionsIn" in item && item.optionsIn === "bridge" ? read(answer) : answer;
    }
    /**
     * A grid's answer is four answers, so it prints as the pairs themselves.
     * "1 of 4" is not something anybody can carry away.
     */
    case "match":
      return item.targets.map((target, i) => `${target} — ${read(item.bridges[item.answer[i]] ?? "")}`).join(" · ");
    case "auxiliary":
      return item.verbs.map((verb, i) => `${item.options[item.answer[i]] ?? ""} ${verb.participle}`).join(" · ");
    /**
     * A passage prints as the words that went into it, in gap order. Not the
     * filled-in passage: four lines would push everything else off the screen,
     * and what went wrong was a placement rather than a sentence.
     */
    case "gaptext":
      return item.answer.map((bankIndex) => item.bank[bankIndex] ?? "").join(" · ");
    case "verify":
      return read(item.truth);
    // The Zurich word the German one stood in for.
    case "spot":
      return item.right;
    default:
      return item.answer;
  }
}

/**
 * The question, as one line a chat message can quote — so "ask Heidi about
 * this" can say what was asked without a screenshot.
 *
 * The dialect or German text the learner was looking at, with the German
 * beside a dialect prompt where the item carries it. Never a label from the
 * interface: this is sent as the learner's own words, in their language, and
 * the quoted part is what they saw.
 */
export function questionOf(item: PracticeItem): string {
  switch (item.kind) {
    case "pair":
      return item.options.join(" / ");
    case "cloze":
    case "pick":
      return `${item.prompt} (${item.bridge})`;
    case "article":
      return `___ ${item.noun} (${item.bridge})`;
    case "form":
      return `${item.subject ?? item.label} ___ (${item.word}, ${item.bridge})`;
    case "match":
      return item.targets.join(", ");
    case "auxiliary":
      return item.verbs.map((verb) => `${item.subject ?? ""} ___ ${verb.participle}`.trim()).join(", ");
    case "gaptext":
      return item.lines.map((line) => line.prompt).join(" ");
    case "recall":
    case "translate":
    case "card":
    case "build":
      return item.prompt;
    case "verify":
      return `${item.said} = ${item.meaning}?`;
    case "spot":
      return item.words.join(" ");
    default:
      // A Swiss convention has no prompt: the question is its options («14.30 Uhr» / «14:30 Uhr»).
      if (item.kind === "convention" && !item.german) return item.options.join(" / ");
      return [item.german ?? item.said, item.focus && item.said ? `«${item.focus}»` : undefined].filter(Boolean).join(" — ");
  }
}

/**
 * The item as a learner carries it away: the Zurich side, and its German.
 *
 * `answerOf` is "what was right", and for a meaning question that is German —
 * so the recap after a sitting printed «reden» in the dialect's colour under
 * "look again", when the word missed was «rede». Here each side says which
 * side it is, and the recap shows both.
 */
export function recapOf(item: PracticeItem): { dialect: string; german?: string } {
  switch (item.kind) {
    case "verify":
      return { dialect: item.said, german: item.truth };
    case "spot":
      return { dialect: item.line, german: item.bridge };
    case "translate":
    case "build":
      return { dialect: item.answer, german: item.prompt };
    case "recall":
      return { dialect: item.prompt, german: item.answer };
    case "cloze":
    case "pick":
      return { dialect: answerOf(item), german: item.bridge };
    // `answerOf` already says the article WITH its noun («s Velo»); adding the
    // noun again printed «das Fieber Fieber» at the end of a sitting.
    case "article":
      return { dialect: answerOf(item), german: item.bridge };
    case "register":
    case "convention":
      // Neither side is dialect for a Zurich course: both are German, the
      // blunt word and the polite one. The polite one is what to carry away.
      // A regional word has no prompt (`convention.ts`); its other side is
      // the word used elsewhere.
      return { dialect: answerOf(item), german: item.german ?? item.slots?.other };
    case "reply":
    case "gist":
    case "transform":
    case "clock":
    case "meaning":
      return item.optionsIn === "target"
        ? { dialect: answerOf(item), german: item.german }
        : { dialect: item.focus ?? item.said ?? "", german: answerOf(item) };
    default:
      return { dialect: answerOf(item) };
  }
}
