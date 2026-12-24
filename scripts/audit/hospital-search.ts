import { readFileSync } from "node:fs";
const { courseData } = await import("../../lib/course/data.ts");
const { failures, solversFor, transparent } = await import("../../lib/domain/questions/standard.ts");
const { bridgeGrammar } = await import("../../lib/variety/pack.ts");
const R: any[] = JSON.parse(readFileSync("scripts/audit/hospital-rows.json", "utf8"));
for (const id of ["de-ch", "fr-ch"]) {
  const d: any = courseData(id as never);
  const scenes = new Map(d.situations.flatMap((x: any) => x.situations).map((s: any) => [s.id, s]));
  let grammar: any; try { grammar = bridgeGrammar(d.pack); } catch { grammar = undefined; }
  const solvers = solversFor(grammar);
  console.log("BANK", id, JSON.stringify([...d.bank.checks.keys()]), JSON.stringify(d.bank.asked.filter((i: any) => i.source?.scene && ["emergency","admission","discharge","shift-colleagues"].includes(i.source.scene)).reduce((m: any, i: any) => ((m[i.kind] = (m[i.kind] ?? 0) + 1), m), {})));
  for (const [scene, line, key, de, fr, rights, w] of R) {
    const p = (scenes.get(scene) as any).phrases[line];
    const word = (id === "de-ch" ? de : fr)[0];
    if (p.direction !== "hear" || !p.target.includes(word)) console.log("BADWORD", id, key, word, p.target);
    if (transparent(p.target, p.bridge)) console.log("BADWORD", id, key, "GIVES ITSELF AWAY", p.target);
    const why: Record<string, number> = {};
    rights.forEach((r: string, ri: number) => { for (let a = 0; a < w.length; a++) for (let b = a + 1; b < w.length; b++) for (let c = b + 1; c < w.length; c++) { const f = failures({ prompt: p.target, options: [r, w[a], w[b], w[c]], answer: 0 }, { grammar, solvers }); if (f.length === 0) console.log("OK", id, key, `${ri}|${a}${b}${c}`); else for (const x of f) why[x] = (why[x] ?? 0) + 1; } });
    console.log("WHY", id, key, JSON.stringify(why));
  }
}
