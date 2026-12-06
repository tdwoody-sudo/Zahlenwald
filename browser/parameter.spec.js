import { test, expect } from "@playwright/test";
import { initial, equationChoices } from "../src/board-state.js";
import { expected, chapterMissions } from "../src/families.js";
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
        luna:{id:"luna",started:true,learning,story:{seen:["intro",...chapterMissions.map(m=>m.id)]},voice:false,spells:[]},
        amelia:{id:"amelia",started:false,learning:{},story:{},spells:[]}
      };
      await page.evaluate(profiles=>localStorage.setItem("zahlenwald-v2",JSON.stringify({version:1,profiles})),profiles);
      await page.reload({waitUntil:"domcontentloaded"});
      await page.evaluate(async ({answer,equation})=>{
        const current=()=>JSON.parse(localStorage.getItem("zahlenwald-v2")).profiles.luna.learning.world.active;
        const click=label=>{
          const button=Array.from(document.querySelectorAll("button")).find(n=>(n.getAttribute("aria-label")||n.textContent)===label && !n.disabled);
          if(!button) throw Error("Bedienelement fehlt: "+label);
          button.click();
        };
        const target=(group)=>document.querySelector(`[data-zone="${group}"] .zone-target`).click();
        const token=id=>document.querySelector(`#board [data-token="${id}"]`).click();
        const group=(task,zone)=>task.draft.tokens.filter(token=>token.group===zone);
        const pause=()=>new Promise(resolve=>setTimeout(resolve,10));
        const start=performance.now();
        click("Weiterspielen");
        while(!document.querySelector(".game-scene")) {
          if(performance.now()-start>3000) throw Error("Spielbrett fehlt");
          await pause();
        }
        const move=(items,to,n)=>items.slice(0,n).forEach(item=>{token(item.id);target(to);});
        for(let stage=0;stage<5;stage++){
          const task=current();
          if(task.result==="correct") return;
          const {a,b,kind,mechanic,draft:d}=task;
          const left=group(task,"left"),right=group(task,"right");
          if(d.phase==="travel"){
            const travel=group(task,"travel");
            move(left,"travel",Math.max(0,b-travel.length));
            move(travel,"left",Math.max(0,travel.length-b));
            click(b?"Lichttor":"Bestätigen");
            if(b) while(current().draft.departing) {
              if(performance.now()-start>4000) throw Error("Portalabschluss fehlt");
              await pause();
            }
          } else if(d.phase==="move"){
            const goal=({split:b,discover:d.splits.length?a-1:a,join:a+b,build:a,missing:a,inverse:d.inverseReturning?b:a})[kind]??a+b;
            const source=["split","discover","join"].includes(kind)?"right":"wagon";
            move(group(task,source),"left",Math.max(0,goal-left.length));
            move(left,source,Math.max(0,left.length-goal));
            click("Bestätigen");
          } else if(d.phase==="pair"){
            for(let i=0;i<Math.min(a,b);i++){token(left[i].id);token(right[i].id);}
            click("Bestätigen");
          } else if(equation) click(equation);
          else if(kind==="swap") click("Gleich viele");
          else if(kind==="story") click(answer?"Dazuholen":"Verreisen");
          else if(mechanic==="compare"){
            if(a===b) click("Gleich viele");
            else target(a>b?"left":"right");
          } else if(mechanic==="choose") target("left");
          else {
            const input=document.querySelector(".number-answer input");
            input.value=String(answer);
            input.form.requestSubmit();
          }
        }
        if(current().result!=="correct") throw Error("Gültiger Endzustand fehlt");
      },{answer:expected(task),equation:task.mechanic.endsWith("equation")?equationChoices(task)[0].label:null}).catch(error=>{
        throw Error(task.id+" "+error.message);
      });
      outcomes.push(task.id);
    }
    await writeFile(info.outputPath("parameter-ergebnisse.json"),JSON.stringify(outcomes));
    expect(outcomes.length).toBeGreaterThan(0);
  });
}
