import { test, expect } from "@playwright/test";
import { initial } from "../src/board-state.js";
import { TaskFamilyRegistry } from "../src/reference/learning-engine.js";

const press = (page, name) => page.getByRole("button", { name, exact: true }).click();
const answer = async (page, value) => {
  const input = page.getByRole("textbox", { name: "Zahl" });
  await input.fill(String(value));
  await input.press("Enter");
};

const scenes = [
  ["Einzelinsel", 1, 5, "Wie viele"], ["Zehnerstruktur", 1, 10, "Wie viele"],
  ["Gemeinschaftsvergleich", 2, 20, "Verbinde"], ["Addition", 3, 10, "mittleren Insel"],
  ["Portalreise", 1, 8, "mitzureisen|Reisegruppe"]
];

test("all five test scenes are playable on the same board without changing saved profiles", async ({ page, isMobile }, info) => {
  test.setTimeout(90_000);
  await page.setViewportSize(isMobile ? {width:820,height:1180} : {width:1280,height:768});
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?spieltest=1");
  const original = await page.evaluate(() => JSON.stringify(localStorage));
  const allWidths = [];
  for (const [index,[name,islands,tokens,instruction]] of scenes.entries()) {
    await press(page, name);
    await expect(page.locator("#task")).toHaveText(new RegExp(instruction));
    await expect(page.locator(".zone")).toHaveCount(islands);
    await expect(page.locator(".numari")).toHaveCount(tokens);
    await expect(page.locator("#menu")).toHaveCSS("border-image-source","none");
    await expect(page.locator("#menu")).toHaveCSS("background-image",/settings\.png/);
    await expect(page.locator("#help")).toHaveCSS("background-image",/star\.png/);
    const metrics = await page.locator(".zone").evaluateAll(zones => zones.map(zone => {
      const surface = zone.querySelector(".island-surface").getBoundingClientRect();
      return {
        left:surface.left, right:surface.right,
        tokens:[...zone.querySelectorAll(".numari")].map(node => {
          const box = node.getBoundingClientRect();
          return { width:box.width, height:box.height, x:box.x, y:box.y, onIsland:box.left + box.width/2 > surface.left && box.right - box.width/2 < surface.right };
        })
      };
    }));
    expect(metrics.flatMap(metric => metric.tokens).every(t => t.onIsland)).toBe(true);
    allWidths.push(...metrics.flatMap(metric => metric.tokens.map(t=>t.width)));
    for (let i=1;i<metrics.length;i++) expect(metrics[i].left).toBeGreaterThan(metrics[i-1].right);
    await page.screenshot({path:info.outputPath(`szene-${index+1}.png`),scale:"css",timeout:20000});
    if (index < 2) await answer(page, tokens);
    if (name === "Gemeinschaftsvergleich") {
      for (let i=0;i<10;i++) {
        await page.locator(`[data-token="left${i}"]`).click();
        await page.locator(`[data-token="right${i}"]`).click();
      }
      await expect(page.locator(".pair-line")).toHaveCount(10);
      await press(page, "Bestätigen");
      await answer(page, 0);
    }
    if (name === "Addition") {
      for (const zone of ["left","right"]) {
        const ids = await page.locator(`[data-zone="${zone}"] [data-token]`).evaluateAll(nodes=>nodes.map(node=>node.dataset.token));
        for (const id of ids) {
          await page.locator(`[data-token="${id}"]`).click();
          await page.locator('[data-zone="goal"] .zone-target').click({position:{x:2,y:2}});
        }
      }
      await press(page, "Bestätigen");
    }
    if (name === "Portalreise") {
      for (let i=0;i<3;i++) await page.locator(`[data-token="left${i}"]`).click();
      await press(page, "Lichttor");
      await expect(page.locator(".numari")).toHaveCount(5);
      await answer(page, 5);
    }
    await press(page, "Weiter");
  }
  expect(new Set(allWidths).size).toBe(1);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).toBe(original);
});

test("20-position capacity occupies the real island in the common renderer", async ({ page }, info) => {
  await page.setViewportSize({width:820,height:1180});
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?spieltest=1");
  await press(page, "Einzelinsel");
  // A geometry fixture for the renderer. The playable chapter stays in its confirmed number range.
  const task = TaskFamilyRegistry.create(TaskFamilyRegistry.all["count-field"], [5,0], 10, 1);
  task.draft = initial(task);
  task.family = "capacity-check";
  task.draft.tokens = Array.from({length:20},(_,i)=>({id:"left"+i,group:"left",community:i%2?"right":"left"}));
  const originalWidth = (await page.locator(".numari").first().boundingBox()).width;
  const positions = await page.evaluate(async task => {
    const { renderBoard } = await import("/src/numari.js");
    const { assets } = await import("/src/assets.js");
    renderBoard(document.getElementById("board"), task, {onToken(){},onZone(){},onAnswer(){},onConfirm(){},onNext(){}});
    const surface = document.querySelector(".island-surface").getBoundingClientRect();
    const [topLeft,,bottomRight] = assets.get("world.island.large").polygon;
    return [...document.querySelectorAll(".numari")].map(node => {
      const rect=node.getBoundingClientRect();
      const x=(rect.x + rect.width * .5 - surface.x)/surface.width;
      const y=(rect.y + rect.height * 60/76 - surface.y)/surface.height;
      return {x,y,width:rect.width,inside:x>=topLeft[0]&&x<=bottomRight[0]&&y>=topLeft[1]&&y<=bottomRight[1]};
    });
  }, task);
  expect(positions).toHaveLength(20);
  expect(positions.filter(p=>!p.inside)).toEqual([]);
  expect(new Set(positions.map(p=>p.x.toFixed(2)+":"+p.y.toFixed(2))).size).toBe(20);
  expect([...new Set(positions.map(p=>p.width))]).toEqual([originalWidth]);
  await page.screenshot({path:info.outputPath("kapazitaet-20.png"),scale:"css",timeout:20000});
});
