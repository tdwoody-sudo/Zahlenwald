import { test, expect } from "@playwright/test";
import { initial } from "../src/board-state.js";
import { LearnerProfile, TaskFamilyRegistry } from "../src/reference/learning-engine.js";

const press = (page, name) => page.getByRole("button", { name, exact: true }).click();
const states = page => page.evaluate(() => JSON.parse(localStorage.getItem("zahlenwald-v2")));

async function saveFixture(page, id, mission, seen, rescued, active = null) {
  const learning = LearnerProfile.create(id, id);
  learning.world.mission = mission;
  learning.world.active = active;
  const profiles = Object.fromEntries(["luna","amelia"].map(profile => [profile, {
    id:profile, started:profile===id, learning:profile===id?learning:{}, spells:[], voice:false, story:{ seen, rescued }
  }]));
  await page.evaluate(profiles => localStorage.setItem("zahlenwald-v2",JSON.stringify({version:1,profiles})),profiles);
  await page.reload();
}

test("arrival starts after intro with the approved portrait-specific recording, persists and replays", async ({page,isMobile}, info) => {
  const id=isMobile?"amelia":"luna";
  const name=isMobile?"Amelia & Yoto":"Luna & Lottel";
  const file=isMobile?"c_sky_a_01_amelia_v1.mp3":"c_sky_l_01_luna_v1.mp3";
  await page.goto("/");
  await page.locator(".character").filter({hasText:name}).getByRole("button",{name:"Beginnen"}).click();
  for(let i=0;i<3;i++) await press(page,"Weiter");
  const recording=page.waitForResponse(response=>response.url().endsWith(file)&&response.ok());
  await press(page,"Weiter");
  await recording;
  await expect(page.locator(".comic img")).toHaveAttribute("src","assets/comics/islands/C-SKY01.webp");
  await page.screenshot({ scale:"css", timeout:20000,path:info.outputPath("ankunft.png") });
  await page.reload();
  await press(page,"Weiterspielen");
  await expect(page.locator(".comic img")).toHaveAttribute("src","assets/comics/islands/C-SKY01.webp");
  await press(page,"Weiter");
  expect((await states(page)).profiles[id].story.seen.filter(event=>event==="arrival")).toHaveLength(1);
  for (;;) {
    await expect(page.locator("#board")).not.toHaveAttribute("inert", "");
    if (await page.locator(".game-scene:not(.scene-underlay)").count()) break;
    await press(page,"Weiter");
  }
  const active=(await states(page)).profiles[id].learning.world.active;
  await press(page,"Menü");
  await press(page,"Ankunft erneut ansehen");
  await press(page,"Weiter");
  await expect(page.locator(".game-scene:not(.scene-underlay)")).toBeVisible();
  expect((await states(page)).profiles[id].learning.world.active).toEqual(active);
  expect((await states(page)).profiles[id].story.seen.filter(event=>event==="arrival")).toHaveLength(1);
});

test("unknown rescue state uses neutral lines while the confirmed journey version remains active", async ({page,isMobile}) => {
  const id=isMobile?"amelia":"luna";
  await page.goto("/");
  await saveFixture(page,id,5,["intro","arrival"],undefined);
  await press(page,"Weiterspielen");
  await expect(page.locator("#task")).toHaveText("Neue Wege über den Wolken");
  if(id==="amelia") await expect(page.locator(".caption")).toContainText("eine andere Waldinsel");
  else {
    await press(page,"Weiter");
    await expect(page.locator(".caption")).toContainText("Und jetzt möchten sie schon weiterreisen?");
  }
  await saveFixture(page,id,9,["intro","arrival"],undefined);
  await press(page,"Weiterspielen");
  await expect(page.locator(".comic img")).toHaveAttribute("src","assets/comics/islands/C-F01.webp");
  await expect(page.locator(".caption")).toContainText(id==="luna"?"haben sich zu einem kleinen Fest versammelt":"Die Lumis haben uns eingeladen");
});

test("reload preserves an in-progress transfer and release blocks missing production art", async ({page,isMobile}, info) => {
  const id=isMobile?"amelia":"luna";
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  const task=TaskFamilyRegistry.create(TaskFamilyRegistry.all["build-quantity"],[3,0],10,1);
  task.draft=initial(task);
  await saveFixture(page,id,0,["intro","arrival","I01"],undefined,task);
  await press(page,"Weiterspielen");
  const lumi=page.locator('[data-token="wagon0"]');
  await lumi.click();
  await press(page,"Erste Gemeinschaft");
  const saved=(await states(page)).profiles[id].learning.world.active;
  expect(saved.draft.tokens.find(token=>token.id==="wagon0").group).toBe("left");
  await page.reload();
  await press(page,"Weiterspielen");
  expect((await states(page)).profiles[id].learning.world.active).toEqual(saved);
  await expect(lumi.locator(".sprite")).toHaveCSS("background-image",/pixellab.*lumi.*\.png/);
  const widths=await page.locator(".numari").evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().width));
  expect(new Set(widths).size).toBe(1);
  await expect(page.locator(".island-surface")).toHaveCount(2);
  await page.screenshot({ scale:"css",timeout:20000,path:info.outputPath("zwei-inseln.png") });
  await page.goto("/?release=1");
  await press(page,"Weiterspielen");
  await expect(page.locator("#task")).toContainText("wartet auf die freigegebenen Inselgrafiken");
  await expect(page.locator(".island-surface")).toHaveCount(0);
  expect((await states(page)).profiles[id].learning.world.active).toEqual(saved);
});

test("cancelling and confirming deletion only affects the selected profile", async ({ page }) => {
  await page.goto("/");
  const learning = LearnerProfile.create("luna", "Luna");
  await saveFixture(page, "luna", 0, ["intro", "arrival"], undefined);
  const original = await states(page);
  original.profiles.amelia = {
    ...original.profiles.amelia,
    started: true,
    story: { seen: ["intro"], pending: { type: "arrival", index: 0 } },
    learning: { ...learning, id: "amelia" }
  };
  await page.evaluate(value => localStorage.setItem("zahlenwald-v2", JSON.stringify(value)), original);
  await page.reload();
  const luna = page.locator(".character").filter({ hasText: "Luna & Lottel" });
  const remove = luna.getByRole("button", { name: "Spielstand löschen" });
  page.once("dialog", dialog => dialog.dismiss());
  await remove.click();
  expect(await states(page)).toEqual(original);
  page.once("dialog", dialog => dialog.accept());
  await remove.click();
  await expect(luna.getByRole("button", { name: "Beginnen" })).toBeVisible();
  expect((await states(page)).profiles.amelia).toEqual(original.profiles.amelia);
  await page.reload();
  await expect(luna.getByRole("button", { name: "Beginnen" })).toBeVisible();
  await press(page, "Weiterspielen");
  await expect(page.locator(".comic img")).toHaveAttribute("src", "assets/comics/islands/C-SKY01.webp");
});
