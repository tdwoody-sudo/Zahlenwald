import { test, expect } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { chapterMissions, expected } from "../src/families.js";
import { initial, canConfirm, travelCount } from "../src/board-state.js";
import { LearnerProfile, TaskFamilyRegistry as registry } from "../src/reference/learning-engine.js";
import { walkthrough } from "./walkthrough.js";

const entries = chapterMissions.flatMap((mission, index) => mission.families.map(id => [id, index]));
const current = (page, id) => page.evaluate(id => JSON.parse(localStorage.getItem("zahlenwald-v2")).profiles[id].learning.world.active, id);
const press = (page, name) => page.getByRole("button", { name, exact: true }).click();

async function seed(page, player, family, params, mission) {
  const learning = LearnerProfile.create(player, player);
  const task = registry.create(registry.all[family], params, 10, 1);
  task.draft = initial(task);
  learning.world.mission = mission;
  learning.world.active = task;
  const profiles = Object.fromEntries(["luna", "amelia"].map(id => [id, {
    id, started: id === player, learning: id === player ? learning : {}, voice: false, spells: [],
    story: { seen: ["intro", "arrival", "book", ...chapterMissions.map(m => m.id)] }
  }]));
  await page.goto("/");
  await page.evaluate(profiles => localStorage.setItem("zahlenwald-v2", JSON.stringify({ version: 1, profiles })), profiles);
  await page.reload();
  await press(page, "Weiterspielen");
  await expect(page.locator(".game-scene")).toBeVisible();
  return task;
}

async function enact(page, actions) {
  for (const [action, value] of actions) {
    if (action === "button") await press(page, value);
    if (action === "token") await page.locator(`#board [data-token="${value}"]`).click();
    if (action === "zone") await page.locator(`[data-zone="${value}"] .zone-target`).click({ position: { x: 2, y: 2 } });
    if (action === "number") {
      const field = page.getByRole("textbox", { name: "Zahl" });
      await field.fill(String(value));
      await field.press("Enter");
    }
  }
}

async function complete(page, player) {
  for (let step = 0; step < 5; step++) {
    const active = await current(page, player);
    if (active.result === "correct") return active;
    await enact(page, walkthrough(active));
    await expect.poll(async () => Boolean((await current(page, player)).draft.departing)).toBe(false);
  }
  throw Error("Kein erreichbarer Abschluss");
}

async function retry(page, task) {
  const { draft, kind, a, b, mechanic } = task;
  if (draft.phase === "move" || draft.phase === "pair" || draft.phase === "travel") {
    const label = draft.phase === "travel" && travelCount(task) ? "Lichttor" : "Bestätigen";
    if (kind === "discover") await press(page, label);
    await press(page, label);
    return;
  }
  if (kind === "swap") return press(page, "Unterschiedlich viele");
  if (kind === "select") return enact(page, [["zone", draft.tokens.filter(t => t.group === "left").length === a ? "right" : "left"]]);
  if (mechanic === "compare") return enact(page, [a === b ? ["zone", "left"] : ["button", "Gleich viele"]]);
  return enact(page, [["number", expected(task) === 0 ? 1 : 0]]);
}

test.describe.configure({ mode: "parallel" });

for (let batch = 0; batch < 5; batch++) {
  test("Revision 5 Leitfälle und Hilfe " + (batch + 1), async ({ page, isMobile }, info) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const player = isMobile ? "amelia" : "luna";
    const records = {};
    for (const [family, index] of entries.slice(batch * 6, (batch + 1) * 6)) {
      const definition = registry.all[family];
      const choices = registry.candidates(definition, 10);
      let params = choices.find(values => {
        if (values[0] < 2) return false;
        const task = registry.create(definition, values, 10, 1);
        task.draft = initial(task);
        return !canConfirm(task) || task.kind === "discover";
      }) ?? choices[0];
      if (family === "split-reorder") params = [6, 1];
      if (family === "split-missing") params = [3, 3];
      const task = await seed(page, player, family, params, index);
      await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath(family + "-H0.png") });
      await retry(page, task);
      await expect(page.locator("#task")).toContainText("Schau noch einmal genau hin.");
      for (let level = 1; level <= 4; level++) {
        await press(page, "Hilfe");
        expect((await current(page, player)).help).toBe(level);
      }
      expect((await current(page, player)).result).toBe("demonstrated");
      await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath(family + "-H4.png") });
      await press(page, "Weiter");
      const next = await current(page, player);
      expect(next.id).not.toBe(task.id);
      const solved = await complete(page, player);
      records[family] = { example: task.id, skill: task.skill, start: task.draft, error: "retry", help: [0,1,2,3,4], solved: solved.id };
    }
    await writeFile(info.outputPath("leitfaelle.json"), JSON.stringify(records, null, 2));
  });
}

test("all eight I09 templates and both round-trip families", async ({page,isMobile}, info) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const player = isMobile ? "amelia" : "luna";
  const fixtures = [
    ["inverse-groups",[7,5,0],8], ["inverse-groups",[3,3,1],8], ["inverse-groups",[7,5,2],8],
    ...Array.from({length:5}, (_, variant) => ["story-action",[6,3,variant],8]),
    ["inverse",[5,2],8], ["inverse",[5,0],8], ["missing-inverse",[5,2],6]
  ];
  for (const [family,params,index] of fixtures) {
    const task = await seed(page,player,family,params,index);
    await page.screenshot({scale:"css",timeout:20000,path:info.outputPath(task.id.replaceAll(":","-")+".png")});
    const solved = await complete(page,player);
    expect(solved.result).toBe("correct");
  }
});

test("six plus one becomes five plus two without losing seven", async ({page,isMobile}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const player = isMobile ? "amelia" : "luna";
  await seed(page, player, "split-reorder", [6,1], 2);
  const number = page.getByRole("textbox", { name: "Zahl" });
  await expect(number).toHaveCount(0);
  await enact(page, [["token", "left0"], ["zone", "right"]]);
  await page.reload();
  await press(page, "Weiterspielen");
  await expect(page.locator('[data-zone="left"] [data-token]')).toHaveCount(5);
  await expect(page.locator('[data-zone="right"] [data-token]')).toHaveCount(2);
  await press(page, "Bestätigen");
  await expect(number).toBeVisible();
  await enact(page, [["number",6]]);
  await expect(page.locator("#task")).toContainText("Schau noch einmal genau hin.");
  await enact(page, [["number",7]]);
  await expect(page.locator("#task")).toHaveText("5 + 2 = 7");
  await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath("5-plus-2-bleibt-7.png") });
});

test("concealment remains equally visible at zero and reveals only after success", async ({page,isMobile}, info) => {
  const player = isMobile ? "amelia" : "luna";
  const size = [];
  for (const [a,b] of [[3,3],[7,5]]) {
    await seed(page, player, "split-missing", [a,b], 2);
    const cover = page.getByRole("img", { name: "Verdeckte Teilmenge" });
    await expect(cover).toBeVisible();
    size.push((await cover.boundingBox()).height);
    const hidden = page.locator('[data-zone="right"] [data-token]');
    await expect(hidden).toHaveCount(0);
    await enact(page, [["number",a-b+1]]);
    await expect(cover).toBeVisible();
    await enact(page, [["number",a-b]]);
    await expect(cover).toHaveCount(0);
    await expect(hidden).toHaveCount(a-b);
    await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath(`verdeckt-${a}-${b}.png`) });
  }
  expect(size[0]).toBe(size[1]);
});
