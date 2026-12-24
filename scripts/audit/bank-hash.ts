import { createHash } from "node:crypto";
const t = performance.now();
const { courseData } = await import("../../lib/course/data.ts");
for (const id of ["gsw-zh", "de-ch", "fr-ch"]) {
  const d: any = courseData(id);
  const plain = (v: unknown) => JSON.stringify(v, (_k, x) => (x instanceof Map ? [...x] : x instanceof Set ? [...x] : x));
  const h = (v: unknown) => createHash("sha256").update(plain(v)).digest("hex").slice(0, 16);
  console.log("HASH", id, "bank", h(d.bank), "runs", h(d.runScenes), "reading", h(d.reading), "items", d.bank.items.length);
}
console.log("TIME", Math.round(performance.now() - t), "ms");
