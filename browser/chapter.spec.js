import { writeFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { walkthrough } from "./walkthrough.js";

const read = page => page.evaluate(() => JSON.parse(localStorage.getItem("zahlenwald-v2")));
const current = async (page, id) => (await read(page)).profiles[id].learning.world.active;
const press = (page, name) => page.getByRole("button", { name, exact: true }).click();
const zone = (page, group) => page.locator(`[data-zone="${group}"]`);
const token = (page, id) => page.locator(`#board [data-token="${id}"]`);
const target = (page, group) => zone(page, group).locator(".zone-target");

async function solve(page, task) {
  for (const [action, value] of walkthrough(task)) {
    if (action === "token") await token(page, value).click();
    if (action === "zone") await target(page, value).click({ position: { x: 2, y: 2 } });
    if (action === "button") await press(page, value);
    if (action === "number") {
      const input = page.getByRole("textbox", { name: "Zahl" });
      await input.fill(String(value));
      await input.press("Enter");
    }
  }
}

const k1Visual = process.env.K1_VISUAL === "1";

test("all families, story scenes, unlocks and chapter finale", async ({ page, isMobile }, info) => {
  test.setTimeout(360_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const id = isMobile ? "amelia" : "luna";
  const name = isMobile ? "Amelia & Yoto" : "Luna & Lottel";
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => { if (response.status() >= 400) errors.push(response.url()); });
  await page.goto(k1Visual ? "/?grafik=09" : "/");
  await page.locator(".character").filter({ hasText: name }).getByRole("button", { name: "Beginnen" }).click();
  await expect(page.locator(".comic img")).toBeVisible();
  await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath("intro.png") });
  await press(page, "Vorlesen");
  const families = new Set();
  const cases = new Map();
  const starts = new Set();
  const storyImages = new Set();
  for (let step = 0; step < 240; step++) {
    await expect(page.locator("#board")).not.toHaveAttribute("inert", "");
    await expect(page.locator(".comic, .game-scene:not(.scene-underlay), .chapter-end")).toBeVisible();
    if (await page.locator(".chapter-end").count()) break;
    if (await page.locator(".comic").count()) {
      const image = page.locator(".comic img");
      if (!(await image.count())) {
        await expect(page.locator(".companion-dialogue")).toBeVisible();
        await expect(page.locator(".story-spread")).toHaveCount(0);
      } else if (k1Visual) {
        const source = await image.getAttribute("src");
        const id = source.match(/\/(C-N01|C-S0[1-4])\.webp$/)?.[1];
        if (id && !storyImages.has(id)) {
          expect(source).toBe(`assets/pixellab/k1/${id}.webp`);
          await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth === 1600)).toBe(true);
          storyImages.add(id);
          await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath(id + ".png") });
        }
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
      const evidence = await page.locator(".zone").evaluateAll(zones => zones.map(zone => {
        const surface = zone.querySelector(".island-surface");
        return {
          asset: getComputedStyle(surface).backgroundImage,
          size: [surface.offsetWidth, surface.offsetHeight],
          tokens: [...zone.querySelectorAll(".numari:not([hidden]) .sprite")].map(sprite => ({
            asset: getComputedStyle(sprite).backgroundImage,
            size: [sprite.offsetWidth,sprite.offsetHeight]
          }))
        };
      }));
      expect(evidence.length).toBeGreaterThan(0);
      for (const zone of evidence) {
        expect(zone.asset).toMatch(k1Visual ? /k1\/island-[123]/ : /organic-ground\.png|dec8\/island03\.png/);
        expect(zone.size.every(value => value > 0)).toBe(true);
        for (const token of zone.tokens) {
          expect(token.asset).toMatch(/pixellab.*lumi.*\.png/);
          expect(token.size.every(value => value > 0)).toBe(true);
        }
      }
      await writeFile(info.outputPath(task.family + "-szene.json"), JSON.stringify(evidence));
      await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath(task.family + ".png") });
    }
    await solve(page, task);
  }
  await expect(page.getByText("Kapitel I abgeschlossen")).toBeVisible();
  await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath("abschluss.png") });
  expect(families.size).toBe(30);
  if (k1Visual) expect(storyImages.size).toBe(5);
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
