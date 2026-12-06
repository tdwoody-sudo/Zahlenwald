import { writeFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { expected } from "../src/families.js";
import { equationChoices } from "../src/board-state.js";

const read = page => page.evaluate(() => JSON.parse(localStorage.getItem("zahlenwald-v2")));
const current = async (page, id) => (await read(page)).profiles[id].learning.world.active;
const press = (page, name) => page.getByRole("button", { name, exact: true }).click();
const zone = (page, group) => page.locator(`[data-zone="${group}"]`);
const token = (page, id) => page.locator(`#board [data-token="${id}"]`);
const target = (page, group) => zone(page, group).locator(".zone-target");

async function move(page, id, group) {
  await token(page, id).click();
  await target(page, group).click({ position: { x: 2, y: 2 } });
}

async function solve(page, task) {
  const { draft, kind, a, b, mechanic } = task;
  const left = draft.tokens.filter(t => t.group === "left");
  const right = draft.tokens.filter(t => t.group === "right");
  const travel = draft.tokens.filter(t => t.group === "travel");
  if (draft.phase === "travel") {
    for (const item of left.slice(0, Math.max(0, b - travel.length))) await move(page, item.id, "travel");
    for (const item of travel.slice(0, Math.max(0, travel.length - b))) await move(page, item.id, "left");
    await press(page, b ? "Lichttor" : "Bestätigen");
    return;
  }
  if (draft.phase === "pair") {
    for (let i = 0; i < Math.min(a, b); i++) {
      await token(page, left[i].id).click();
      await token(page, right[i].id).click();
    }
    await press(page, "Bestätigen");
    return;
  }
  if (draft.phase === "move") {
    const goal = ({ split: b, discover: draft.splits.length ? a - 1 : a, join: a + b,
      build: a, missing: a, inverse: draft.inverseReturning ? b : a })[kind] ?? a + b;
    const twoParts = ["split", "discover", "join"].includes(kind);
    const from = twoParts ? right : draft.tokens.filter(t => t.group === "wagon");
    for (const item of from.slice(0, Math.max(0, goal - left.length))) await move(page, item.id, "left");
    for (const item of left.slice(0, Math.max(0, left.length - goal))) await move(page, item.id, twoParts ? "right" : "wagon");
    await press(page, "Bestätigen");
    return;
  }
  if (mechanic.endsWith("equation")) return press(page, equationChoices(task)[0].label);
  if (kind === "swap") return press(page, "Gleich viele");
  if (kind === "story") return press(page, expected(task) ? "Dazuholen" : "Verreisen");
  if (mechanic === "compare") {
    if (a === b) return press(page, "Gleich viele");
    return target(page, a > b ? "left" : "right").click({ position: { x: 2, y: 2 } });
  }
  if (mechanic === "choose") return target(page, "left").click({ position: { x: 2, y: 2 } });
  const input = page.getByRole("textbox", { name: "Zahl" });
  await input.fill(String(expected(task)));
  await input.press("Enter");
}

test("all families, story scenes, unlocks and chapter finale", async ({ page, isMobile }, info) => {
  test.setTimeout(360_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const id = isMobile ? "amelia" : "luna";
  const name = isMobile ? "Amelia & Yoto" : "Luna & Lottel";
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => { if (response.status() >= 400) errors.push(response.url()); });
  await page.goto("/");
  await page.locator(".character").filter({ hasText: name }).getByRole("button", { name: "Beginnen" }).click();
  await expect(page.locator(".comic img")).toBeVisible();
  await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath("intro.png") });
  await press(page, "Vorlesen");
  const families = new Set();
  const cases = new Map();
  const starts = new Set();
  for (let step = 0; step < 240; step++) {
    await expect(page.locator(".comic, .game-scene, .chapter-end")).toBeVisible();
    if (await page.locator(".chapter-end").count()) break;
    if (await page.locator(".comic").count()) {
      if (!(await page.locator(".comic img").count())) {
        await expect(page.locator(".companion-dialogue")).toBeVisible();
        await expect(page.locator(".story-spread")).toHaveCount(0);
      }
      await press(page, "Weiter");
      continue;
    }
    const task = await current(page, id);
    if (task.result) {
      if (!families.has(task.family)) {
        await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath(task.family + "-erfolg.png") });
      }
      if (!cases.has(task.family)) cases.set(task.family, { id: task.id, params: task.params, result: task.result });
      families.add(task.family);
      await press(page, "Weiter");
      continue;
    }
    if (!starts.has(task.family)) {
      starts.add(task.family);
      await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath(task.family + ".png") });
    }
    await solve(page, task);
  }
  await expect(page.getByText("Kapitel I abgeschlossen")).toBeVisible();
  await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath("abschluss.png") });
  expect(families.size).toBe(30);
  await writeFile(info.outputPath("familieninteraktionen.json"), JSON.stringify(Object.fromEntries(cases), null, 2));
  const { profiles } = await read(page);
  expect(profiles[id].learning.world.completed).toHaveLength(9);
  expect(profiles[id].spells).toEqual(["F01", "F03"]);
  expect(profiles[id === "luna" ? "amelia" : "luna"].started).toBe(false);
  expect(errors).toEqual([]);
  await page.reload();
  await press(page, "Weiterspielen");
  await expect(page.getByText("Kapitel I abgeschlossen")).toBeVisible();
});
