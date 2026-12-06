import { equationChoices, moveGoal, movementZones, travelCount } from "../src/board-state.js";
import { expected } from "../src/families.js";

export function walkthrough(task) {
  const { draft, kind, a, b, mechanic } = task;
  const tokens = group => draft.tokens.filter(token => token.group === group);
  const move = (item, group) => [["token", item.id], ["zone", group]];
  if (draft.phase === "travel") {
    const n = travelCount(task);
    const ready = tokens("travel");
    const available = tokens("left").filter(token => kind !== "round-trip" || token.community === "wagon");
    return [
      ...available.slice(0, Math.max(0, n - ready.length)).flatMap(item => move(item, "travel")),
      ...ready.slice(0, Math.max(0, ready.length - n)).flatMap(item => move(item, "left")),
      ["button", n ? "Lichttor" : "Bestätigen"]
    ];
  }
  if (draft.phase === "pair") {
    const right = tokens("right");
    return [...tokens("left").slice(0, right.length).flatMap((t, i) => [["token", t.id], ["token", right[i].id]]),
      ["button", "Bestätigen"]];
  }
  if (draft.phase === "move") {
    const [target, quantity] = kind === "discover" ? ["left", draft.splits.length ? a-1 : a] :
      kind === "redistribute" ? ["left", a-1] : moveGoal(task);
    const sources = movementZones(task).filter(group => group !== target);
    const current = tokens(target);
    const delta = quantity - current.length;
    return [
      ...sources.flatMap(tokens).slice(0, Math.max(0, delta)).flatMap(item => move(item, target)),
      ...current.slice(0, Math.max(0, -delta)).flatMap(item => move(item, sources[0])),
      ["button", "Bestätigen"]
    ];
  }
  if (mechanic.endsWith("equation")) return [["button", equationChoices(task)[0].label]];
  if (kind === "swap") return [["button", "Gleich viele"]];
  if (mechanic === "compare") return [a === b ? ["button", "Gleich viele"] : ["zone", a>b ? "left" : "right"]];
  if (mechanic === "choose") return [["zone", tokens("left").length === a ? "left" : "right"]];
  return [["number", expected(task)]];
}
