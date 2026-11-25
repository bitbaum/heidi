import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { FREE_TASK, nextTask, pointsOf, sayTasks, sceneOfTask, taskById, tasksFrom } from "./tasks.ts";
import { SCENES } from "../../situations/display.ts";

const SCENE = [
  {
    id: "desk",
    phrases: [
      { target: "Grüezi, was chan ich für Sie tue?", bridge: "Guten Tag, was kann ich für Sie tun?", direction: "hear" as const },
      { target: "Ich han en Termin am drü.", bridge: "Ich habe einen Termin um drei.", direction: "say" as const },
      { target: "Ich ha Hueschte, sit zwei Wuche.", bridge: "Ich habe Husten, seit zwei Wochen.", direction: "say" as const },
    ],
  },
  { id: "shop", phrases: [{ target: "Ich hett gern es Brot, bitte.", bridge: "Ich hätte gern ein Brot, bitte.", direction: "say" as const }] },
];

describe("what a learner is asked to say", () => {
  test("only the lines worth producing become tasks, shown as their meaning", () => {
    const tasks = sayTasks(SCENE);
    assert.deepEqual(tasks.map((t) => t.id), ["desk:1", "desk:2", "shop:0"]);
    assert.equal(tasks[0].meaning, "Ich habe einen Termin um drei.");
    assert.equal(tasks[0].model, "Ich han en Termin am drü.");
    assert.equal(tasks[0].scene, "desk");
  });

  test("the points are the clauses of the meaning, and a short tail stays with its clause", () => {
    assert.deepEqual(pointsOf("Ich habe einen Termin um drei."), ["Ich habe einen Termin um drei"]);
    assert.deepEqual(pointsOf("Ich habe Husten, seit zwei Wochen."), ["Ich habe Husten", "seit zwei Wochen"]);
    assert.deepEqual(pointsOf("Ich hätte gern ein Brot, bitte."), ["Ich hätte gern ein Brot, bitte"]);
    assert.deepEqual(pointsOf("Wo ist das? Ich finde es nicht."), ["Wo ist das", "Ich finde es nicht"]);
    assert.deepEqual(pointsOf("  "), []);
  });

  test("the free task comes first and has nothing to be compared with", () => {
    const tasks = tasksFrom(SCENE);
    assert.equal(tasks[0], FREE_TASK);
    assert.deepEqual(FREE_TASK.points, []);
    assert.equal(tasks.length, 4);
  });

  test("an unknown id is the free task", () => {
    const tasks = tasksFrom(SCENE);
    assert.equal(taskById(tasks, "desk:2").model, "Ich ha Hueschte, sit zwei Wuche.");
    assert.equal(taskById(tasks, "nope"), FREE_TASK);
    assert.equal(taskById(tasks, null), FREE_TASK);
  });

  test("the next task goes round, within a scene when one is chosen", () => {
    const tasks = tasksFrom(SCENE);
    assert.equal(nextTask(tasks, "free").id, "desk:1");
    assert.equal(nextTask(tasks, "desk:2").id, "shop:0");
    assert.equal(nextTask(tasks, "shop:0").id, "desk:1");
    assert.equal(nextTask(tasks, "desk:2", "desk").id, "desk:1");
    assert.equal(nextTask([FREE_TASK], "free"), FREE_TASK);
  });

  test("a scene's task list is that scene's, so the rotation cannot leave it", () => {
    // The screen rotates with `nextTask(tasks, id)` and never names a scene.
    // Scoped at the list, that call stays in the scene anyway.
    const tasks = tasksFrom(SCENE, "desk");
    assert.deepEqual(tasks.map((t) => t.id), ["free", "desk:1", "desk:2"]);
    let id = "free";
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) seen.push((id = nextTask(tasks, id).id));
    assert.deepEqual(seen, ["desk:1", "desk:2", "desk:1", "desk:2", "desk:1"]);
    // Naming the scene on the call still works on the full list, from any task.
    assert.equal(nextTask(tasksFrom(SCENE), "shop:0", "desk").id, "desk:1");
    assert.equal(nextTask(tasksFrom(SCENE), "desk:1", "desk").id, "desk:2");
    assert.equal(sceneOfTask(tasks, "desk:2"), "desk");
    assert.equal(sceneOfTask(tasks, "free"), null);
    // A scene nobody speaks in, or one that does not exist, leaves the free task.
    assert.deepEqual(tasksFrom(SCENE, "nowhere"), [FREE_TASK]);
    assert.equal(nextTask(tasksFrom(SCENE, "nowhere"), "free"), FREE_TASK);
    for (const scene of SCENES) {
      const own = tasksFrom(SCENES, scene.id).filter((t) => t.kind === "say");
      assert.ok(own.length > 0, `${scene.id} has nothing to say`);
      assert.ok(own.every((t) => t.scene === scene.id));
    }
  });

  test("the active packs give tasks, each with a meaning, a model line and at least one point", () => {
    const tasks = sayTasks(SCENES);
    assert.ok(tasks.length > 10, `${tasks.length} tasks`);
    assert.equal(new Set(tasks.map((t) => t.id)).size, tasks.length, "ids are unique");
    for (const task of tasks) {
      assert.ok(task.meaning && task.model, task.id);
      assert.ok(task.points.length >= 1, `${task.id} has no point: ${task.meaning}`);
    }
  });
});
