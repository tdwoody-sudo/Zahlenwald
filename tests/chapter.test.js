import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { chapterMissions, expected } from "../src/families.js";
import { action, canConfirm, confirmAction, count, initial, prompt } from "../src/board-state.js";
import { AttemptEvaluator, LearnerProfile, MissionSelector, SkillRegistry, TaskFamilyRegistry } from "../src/reference/learning-engine.js";

const { all, candidates, create } = TaskFamilyRegistry;
const loadJSON = path => JSON.parse(readFileSync(path));
const makeTask = (id, params) => {
  const task = create(all[id], params, 10, 1);
  task.draft = initial(task);
  return task;
};

test("30 reachable families and 68 competencies, each with a prompt and valid number space", () => {
  assert.equal(Object.keys(SkillRegistry).length, 68);
  assert.deepEqual(chapterMissions.map(m => m.id), Array.from({ length: 9 }, (_, i) => "I0" + (i + 1)));
  assert.equal(new Set(chapterMissions.flatMap(m => m.families)).size, 30);
  for (const family of Object.values(all)) {
    assert.ok(SkillRegistry[family.skill], family.id);
    for (const maximum of [5, 10]) {
      const pairs = candidates(family, maximum);
      assert.ok(pairs.length > 1 || family.id === "five-frame" && maximum === 5, family.id);
      for (const params of pairs) {
        const task = create(family, params, maximum, 1);
        task.draft = initial(task);
        assert.ok(prompt(task), family.id);
        assert.ok(Math.max(...params.slice(0,2), expected(task)) <= maximum, family.id);
      }
    }
  }
});

test("wagon and split moves are reversible and require explicit confirmation", () => {
  const build = makeTask("build-quantity", [1, 0]);
  assert.equal(canConfirm(build), false);
  assert.equal(action(build, "wagon0", "left"), true);
  assert.equal(canConfirm(build), true);
  assert.equal(build.result, null);
  assert.equal(action(build, "wagon0", "wagon"), true);
  assert.equal(canConfirm(build), false);
  const split = makeTask("split-fixed", [8, 3]);
  for (let i = 0; i < 3; i++) assert.equal(action(split, "left" + i, "right"), true);
  assert.equal(count(split.draft, "left") + count(split.draft, "right"), 8);
  assert.equal(confirmAction(split), "correct");
});

test("pairs are disjoint, cross-community and preserve quantities in zero and equality cases", () => {
  for (const [a, b] of [[8, 6], [6, 8], [6, 6], [0, 0], [0, 6]]) {
    const task = makeTask("difference-pairs", [a, b]);
    assert.equal(action(task, "left0", "left1"), false);
    for (let i = 0; i < Math.min(a, b); i++) {
      assert.equal(action(task, "left" + i, "right" + i), true);
      assert.equal(action(task, "left" + i, "right" + i), false);
    }
    assert.equal(confirmAction(task), "continue");
    assert.equal(task.draft.phase, "answer");
    assert.equal(task.draft.tokens.length, a + b);
    assert.equal(expected(task), Math.abs(a - b));
  }
});

test("null travel and the full group do not reverse the subtraction", () => {
  const zero = makeTask("travel-remaining", [7, 0]);
  assert.equal(confirmAction(zero), "continue");
  assert.equal(count(zero.draft, "left"), 7);
  const all = makeTask("travel-portal", [8, 8]);
  for (const token of all.draft.tokens) action(all, token.id, "travel");
  assert.equal(canConfirm(all), true);
  action(all, "left7", "left");
  assert.equal(canConfirm(all), false);
});

test("H1 remains neutral, H4 requests a new analogy, and results book once", () => {
  const learner = LearnerProfile.create("luna", "Luna");
  let task = MissionSelector.next(learner);
  task.help = 1;
  assert.equal(AttemptEvaluator.submit(learner, task.sequence, expected(task)), "correct");
  assert.equal(AttemptEvaluator.submit(learner, task.sequence, expected(task)), null);
  assert.ok(learner.evidence[task.skill][task.scope].independent[task.family]);
  assert.equal(MissionSelector.advance(learner), true);
  assert.equal(MissionSelector.advance(learner), false);
  task = MissionSelector.next(learner);
  assert.equal(AttemptEvaluator.demonstrate(learner, task.sequence), true);
  assert.equal(learner.evidence[task.skill][task.scope].independent[task.family], undefined);
  learner.world.active = null;
  const analogy = MissionSelector.next(learner, Date.now(), task);
  assert.equal(analogy.family, task.family);
  assert.notEqual(analogy.id, task.id);
});

test("all confirmed audio and ST-01 v2 files match their manifests", () => {
  const audio = Object.values(loadJSON("assets/audio/p1-manifest.json"));
  assert.equal(audio.length, 94);
  assert.equal(new Set(audio.map(record => record.file)).size, 94);
  for (const { file, bytes } of audio) assert.equal(readFileSync("assets/audio/p1/" + file).length, bytes, file);
  const { assets } = loadJSON("assets/hybrid/reiselichtung/manifest.json");
  assert.equal(assets.length, 122);
  for (const { path, sha256 } of assets) assert.equal(createHash("sha256").update(readFileSync(path)).digest("hex"), sha256, path);
});

