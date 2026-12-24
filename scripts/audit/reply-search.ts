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
const POOL: Record<string, string> = {"de-ch": "registration-office:13 registration-office:8 registration-office:5 supermarket:10 doctor-by-phone:5 doctor-by-phone:7 doctor-by-phone:9 train-counter:4 train-counter:9 parcel-pickup:16 bank-account:5 job-interview:9 job-interview:13 pharmacy-counter:13 pharmacy-counter:15 morning-care:15 appointment-email:11 handover:13 relative-phone:4", "fr-ch": "municipality:3 municipality:12 municipality:15 team-meeting:7 team-meeting:11 doctor:1 doctor:3 doctor:5 pharmacy:9 post-office:8 shopping:9 shopping:11 appointment:3 tram:5 sick-call:3 morning-care:15 relative-phone:4 restaurant:14 bakery:7 health-insurance:13"};
const PAIRS: Record<string, Record<string, string>> = {"de-ch": {"registration-office:2": "registration-office:8 pharmacy-counter:13 registration-office:5", "supermarket:14": "supermarket:10 pharmacy-counter:13 handover:13", "parcel-pickup:10": "supermarket:10 parcel-pickup:16 handover:13 pharmacy-counter:13", "doctor-by-phone:2": "pharmacy-counter:13 registration-office:5", "pharmacy-counter:1": "registration-office:5 morning-care:15 supermarket:10 pharmacy-counter:13", "pharmacy-counter:14": "pharmacy-counter:13 supermarket:10", "job-interview:0": "handover:13 pharmacy-counter:13", "job-interview:4": "job-interview:9 bank-account:5", "job-interview:8": "", "first-workday:1": "handover:13 pharmacy-counter:13", "morning-care:14": "registration-office:8", "relative-phone:3": "", "relative-phone:14": "handover:13 train-counter:9 appointment-email:11", "handover:12": "", "flat-viewing:0": "handover:13 appointment-email:11 pharmacy-counter:13", "pain:13": "doctor-by-phone:5"}, "fr-ch": {"bakery:2": "shopping:9 post-office:8", "laundry-room:0": "tram:5 appointment:3", "appointment:12": "health-insurance:13 tram:5 municipality:3", "doctor:0": "sick-call:3 pharmacy:9 doctor:3 doctor:5", "doctor:4": "tram:5 doctor:3 bakery:7", "pharmacy:1": "municipality:3 morning-care:15 tram:5 municipality:15", "pharmacy:8": "tram:5 doctor:3 sick-call:3 doctor:1 doctor:5 shopping:9", "pharmacy:11": "tram:5 appointment:3", "municipality:0": "tram:5 team-meeting:11 appointment:3", "municipality:2": "tram:5 morning-care:15", "health-insurance:12": "tram:5", "coffee-break:2": "sick-call:3 doctor:1 relative-phone:4", "sick-call:2": "doctor:1 relative-phone:4 pharmacy:9", "relative-phone:3": "sick-call:3 pharmacy:9", "relative-phone:14": "team-meeting:11 tram:5 bakery:7", "morning-care:14": "", "handover:12": "tram:5 bakery:7", "team-meeting:4": "tram:5 team-meeting:11"}};
const out: string[] = [];
const ref = (k: string) => { const [scene, line] = k.split(":"); return { scene, line: Number(line) }; };
let seed = 11; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
for (const [heard, not] of Object.entries(PAIRS[id]!)) {
  const h = ref(heard), rk = `${h.scene}:${h.line + 1}`;
  const prompt = text(h).target, right = text(ref(rk)).target;
  const keys = POOL[id]!.split(" ").filter((k) => k !== rk && !not.split(" ").includes(k));
  const ok: string[] = [];
  let n = 0;
  for (let a = 0; a < keys.length; a++) for (let b = a + 1; b < keys.length; b++) for (let c = b + 1; c < keys.length; c++) {
    n++;
    const three = [keys[a]!, keys[b]!, keys[c]!];
    if (failures({ prompt, options: [right, ...three.map((k) => text(ref(k)).target)], answer: 0 }, { grammar, solvers }).length === 0) ok.push(three.join(" "));
  }
  ok.sort(() => rnd() - 0.5);
  out.push(`## ${heard} ${prompt} -> ${right}: ${ok.length} of ${n}`, ...ok.slice(0, 14).map((x) => "   " + x));
}
console.log(out.join("\n"));
