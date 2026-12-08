import { test, expect } from "@playwright/test";
import { initial } from "../src/board-state.js";
import { LearnerProfile, TaskFamilyRegistry } from "../src/reference/learning-engine.js";
import { chapterMissions } from "../src/families.js";

async function openTask(page, family, params, mission) {
  const learning = LearnerProfile.create("luna", "Luna");
  const task = TaskFamilyRegistry.create(TaskFamilyRegistry.all[family], params, 10, 1);
  task.draft = initial(task);
  learning.world.mission = mission;
  learning.world.sequence = 1;
  learning.world.active = task;
  const profiles = {
    luna: { id:"luna",started:true,learning,voice:false,spells:[],story:{seen:["intro","arrival",...chapterMissions.map(m=>m.id)]} },
    amelia: { id:"amelia",started:false,learning:{},voice:false,spells:[],story:{} }
  };
  await page.goto("/");
  await page.evaluate(profiles => localStorage.setItem("zahlenwald-v2",JSON.stringify({version:1,profiles})),profiles);
  await page.reload();
  await page.getByRole("button",{name:"Weiterspielen"}).click();
  return task;
}

test("redistribute 1 + 8 to 3 + 6, accept nine and continue", async ({page}) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const task = await openTask(page, "split-reorder", [1,8], 2);
  const left = page.locator('[data-zone="left"]');
  const right = page.locator('[data-zone="right"]');
  for (const id of ["right0","right1"]) {
    await right.locator(`[data-token="${id}"]`).click();
    await left.locator(".zone-target").click({position:{x:2,y:2}});
  }
  await expect(left.locator(".numari")).toHaveCount(3);
  await expect(right.locator(".numari")).toHaveCount(6);
  await page.getByRole("button",{name:"Bestätigen"}).click();
  const answer = page.getByRole("textbox",{name:"Zahl"});
  await answer.fill("9");
  await answer.press("Enter");
  await expect(page.locator("#task")).toContainText("9");
  await page.getByRole("button",{name:"Weiter",exact:true}).evaluate(button => { button.click(); button.click(); });
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("zahlenwald-v2")).profiles.luna.learning.world.active?.id)).not.toBe(task.id);
  await expect(page.locator(".game-scene")).toBeVisible();
  expect(errors).toEqual([]);
});


test("the zero question leads to the visibly empty island", async ({page}) => {
  await openTask(page, "select-quantity", [0,4], 0);
  await expect(page.locator("#task")).toHaveText("Auf welcher Insel sind keine Lumis?");
  await expect(page.locator('[data-zone="left"] .numari')).toHaveCount(0);
  await expect(page.locator('[data-zone="right"] .numari')).toHaveCount(4);
  await page.getByRole("button",{name:"Erste Gemeinschaft",exact:true}).click();
  await expect(page.getByRole("button",{name:"Weiter",exact:true})).toBeEnabled();
});
