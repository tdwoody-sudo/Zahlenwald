import { expected } from "./families.js";

const pieces = (count, group) => Array.from({ length: count }, (_, i) => ({
  id: group + i, community: group, group
}));

export function initial(task) {
  const { a, b, kind, mechanic } = task;
  let left = a, right = 0, stock = 0;
  if (["select", "compare", "join", "swap", "story", "split-choice"].includes(kind)) right = b;
  if (kind === "part") left = b;
  if (["build", "missing", "add", "five-add", "inverse"].includes(kind)) {
    left = ({ build: 0, missing: b, inverse: b })[kind] ?? a;
    stock = task.scope - left;
  }
  if (kind === "split" && b === a && a > 1) {
    left = a - 1;
    right = 1;
  }
  const tokens = [...pieces(left, "left"), ...pieces(right, "right"), ...pieces(stock, "wagon")];
  if (kind === "correct-travel") {
    for (const token of tokens.slice(0, b === 0 ? 1 : b - 1)) token.group = "travel";
  }
  return { tokens, pairs: [], splits: [], phase: mechanic.includes("travel") ? "travel" :
    mechanic.startsWith("move") ? "move" : mechanic.startsWith("pair") ? "pair" : "answer" };
}

export const count = (draft, group) => draft.tokens.filter(token => token.group === group).length;

export function action(task, id, target) {
  const d = task.draft;
  const token = d.tokens.find(item => item.id === id);
  if (!token || task.result) return false;
  if (d.phase === "pair") {
    const other = d.tokens.find(item => item.id === target);
    if (!other || token.community === other.community || d.pairs.some(pair => pair.includes(id) || pair.includes(target))) return false;
    d.pairs.push([id, target]);
    return true;
  }
  if (d.phase === "travel") {
    if (!["travel", "left"].includes(target) || token.group === target) return false;
  } else if (d.phase === "move") {
    const groups = ["split", "discover", "join"].includes(task.kind) ? ["left", "right"] : ["left", "wagon"];
    if (!groups.includes(target) || token.group === target || !groups.includes(token.group)) return false;
  } else return false;
  token.group = target;
  return true;
}

export function canConfirm(task) {
  const d = task.draft;
  const left = count(d, "left");
  switch (d.phase) {
    case "travel": return count(d, "travel") === task.b;
    case "pair": return d.pairs.length === Math.min(task.a, task.b);
    case "move":
      switch (task.kind) {
        case "split": return [left, count(d, "right")].includes(task.b);
        case "discover": return !d.splits.includes(left);
        case "build":
        case "missing": return left === task.a;
        case "join": return left === task.a + task.b;
        case "inverse": return d.inverseReturning ? left === task.b : left === task.a;
        default: return left === task.a + task.b;
      }
    default: return false;
  }
}

export function confirmAction(task) {
  const d = task.draft;
  if (!canConfirm(task)) return "retry";
  if (task.kind === "discover") {
    d.splits.push(count(d, "left"));
    if (d.splits.length < 2) return "continue";
  }
  if (task.kind === "inverse" && !d.inverseReturning) {
    d.inverseReturning = true;
    return "continue";
  }
  if (task.mechanic.endsWith("-number") || task.mechanic.endsWith("-equation")) {
    d.phase = "answer";
    return "continue";
  }
  return "correct";
}

export function prompt(task) {
  const { a, b, kind, mechanic, draft: d } = task;
  if (d.phase === "travel") return kind === "correct-travel"
    ? `Korrigiere die Reisegruppe. Genau ${b} Lumis möchten abreisen.`
    : b === 0 ? "Niemand reist ab. Bestätige die leere Reiselichtung." :
      `Versammle ${b === 1 ? "einen Lumi" : b + " Lumis"} auf der Reiselichtung. Tippe dann auf das Lichttor.`;
  if (d.phase === "pair") return "Verbinde je einen Lumi aus beiden Gemeinschaften. Schau, welche Lumis übrig bleiben.";
  if (d.phase === "move") return ({
    build: `Hole ${a} Lumis aus dem Vorratswagen und bestätige deine Menge.`,
    split: `Teile die Lichtung so, dass auf einer Seite ${b} Lumis stehen.`,
    discover: d.splits.length ? `${d.splits[0]} + ${a - d.splits[0]} = ${a}. Finde eine andere Aufteilung.` : "Finde eine Aufteilung der Lumis.",
    join: "Bringe alle Lumis auf der linken Lichtung zusammen.",
    add: `Hole ${b} weitere Lumis aus dem Vorratswagen.`,
    "five-add": `Hole ${b} Lumis aus dem Wagen. Fülle zuerst die Fünferreihe.`,
    missing: `Ergänze die Gemeinschaft auf ${a} Lumis.`,
    inverse: d.inverseReturning ? `Schicke ${a - b} Lumis zurück zum Wagen.` : `Ergänze die Gemeinschaft auf ${a} Lumis.`
  })[kind];
  if (mechanic.endsWith("equation")) return "Welche Gleichung passt zu den Lumis und ihrer Handlung?";
  return ({
    count: "Wie viele Lumis siehst du?",
    select: task.layout === "mixed" ? "Welche Gemeinschaft hat genauso viele Lumis wie das Fünferfeld?" : `Welche Gemeinschaft hat ${a} Lumis?`,
    "split-choice": `Wo stehen nach der Umordnung ${a} Lumis? Zusammen sind es immer noch ${a + b}.`,
    part: `Zusammen sind es ${a} Lumis. Wie viele fehlen zum sichtbaren Teil?`,
    join: "Wie viele Lumis sind es zusammen?",
    swap: "Haben die beiden Tauschaufgaben gleich viele Lumis?",
    travel: "Wie viele Lumis sind auf der Lichtung geblieben?",
    missing: mechanic === "move-number" ? "Wie viele Lumis hast du ergänzt?" : `Wie viele Lumis fehlen bis ${a}?`,
    "five-add": "Wie viele Lumis sind es zusammen?",
    compare: mechanic === "compare" ? "Welche Gemeinschaft hat mehr Lumis?" : "Wie viele Lumis hat eine Gemeinschaft mehr?",
    story: a >= b ? `${b} Lumis möchten zu ${a} Lumis auf die Lichtung. Welche Handlung passt?` :
      `Für das Fest versammeln sich ${a + b} Lumis. ${b} möchten auf eine andere Lichtung. Welche Handlung passt?`
  })[kind];
}

export function equationChoices(task) {
  const { a, b, kind } = task;
  const sum = a + b;
  const rest = a - b;
  const different = value => value === task.scope ? value - 1 : value + 1;
  const text = kind === "inverse" ? [
    `${b} + ${rest} = ${a} und ${a} − ${rest} = ${b}`,
    `${b} + ${rest} = ${a} und ${a} − ${rest} = ${different(b)}`
  ] : kind === "swap" ? [
    `${a} + ${b} = ${b} + ${a}`, `${a} + ${b} = ${b} + ${b}`
  ] : kind === "join" ? [
    `${a} + ${b} = ${sum}`, `${a} + ${b} = ${different(sum)}`
  ] : [`${a} − ${b} = ${rest}`, `${a} − ${b} = ${different(rest)}`];
  return text.map((label, index) => ({ label, value: index ? null : expected(task) }));
}
