import { test, expect } from "@playwright/test";

const press = (page, name) => page.getByRole("button", { name, exact: true }).click();

test("source island keeps sprite size through fly, drop and idle", async ({ page }, info) => {
  await page.goto("/?spieltest=1&quellinsel=1");
  await press(page, "Quellinsel-Prototyp");
  const source = page.locator('[data-zone="wagon"]');
  const pond = source.locator(".island-surface");
  await expect(pond).toHaveCSS("background-image", /island02\.png/);
  expect(await pond.evaluate(node => node.getAnimations()[0].effect.getTiming().iterations)).toBe(Infinity);
  const target = page.locator('[data-zone="left"]');
  const lumi = source.locator(".numari").first();
  const id = await lumi.getAttribute("data-token");
  const destination = target.locator(".zone-target");
  const from = await lumi.boundingBox();
  const to = await destination.boundingBox();
  const sourceBox = await source.boundingBox();
  const fieldBox = await page.locator(".source-prototype").boundingBox();
  expect(sourceBox.width).toBeGreaterThan(to.width);
  expect(sourceBox.y + sourceBox.height).toBeGreaterThan(fieldBox.y + fieldBox.height);
  await page.screenshot({path:info.outputPath("quellinsel.png"),scale:"css"});
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width * .42, to.y + to.height * .44, {steps: 10});
  const proxy = page.locator(".drag-proxy");
  await expect(proxy).toHaveAttribute("data-animation", "fly");
  await expect(proxy).toHaveCSS("opacity", "1");
  await expect(proxy.locator(".sprite")).toHaveCSS("background-image", /fly\.png/);
  await expect(proxy.locator(".sprite")).toHaveCSS("transform", "none");
  const position = await proxy.boundingBox();
  expect(position.width).toBeCloseTo(from.width, 1);
  expect(position.height).toBeCloseTo(from.height, 1);
  expect(await proxy.locator(".sprite").evaluate(node => node.getAnimations()[0].effect.getTiming().iterations)).toBe(Infinity);
  await page.evaluate(id => {
    window.lumiStages = [];
    window.lumiVisibility = [];
    const start = performance.now();
    const sample = now => {
      const visible = [...document.querySelectorAll(`[data-token="${id}"] .sprite`)].some(sprite => {
        const style = getComputedStyle(sprite);
        return style.visibility === "visible" && style.opacity !== "0" && style.backgroundImage !== "none";
      });
      window.lumiVisibility.push(visible);
      if (now - start < 700) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
    new MutationObserver(records => records.forEach(record => {
      if (record.target.dataset?.token === id && record.attributeName === "data-animation") {
        window.lumiStages.push(record.oldValue, record.target.dataset.animation);
      }
    })).observe(document.querySelector("#board"), {
      subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["data-animation"]
    });
  }, id);
  await page.mouse.up();
  const moved = target.locator(`[data-token="${id}"]`);
  await expect(moved).toHaveAttribute("data-animation", "idle", {timeout:3000});
  expect(await page.evaluate(() => window.lumiStages)).toContain("drop");
  expect(await page.evaluate(() => window.lumiVisibility)).not.toContain(false);
  await expect(proxy).toHaveCount(0);
});

test("original light gate and the changing vortex are present during departure", async ({ page }, info) => {
  await page.goto("/?spieltest=1");
  await press(page, "Portalreise");
  const gate = page.getByRole("button", {name:"Lichttor"});
  const frame = gate.locator(".portal-frame");
  await expect(frame).toHaveCSS("background-image", /lichttor_atlas\.png/);
  for (let i=0;i<3;i++) await page.locator(`[data-token="left${i}"]`).click();
  await gate.evaluate(node => {
    window.portalStages = [];
    new MutationObserver(list => list.forEach(record => window.portalStages.push(record.oldValue, node.dataset.state)))
      .observe(node, {attributeFilter:["data-state"],attributeOldValue:true});
  });
  await gate.click();
  await expect(gate).toHaveAttribute("data-state","active");
  const vortex = gate.locator(".portal-effect");
  const phase = await vortex.evaluate(node => node.style.backgroundPosition);
  await expect.poll(() => vortex.evaluate(node => node.style.backgroundPosition), {timeout:950}).not.toBe(phase);
  await page.screenshot({path:info.outputPath("lichttor-aktiv.png"),scale:"css"});
  await expect(page.locator(".numari")).toHaveCount(5);
  await expect(page.locator(".portal-particle")).toHaveCount(0);
  expect(await page.evaluate(() => window.portalStages)).toEqual(expect.arrayContaining(["opening","active","closing"]));
});

test("pair bands repeat the source graphic and the one-shot effect cleans itself up", async ({ page }) => {
  await page.goto("/?spieltest=1");
  await press(page, "Gemeinschaftsvergleich");
  for(let i=0;i<10;i++) {
    await page.locator(`[data-token="left${i}"]`).click();
    await page.locator(`[data-token="right${i}"]`).click();
  }
  await expect(page.locator("svg.pair-line")).toHaveCount(10);
  await expect(page.locator("svg.pair-line pattern image").first()).toHaveAttribute("href", /ribbon\.png/);
  await expect(page.locator("svg.pair-line animateTransform")).toHaveCount(10);
  await expect(page.locator(".numari.marked,.selection-ring")).toHaveCount(0);
  await press(page,"Bestätigen");
  const input = page.getByRole("textbox",{name:"Zahl"});
  await input.fill("0");
  await input.press("Enter");
  const twinkle = page.locator(".zone .result-sparks");
  await expect(twinkle).toHaveCount(1);
  await expect(twinkle).toHaveCSS("background-image", /twinkle\.png/);
  expect(await twinkle.evaluate(node => node.getAnimations()[0].effect.getTiming().duration)).toBe(3750);
  await expect(page.locator(".result-sparks")).toHaveCount(0);
});

test("story has only one primary action and exposes the complete text during narration", async ({ page }) => {
  await page.goto("/");
  await page.locator(".character").filter({hasText:"Luna & Lottel"}).getByRole("button",{name:"Beginnen"}).click();
  const dialog = page.locator(".comic");
  await expect(dialog.getByRole("button")).toHaveCount(1);
  await expect(dialog.getByRole("button",{name:"Weiter"})).toBeVisible();
  await dialog.getByText("Ganzen Text lesen",{exact:true}).click();
  await expect(dialog.locator(".story-transcript[open] p")).toHaveCount(4);
  await expect(dialog.locator(".story-transcript[open] p").last()).toContainText("Unter Wasser");
});
