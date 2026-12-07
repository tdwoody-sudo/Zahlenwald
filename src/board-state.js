import { expected } from "./families.js";

const pieces = (count, group) => Array.from({ length: count }, (_, i) => ({
  id: group + i, community: group, group
}));

export function initial(task) {
  const { a, b, kind, mechanic } = task;
  let left = a, right = 0, stock = 0;
  if (["select", "compare", "join", "swap", "redistribute"].includes(kind)) right = b;
  if (kind === "select" && task.sequence % 2 === 0) [left, right] = [right, left];
  if (kind === "split" || kind === "discover") right = 0;
  if (kind === "part" || kind === "whole") { left = b; right = a - b; }
  if (kind === "organize") { left = 0; right = a; }
  if (["build", "missing", "build-missing", "add", "five-add", "round-trip"].includes(kind)) {
    left = ({ build: 0, missing: b, "build-missing": b })[kind] ?? a;
    if (task.family === "missing-inverse") left = b;
    stock = task.family === "add-meadow" ? b : task.scope - left;
  }
  const tokens = [...pieces(left, "left"), ...pieces(right, "right"), ...pieces(stock, "wagon")];
  if (kind === "correct-travel") {
    for (const token of tokens.slice(0, b === 0 ? 1 : b - 1)) token.group = "travel";
  }
  return { tokens, pairs: [], splits: [], phase: mechanic.includes("travel") ? "travel" :
    mechanic.startsWith("move") ? "move" : mechanic.startsWith("pair") ? "pair" : "answer" };
}

export const travelCount = task => task.family === "missing-inverse" ? task.a - task.b : task.b;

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
    if (task.kind === "round-trip" && token.community !== "wagon") return false;
    if (!["travel", "left"].includes(target) || token.group === target) return false;
  } else if (d.phase === "move") {
    if (!movementZones(task).includes(target) || token.group === target || !movementZones(task).includes(token.group)) return false;
  } else return false;
  token.group = target;
  d.dropped = id;
  return true;
}

export function movementZones(task) {
  switch (task.kind) {
    case "join": return ["left", "right", "goal"];
    case "split":
    case "discover":
    case "redistribute":
    case "organize": return ["left", "right"];
    case "build-missing": return ["right", "wagon"];
    default: return ["left", "wagon"];
  }
}

export function keptAfterTravel(task) {
  return task.family === "missing-inverse" ? task.b : task.kind === "round-trip" ? task.a : task.a - task.b;
}

export function moveGoal(task) {
  const { kind, a, b } = task;
  switch (kind) {
    case "join": return ["goal", a+b];
    case "split": return ["right", b];
    case "build-missing": return ["right", a-b];
    case "missing":
    case "build":
    case "organize": return ["left", a];
    case "round-trip": return ["left", task.family === "missing-inverse" ? a : a+b];
    default: return ["left", a+b];
  }
}

