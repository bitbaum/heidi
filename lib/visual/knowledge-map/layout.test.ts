import { test } from "node:test";
import assert from "node:assert/strict";
import { approxMeasure, layoutMap, overlaps, wrap } from "./layout.ts";
import type { MapLayout, Rect } from "./types.ts";

const LABELS = [
  "Tram", "Beim Bäcker", "Nach dem Weg fragen", "Auf der Gemeinde", "Die Wohnungsbesichtigung", "Badi",
  "Arztpraxisempfangsschalter", "Am Apéro", "Ein Nein, das nicht so klingt", "Verein", "Post", "Im Restaurant",
  "Нет прошедшего времени", "Возле квартиры: передача", "Coiffeur", "Kleine Wörter, grosse Wirkung",
];

function course(clusters: number, perCluster: number) {
  const cs = Array.from({ length: clusters }, (_, c) => ({ id: `c${c}`, label: c === 1 ? "Pflege und Betreuung im Heim" : `Bereich ${c}` }));
  const nodes = cs.flatMap((cluster, c) =>
    Array.from({ length: perCluster + (c % 3) * 5 }, (_, i) => ({
      id: `${cluster.id}-n${i}`,
      cluster: cluster.id,
      label: LABELS[(c * 7 + i) % LABELS.length]!,
      weight: ((i * 37) % 100) / 100,
    })),
  );
  return { clusters: cs, nodes };
}

function rects(layout: MapLayout): { what: string; rect: Rect }[] {
  return [
    ...layout.nodes.map((n) => ({ what: `label ${n.id}`, rect: n.label.rect })),
    ...layout.nodes.map((n) => ({ what: `circle ${n.id}`, rect: { x: n.x - n.r, y: n.y - n.r, w: 2 * n.r, h: 2 * n.r } })),
    ...layout.clusters.map((c) => ({ what: `heading ${c.id}`, rect: c.heading.rect })),
  ];
}

for (const width of [320, 390, 768, 1100]) {
  test(`at ${width}px no label, circle or heading meets another, and nothing leaves the width`, () => {
    // The content width of a 320px phone is narrower still: test it too.
    for (const w of [width, width - 40]) {
      const layout = layoutMap(course(8, 6), w);
      const all = rects(layout);
      for (let i = 0; i < all.length; i++) {
        const a = all[i]!;
        assert.ok(a.rect.x >= -0.5 && a.rect.x + a.rect.w <= w + 0.5, `${a.what} leaves the ${w}px width`);
        for (let j = i + 1; j < all.length; j++) {
          const b = all[j]!;
          // A node's own circle sits above its own label, in its own box.
          if (a.what.split(" ")[1] === b.what.split(" ")[1]) continue;
          assert.ok(!overlaps(a.rect, b.rect), `${a.what} meets ${b.what} at ${w}px`);
        }
      }
      // Every node's label and circle stay in the node's own box, and boxes do not meet.
      for (const n of layout.nodes) {
        const inside = (r: Rect) => r.x >= n.box.x - 0.5 && r.x + r.w <= n.box.x + n.box.w + 0.5 && r.y >= n.box.y - 0.5 && r.y + r.h <= n.box.y + n.box.h + 0.5;
        assert.ok(inside(n.label.rect), `label of ${n.id} leaves its box`);
        assert.ok(inside({ x: n.x - n.r, y: n.y - n.r, w: 2 * n.r, h: 2 * n.r }), `circle of ${n.id} leaves its box`);
      }
      for (let i = 0; i < layout.nodes.length; i++)
        for (let j = i + 1; j < layout.nodes.length; j++)
          assert.ok(!overlaps(layout.nodes[i]!.box, layout.nodes[j]!.box), `${layout.nodes[i]!.id} and ${layout.nodes[j]!.id} share space`);
    }
  });
}

test("the same input gives the same map, every time", () => {
  const input = course(8, 6);
  assert.deepEqual(layoutMap(input, 390), layoutMap(structuredClone(input), 390));
  assert.deepEqual(JSON.stringify(layoutMap(input, 1100)), JSON.stringify(layoutMap(input, 1100)));
});

test("a phone gets one column, a wide screen several, and the order of nodes is kept", () => {
  const input = course(8, 6);
  const phone = layoutMap(input, 390);
  assert.equal(new Set(phone.clusters.map((c) => c.box.x)).size, 1);
  const wide = layoutMap(input, 1100);
  assert.ok(new Set(wide.clusters.map((c) => c.box.x)).size >= 3);
  assert.deepEqual(phone.nodes.map((n) => n.id), input.nodes.map((n) => n.id));
  assert.ok(wide.height < phone.height);
});

test("a heavier node is drawn larger, within the bounds", () => {
  const layout = layoutMap(
    {
      clusters: [{ id: "a", label: "A" }],
      nodes: [
        { id: "small", cluster: "a", label: "x", weight: 0 },
        { id: "big", cluster: "a", label: "y", weight: 1 },
      ],
    },
    320,
  );
  const [small, big] = layout.nodes;
  assert.ok(small!.r < big!.r);
  assert.equal(small!.r, 5);
  assert.equal(big!.r, 14);
});

test("a label wraps between words, and a word is cut only when it cannot fit the column at all", () => {
  assert.deepEqual(wrap("Ein Nein, das nicht so klingt", 104, 280, 12, approxMeasure).join(" "), "Ein Nein, das nicht so klingt");
  assert.ok(wrap("Ein Nein, das nicht so klingt", 104, 280, 12, approxMeasure).length > 1);
  // Wider than the soft limit, narrower than the column: kept whole.
  assert.deepEqual(wrap("Arztpraxisempfangsschalter", 104, 280, 12, approxMeasure), ["Arztpraxisempfangsschalter"]);
  // Wider than the column: cut, and nothing lost.
  const cut = wrap("Arztpraxisempfangsschalter", 60, 60, 12, approxMeasure);
  assert.ok(cut.length > 1);
  assert.equal(cut.join(""), "Arztpraxisempfangsschalter");
});

test("the mesh links neighbours of one cluster only", () => {
  const layout = layoutMap(course(3, 9), 390);
  const clusterOf = new Map(layout.nodes.map((n) => [n.id, n.cluster]));
  assert.ok(layout.mesh.length > 0);
  for (const [a, b] of layout.mesh) assert.equal(clusterOf.get(a), clusterOf.get(b));
});

test("an empty cluster takes no space", () => {
  const layout = layoutMap({ clusters: [{ id: "a", label: "A" }, { id: "b", label: "B" }], nodes: [{ id: "n", cluster: "b", label: "n", weight: 0.5 }] }, 320);
  assert.deepEqual(layout.clusters.map((c) => c.id), ["b"]);
  assert.equal(layout.clusters[0]!.box.y, 0);
});
