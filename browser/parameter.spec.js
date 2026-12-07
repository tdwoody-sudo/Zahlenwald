import { walkthrough } from "./walkthrough.js";
import { test, expect } from "@playwright/test";
import { initial } from "../src/board-state.js";
import { chapterMissions } from "../src/families.js";
import { LearnerProfile, TaskFamilyRegistry as registry } from "../src/reference/learning-engine.js";
import { writeFile } from "node:fs/promises";

test.describe.configure({ mode: "parallel" });

const cases = chapterMissions.flatMap((mission, index) => mission.families.flatMap(id =>
  registry.candidates(registry.all[id],10).map(params => ({id, params, index}))
));

for (let shard=0; shard<8; shard++) {
  test("parameter browser matrix " + (shard+1), async ({page,isMobile}, info) => {
    test.skip(isMobile, "Touch uses the full chapter interaction suite");
    test.setTimeout(300_000);
    await page.emulateMedia({reducedMotion:"reduce"});
    const network = await page.context().newCDPSession(page);
    await network.send("Network.enable");
    await network.send("Network.setBlockedURLs", { urls: ["*.webp", "*.png", "*.mp3", "*.woff"] });
    await page.goto("/");
    const outcomes=[];
    for (const {id,params,index} of cases.filter((_,i)=>i%8===shard)) {
      const learning=LearnerProfile.create("luna","Luna");
      const task=registry.create(registry.all[id],params,10,1);
      task.draft=initial(task);
      learning.world.mission=index;
      learning.world.active=task;
      const profiles={
        luna:{id:"luna",started:true,learning,story:{seen:["intro","arrival",...chapterMissions.map(m=>m.id)]},voice:false,spells:[]},
        amelia:{id:"amelia",started:false,learning:{},story:{},spells:[]}
      };
      await page.evaluate(profiles=>localStorage.setItem("zahlenwald-v2",JSON.stringify({version:1,profiles})),profiles);
      await page.reload({waitUntil:"domcontentloaded"});
      try {
        await page.evaluate(async () => {
          document.querySelector(".character button").click();
          const started = performance.now();
          while (!document.querySelector(".game-scene")) {
            if (performance.now() - started > 3000) throw Error("Spielbrett fehlt");
            await new Promise(resolve => setTimeout(resolve, 10));
          }
        });
        let active = task;
        for (let stage = 0; stage < 5 && !active.result; stage++) {
          active = await page.evaluate(async actions => {
            const current = () => JSON.parse(localStorage.getItem("zahlenwald-v2")).profiles.luna.learning.world.active;
            for (const [action, value] of actions) {
              if (action === "number") {
                const input = document.querySelector(".number-answer input");
                input.value = String(value);
                input.form.requestSubmit();
                continue;
              }
              const selector = action === "token" ? `#board [data-token="${value}"]` :
                action === "zone" ? `[data-zone="${value}"] .zone-target` : null;
              const node = selector ? document.querySelector(selector) :
                [...document.querySelectorAll("button")].find(button => (button.getAttribute("aria-label") || button.textContent) === value);
              if (!node || node.disabled) throw Error("Bedienelement fehlt: " + value);
              node.click();
            }
            const started = performance.now();
            while (current().draft.departing) {
              if (performance.now() - started > 4000) throw Error("Portalabschluss fehlt");
              await new Promise(resolve => setTimeout(resolve, 10));
            }
            return current();
          }, walkthrough(active));
        }
        expect(active.result).toBe("correct");
      } catch (error) {
        throw Error(task.id + " " + error.message);
      }
      outcomes.push(task.id);
    }
    await writeFile(info.outputPath("parameter-ergebnisse.json"),JSON.stringify(outcomes));
    expect(outcomes.length).toBeGreaterThan(0);
  });
}
