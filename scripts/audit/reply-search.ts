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
const out: string[] = [`says ${says.length}`];
const t0 = Date.now();
for (const q of REPLY) {
  const prompt = text(q.heard).target, right = text(q.right).target;
  const judge = (w: string[]) => failures({ prompt, options: [right, ...w], answer: 0 }, { grammar, solvers });
  const own = q.wrong.map((r: any) => ({ ...r, p: text(r) }));
  const now = judge(own.map((x: any) => x.p.target));
  out.push(`\n## ${q.id}\n  HEARD ${prompt}\n  RIGHT ${right}  [now: ${now.join(",") || "OK"}]`);
  if (now.length === 0) continue;
  const pool = says.filter((x: any) => x.p.target !== right && Math.abs(x.p.target.length - right.length) <= 24);
  const found: [number, any[]][] = [];
  // rank single candidates by how often they take part in a passing triple, over a seeded sample
  let seed = 7; const rnd = (n: number) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
  const stopAt = Date.now() + 14000;
  for (let i = 0; i < 60000 && Date.now() < stopAt; i++) {
    const t = [pool[rnd(pool.length)], pool[rnd(pool.length)], pool[rnd(pool.length)]];
    if (new Set(t.map((x) => x.p.target)).size < 3) continue;
    if (judge(t.map((x) => x.p.target)).length === 0) found.push([0, t]);
  }
  const uses = new Map<string, number>(); const where = new Map<string, any>();
  for (const [, t] of found) for (const x of t) { const k = `${x.scene}:${x.line}`; uses.set(k, (uses.get(k) ?? 0) + 1); where.set(k, x); }
  out.push(`  pool ${pool.length}, passing ${found.length}`);
  for (const [k, n] of [...uses].sort((a, b) => b[1] - a[1]).slice(0, 45)) out.push(`   ${n} ${k} ${where.get(k).p.target}`);
  for (const [, t] of found.slice(0, 60)) out.push("   T " + t.map((x: any) => `${x.scene}:${x.line}`).join(" | "));
}
console.log(out.join("\n"));
console.log(id, "done", Date.now() - t0, "ms");
