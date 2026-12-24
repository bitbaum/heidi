export {};
const R = "../../lib/";
const { courseData } = await import(R + "course/data.ts");
const { failures, solversFor } = await import(R + "domain/questions/standard.ts");
const { bridgeGrammar } = await import(R + "variety/pack.ts");
const id = process.argv[2]!;
const { REPLY } = await import(R + `variety/packs/authored/${id}/reply.ts`);
const d: any = courseData(id);
const scenes = new Map<string, any>(d.scenes.map((s: any) => [s.id, s]));
const text = (r: any) => scenes.get(r.scene).phrases[r.line];
const words = (t: string) => t.split(/\s+/).length;
// a reply = a spoken line of the learner that is no question and is not a request to repeat
const says = d.scenes.flatMap((s: any) => s.phrases.map((p: any, line: number) => ({ scene: s.id, line, p })))
  .filter((x: any) => x.p.direction !== "hear" && !/\?/.test(x.p.target) && words(x.p.target) <= 14);
const grammar = (() => { try { return bridgeGrammar(d.pack); } catch { return undefined; } })();
const solvers = solversFor(grammar);
const ALLOW: Record<string, Record<string, string>> = {"de-ch": {"pass-dabei": "train-counter:2 supermarket:10 train-counter:4 parcel-pickup:9 doctor-by-phone:5 train-counter:13 first-workday:2 doctor-by-phone:7", "kundenkarte": "doctor-by-phone:7 registration-office:5 train-counter:2 parcel-pickup:9 train-counter:9 train-counter:4 pharmacy-counter:15 bank-account:5 job-interview:13 parcel-pickup:16 job-interview:9", "einen-sack": "bank-account:5 train-counter:9 job-interview:13 train-counter:2 train-counter:4 appointment-email:11 registration-office:5 doctor-by-phone:7 doctor-by-phone:5", "heute-fahren": "supermarket:10 registration-office:5 doctor-by-phone:5 pharmacy-counter:13 parcel-pickup:16 doctor-by-phone:7 bank-account:5 supermarket:8 appointment-email:11", "wann-anfangen": "registration-office:13 bank-account:5 pharmacy-counter:15 train-counter:9 landlord-letter:2 parcel-pickup:16 job-interview:3 registration-office:5 pharmacy-counter:0"}, "fr-ch": {"carte-de-fidelite": "municipality:3 team-meeting:11 doctor:1 doctor:5 municipality:12 post-office:8 pharmacy:9 shopping:11", "un-cornet": "municipality:3 pharmacy:9 post-office:8 appointment:3 doctor:1 team-meeting:7 sick-call:3 municipality:12", "demi-tarif": "municipality:12 doctor:3 team-meeting:11 bakery:7 shopping:11 pharmacy:9 post-office:8", "vous-etes-combien": "tram:5 municipality:15 shopping:9 doctor:1 sick-call:3 restaurant:14 post-office:12 doctor:5 team-meeting:7 municipality:3 pharmacy:9", "comme-boisson": "bakery:1 appointment:5 coffee-break:3 appointment:11 sick-call:3", "c-est-pour-quoi": "team-meeting:7 pharmacy:9 appointment:3 restaurant:16 municipality:3 shopping:14 restaurant:8 doctor:12", "depuis-quand-en-suisse": "sick-call:3 municipality:15 team-meeting:11 morning-care:15 pharmacy:2 health-insurance:13 pharmacy:9"}};
const out: string[] = [];
const ref = (k: string) => { const [scene, line] = k.split(":"); return { scene, line: Number(line) }; };
for (const [qid, list] of Object.entries(ALLOW[id]!)) {
  const q = REPLY.find((x: any) => x.id === qid)!;
  const prompt = text(q.heard).target, right = text(q.right).target;
  const keys = list.split(" ");
  const ok: string[] = [];
  let n = 0;
  for (let a = 0; a < keys.length; a++) for (let b = a + 1; b < keys.length; b++) for (let c = b + 1; c < keys.length; c++) {
    n++;
    const three = [keys[a]!, keys[b]!, keys[c]!];
    if (failures({ prompt, options: [right, ...three.map((k) => text(ref(k)).target)], answer: 0 }, { grammar, solvers }).length === 0) ok.push(three.join(" "));
  }
  out.push(`## ${qid}: ${ok.length} of ${n}`, ...ok.slice(0, 40).map((x) => "   " + x));
}
const have = new Set(REPLY.map((q: any) => `${q.heard.scene}:${q.heard.line}`));
out.push("## PAIRS");
for (const s of d.scenes) for (let i = 0; i + 1 < s.phrases.length; i++) {
  const h = s.phrases[i], r = s.phrases[i + 1];
  if (have.has(`${s.id}:${i}`) || !/\?/.test(h.target)) continue;
  out.push(`   ${s.id}:${i} [${h.direction}] ${h.target}  ->  [${r.direction}] ${r.target}`);
}
console.log(out.join("\n"));
