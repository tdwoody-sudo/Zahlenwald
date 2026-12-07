import { animateLumi } from "./animation.js";
import { applyAsset, islandForCapacity } from "./assets.js";
import { action, canConfirm, equationChoices, movementZones, travelCount } from "./board-state.js";
import { expected } from "./families.js";

function make(tag, attributes = {}) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

export function button(text, fn, label = text) {
  const node = make("button", { type: "button", "aria-label": label });
  node.textContent = text;
  node.addEventListener("click", fn);
  return node;
}

function piece(token, task, paired, selected, actionable) {
  const node = button("", () => {}, "Lumi " + (Number(token.id.match(/\d+$/)[0]) + 1));
  node.className = "numari";
  applyAsset(node, token.community === "right" || token.community === "wagon" ? "character.lumi.blue" : "character.lumi.gold");
  const traveler = token.group === "travel";
  node.classList.toggle("travel-selected", traveler);
  if (traveler) node.dataset.traveler = "";
  node.classList.toggle("dropping", task.draft.dropped === token.id);
  node.dataset.token = token.id;
  node.dataset.community = token.community;
  node.classList.toggle("marked", ["pair", "swap"].includes(task.layout) || ["compare", "join", "add", "round-trip"].includes(task.kind));
  node.classList.toggle("paired", paired);
  node.classList.toggle("celebrate", task.result === "correct");
  node.setAttribute("aria-pressed", String(selected || paired || traveler));
  if (!actionable) node.tabIndex = -1;
  node.append(make("span", { class: "sprite", "aria-hidden": "true" }));
  animateLumi(node, task.result === "correct" ? "joy" : node.classList.contains("dropping") ? "drop" : "idle");
  return node;
}

const zones = {
  left: "Erste Gemeinschaft",
  right: "Zweite Gemeinschaft",
  goal: "Mittlere Insel",
  wagon: "Quellinsel",
  reference: "Gemeinschaft im Fünferfeld",
  forward: "Erste Anordnung",
  reverse: "Zweite Anordnung"
};

function groups(task) {
  const { kind, layout, draft: d } = task;
  if (kind === "join") return ["left", "goal", "right"];
  if (kind === "build-missing") return ["left", "right", "wagon"];
  if (layout === "travel" && d.phase !== "move") return ["left"];
  if (layout === "mixed") return ["reference", "left", "right"];
  if (layout === "swap") return ["forward", "reverse"];
  if (["split", "select", "compare", "join", "discover", "split-choice", "story", "part", "whole", "redistribute", "organize"].includes(kind)) return ["left", "right"];
  if (d.tokens.some(token => token.community === "wagon") && d.phase === "move") return ["left", "wagon"];
  return ["left"];
}

function zoneTokens(group, task) {
  if (group === "reference") return Array.from({ length: task.a }, (_, i) => ({ id: "reference" + i, community: group }));
  if (group === "forward" || group === "reverse") return Array.from({ length: task.a + task.b }, (_, i) => ({
    id: group + i, community: group === "forward" ? (i < task.a ? "left" : "right") : (i < task.b ? "right" : "left")
  }));
  return task.draft.tokens.filter(token => token.group === group ||
    group === "left" && task.layout === "travel" && token.group === "travel");
}

function portal(task, onConfirm) {
  const gate = button("", onConfirm, "Lichttor");
  gate.className = "portal";
  gate.dataset.state = canConfirm(task) && travelCount(task) > 0 ? "ready" : "idle";
  applyAsset(gate, "world.portal");
  gate.append(make("span", { class: "portal-effect", "aria-hidden": "true" }));
  gate.disabled = task.draft.phase !== "travel" || Boolean(task.result);
  return gate;
}

function connections(board, pairs) {
  const rect = board.getBoundingClientRect();
  for (const pair of pairs) {
    const [a, b] = pair.map(id => board.querySelector(`[data-token="${id}"]`)?.getBoundingClientRect());
    if (!a || !b) continue;
    const x = a.left + a.width / 2, y = a.top + a.height * .66;
    const dx = b.left + b.width / 2 - x, dy = b.top + b.height * .66 - y;
    const line = make("span", { class: "pair-line", "aria-hidden": "true" });
    Object.assign(line.style, { left: x - rect.left + "px", top: y - rect.top + "px",
      width: Math.hypot(dx, dy) + "px", transform: `rotate(${Math.atan2(dy, dx)}rad)` });
    board.append(line);
  }
}

