import test from "node:test";
import assert from "node:assert/strict";
import manifest from "../assets/manifests/k1-visual.json" with { type: "json" };
import { landingPath } from "../src/island-path.js";
import { initial } from "../src/board-state.js";
import { familyDefinitions } from "../src/families.js";

test("the calibrated landing planner connects all 360 unoccupied landing and standing points", () => {
  for (const entry of Object.values(manifest.assets).filter(entry => entry.navigation)) {
    const { layout, navigation } = entry;
    for (const start of layout.landingReserve) {
      for (const target of layout.tenFields.flat()) {
        const path = landingPath(navigation, [start], target, [], layout.worldSize[0]);
        assert.deepEqual(path[0], start);
        assert.deepEqual(path.at(-1), target);
      }
    }
    const start = layout.landingReserve[0];
    const target = layout.tenFields[0][0];
    const path = landingPath(navigation, layout.landingReserve, target, [start], layout.worldSize[0]);
    assert.notDeepEqual(path[0], start);
    assert.deepEqual(path.at(-1), target);
  }
});

test("I03.2 uses a fixed handoff layout for all 66 chapter parameter pairs", () => {
  const family = familyDefinitions.find(item => item.id === "split-missing");
  const cases = family.generate(10);
  const { visibleAnchors, hiddenAnchors } = manifest.concealment;
  assert.equal(cases.length, 66);
  for (const [a, b] of cases) {
    const { tokens } = initial({ ...family, a, b });
    const visible = tokens.filter(token => token.group === "left");
    const hidden = tokens.filter(token => token.group === "right");
    assert.equal(visible.length, b);
    assert.equal(hidden.length, a - b);
    assert.ok(visible.length <= visibleAnchors.length);
    assert.ok(hidden.length <= hiddenAnchors.length);
  }
});