export function canConfirm(task) {
  const d = task.draft;
  const left = count(d, "left");
  switch (d.phase) {
    case "travel": return count(d, "travel") === travelCount(task);
    case "pair": return d.pairs.length === Math.min(task.a, task.b);
    case "move":
      if (task.kind === "redistribute") return left !== task.a;
      if (task.kind === "discover") return !d.splits.includes(left);
      {
        const [zone, target] = moveGoal(task);
        return count(d, zone) === target;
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
  if (task.kind === "round-trip" && d.phase === "move") {
    d.phase = "travel";
    return "continue";
  }
  if (task.mechanic.endsWith("-number") || task.mechanic.endsWith("-equation")) {
    d.phase = "answer";
    return "continue";
  }
  return "correct";
}

const numberWords = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn"];

export function spokenTask(text) {
  return text.replace(/\b(?:10|[0-9])\b/g, number => numberWords[Number(number)])
    .replaceAll("+", " plus ").replaceAll("−", " minus ").replaceAll("=", " ergibt ");
}

export function prompt(task) {
  const { a, b, kind, mechanic, draft: d } = task;
  const journey = travelCount(task);
  if (task.family === "story-action") {
    if (kind === "join") return "Zwei Gemeinschaften kommen zum Fest. Bringe sie auf der mittleren Insel zusammen.";
    if (kind === "add") return `${a} Lumis warten auf der Insel. Hole ${b} von der Quellinsel dazu.`;
    if (kind === "travel") return journey
      ? `${a} Lumis sind hier. ${b} möchten auf eine andere Insel. Hilf ihnen durch das Tor.`
      : "Kein Lumi möchte weiterreisen. Bestätige die leere Reisegruppe.";
    if (kind === "missing") return `Auf der Festlichtung sind ${b} Lumis. Es sollen ${a} werden. Hole die fehlenden.`;
    if (d.phase === "pair") return "Zwei Festgemeinschaften suchen Tanzpartner. Bilde Paare zwischen den Gemeinschaften.";
  }
  if (kind === "round-trip" && d.phase === "travel") return journey
    ? `Schicke die ${journey} neu angekommenen Lumis durch das Tor.`
    : "Es sind keine Lumis dazugekommen. Bestätige die leere Reisegruppe.";
  if (d.phase === "travel") return kind === "correct-travel"
    ? `Korrigiere die Reisegruppe. Genau ${b} Lumis möchten abreisen.`
    : b === 0 ? "Niemand reist ab. Bestätige die leere Reisegruppe." :
      `Wähle ${b === 1 ? "einen Lumi" : b + " Lumis"} auf dieser Insel als Reisegruppe aus. Tippe dann auf das Lichttor.`;
  if (d.phase === "pair") return "Verbinde je einen Lumi aus beiden Gemeinschaften. Schau, welche Lumis übrig bleiben.";
  if (d.phase === "move") return ({
    build: `Hole ${a} Lumis von der Quellinsel und bestätige deine Menge.`,
    split: `Bringe von ${a} Lumis genau ${b} auf die zweite Insel.`,
    organize: `Ordne die ${a} Lumis in Fünferreihen.`,
    redistribute: `Hier stehen ${a} und ${b} Lumis. Verteile sie anders und bestätige.`,
    "build-missing": `${b} Lumis sind da. Stelle getrennt die Menge her, die bis ${a} fehlt.`,
    "round-trip": task.family === "missing-inverse" ? `Ergänze von ${b} auf ${a} Lumis.` : `Hole ${b} zu ${a} Lumis.`,
    discover: d.splits.length ? `${d.splits[0]} + ${a - d.splits[0]} = ${a}. Finde eine andere Aufteilung.` : "Finde eine Aufteilung der Lumis.",
    join: "Bringe die beiden Gemeinschaften auf der mittleren Insel zusammen.",
    add: `Zu ${a} Lumis kommen ${b} dazu. Hole sie von der Quellinsel.`,
    "five-add": `Hole ${b} Lumis von der Quellinsel. Fülle zuerst die Fünferreihe.`,
    missing: `Ergänze die Gemeinschaft auf ${a} Lumis.`,
    inverse: d.inverseReturning ? `Schicke ${a - b} Lumis zurück zur Quellinsel.` : `Ergänze die Gemeinschaft auf ${a} Lumis.`
  })[kind];
  if (mechanic.endsWith("equation")) return kind === "add" ? "Welche Rechnung beschreibt die Ankunft?" : "Welche Rechnung passt zu dem, was du gesehen hast?";
  return ({
    count: "Wie viele Lumis siehst du?",
    select: task.layout === "mixed" ? "Welche Gemeinschaft hat genauso viele Lumis wie das Fünferfeld?" : `Welche Gemeinschaft hat ${a} Lumis?`,
    "split-choice": `Wo stehen nach der Umordnung ${a} Lumis? Zusammen sind es immer noch ${a + b}.`,
    part: task.family === "inverse-groups" && task.params[2] === 2 ?
      `Zuerst waren es ${a} Lumis. ${b} sind geblieben. Wie viele sind abgereist und jetzt verdeckt?` :
      `Insgesamt sind es ${a} Lumis. Du siehst ${b}. Wie viele sind verborgen?`,
    whole: `${a-b} Lumis sind abgereist und ${b} sind geblieben. Wie viele waren zuerst da?`,
    redistribute: "Wie viele Lumis sind es jetzt zusammen?",
    add: "Wie viele Lumis sind es jetzt zusammen?",
    join: "Wie viele Lumis sind es zusammen?",
    swap: `Hier sind ${a} und ${b} Lumis. Dort ${b} und ${a}. Sind es gleich viele?`,
    travel: "Wie viele Lumis sind auf der Insel geblieben?",
    missing: mechanic === "move-number" ? "Wie viele Lumis hast du ergänzt?" : `Wie viele Lumis fehlen bis ${a}?`,
    "five-add": "Wie viele Lumis sind es zusammen?",
    compare: mechanic === "compare" ? (d.rearranged ? "Die Lumis stehen jetzt anders. Welche Gemeinschaft hat mehr?" : "Welche Gemeinschaft hat mehr Lumis?") : "Wie viele Lumis hat eine Gemeinschaft mehr?",
    story: a >= b ? `${b} Lumis möchten zu ${a} Lumis auf die Insel. Welche Handlung passt?` :
      `Für das Fest versammeln sich ${a + b} Lumis. ${b} möchten auf eine andere Insel. Welche Handlung passt?`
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
  ] : (kind === "join" || kind === "add") ? [
    `${a} + ${b} = ${sum}`, `${a} + ${b} = ${different(sum)}`
  ] : [`${a} − ${b} = ${rest}`, `${a} − ${b} = ${different(rest)}`];
  const choices = text.map((label, index) => ({ label, value: index ? null : expected(task) }));
  if ((kind === "join" || kind === "add") && a !== b) choices.push({ label: `${b} + ${a} = ${sum}`, value: sum });
  return choices;
}