export function renderBoard(board, task, controls, selected) {
  const d = task.draft;
  const { onToken, onZone, onAnswer, onConfirm, onNext } = controls;
  const visible = groups(task);
  const scene = make("div", { class: "game-scene", "data-layout": task.layout === "travel" && d.phase === "move" ? "scatter" : task.layout });
  const field = make("div", { class: "groups island-world", "data-count": visible.length });
  const largestGroup = Math.max(...visible.map(group => zoneTokens(group, task).length));
  const movableCount = d.phase === "move" ? d.tokens.length : 0;
  const islandId = islandForCapacity(Math.max(largestGroup, movableCount, task.layout === "five" ? 5 : 0));
  if (!islandId) throw Error("Keine Insel mit ausreichender Kapazität");
  const countHelp = !task.result && task.family === "count-field" && task.help >= 2;
  const actionable = !task.result && (["move", "travel", "pair"].includes(d.phase) || countHelp);
  const choosing = !task.result && ["compare", "select", "split-choice"].includes(task.kind) && d.phase === "answer" && task.mechanic !== "pair-number";
  for (const group of visible) {
    const zone = make("section", { class: "zone", "data-zone": group, "aria-label": zones[group] });
    const island = applyAsset(zone, islandId);
    zone.dataset.capacity = island.capacity;
    const floor = make("span", { class: "island-surface", "aria-hidden": "true" });
    zone.append(floor);
    const five = group === "reference" || (group === "left" && task.layout === "five") ||
      (task.help >= 2 && group === "left" && task.kind === "five-add");
    if (five && task.help >= 2 && !task.result) zone.classList.add("hint-five");
    if (five) {
      const tiles = make("span", { class: "five-grid", "aria-hidden": "true" });
      zone.append(tiles);
    }
    const target = actionable && (d.phase === "travel" || d.phase === "move" && movementZones(task).includes(group)) || choosing && group !== "reference";
    if (target) {
      const hit = button("", () => onZone(group), zones[group]);
      hit.className = "zone-target";
      zone.append(hit);
    }
    if (group === "right" && task.kind === "part" && !task.result) {
      const cover = make("span", { class: "hidden-part", role: "img", "aria-label": "Verdeckte Teilmenge" });
      cover.textContent = "?";
      zone.append(cover);
      field.append(zone);
      continue;
    }
    if (task.help >= 2 && !task.result) zone.classList.add("hint-zone");
    const herd = make("div", { class: "herd" });
    herd.classList.toggle("five", five);
    herd.classList.toggle("scatter", !five && ["scatter", "mixed", "reordered"].includes(task.layout));
    herd.classList.toggle("reordered", task.layout === "reordered" && d.rearranged);
    if (group === "wagon") zone.classList.add("source-island");
    if (task.layout === "swap") herd.classList.add("swap-row");
    const tokens = zoneTokens(group, task);
    if (d.rearranged) tokens.reverse();
    for (const [i, token] of tokens.entries()) {
      const animal = piece(token, task, d.pairs.some(pair => pair.includes(token.id)), selected === token.id, actionable);
      animal.style.setProperty("--i", i);
      if (task.kind === "swap" && task.help >= 3 && !task.result && token.community === "left") animal.classList.add("hinted");
      if (countHelp && d.marked?.includes(token.id)) animal.classList.add("counted");
      if (actionable && task.help >= 3 && d.hintToken === token.id) animal.classList.add("hinted");
      animal.onclick = () => actionable ? onToken(token.id) : choosing && group !== "reference" && onZone(group);
      herd.append(animal);
    }
    zone.append(herd);
    field.append(zone);
    if (group === "left" && choosing && task.kind === "compare" && task.mechanic === "compare") {
      const equal = button("=", () => onAnswer(0), "Gleich viele");
      equal.className = "equal";
      field.append(equal);
    }
  }
  if (task.layout === "travel" && d.phase !== "move") scene.append(portal(task, onConfirm));
  scene.append(field);
  const actions = make("div", { class: "task-actions" });
  if (task.result) {
    actions.append(button("Weiter", onNext));
  } else if (d.phase === "move" || d.phase === "pair" || (d.phase === "travel" && travelCount(task) === 0)) {
    const confirm = button("✦", onConfirm, "Bestätigen");
    confirm.className = "magic";
    actions.append(confirm);
    if (d.phase === "travel") scene.querySelector(".portal").disabled = true;
  } else if (d.phase === "answer" && task.mechanic.endsWith("equation")) {
    const choices = equationChoices(task);
    const rotation = task.sequence % choices.length;
    for (const choice of choices.slice(rotation).concat(choices.slice(0, rotation))) {
      actions.append(button(choice.label, () => onAnswer(choice.value)));
    }
  } else if (d.phase === "answer" && task.mechanic === "choose" && task.kind === "swap") {
    actions.append(button("Gleich viele", () => onAnswer(0)), button("Unterschiedlich viele", () => onAnswer(1)));
  } else if (d.phase === "answer" && task.kind === "story") {
    actions.append(button("Dazuholen", () => onAnswer(1)), button("Verreisen", () => onAnswer(0)));
  } else if (d.phase === "answer" && !choosing) {
    const form = make("form", { class: "number-answer" });
    const input = make("input", { "aria-label": "Zahl", inputmode: "numeric", pattern: "[0-9]+", maxlength: "2", required: "" });
    form.append(input, button("✦", () => form.requestSubmit(), "Antwort prüfen"));
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (form.reportValidity()) onAnswer(Number(input.value));
    });
    actions.append(form);
  }
  scene.append(actions);
  board.replaceChildren(scene);
  connections(board, d.pairs);
}

