import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import manifest from "../assets/manifests/island-pixellab.json" with { type: "json" };
import { createLibrary, chapterAssets, islandIds } from "../src/assets.js";
import { playtestProfile, playtestScenes } from "../src/playtest-scenes.js";
import { TaskFamilyRegistry } from "../src/reference/learning-engine.js";

test("PixelLab candidate atlases, tiles and island geometry are internally consistent", () => {
  const { assets } = manifest;
  const pngSize = path => {
    const bytes = readFileSync(path);
    assert.equal(bytes.subarray(1,4).toString(), "PNG", path);
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  };
  for (const asset of Object.values(assets)) {
    if (asset.file) pngSize(asset.file);
    for (const clip of [...Object.values(asset.animations ?? {}), ...asset.variants ?? []]) {
      const [width,height] = pngSize(clip.file);
      const { columns, rows, frames, start = 0, duration } = clip.atlas;
      assert.equal(width % columns, 0, clip.file);
      assert.equal(height % rows, 0, clip.file);
      assert.ok(start + frames <= columns * rows && duration > 0, clip.file);
    }
  }
  for (const color of ["gold","blue"]) {
    const lumi = assets["character.lumi." + color];
    assert.equal(lumi.direction,"south");
    assert.deepEqual(Object.keys(lumi.animations),["idle","fly","drop","joy","wave","glow"]);
    assert.deepEqual(lumi.foot, [.5,60/76]);
    for (const channel of Object.values(lumi.animations)) {
      const [width,height] = pngSize(channel.file);
      assert.deepEqual([width/channel.atlas.columns, height/channel.atlas.rows],[76,76]);
    }
  }
  assert.deepEqual(islandIds.map(id=>assets[id].capacity),[5,10,20]);
  for (const id of islandIds) assert.equal(assets[id].columns*assets[id].rows, assets[id].capacity);
  for (const material of ["grass","rock"]) assert.deepEqual(pngSize(assets["terrain.tiles."+material].file),[256,180]);
  assert.ok(createLibrary(manifest,false).missing(chapterAssets).includes("world.portal"));
});

test("the five playtest scenarios resolve only registered parameter tuples", () => {
  for (const scene of playtestScenes) {
    const profile = playtestProfile(scene);
    const task = profile.learning.world.active;
    assert.ok(TaskFamilyRegistry.candidates(TaskFamilyRegistry.all[task.family],10).some(
      params=>String(params)===String(task.params)),task.id);
    assert.notEqual(profile.learning.world.mission,-1);
  }
  assert.notStrictEqual(playtestProfile(playtestScenes[0]).learning,playtestProfile(playtestScenes[0]).learning);
});
