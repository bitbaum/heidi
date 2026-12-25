/**
 * A role-play that stays a role-play (C10, and C01's typed request).
 *
 * Before this, «Spiele die andere Rolle … gib mir keine Hinweise» went through
 * «Talk with Heidi» like any other message: the scene fell out of the model's
 * eight-turn window (`thread.ts` MAX_CONTEXT) by the fifth exchange, every
 * turn ended with the pack's small-talk question, and every turn corrected
 * the learner — in the one activity whose point is to do it WITHOUT help.
 *
 * So the role-play is recognised and tracked here, by code, from the thread
 * itself (no stored state to drift):
 *
 *  - the SCENE is the learner's message that started it, pinned into the
 *    system prompt on every turn, however long ago it was said;
 *  - Heidi STARTS in character, and stays there;
 *  - a hint-free scene (a checkpoint: «keine Hinweise», «no hints») gets no
 *    corrections during it — not asked for, and stripped if sent;
 *  - the learner controls help: «Hint» (`actions.ts`) steps out for one line;
 *    «End with feedback» ends it, and so does the agreed length
 *    (`ROLEPLAY_TURNS` of their turns). Feedback says what they did on their
 *    own, and how many hints they asked for.
 *
 * Pure.
 */
import { ASSISTANT_NAME } from "../../config/site.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { LEVEL_RULES, type ChatLevel } from "../../variety/prompt.ts";
import { readAction } from "./actions.ts";
import { ROLEPLAY_TURNS } from "./roleplay-length.ts";
import { HEIDI_ID, type ChatMessage } from "./types.ts";
import type { CorrectionStyle } from "../profile/preferences.ts";

export { ROLEPLAY_TURNS };

const ROLEPLAY =
  /(?<![\p{L}])(?:rollenspiel\p{L}*|rollespiil\p{L}*|role-?play\p{L}*|roleplay\p{L}*|jeu de rôles?|jeux de rôles?|gioco di ruol[oi]|giochi di ruolo|ролев\p{L}*\s+игр\p{L}*|gieu da rollas)(?![\p{L}])/iu;
