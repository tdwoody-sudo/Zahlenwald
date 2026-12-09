import { test, expect } from "@playwright/test";

const press = (page, name) => page.getByRole("button", { name, exact: true }).click();

test("a missing ground image blocks the scene and allows retry", async ({ page }) => {
  const match = "**/organic-ground.png";
  await page.route(match, route => route.fulfill({ status:404, body:"Missing" }));
  await page.goto("/?spieltest=1");
  await press(page, "Einzelinsel");
  await expect(page.locator("#board [role=alert]")).toContainText("world.island.organic");
  await expect(page.locator("#board [role=alert]")).toContainText("organic-ground.png");
  await expect(page.locator(".numari")).toHaveCount(0);
  await page.unroute(match);
  await press(page, "Erneut versuchen");
  await expect(page.locator(".numari")).toHaveCount(5);
});

test("real intro audio plays in order and can be replayed, adjusted and muted", async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    window.recordings = [];
    const Native = Audio;
    window.Audio = function (...args) {
      const audio = new Native(...args);
      if (args[0]?.includes("/intro/")) {
        audio.playbackRate = 5;
        // A buffered track can emit playing again when it resumes.
        audio.addEventListener("playing", () => window.recordings.push({ source:args[0], volume:audio.volume }), { once:true });
      }
      return audio;
    };
    window.Audio.prototype = Native.prototype;
  });
  const amelia = ["c_a01_01_yoto", "c_a01_02_amelia"];
  const luna = ["c_l01_01_luna", "c_l01_02_lottel"];
  const prefix = isMobile ? amelia : luna;
  await page.goto("/");
  await page.locator(".character").filter({hasText: isMobile ? "Amelia & Yoto" : "Luna & Lottel"}).getByRole("button",{name:"Beginnen"}).click();
  await expect.poll(() => page.evaluate(() => window.recordings.map(r => r.source)), {timeout:14000}).toEqual(
    expect.arrayContaining(prefix.map(id => expect.stringContaining(id)))
  );
  const heard = await page.evaluate(() => window.recordings);
  expect(heard.slice(0,2).map(p=>p.source)).toEqual(prefix.map(id=>expect.stringContaining(id)));
  const baseVolume = heard[0].volume;
  await press(page,"Menü");
  await page.locator("#voice-volume").fill("35");
  await press(page,"Zurück");
  await page.evaluate(() => { window.recordings = []; });
  await press(page,"Erneut vorlesen");
  await expect.poll(() => page.evaluate(() => window.recordings[0]?.volume)).toBeCloseTo(baseVolume * .35);
  await press(page,"Vorlesen");
  await expect(page.getByRole("button",{name:"Vorlesen",exact:true})).toHaveAttribute("aria-pressed","false");
  await expect(page.locator(".caption")).toContainText(isMobile ? "Amelia" : "Luna");
});
