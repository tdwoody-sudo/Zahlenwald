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
  await page.goto(process.env.K1_VISUAL === "1" ? "/?grafik=09" : "/");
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


for (const [a, b] of [[0, 0], [5, 0], [5, 5], [10, 4]]) {
  test(`K1 concealment ${a} total and ${b} visible`, async ({page}, info) => {
    test.setTimeout(60_000);
    test.skip(process.env.K1_VISUAL !== "1", "Visual handoff test route");
    await openTask(page, "split-missing", [a,b], 2);
    const bush = page.getByRole("img", {name:"Verdeckte Teilmenge"});
    await expect(bush).toBeVisible();
    await expect(page.locator(".calibrated-island")).toHaveCount(1);
    await expect(page.locator(".anchored-plant, .distant-island, .butterfly-layer")).toHaveCount(0);
    await expect(page.locator(".numari:not([hidden])")).toHaveCount(b);
    await expect(page.locator(".numari[hidden]:disabled")).toHaveCount(a - b);
    await expect(bush).toHaveCSS("z-index", "300");
    await page.screenshot({scale: "css", timeout: 20000, path: info.outputPath("verdeckt.png")});
    const answer = page.getByRole("textbox", { name: "Zahl" });
    const submit = page.getByRole("button", { name: "Antwort prüfen" });
    await answer.fill(String((a - b + 1) % 11));
    await submit.click();
    await expect(page.locator("#task")).toContainText("Schau noch einmal");
    await expect(bush).toBeVisible();
    await answer.fill(String(a - b));
    await submit.click();
    await expect(bush).toHaveCount(0);
    await expect(page.locator(".numari:not([hidden])")).toHaveCount(a);
    await expect(page.getByRole("button", {name:"Weiter", exact:true})).toBeEnabled();
  });
}

test("K1 portal opens, moves travelers and closes", async ({page}, info) => {
  test.setTimeout(60_000);
  test.skip(process.env.K1_VISUAL !== "1", "Visual handoff test route");
  await openTask(page, "travel-portal", [5, 2], 5);
  const gate = page.getByRole("button", {name:"Lichttor"});
  for (const id of ["left0","left1"]) {
    await page.locator(`[data-token="${id}"]`).click();
  }
  const states = await gate.evaluateHandle(element => {
    const seen = [];
    new MutationObserver(() => seen.push(element.dataset.state)).observe(element, {
      attributes: true, attributeFilter: ["data-state"]
    });
    return seen;
  });
  await gate.click();
  await expect(page.getByRole("button",{name:"Weiter",exact:true})).toBeEnabled();
  expect(await states.jsonValue()).toEqual(["opening", "active", "closing", "idle"]);
  await page.screenshot({scale: "css", timeout: 20000, path: info.outputPath("portal-nach-reise.png")});
});

test("K1 drag keeps the native sprite through flight and landing", async ({page, isMobile}, info) => {
  test.setTimeout(60_000);
  test.skip(process.env.K1_VISUAL !== "1", "Visual handoff test route");
  await openTask(page, "split-reorder", [1,8], 2);
  const piece = page.locator('[data-token="right0"]');
  const from = await piece.boundingBox();
  const goal = page.locator('[data-zone="left"] .zone-target');
  const to = await goal.boundingBox();
  const x = from.x + from.width / 2, y = from.y + from.height / 2;
  const destination = { x: to.x + to.width * .42, y: to.y + to.height * .64 };
  const proxy = page.locator(".drag-proxy .sprite");
  const animations = await page.locator("#board").evaluateHandle(board => {
    const seen = [];
    new MutationObserver(changes => {
      for (const change of changes) {
        const node = change.target;
        if (node.dataset.token === "right0" && node.closest('[data-zone="left"]')) {
          seen.push(change.oldValue, node.dataset.animation);
        }
      }
    }).observe(board, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["data-animation"] });
    return seen;
  });
  if (isMobile) {
    const session = await page.context().newCDPSession(page);
    const touch = (type, x, y) => session.send("Input.dispatchTouchEvent", {
      type, touchPoints: type === "touchEnd" ? [] : [{ x, y }]
    });
    await touch("touchStart", x, y);
    await touch("touchMove", destination.x, destination.y);
    await expect(proxy).toBeVisible();
    await touch("touchEnd");
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(destination.x, destination.y, {steps: 8});
    await expect(proxy).toBeVisible();
    await page.mouse.up();
  }
  const moved = page.locator('[data-zone="left"] [data-token="right0"]');
  await expect(moved.locator(".sprite")).toBeVisible();
  await expect(moved).toHaveAttribute("data-animation", "idle");
  expect(await animations.jsonValue()).toEqual(expect.arrayContaining(["fly", "drop", "idle"]));
  await expect(moved).toHaveAttribute("data-community", "right");
  expect(await moved.evaluate(element => getComputedStyle(element, "::after").content)).toBe('"◇"');
  await page.screenshot({scale: "css", timeout: 20000, path: info.outputPath("nach-landung.png")});
});

test("the number result uses zero, singular and plural", async ({page}) => {
  test.setTimeout(60_000);
  for (const [amount, label] of [[0, "Keine Lumis"], [1, "Ein Lumi"], [2, "Zwei Lumis"]]) {
    await openTask(page, "count-field", [amount, 0], 0);
    const answer = page.getByRole("textbox", { name: "Zahl" });
    await answer.fill(String(amount));
    await answer.press("Enter");
    await expect(page.locator("#task")).toHaveText(label);
  }
});