test("return after 60 days schedules at most one review per visit and keeps unlocks", () => {
  const profile = LearnerProfile.create("luna", "Luna");
  profile.world.mission = 1;
  profile.world.completed = ["I01"];
  profile.spells = ["F01"];
  profile.evidence["K-A01"] = { 5: {
    forms: {}, independent: {}, status: "begonnen", stage: 0, due: 1, difficulties: 0, lastReviewDay: null
  } };
  const time = 60 * 86400000;
  const review = MissionSelector.next(profile, time);
  assert.equal(review.review, true);
  assert.equal(review.skill, "K-A01");
  assert.equal(AttemptEvaluator.submit(profile, review.sequence, expected(review), time), "correct");
  MissionSelector.advance(profile);
  assert.equal(MissionSelector.next(profile, time).review, false);
  assert.deepEqual(profile.world.completed, ["I01"]);
  assert.deepEqual(profile.spells, ["F01"]);
});

test("mastery requires different families and later transfer is time-dependent", () => {
  const profile = LearnerProfile.create("amelia", "Amelia");
  function record(id, params, sequence, time) {
    const task = makeTask(id, params);
    task.sequence = sequence;
    profile.world.active = task;
    AttemptEvaluator.submit(profile, sequence, expected(task), time);
    return profile.evidence["K-A01"][5];
  }
  assert.equal(record("count-field", [3,0], 1, 0).status, "begonnen");
  assert.equal(record("count-field", [4,0], 2, 0).status, "begonnen");
  assert.equal(record("select-quantity", [3,2], 3, 0).status, "selbstständig");
  assert.equal(record("build-quantity", [2,0], 4, 86400000).status, "gefestigt");
});

test("unavailable higher-level targets stay outside the chapter scheduler", () => {
  for (const [grade, skill] of [[1, "K-B02"], [3, "K-E08"], [4, "K-F04"]]) {
    const profile = LearnerProfile.create("luna", "Luna");
    profile.settings.grade = grade;
    profile.settings.focus = [skill];
    profile.settings.maxNumber = grade === 1 ? 5 : 20;
    profile.evidence[skill] = { 10: { difficulties: 4, due: 1 } };
    const next = MissionSelector.next(profile, 60 * 86400000);
    assert.ok(chapterMissions[0].families.includes(next.family));
    assert.ok(next.scope <= 5);
    assert.notEqual(next.skill, skill);
  }
});

test("H4 picks a different available family when the number space has one candidate", () => {
  const learner = LearnerProfile.create("luna", "Luna");
  learner.settings.maxNumber = 5;
  learner.world.mission = 1;
  const previous = create(all["five-frame"], [5,0], 5, 1);
  assert.notEqual(MissionSelector.next(learner, 0, previous).family, previous.family);
});

test("P01 starts an unknown first-grade learner at five and opens ten after independent evidence", () => {
  const learner = LearnerProfile.create("luna", "Luna");
  learner.settings.grade = 1;
  const independent = new Set();
  for (let i = 0; i < 10; i++) {
    const task = MissionSelector.next(learner, 0);
    if (!task) continue;
    if (task.scope === 10) {
      assert.ok(independent.size >= 2);
      assert.equal(learner.evidence["K-A01"][5].status, "selbstständig");
      return;
    }
    assert.equal(task.scope, 5);
    assert.equal(MissionSelector.next(structuredClone(learner), 0).id, task.id);
    assert.equal(AttemptEvaluator.submit(learner, task.sequence, expected(task), 0), "correct");
    independent.add(task.family);
    MissionSelector.advance(learner);
  }
  assert.fail("Nach unabhängiger Evidenz wurde der Zehnerraum nicht geöffnet");
});

test("P02 independent evidence in the available scope shortens known practice and keeps story milestones", () => {
  const known = LearnerProfile.create("luna", "Luna");
  const fresh = LearnerProfile.create("amelia", "Amelia");
  for (const [sequence, id, params] of [[1, "count-field", [4,0]], [2, "select-quantity", [4,3]]]) {
    const task = create(all[id], params, 10, sequence);
    assert.equal(task.scope, 5);
    known.world.active = task;
    assert.equal(AttemptEvaluator.submit(known, sequence, expected(task), 0), "correct");
  }
  assert.equal(known.evidence["K-A01"][5].status, "selbstständig");
  known.world.active = null;
  known.world.sequence = 2;
  for (const learner of [known, fresh]) learner.world.seen = ["intro", "arrival", "I01"];
  function finishFirstMission(learner, help) {
    let count = 0;
    for (let task; (task = MissionSelector.next(learner, 0)); count++) {
      task.help = help;
      AttemptEvaluator.submit(learner, task.sequence, expected(task), 0);
      MissionSelector.advance(learner);
    }
    return count;
  }
  assert.ok(finishFirstMission(known, 0) < finishFirstMission(fresh, 2));
  assert.deepEqual(known.world.completed, ["I01"]);
  assert.deepEqual(known.world.seen, ["intro", "arrival", "I01"]);
  assert.notStrictEqual(fresh.evidence["K-A01"][5].independent, known.evidence["K-A01"][5].independent);
});

test("addition states expose exactly the actual source and handle zero explicitly", () => {
  for (const [family,a,b] of [["add-meadow",6,0], ["add-meadow",1,1], ["add-five",4,2]]) {
    const task = makeTask(family, [a,b]);
    assert.equal(count(task.draft,"left"),a);
    assert.equal(count(task.draft,"wagon"),b);
    if (!b) {
      assert.match(prompt(task), /keine weiteren Lumis/);
      assert.equal(canConfirm(task), true);
      assert.equal(confirmAction(task), "continue");
      assert.equal(expected(task), a);
    } else {
      assert.doesNotMatch(prompt(task), /\b1 Lumis\b/);
      assert.equal(canConfirm(task), false);
    }
  }
  const join = makeTask("rescue-join", [4,6]);
  assert.equal(count(join.draft,"left"),4);
  assert.equal(count(join.draft,"right"),6);
  assert.equal(count(join.draft,"goal"),0);
  assert.equal(canConfirm(join),false);
});
