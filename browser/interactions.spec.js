import { test, expect } from "@playwright/test";
import { initial } from "../src/board-state.js";
import { LearnerProfile, TaskFamilyRegistry } from "../src/reference/learning-engine.js";

const profiles = [ ["luna", "Luna"], ["amelia", "Amelia"] ];
const read = page => page.evaluate(() => JSON.parse(localStorage.getItem("zahlenwald-v2")).profiles);
const press = (page, name) => page.getByRole("button", { name, exact: true }).click();

async function seed(page, fixtures, url = "/") {
  const phase = {
    "build-quantity": 0, "travel-remaining": 5, "compare-groups": 7, "difference-pairs": 7, "count-field": 0
  };
  const save = Object.fromEntries(profiles.map(([id, label]) => {
    const learning = LearnerProfile.create(id, label);
    const [familyId, params] = fixtures[id];
    const task = TaskFamilyRegistry.create(TaskFamilyRegistry.all[familyId], params, 10, 1);
    task.draft = initial(task);
    const story = { seen: ["intro", "book", "I01", "I02", "I03", "I04", "I05", "I06", "I07", "I08"] };
    learning.world.mission = phase[familyId];
    learning.world.active = task;
    return [id, { id, started: true, learning, story, spells: [], voice: false }];
  }));
  await page.goto(url);
  await page.evaluate(profiles => localStorage.setItem("zahlenwald-v2", JSON.stringify({ version: 1, profiles })), save);
  await page.reload();
}

async function start(page, label) {
  await page.locator(".character").filter({ hasText: label }).getByRole("button", { name: "Weiterspielen" }).click();
}

async function drag(page, from, to, touch) {
  const src = await from.boundingBox(), dst = await to.boundingBox();
  const x = src.x + src.width / 2, y = src.y + src.height / 2;
  const dx = dst.x + dst.width / 2, dy = dst.y + dst.height / 2;
  if (!touch) {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(dx, dy, { steps: 10 });
    await page.mouse.up();
    return;
  }
  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let i = 1; i <= 8; i++) {
    await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [
      { x: x + (dx - x) * i / 8, y: y + (dy - y) * i / 8 }
    ] });
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await session.detach();
}

test("drag, keyboard rollback and independent drafts survive reload", async ({ page, isMobile }, info) => {
  await seed(page, { luna: ["build-quantity", [3, 0]], amelia: ["difference-pairs", [8, 6]] });
  await start(page, "Luna");
  const source = page.locator('[data-token="wagon0"]');
  await drag(page, source, page.locator('[data-zone="left"]'), isMobile);
  await expect(page.locator('[data-zone="left"] [data-token]')).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Weiter" })).toHaveCount(0);
  await page.reload();
  await start(page, "Luna");
  await expect(page.locator('[data-zone="left"] [data-token]')).toHaveCount(1);
  await source.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Vorratswagen", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-zone="left"] [data-token]')).toHaveCount(0);
  await press(page, "Menü");
  await press(page, "Zur Figurenauswahl");
  await start(page, "Amelia");
  await drag(page, page.locator('[data-token="left0"]'), page.locator('[data-token="right0"]'), isMobile);
  await expect(page.locator(".pair-line")).toHaveCount(1);
  await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath("paar.png") });
  await page.reload();
  await start(page, "Amelia");
  await expect(page.locator(".pair-line")).toHaveCount(1);
  await page.locator('[data-token="right0"]').click();
  await expect(page.locator(".pair-line")).toHaveCount(0);
  const { luna, amelia } = await read(page);
  expect(luna.learning.world.active.draft.tokens.filter(token => token.group === "left")).toHaveLength(0);
  expect(amelia.learning.world.active.draft.tokens).toHaveLength(14);
});

