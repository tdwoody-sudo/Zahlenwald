import {test} from "node:test";import assert from "node:assert/strict";import {load,save,reset,key} from "../src/store.js";
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
test("two isolated profiles and reload",()=>{const s=storage(),d=load(s);d.profiles.luna.spells.push("F01");d.profiles.amelia.story.chapter=2;save(s,d);const r=reset(load(s),"luna");assert.deepEqual(r.profiles.luna.spells,[]);assert.equal(r.profiles.amelia.story.chapter,2);save(s,r);assert.deepEqual(load(s),r);});
test("invalid storage is not silently overwritten",()=>{const s=storage();s.setItem(key,"broken");assert.throws(()=>load(s));assert.equal(s.getItem(key),"broken");});
