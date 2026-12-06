import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, action, confirmAction, canConfirm, count, equationChoices, prompt, keptAfterTravel, travelCount } from "../src/board-state.js";
import { expected } from "../src/families.js";
import { TaskFamilyRegistry as registry, AttemptEvaluator, LearnerProfile } from "../src/reference/learning-engine.js";

const domains = {
  "count-field": (a,b) => b === 0,
  "build-quantity": (a,b) => b === 0,
  "select-quantity": (a,b) => a !== b,
  "five-frame": (a,b) => a >= 5 && b === 0,
  "build-five": (a,b) => b === 0,
  "match-five": (a,b) => a !== b,
  "split-fixed": (a,b) => b <= a,
  "split-missing": (a,b) => b <= a,
  "split-open": (a,b) => b === 0 && a >= 2,
  "split-reorder": (a,b,m) => a > 0 && b > 0 && a+b >= 3 && a+b <= m,
  "rescue-join": (a,b,m) => b > 0 && a+b <= m,
  "rescue-add": (a,b,m) => a+b <= m,
  "rescue-equation": (a,b,m) => a+b <= m,
  "add-meadow": (a,b,m) => a+b <= m,
  "swap-groups": (a,b,m) => a !== b && a+b <= m,
  "add-five": (a,b,m) => a < 5 && b > 0 && a+b >= 5 && a+b <= m,
  "swap-equation": (a,b,m) => a+b <= m,
  "travel-portal": (a,b) => b <= a,
  "travel-remaining": (a,b) => b <= a,
  "travel-equation": (a,b) => b <= a,
  "travel-correct": (a,b) => a > 0 && b <= a,
  "missing-friends": (a,b) => b <= a,
  "missing-parts": (a,b) => b <= a,
  "missing-inverse": (a,b) => b <= a,
  "compare-groups": () => true,
  "difference-pairs": () => true,
  "compare-reorder": () => true,
  "inverse-groups": (a,b) => b <= a,
  inverse: (a,b,m) => a+b <= m,
  "story-action": () => true
};

function resultFor({kind, mechanic, a, b, family}) {
  if (kind === "round-trip") return family === "missing-inverse" ? b : a;
  if (kind === "compare") return mechanic === "pair-number" ? Math.max(a,b)-Math.min(a,b) : a === b ? 0 : a > b ? 1 : -1;
  if (["part","missing","travel","correct-travel","build-missing"].includes(kind)) return a-b;
  if (["join","add","five-add","redistribute"].includes(kind)) return a+b;
  if (kind === "swap") return mechanic === "choose" ? 0 : a+b;
  if (kind === "story") return Number(a >= b);
  return a;
}

function arrange(task, first, second, n) {
  const d = task.draft;
  const delta = n - count(d, first);
  const from = delta > 0 ? second : first;
  const to = delta > 0 ? first : second;
  const movable = d.tokens.filter(token => token.group === from).slice(0, Math.abs(delta));
  assert.equal(movable.length, Math.abs(delta));
  for (const token of movable) assert.ok(action(task, token.id, to));
  assert.equal(count(d, first), n);
}

function reach(task) {
  const {kind, a, b, draft: d} = task;
  const before = d.tokens.length;
  if (d.phase === "move") {
    if (kind === "join") {
      for (const token of d.tokens) assert.ok(action(task, token.id, "goal"));
    } else if (kind === "split" || kind === "organize" || kind === "build-missing") {
      const target = kind === "organize" ? "left" : "right";
      const from = kind === "build-missing" ? "wagon" : kind === "organize" ? "right" : "left";
      arrange(task, target, from, kind === "build-missing" ? a-b : kind === "organize" ? a : b);
    } else {
      const n = ({ discover:a, redistribute:a-1, build:a, missing:a })[kind] ??
        (task.family === "missing-inverse" ? a : a+b);
      arrange(task,"left",["discover","redistribute"].includes(kind) ? "right" : "wagon",n);
    }
    if (kind === "discover") {
      assert.equal(confirmAction(task),"continue");
      assert.equal(canConfirm(task),false);
      arrange(task,"left","right",a-1);
    }
    assert.equal(d.tokens.length,before);
    assert.ok(canConfirm(task));
    confirmAction(task);
    if (kind === "round-trip") {
      const eligible = d.tokens.filter(token => token.group === "left" && token.community === "wagon");
      assert.equal(eligible.length, travelCount(task));
      const original = d.tokens.find(token => token.group === "left" && token.community === "left");
      if (original) assert.equal(action(task,original.id,"travel"),false);
      for (const token of eligible) assert.ok(action(task,token.id,"travel"));
      assert.ok(canConfirm(task));
      assert.equal(count(d,"left"),keptAfterTravel(task));
    }
  } else if (d.phase === "pair") {
    const left = d.tokens.filter(token=>token.group==="left");
    const right = d.tokens.filter(token=>token.group==="right");
    if (left.length > 1) assert.equal(action(task,left[0].id,left[1].id),false);
    for(let i=0;i<Math.min(a,b);i++) {
      assert.ok(action(task,left[i].id,right[i].id));
      assert.equal(action(task,left[i].id,right[i].id),false);
    }
    assert.equal(d.tokens.length,before);
    assert.equal(confirmAction(task),"continue");
  } else if (d.phase === "travel") {
    if (b < a) {
      arrange(task,"travel","left",b+1);
      assert.equal(canConfirm(task),false);
    }
    arrange(task,"travel","left",b);
    assert.ok(canConfirm(task));
    assert.deepEqual(JSON.parse(JSON.stringify(d)),d);
    assert.equal(count(d,"left"),a-b);
    if (b === 0) confirmAction(task);
  }
  if (task.mechanic.endsWith("equation")) {
    const [right,wrong] = equationChoices(task);
    assert.equal(right.value,resultFor(task));
    assert.equal(wrong.value,null);
    assert.notEqual(right.label,wrong.label);
    for (const {label} of [right,wrong]) {
      assert.ok([...label.matchAll(/\d+/g)].every(([digit])=>Number(digit)<=task.scope),label);
    }
  }
}

for (const [id,family] of Object.entries(registry.all)) {
  test("Parameter und Lösungsweg " + id, () => {
    for (let max=1;max<=10;max++) {
      const m = Math.min(max,family.scope);
      const domain = [];
      for(let a=0;a<=m;a++) for(let b=0;b<=m;b++) if(domains[id](a,b,m)) {
        if(id === "inverse-groups") domain.push([a,b,0],[a,b,1],[a,b,2]);
        else if(id === "story-action") {
          if(a+b<=m) domain.push([a,b,0],[a,b,1]);
          if(b<=a) domain.push([a,b,2],[a,b,3]);
          domain.push([a,b,4]);
        } else domain.push([a,b]);
      }
      assert.deepEqual(registry.candidates(family,max),domain);
      for(const params of domain) {
        const task=registry.create(family,params,max,1);
        task.draft=initial(task);
        assert.ok(prompt(task));
        assert.equal(expected(task),resultFor(task));
        reach(task);
        const learner=LearnerProfile.create("luna","Luna");
        learner.world.active=task;
        assert.equal(AttemptEvaluator.submit(learner,1,null,0),"retry");
        assert.equal(AttemptEvaluator.submit(learner,1,resultFor(task),0),"correct");
        assert.equal(AttemptEvaluator.submit(learner,1,resultFor(task),0),null);
      }
    }
  });
}