test("continuous portal on seven seasons and no departure for zero", async ({ page, isMobile }, info) => {
  test.setTimeout(60_000);
  for (let season = 1; season <= 7; season++) {
    await seed(page, { luna: ["travel-remaining", [3, 1]], amelia: ["travel-remaining", [3, 0]] }, "/?wald=" + season);
    await start(page, "Luna");
    const gate = page.getByRole("button", { name: "Lichttor" });
    await expect(gate).toHaveAttribute("data-state", "idle");
    const person = page.locator('[data-token="left0"]');
    await drag(page, person, page.locator('[data-zone="travel"]'), isMobile);
    await expect(gate).toHaveAttribute("data-state", "ready");
    await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath("wald-" + season + "-bereit.png") });
    if (season === 1) {
      await gate.evaluate(portal => {
        window.portalStates = [];
        new MutationObserver(records => window.portalStates.push(...records.map(record => record.oldValue)))
          .observe(portal, { attributes: true, attributeOldValue: true, attributeFilter: ["data-state"] });
      });
      await gate.click();
      await expect(gate).toHaveAttribute("data-state", "active", { timeout: 8000 });
      await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath("wald-1-aktiv.png") });
      await expect(gate).toHaveAttribute("data-state", "idle", { timeout: 8000 });
      expect(await page.evaluate(() => window.portalStates)).toEqual(["ready", "opening", "active", "closing"]);
      await expect(page.locator('[data-zone="left"] [data-token]')).toHaveCount(2);
      await expect(page.getByRole("textbox", { name: "Zahl" })).toBeVisible();
    }
  }
  await press(page, "Menü");
  await press(page, "Zur Figurenauswahl");
  await start(page, "Amelia");
  await press(page, "Bestätigen");
  await expect(page.locator('[data-zone="left"] [data-token]')).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Lichttor" })).toHaveAttribute("data-state", "idle");
});

test("help levels, analogy and equality with empty communities", async ({ page }) => {
  await seed(page, { luna: ["count-field", [4, 0]], amelia: ["compare-groups", [0, 0]] });
  await start(page, "Luna");
  for (let level = 1; level <= 4; level++) {
    await press(page, "Hilfe");
    const { luna } = await read(page);
    expect(luna.learning.world.active.help).toBe(level);
  }
  await expect(page.getByText("Schau dir die Lösung an.", { exact: false })).toBeVisible();
  await press(page, "Weiter");
  const { luna } = await read(page);
  expect(luna.learning.world.active.id).not.toBe("I:count-field:4-0");
  await press(page, "Menü");
  await press(page, "Zur Figurenauswahl");
  await start(page, "Amelia");
  await expect(page.locator(".five-grid")).toHaveCount(0);
  await press(page, "Gleich viele");
  await expect(page.getByText("Beide Gemeinschaften haben gleich viele Lumis.")).toBeVisible();
});

