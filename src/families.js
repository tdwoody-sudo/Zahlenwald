const missions = [
  ["Die Sprache der Lumis", [
    ["count-field", "A01", "number", "count", "scatter"],
    ["build-quantity", "A01", "move", "build", "scatter"],
    ["select-quantity", "A01", "choose", "select", "scatter"]
  ]],
  ["Gemeinsam sind wir stärker", [
    ["five-frame", "A02", "number", "count", "five"],
    ["build-five", "A02", "move", "organize", "five"],
    ["match-five", "A02", "choose", "select", "mixed"]
  ]],
  ["Die geteilte Lichtung", [
    ["split-fixed", "A05", "move", "split", "split"],
    ["split-missing", "A05", "number", "part", "split"],
    ["split-open", "A05", "move", "discover", "split"],
    ["split-reorder", "A05", "move-number", "redistribute", "split"]
  ]],
  ["Die erste Rettung", [
    ["rescue-join", "C01", "move", "join", "split"],
    ["rescue-add", "C02", "move", "add", "scatter"],
    ["rescue-equation", "C01", "move-equation", "join", "split"]
  ], "F01"],
  ["Immer mehr Lumis", [
    ["add-meadow", "C02", "move-number", "add", "scatter"],
    ["swap-groups", "C04", "choose", "swap", "swap"],
    ["add-five", "C02", "move", "five-add", "five"],
    ["swap-equation", "C02", "move-equation", "add", "scatter"]
  ]],
  ["Neue Wege über den Wolken", [
    ["travel-portal", "D01", "travel", "travel", "travel"],
    ["travel-remaining", "D01", "travel-number", "travel", "travel"],
    ["travel-equation", "D01", "travel-equation", "travel", "travel"],
    ["travel-correct", "D01", "travel", "correct-travel", "travel"]
  ], "F03"],
  ["Die fehlenden Freunde", [
    ["missing-friends", "D02", "move", "missing", "scatter"],
    ["missing-parts", "C03", "move", "build-missing", "split"],
    ["missing-inverse", "D04", "move", "round-trip", "travel"]
  ]],
  ["Zwei Gemeinschaften", [
    ["compare-groups", "A04", "compare", "compare", "scatter"],
    ["difference-pairs", "D03", "pair-number", "compare", "pair"],
    ["compare-reorder", "A04", "compare", "compare", "reordered"]
  ]],
  ["Das Fest der Lumis", [
    ["inverse-groups", "A05", "number", "part", "split"],
    ["inverse", "D04", "move", "round-trip", "travel"],
    ["story-action", "C01", "move", "join", "split"]
  ]]
];

export const chapterMissions = missions.map(([title, rows, spell], i) => ({
  id: "I0" + (i + 1), title, families: rows.map(([id]) => id), spell
}));

export function expected(task) {
  const { kind, a, b } = task;
  switch (kind) {
    case "compare": return task.mechanic === "compare" ? Math.sign(a - b) : Math.abs(a - b);
    case "whole": return a;
    case "round-trip": return task.family === "missing-inverse" ? b : a;
    case "redistribute": return a + b;
    case "part":
    case "missing":
    case "build-missing":
    case "inverse":
    case "travel":
    case "correct-travel": return a - b;
    case "join":
    case "add":
    case "five-add": return a + b;
    case "swap": return task.mechanic === "choose" ? 0 : a + b;
    case "story": return a >= b ? 1 : 0;
    default: return a;
  }
}

export const familyDefinitions = missions.flatMap(([, rows], i) => rows.map(([id, skill, mechanic, kind, layout]) => ({
  id, skill, mechanic, kind, layout, scope: i === 0 ? 5 : 10,
  source: ["count", "build", "organize"].includes(kind) ? [4, 0] : i === 3 ? [2, 3] : ["join", "add", "swap", "five-add"].includes(kind) ? [3, 4] : [5, 2],
  generate(max) {
    const candidates = [];
    for (let a = 0; a <= max; a++) {
      for (let b = 0; b <= max; b++) {
        const sum = ["join", "add", "five-add", "swap"].includes(kind);
        const part = ["split", "part", "missing", "build-missing", "travel", "correct-travel"].includes(kind) || id === "missing-inverse";
        if (sum && id !== "story-action" && (a + b > max || (layout === "five" && a >= 5))) continue;
        if (part && b > a) continue;
        if (kind === "correct-travel" && a === 0) continue;
        if (id === "rescue-join" && b === 0) continue;
        if (kind === "five-add" && (a + b < 5 || b === 0)) continue;
        if (id === "inverse" && a + b > max) continue;
        if (id === "five-frame" && a < 5) continue;
        if (kind === "redistribute" && (a + b < 3 || a + b > max || a === 0 || b === 0)) continue;
        if (id === "inverse-groups") {
          if (b <= a) for (let variant=0; variant<3; variant++) candidates.push([a,b,variant]);
          continue;
        }
        if (id === "story-action") {
          if (a+b <= max) candidates.push([a,b,0],[a,b,1]);
          if (b <= a) candidates.push([a,b,2],[a,b,3]);
          candidates.push([a,b,4]);
          continue;
        }
        if (kind === "discover" && (a < 2 || b !== 0)) continue;
        if (["count", "build", "organize"].includes(kind) && b !== 0) continue;
        if (kind === "split-choice" && a + b > max) continue;
        if (["select", "split-choice"].includes(kind) && a === b) continue;
        if (kind === "swap" && a === b) continue;
        if (kind === "story" && (a === 0 || b === 0 || a + b > max)) continue;
        candidates.push([a, b]);
      }
    }
    return candidates;
  }
})));

const partVariants = [
  ["whole", "A05", "number", "split"],
  ["part", "C03", "number", "split"],
  ["part", "D01", "number", "split"]
];
const storyVariants = [
  ["join", "C01", "move", "split"],
  ["add", "C02", "move", "scatter"],
  ["travel", "D01", "travel", "travel"],
  ["missing", "D02", "move", "scatter"],
  ["compare", "D03", "pair-number", "pair"]
];

export function resolveVariant(family, params) {
  const variants = ({ "inverse-groups": partVariants, "story-action": storyVariants })[family.id];
  if (!variants) return {};
  const [kind, skill, mechanic, layout] = variants[params[2] ?? 0];
  return { kind, skill: "K-" + skill, mechanic, layout };
}
