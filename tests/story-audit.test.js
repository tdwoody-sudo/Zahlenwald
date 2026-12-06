import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { storyLibrary } from "../src/story-scenes.js";
import { characters } from "../src/store.js";
import { chapterMissions } from "../src/families.js";

test("all approved recordings have one runtime line, a presentation and a local file", async () => {
  const manifest = JSON.parse(readFileSync("assets/audio/p1-manifest.json"));
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async path => {
    assert.equal(path,"assets/audio/p1-manifest.json");
    return { ok:true, json:async()=>manifest };
  };
  try {
    const library=await storyLibrary();
    const recorded=[];
    for(const character of characters) {
      for(const type of ["intro","book",...chapterMissions.map(m=>m.id),"F01","F03"]) {
        const scenes=library.scenes(type,character);
        assert.ok(scenes.length,type);
        const comic=["intro","book","I01","I04","I06","I09"].includes(type);
        const images=[];
        for(const scene of scenes) {
          assert.equal(Boolean(scene.image),comic,type);
          if(scene.image) {
            assert.ok(existsSync(`assets/comics/${scene.image}.webp`),scene.image);
            images.push(scene.image);
          }
          assert.equal(scene.dialogue.length,scene.voiceClips.length,type);
          for(const [index,[speaker,line]] of scene.dialogue.entries()) {
            assert.ok([character.name,character.guide].includes(speaker));
            assert.ok(typeof line==="string" && line.trim(), type);
            const clip=scene.voiceClips[index];
            assert.ok(clip?.id && existsSync(clip.source),clip?.id ?? type);
            recorded.push(clip.id);
          }
        }
        assert.equal(new Set(images).size,images.length,type);
      }
    }
    assert.equal(recorded.length,127);
    assert.equal(new Set(recorded).size,127);
    assert.ok(Object.keys(manifest).every(id=>recorded.includes(id)));
    assert.deepEqual(chapterMissions.flatMap(m=>m.spell??[]),["F01","F03"]);
  } finally {
    globalThis.fetch=oldFetch;
  }
});