test("book uses its six recordings and falls back when a clip is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    window.mediaStarted = [];
    document.addEventListener("playing", event => {
      if (event.target instanceof HTMLAudioElement) window.mediaStarted.push(event.target.currentSrc);
    }, true);
    // Detached Audio elements do not bubble through the document.
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      return play.call(this).then(() => { window.mediaStarted.push(this.currentSrc); });
    };
  });
  await seed(page, { luna: ["count-field", [4, 0]], amelia: ["count-field", [3, 0]] });
  await page.evaluate(() => {
    const key = "zahlenwald-v2";
    const data = JSON.parse(localStorage.getItem(key));
    for (const profile of Object.values(data.profiles)) {
      profile.voice = true;
      profile.story.seen = profile.story.seen.filter(value => value !== "book");
    }
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload();
  for (const [label, guide] of [["Luna", "lottel"], ["Amelia", "yoto"]]) {
    await start(page, label);
    await press(page, "Zauberbuch");
    for (let i = 1; i <= 3; i++) {
      const expected = `book_${guide}_0${i}_v1.mp3`;
      await expect.poll(() => page.evaluate(file => window.mediaStarted.some(url => url.endsWith(file)), expected)).toBe(true);
      await press(page, "Weiter");
    }
    await expect(page.getByRole("dialog")).toBeVisible();
    await press(page, "Schließen");
    await press(page, "Menü");
    await press(page, "Zur Figurenauswahl");
  }

  await page.evaluate(() => {
    const key = "zahlenwald-v2";
    const data = JSON.parse(localStorage.getItem(key));
    data.profiles.luna.story.seen = data.profiles.luna.story.seen.filter(value => value !== "book");
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload();
  await page.route("**/book_lottel_01_v1.mp3", route => route.fulfill({ status: 404 }));
  await start(page, "Luna");
  await press(page, "Zauberbuch");
  await expect(page.locator(".caption .comic-word-visible").first()).toBeVisible();
  await press(page, "Weiter");
  await expect.poll(() => page.evaluate(() => window.mediaStarted.some(url => url.endsWith("book_lottel_02_v1.mp3")))).toBe(true);
});

test("number book animation preserves the full wagon arrangement on the board", async ({ page, isMobile }, info) => {
  await seed(page, { luna: ["build-quantity", [3, 0]], amelia: ["build-quantity", [3, 0]] }, "/?wald=5");
  await start(page, isMobile ? "Amelia" : "Luna");
  const board = page.locator("#board");
  const dock = page.getByRole("button", { name: "Zauberbuch" });
  const cover = dock.locator(".book-cover");
  const tokens = board.locator("[data-token]");
  const positions = () => tokens.evaluateAll(nodes => nodes.map(node => {
    const { x, y, width, height } = node.getBoundingClientRect();
    return [node.dataset.token, x, y, width, height];
  }));
  await page.evaluate(() => document.fonts.ready);
  const arrangement = await positions();
  const snapshots = await read(page);
  const dockRect = await cover.boundingBox();
  expect(dockRect.y + dockRect.height * (470 / 512)).toBeGreaterThan(await page.evaluate(() => innerHeight));
  await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath("buch-geschlossen-wagen.png") });

  await page.locator("#book-dialog").evaluate(dialog => {
    window.bookStates = [];
    new MutationObserver(records => window.bookStates.push(...records.map(record => record.oldValue)))
      .observe(dialog, { attributes: true, attributeOldValue: true, attributeFilter: ["data-turning"] });
  });
  await dock.click();
  const modal = page.getByRole("dialog", { name: "Zauberzahlenbuch" });
  await expect(modal).toBeVisible();
  await expect(page.getByRole("button", { name: "Schließen" })).toBeVisible();
  await expect(modal.locator(".book-turn")).toHaveCSS("background-position", "100% 100%");
  expect(await positions()).toEqual(arrangement);
  await page.screenshot({ scale: "css", timeout: 20000, path: info.outputPath("buch-offen.png") });

  await page.keyboard.press("Escape");
  await expect(modal).toBeHidden();
  await expect(dock).toBeFocused();
  expect(await cover.boundingBox()).toEqual(dockRect);
  expect(await positions()).toEqual(arrangement);
  expect(await read(page)).toEqual(snapshots);
  expect(await page.evaluate(() => window.bookStates)).toEqual([null, "open", null, "close"]);
});

test("reload during departure resumes the saved selection exactly once", async ({ page }) => {
  await seed(page, { luna: ["travel-remaining", [3, 1]], amelia: ["travel-remaining", [3, 0]] });
  await start(page, "Luna");
  await page.locator('[data-token="left0"]').click();
  await page.getByRole("button", { name: "Reiselichtung" }).click({position:{x:2,y:2}});
  const gate = page.getByRole("button", { name: "Lichttor" });
  await gate.click();
  await expect(gate).toHaveAttribute("data-state", "opening");
  expect((await read(page)).luna.learning.world.active.draft.departing).toBe(true);
  await page.reload();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page, "Luna");
  const input = page.getByRole("textbox", { name: "Zahl" });
  await expect(input).toBeVisible();
  await expect(page.locator('[data-zone="left"] [data-token]')).toHaveCount(2);
  await input.fill("2");
  await input.press("Enter");
  await expect(page.getByRole("button", { name: "Weiter" })).toBeVisible();
  await page.reload();
  await start(page, "Luna");
  await expect(page.getByRole("button", { name: "Weiter" })).toBeVisible();
  const active = (await read(page)).luna.learning.world.active;
  expect(active.result).toBe("correct");
  expect(active.draft.departing).toBeUndefined();
  expect(active.draft.tokens).toHaveLength(2);
});
