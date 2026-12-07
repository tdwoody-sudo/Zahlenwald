import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { storyLibrary } from "../src/story-scenes.js";
import { characters } from "../src/store.js";
import { chapterMissions } from "../src/families.js";
import { assets, comicSource, createLibrary, chapterAssets } from "../src/assets.js";

test("the approved arrival, replacement and conditional recordings resolve", async () => {
  const manifest = JSON.parse(readFileSync("assets/audio/p1-manifest.json"));
  const island = JSON.parse(readFileSync("assets/audio/island-manifest.json"));
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async path => ({ok:true,json:async()=>path.includes("island")?island:manifest});
  try {
    const library=await storyLibrary();
    const recorded=new Set();
    for(const character of characters) {
      for(const type of ["intro","arrival","book",...chapterMissions.map(m=>m.id),"F01","F03"]) {
        for(const rescued of [true,false]) {
          const scenes=library.scenes(type,character,rescued);
          assert.ok(scenes.length,type);
          const comic=["intro","arrival","book","I01","I04","I06","I09"].includes(type);
          const ids=[];
          for(const scene of scenes) {
            assert.equal(Boolean(scene.image),comic,type);
            if(scene.image) assert.ok(existsSync(comicSource(scene.image)),scene.image);
            assert.equal(scene.dialogue.length,scene.voiceClips.length,type);
            for(const [index,[speaker,line]] of scene.dialogue.entries()) {
              assert.ok([character.name,character.guide].includes(speaker));
              assert.ok(typeof line==="string" && line.trim(), type);
              const clip=scene.voiceClips[index];
              assert.ok(clip?.id && existsSync(clip.source),clip?.id ?? type);
              if(type==="I06") assert.ok(clip.alias.startsWith("I06."));
              ids.push(clip.id);
              recorded.add(clip.id);
            }
          }
          assert.equal(new Set(ids).size,ids.length);
          if(type==="I06" && character.id==="luna") assert.equal(ids.includes("I06.LUNA.NEUTRAL03.v1"),!rescued);
          if(type==="arrival") assert.equal(ids.length,4);
        }
      }
    }
    assert.equal(recorded.size,139);
    assert.ok(Object.keys(island).every(id=>recorded.has(id)));
    assert.equal(Object.values(island).reduce((sum,entry)=>sum+entry.bytes,0),1629722);
    for(const entry of Object.values(island)) assert.equal(readFileSync("assets/audio/island/"+entry.file).length,entry.bytes);
    assert.deepEqual(chapterMissions.flatMap(m=>m.spell??[]),["F01","F03"]);
  } finally {
    globalThis.fetch=oldFetch;
  }
});

test("test geometry is confined to the development library", () => {
  const manifest=JSON.parse(readFileSync("assets/manifests/island-dev.json"));
  assert.deepEqual(assets.missing(chapterAssets),[]);
  assert.equal(createLibrary(manifest,false).missing(chapterAssets).length,4);
  for(const id of ["character.lumi.gold","character.lumi.blue"]) {
    assert.equal(assets.get(id).direction,"south");
    assert.deepEqual(Object.keys(assets.get(id).animations),["idle","fly","drop","joy","wave","glow"]);
  }
});

test("approved source raster assets match the supplied checksums and pixel dimensions", () => {
  for (const [directory, entries] of [
    ["assets/world/sky", JSON.parse(readFileSync("assets/world/sky/manifest.json")).frames],
    ["assets/comics/islands", JSON.parse(readFileSync("assets/comics/islands/manifest.json")).assets]
  ]) {
    for (const entry of entries) {
      const file = entry.file ?? entry.id + ".png";
      const image = readFileSync(directory + "/" + file);
      assert.equal(createHash("sha256").update(image).digest("hex"), entry.sha256, file);
      assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], entry.size, file);
    }
  }
});
