export {};
const { courseData } = await import("../../lib/course/data.ts");
const { failures, solversFor } = await import("../../lib/domain/questions/standard.ts");
const { bridgeGrammar } = await import("../../lib/variety/pack.ts");
const { CARE_READINGS } = await import("../../lib/variety/packs/authored/care-gist.ts");
const MORE: Record<string, [string[], string[]]> = {
  "rang-twice": [["He called for help two times", "He needed somebody two times"], ["He got out of bed two times", "He was awake at two", "He fell two times", "He slept only two hours", "He rang his family two times", "He asked for a second blanket"]],
  "daughter-comes-by": [["Her daughter will visit today", "Expect a visitor for her today", "She is getting a visit today"], ["Her daughter visited yesterday", "She will visit her daughter", "Her daughter will ring today", "She is going out with her daughter", "Her daughter cannot come today", "Her daughter left this afternoon", "She is moving in with her daughter"]],
  "dizzy": [["She could fall if you hurry", "She might fall if she gets up fast"], ["She is cold and wants a blanket", "She is hungry and wants to hurry", "She has a pain in her leg", "She wants to get up alone", "She has slept badly again", "She is annoyed with you", "She would rather stay in bed all day"]],
  "not-alone": [["He wants you to come back soon", "You should not be away for long", "He is afraid of being by himself"], ["He wants some time on his own", "He wants to sleep a little", "He wants to ring his family", "You should not disturb him now", "You should leave the door shut", "He does not need you any more"]],
  "glad-to-hear": [["She is happy with your news", "Her mother was worse last week", "Your news is a relief to her"], ["She was tired herself last week", "She is worried by your news", "She was here last week", "Her mother was better last week", "She has heard it already", "She wants to know more about last week"]],
  "what-the-doctor-said": [["She asks for medical news", "She wants to hear the result", "She wants medical information"], ["She asks to speak to the doctor", "She asks when the doctor comes", "She asks for another doctor", "She has spoken to the doctor", "She wants to change the doctor", "She thanks you for the doctor"]],
  "visit-on-sunday": [["She would like to come at the weekend", "She asks if she may come", "She is planning a visit"], ["She was there at the weekend", "She cannot come at the weekend", "She wants to take her mother home", "She asks who came at the weekend", "She asks if her mother may go out", "She is cancelling a visit", "She asks when lunch is"]],
  "in-the-records": [["You can look everything up", "You can read about it later", "Nothing has to be added"], ["You still have to note it all", "Some of the notes are missing", "You should tell the others", "You have to write it down now", "The notes will come later", "You should ask the doctor for it"]],
  "better-again": [["You can carry on now", "She is ready to go on", "The dizziness is over"], ["You should call the nurse", "She has to lie down again", "It is getting worse", "She needs another minute", "She does not want to get up", "She is feeling sick now"]],
  "down-to-the-knee": [["The pain runs down his leg", "His whole upper leg hurts", "It hurts below the hip as well"], ["Only the knee is painful", "The pain runs up his back", "The knee is swollen", "It hurts only in the hip", "It started in his foot", "It stops when he bends his leg", "The other leg hurts as well"]],
  "give-her-my-love": [["You should pass something on", "You should greet her mother", "She sends her mother a greeting"], ["You should ring her back", "You should keep the call a secret", "You should wake her mother", "You should bring her mother to the phone", "She will write to her mother", "She will ring her mother herself", "You should visit her mother"]],
};
for (const id of ["de-ch", "fr-ch"]) {
  const d: any = courseData(id as never);
  const scenes = new Map(d.situations.flatMap((x: any) => x.situations).map((s: any) => [s.id, s]));
  let grammar: any; try { grammar = bridgeGrammar(d.pack); } catch { grammar = undefined; }
  const solvers = solversFor(grammar);
  for (const row of CARE_READINGS) {
    const prompt = (scenes.get(row.scene) as any).phrases[row.line].target;
    const judge = (r: string, w: readonly string[]) => failures({ prompt, options: [r, ...w], answer: 0 }, { grammar, solvers });
    const more = MORE[row.id];
    if (!more) { const f = judge(row.right, row.wrong); if (f.length) console.log("STILL", id, row.id, f.join(",")); continue; }
    console.log("ROW", id, row.id, "now:", judge(row.right, row.wrong).join(",") || "ok");
    const [rights, w] = more;
    rights.forEach((r, ri) => { for (let a = 0; a < w.length; a++) for (let b = a + 1; b < w.length; b++) for (let c = b + 1; c < w.length; c++) if (judge(r, [w[a]!, w[b]!, w[c]!]).length === 0) console.log("OK", id, row.id, `${ri}|${a}${b}${c}`); });
  }
}
