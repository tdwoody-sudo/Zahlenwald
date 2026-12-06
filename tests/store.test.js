import {test} from "node:test";import assert from "node:assert/strict";import {load,save,reset,key} from "../src/store.js";
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
test("two isolated profiles and reload",()=>{const s=storage(),d=load(s);d.profiles.luna.spells.push("F01");d.profiles.amelia.story.chapter=2;save(s,d);const r=reset(load(s),"luna");assert.deepEqual(r.profiles.luna.spells,[]);assert.equal(r.profiles.amelia.story.chapter,2);save(s,r);assert.deepEqual(load(s),r);});
test("invalid storage is not silently overwritten",()=>{const s=storage();s.setItem(key,"broken");assert.throws(()=>load(s));assert.equal(s.getItem(key),"broken");});

test("older profiles map by character and ambiguous learning evidence stays in the source save", () => {
  const s = storage();
  const classic = [{ character: "lina", done: [0] }, { character: "amelia", done: [1] }];
  const learners = { version: 1, selected: "child-1", learners: [
    { id: "child-1", classic, evidence: { "K-A01": { 5: { status: "begonnen" } } } }
  ] };
  s.setItem("zahlenwald-learners", JSON.stringify(learners));
  const { profiles } = load(s);
  assert.deepEqual(profiles.luna.learning.classic[0].done, ["plus-5-3"]);
  assert.deepEqual(profiles.amelia.learning.classic[0].done, ["minus-9-4"]);
  assert.deepEqual(profiles.luna.learning.evidence, {});
  assert.deepEqual(profiles.amelia.learning.evidence, {});
  assert.deepEqual(JSON.parse(s.getItem("zahlenwald-learners")), learners);
});