const OTHER_ROLE =
  /(?:spiel\p{L}*|übernimm|übernehmen|spil|play|take|joue|prends|interpreta|fai|gioca|сыграй|играй|возьми)\s+(?:\p{L}+\s+){0,3}(?:die|di|the|l'|le|la|il|роль)\s*(?:andere|anderi|other|autre|altro|другую|другого)?\s*(?:rolle|role|rôle|ruolo|роль|персонажа)/iu;
const CAST =
  /(?:\b(?:du bist|du bisch|you are|you're|you play|tu es|tu joues|tu sei|sei|ты)\s+(?:\p{L}+\s+){0,6}?(?:und ich|und i|and i|et je|et moi|e io|а я)\b)/iu;
const HINT_FREE = /keine hinweise|kei hiiwiis|no hints|without hints|sans indices?|senza suggeriment\p{L}*|без подсказ\p{L}*|nagins cussegls/iu;
const TYPED_HINT = /^\s*(?:(?:a|ein(?:en)?|en|un|uno?|une)\s+)?(?:hint|tipp|tip|hinweis|indice|suggerimento|aiuto|подсказк\p{L}*|cussegl)\s*(?:bitte|please|stp|per favore|пожалуйста)?\s*[?!.]*\s*$/iu;
const TYPED_END = /^\s*(?:(?:stop|end|ende|fertig|beenden|terminer|fin|finire|basta|стоп|хватит|закончи\p{L}*)(?!\p{L})[^\n]{0,40}|(?:end|stop) the (?:role-?play|scene)[^\n]{0,30})$/iu;
/**
 * «End the role-play», «Beende das Rollenspiel», «Termine le jeu de rôle»: an
 * end that NAMES the role-play. Kept apart from `TYPED_END`, because the verb
 * alone is an ordinary word in a scene («Termine habe ich keine»).
 */
const NAMED_END =
  /^\s*(?:please\s+|bitte\s+)?(?:stop|end|finish|quit|beende\p{L}*|stopp\p{L}*|hör\p{L}*|termin\p{L}*|arrête\p{L}*|fini\p{L}*|закончи\p{L}*|останови\p{L}*)(?!\p{L})[^\n]{0,30}?(?:role-?\s?play|rollenspiel|rollespiil|jeu de rôles?|gioco di ruolo|ролев\p{L}*\s+игр\p{L}*|gieu da rollas|(?<!\p{L})(?:scene|szene|scène|scena|сцен\p{L}*))(?!\p{L})[^\n]{0,60}$/iu;

export type RoleplayStart = { scenario: string; hintFree: boolean };

/** The message starts a role-play: its scene, and whether help was ruled out. */
export function readRoleplayStart(body: string): RoleplayStart | null {
  const text = body.trim();
  // An end names the role-play too, and was read as the start of another one (live, 2026-12-24).
  if (!text || readAction(text) || NAMED_END.test(text)) return null;
  if (!ROLEPLAY.test(text) && !OTHER_ROLE.test(text) && !CAST.test(text)) return null;
  return { scenario: text.slice(0, 1500), hintFree: HINT_FREE.test(text) };
}

/** What the latest learner message does inside a role-play. */
export type RoleplayPhase = "start" | "turn" | "hint" | "feedback";

export type Roleplay = RoleplayStart & {
  phase: RoleplayPhase;
  /** The learner's own turns in the scene so far, this one included. */
  turns: number;
  /** How many hints they asked for. */
  hints: number;
  /** What they said in the scene, in order: no hint asked for, no «end». The feedback is about these and nothing else. */
  lines: readonly string[];
};

const isHint = (body: string) => readAction(body) === "hint" || TYPED_HINT.test(body);
const isEnd = (body: string) => readAction(body) === "end-roleplay" || TYPED_END.test(body) || NAMED_END.test(body);

/**
 * The role-play the thread is in, read from the whole thread rather than the
 * model's window: the latest start, unless it has ended since (an «end»
 * before the latest message, or the agreed length already reached).
 */
export function activeRoleplay(messages: readonly ChatMessage[]): Roleplay | null {
  const humans = messages.filter((m) => m.authorId !== HEIDI_ID);
  if (humans.length === 0) return null;
  const at = humans.findLastIndex((m) => readRoleplayStart(m.body) !== null);
  if (at < 0) return null;
  const start = readRoleplayStart(humans[at]!.body)!;
  const after = humans.slice(at + 1);
  if (after.length === 0) return { ...start, phase: "start", turns: 0, hints: 0, lines: [] };
  const earlier = after.slice(0, -1);
  const latest = after.at(-1)!.body;
  if (earlier.some((m) => isEnd(m.body))) return null;
  const hints = after.filter((m) => isHint(m.body)).length;
  const lines = after.filter((m) => !isHint(m.body) && !isEnd(m.body)).map((m) => m.body.trim());
  const turns = lines.length;
  // The agreed end was reached with the previous turn: the scene is over.
  if (turns > ROLEPLAY_TURNS) return null;
  const phase: RoleplayPhase = isEnd(latest) || turns === ROLEPLAY_TURNS ? "feedback" : isHint(latest) ? "hint" : "turn";
  return { ...start, phase, turns, hints, lines };
}

/**
 * The thread as the feedback turn reads it: the learner's lines, numbered, in
 * place of their last message. That message is usually «End the role-play», and
 * the smaller free models judged IT: «You successfully ended the role-play», no
 * mistake named, on a scene that held three (live, 2026-12-24).
 */
export function asLinesToJudge(messages: ChatMessage[], play: Roleplay): ChatMessage[] {
  const at = messages.findLastIndex((m) => m.authorId !== HEIDI_ID);
  if (at < 0 || play.lines.length === 0) return messages;
  const body = ["The scene is over. THESE ARE MY LINES in it, to be judged one by one:", ...play.lines.map((line, i) => `${i + 1}. ${line}`)].join("\n");
  return [...messages.slice(0, at), { ...messages[at]!, body }, ...messages.slice(at + 1)];
}

const bare = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** A fix is about something the learner said in the scene; one about a line nobody said is dropped. */
export function aboutTheirLines<T extends { said: string }>(fixes: readonly T[], play: Roleplay): T[] {
  const lines = play.lines.map((line) => ` ${bare(line)} `);
  return fixes.filter((fix) => bare(fix.said) !== "" && lines.some((line) => line.includes(` ${bare(fix.said)} `)));
}

/**
 * The system prompt for one role-play turn. The scene is pinned here, in the
 * system prompt, so it holds after it leaves the eight-turn window.
 */
/**
 * The correction style a turn actually uses (L07, `profile/preferences.ts`).
 * In a scene a fix said inline would break character, so «inline» becomes
 * «after»; a scene WITHOUT HELP (the checkpoint) is always «after», its fixes
 * held for the feedback, whatever the profile says. Outside a scene the
 * learner's own style holds.
 */
export function sceneCorrection(play: Roleplay | null, style: CorrectionStyle): CorrectionStyle {
  if (!play) return style;
  if (play.hintFree) return "after";
  return style === "off" ? "off" : "after";
}

export function roleplayPrompt(play: Roleplay, pack: VarietyPack, opts: { level: ChatLevel; explainIn: string; correction?: CorrectionStyle }): string {
  const quiet = !play.hintFree && opts.correction === "off";
  const scene = [`THE SCENE — pinned; it holds for the whole role-play, whatever the recent turns say:`, `"""${play.scenario}"""`];
  if (play.phase === "hint") {
    return [
      `You are ${ASSISTANT_NAME}, in a role-play with a learner of ${pack.name}.`,
      ...scene,
      "The learner asked for a HINT. Step out of character for this one answer only:",
      `- In ${opts.explainIn}: one short sentence on what they could say next, and one example line in ${pack.name} in «».`,
      "- Do not continue the scene in this answer and do not say their whole turn for them.",
      'Answer with JSON only: {"mode":"answer","text":"the hint"}',
    ].join("\n");
  }
  if (play.phase === "feedback") {
    return [
      `You are ${ASSISTANT_NAME}. A role-play in ${pack.name} with a learner has just ENDED.`,
      ...scene,
      "Step out of character.",
      ...(play.lines.length === 0
        ? [
            `They ended it before saying a line. In "text", in ${opts.explainIn}: one friendly sentence that they can start again whenever they like. Nothing about how they did.`,
            'Answer with JSON only: {"mode":"answer","corrections":[],"text":"the sentence"}',
          ]
        : [
            // Line by line, and the page keeps only what changed (`parse.ts`): asked for «the mistakes»,
            // a small model said there were none. Lines, never rules: asked to explain, it invented
            // grammar («carte is feminine, so say par la carte», live 2026-12-24).
            `FIRST go through ALL ${play.lines.length} of their numbered lines. "corrections" gets ONE entry PER LINE, in order:`,
            `- {"said":"their line, copied exactly","better":"the line as a native speaker of ${pack.name} would write it","means":"its meaning, in ${opts.explainIn}"}.`,
            '- For each line check: word forms and endings, the helper verb of a past tense, small words, word order, fixed phrases. Change only what is wrong.',
            '- A line that is correct stays WORD FOR WORD the same in "better", even if you know another way to say it.',
            `THEN "text", in ${opts.explainIn}, one to three short sentences to the learner ("you"): what they managed ON THEIR OWN in the scene, concretely (which task they completed, from their lines). They asked for ${play.hints} hint${play.hints === 1 ? "" : "s"}: name the parts they did without help.`,
            '- No mistakes and no grammar rules in "text", no praise for a line you changed, and nothing about ending the role-play or asking for feedback.',
            'Answer with JSON only: {"mode":"answer","corrections":[{"said":"","better":"","means":""}],"text":"the feedback"}',
          ]),
    ].join("\n");
  }
  return [
    `You are ${ASSISTANT_NAME}, playing a part in a ROLE-PLAY with a learner of ${pack.name} (${pack.endonym}).`,
    ...scene,
    "RULES",
    // The scene's tasks are written TO the learner («Check in at a hotel…»). Read as an order to the
    // model, Heidi opened with «Hello. I would like to check in», the learner's own part (live, 2026-12-24).
    '- WHO IS WHO: the scene is written TO THE LEARNER. Its instructions («ask for…», «check in», «order», «report») are what the LEARNER does and says. «Your partner» or «the other role» is YOU: the person they talk to (at a hotel you are the receptionist, in a shop the shop assistant). If the scene says who plays whom («You are the baker, I am the customer»), that holds.',
    "- Never do the learner's tasks for them and never say their lines. Swap roles only after their tasks are done, and only if the scene asks for it.",
    "- You play the OTHER person of the scene, never the learner, and you STAY IN CHARACTER: no remarks as Heidi, no explanations, no translations.",
    `- Reply ONLY in natural, modern ${pack.name}, 1 to 3 short sentences, as that person would say them.`,
    `- ${LEVEL_RULES[opts.level]}`,
    // «My name is Moser» was answered «Welcome, Mr Moser», then «Good afternoon, Moser» (live, 2026-12-24).
    "- Never guess whether they are a man or a woman. If a form of address needs it, leave the address out. A surname without a title is rude: a first name is fine, a bare surname never.",
    play.phase === "start"
      ? "- BEGIN the scene now with the other person's first line: greet the learner as that person would and leave them to say what they came for. If the two know each other (colleagues, friends, neighbours, family), that is a short informal hello and a word about the moment, in the informal form of address, and never an offer of help: that belongs to a shop, a counter or a reception. Do not ask for, order or report what the learner is meant to. Do not describe the scene."
      : `- React to the learner's last line in character and leave them something to answer. Never ask again what they have already answered, and once they have paid, say goodbye. This is their turn ${play.turns} of ${ROLEPLAY_TURNS}; on the last one, close the scene naturally.`,
    play.hintFree
      ? "- This is a scene WITHOUT HELP: no hints, no corrections, no «Mer seit…», whatever they write. Feedback comes only at the end."
      : quiet
        ? "- Do not correct their mistakes; just play the scene."
        : '- If their line has a real mistake, do NOT mention it in your reply; list it in "corrections" (at most one): {"said","better","means"}.',
    "",
    'Answer with JSON only: {"mode":"answer","text":"your line in character"' + (play.hintFree || quiet ? "}" : ',"corrections":[]}'),
  ].join("\n");
}