export function installDrag(board, move) {
  let drag = null;
  let handled = false;
  board.addEventListener("pointerdown", event => {
    const token = event.target.closest("[data-token]");
    if (!token || token.tabIndex < 0 || event.button !== 0) return;
    drag = { token, pointer: event.pointerId, x: event.clientX, y: event.clientY };
  });
  const cleanup = () => {
    drag?.proxy?.remove();
    drag?.token.classList.remove("drag-source");
    drag = null;
  };
  window.addEventListener("pointermove", event => {
    if (drag?.pointer !== event.pointerId) return;
    if (!drag.proxy && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 7) {
      const rect = drag.token.getBoundingClientRect();
      drag.proxy = drag.token.cloneNode(true);
      drag.proxy.classList.add("drag-proxy", "flying");
      drag.proxy.setAttribute("aria-hidden", "true");
      Object.assign(drag.proxy.style, { width: rect.width + "px", height: rect.width + "px" });
      drag.proxy.style.setProperty("--unit", rect.width + "px");
      document.body.append(drag.proxy);
      animateLumi(drag.proxy, "fly");
      drag.token.classList.add("drag-source");
    }
    if (drag.proxy) Object.assign(drag.proxy.style, { left: event.clientX + "px", top: event.clientY + "px" });
  });
  window.addEventListener("pointerup", event => {
    if (drag?.pointer !== event.pointerId) return;
    if (drag.proxy) {
      const destination = document.elementFromPoint(event.clientX, event.clientY);
      const target = destination?.closest("[data-token]")?.dataset.token;
      const zone = destination?.closest(".portal") ? "travel" : destination?.closest("[data-zone]")?.dataset.zone;
      handled = true;
      move(drag.token.dataset.token, target, zone);
      setTimeout(() => { handled = false; }, 0);
    }
    cleanup();
  });
  window.addEventListener("pointercancel", cleanup);
  board.addEventListener("click", event => {
    if (handled) event.stopImmediatePropagation();
  }, true);
}

export function moveToken(task, id, target, zone) {
  return action(task, id, task.draft.phase === "pair" ? target : zone);
}
