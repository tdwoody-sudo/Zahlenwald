import { animateLumi, atlasFrame, moveLumi, playVisualClip } from "./animation.js";
import { applyAsset, assets, concealment, islandForCapacity, k1Visual, loadSceneAssets, portalId } from "./assets.js";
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

const sceneDecor = ["world.decor.far-a", "world.decor.far-b", "world.ambient.butterflies",
  "world.vegetation.bushes.bush-02", "world.vegetation.grass.grass-04"];

function addScenery(parent, id, type, clip = "idle") {
  const prop = make("span", { class: type, "aria-hidden": "true" });
  const asset = applyAsset(prop, id);
  parent.append(prop);
  void playVisualClip(prop, asset.animations?.[clip] ?? asset.variants?.[0]);
  return prop;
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

  node.classList.toggle("paired", paired);
  node.classList.toggle("celebrate", task.result === "correct");
  node.setAttribute("aria-pressed", String(selected || paired || traveler));
  if (!actionable) node.tabIndex = -1;
  if (selected || traveler) {
    const spiral = make("span", { class: "selection-spiral", "aria-hidden": "true" });
    node.append(spiral);
    void playVisualClip(spiral, assets.get("effects.selection.spiral").variants[0]).then(() => spiral.remove());
  }
  node.append(make("span", { class: "sprite", "aria-hidden": "true" }));
  animateLumi(node, task.result === "correct" ? "joy" : node.classList.contains("dropping") ? "drop" : selected ? "wave" : "idle");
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
  const portal = applyAsset(gate, portalId);
  const frame = make("span", { class: "portal-frame", "aria-hidden": "true" });
  if (portal.frame) atlasFrame(frame, portal.frame.columns, portal.frame.rows, 0);
  gate.append(frame, make("span", { class: "portal-effect", "aria-hidden": "true" }));
  gate.disabled = task.draft.phase !== "travel" || Boolean(task.result);
  return gate;
}

const svgNS = "http://www.w3.org/2000/svg";
function svg(tag, attributes) {
  const node = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

function magicBand(board, from, to, unit, key, extra = "") {
  const dx = to.x - from.x, dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  if (length < 1) return;
  const width = Math.max(5, unit * .24);
  const texture = assets.get("effects.pairing.ribbon");
  const tile = width * texture.size[0] / texture.size[1];
  const id = "band-" + key;
  const layer = svg("svg", { class: "pair-line " + extra, width: length, height: width * 4,
    "aria-hidden": "true" });
  Object.assign(layer.style, { left: from.x + "px", top: from.y - width * 2 + "px",
    transformOrigin: "0 50%", transform: `rotate(${Math.atan2(dy, dx)}rad)` });
  const definitions = svg("defs", {});
  const pattern = svg("pattern", { id, width: tile, height: width, patternUnits: "userSpaceOnUse" });
  pattern.append(svg("image", { href: texture.file, width: tile, height: width }));
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    pattern.append(svg("animateTransform", { attributeName:"patternTransform", type:"translate",
      from:"0 0", to:`${tile} 0`, dur:"1.3s", repeatCount:"indefinite" }));
  }
  definitions.append(pattern);
  layer.append(definitions, svg("path", { d: `M0 ${width*2} Q${length/2} 0 ${length} ${width*2}`,
    fill:"none", stroke:`url(#${id})`, "stroke-width":width }));
  board.append(layer);
}

function connections(board, pairs) {
  const rect = board.getBoundingClientRect();
  const foot = assets.get("character.lumi.gold").foot;
  for (const [key, pair] of pairs.entries()) {
    const [a, b] = pair.map(id => board.querySelector(`[data-token="${id}"]`)?.getBoundingClientRect());
    if (!a || !b) continue;
    const anchor = box => ({ x: box.x + box.width * foot[0] - rect.x, y: box.y + box.height * foot[1] - rect.y });
    magicBand(board, anchor(a), anchor(b), a.width, "pair-" + key);
  }
}

function scenePlan(task) {
  if (k1Visual) {
    const covered = task.kind === "part";
    const names = groups(task);
    const visible = covered
      ? [{ group: "left", tokens: task.draft.tokens }]
      : names.map(group => ({ group, tokens: zoneTokens(group, task) }));
    for (const item of visible) {
      item.id = "world.k1." + (item.group === "wagon" ? 2 : ["goal", "reference", "right", "reverse"].includes(item.group) ? 3 : 1);
    }
    return { visible, covered, portal: task.layout === "travel" && task.draft.phase !== "move" };
  }
  const visible = groups(task).map(group => ({ group, tokens: zoneTokens(group, task) }));
  const counts = visible.map(({ tokens }) => tokens.length);
  const islandId = islandForCapacity(Math.max(...counts));
  if (!islandId) throw Error("Keine Originalinsel für " + Math.max(...counts) + " Lumis auf einer Fläche");
  const sourcePrototype = visible.length === 2 && ["add", "five-add"].includes(task.kind)
    && new URLSearchParams(location.search).get("quellinsel") === "1";
  return { visible, islandId, sourcePrototype, portal: task.layout === "travel" && task.draft.phase !== "move" };
}

export async function prepareBoard(task) {
  const plan = scenePlan(task);
  const ids = ["character.lumi.gold", "character.lumi.blue", "effects.success.twinkle", "effects.selection.spiral", ...sceneDecor];
  if (k1Visual) {
    for (const { id } of plan.visible) {
      ids.push(id);
      if (!plan.covered) ids.push(...assets.get(id).layout.vegetationAnchors.map(item => "world.k1.plant." + item.assetId));
    }
    if (plan.covered) ids.push("world.k1.plant.bush-02");
  } else ids.push(plan.islandId);
  if (plan.sourcePrototype) ids.push("world.island.02");
  if (!k1Visual && plan.visible.length === 3) ids.push("world.island.03");
  if (!k1Visual && task.kind === "part") ids.push("world.vegetation.bushes.bush-01");
  if (task.layout === "travel") ids.push(portalId);
  if (task.layout === "pair" || task.kind === "join") ids.push("effects.pairing.thread", "effects.pairing.ribbon");
  await loadSceneAssets(ids);
}

function position(node, [x, y], width, height = width, foot = [0, 0]) {
  const style = node.style;
  style.left = `calc(var(--world-unit) * ${x - foot[0]})`;
  style.top = `calc(var(--world-unit) * ${y - foot[1]})`;
  style.width = `calc(var(--world-unit) * ${width})`;
  style.height = `calc(var(--world-unit) * ${height})`;
  style.zIndex = Math.max(1, Math.round(y));
}

function calibratedIsland(zone, floor, entry, conceal, revealed) {
  const { layout } = entry;
  floor.style.setProperty("--asset-image", `url("${entry.file}")`);
  const xs = layout.groundPolygon.map(point => point[0]);
  const ys = layout.groundPolygon.map(point => point[1]);
  const originX = (Math.min(...xs) + Math.max(...xs)) / 2 - layout.worldSize[0] / 2;
  const originY = (Math.min(...ys) + Math.max(...ys)) / 2 - 85;
  const local = ([x, y]) => [x - originX, y - originY];
  zone.classList.add("calibrated-island");
  zone.style.setProperty("--island-units", layout.worldSize[0]);
  position(floor, local([0, 0]), ...layout.worldSize);
  floor.style.zIndex = 0;
  if (entry.animations) void playVisualClip(floor, entry.animations.idle);
  const props = conceal ? (revealed ? [] : [{ assetId: "bush-02", anchorWorld: concealment.bushAnchor }]) :
    layout.vegetationAnchors;
  for (const { assetId, anchorWorld } of props) {
    const plant = make("span", { class: conceal ? "concealment-bush" : "anchored-plant", "aria-hidden": "true" });
    const asset = applyAsset(plant, "world.k1.plant." + assetId);
    const scale = conceal ? 1 : asset.scale;
    const scaled = values => values.map(value => value * scale);
    // The source anchor is kept in pixels in the handoff manifest.
    plant.style.transformOrigin = "";
    position(plant, local(anchorWorld), ...scaled(asset.size), scaled(asset.foot));
    if (conceal) {
      plant.style.zIndex = "300";
      plant.setAttribute("role", "img");
      plant.setAttribute("aria-label", "Verdeckte Teilmenge");
      plant.removeAttribute("aria-hidden");
    }
    zone.append(plant);
    if (!conceal) void playVisualClip(plant, asset.animations?.idle);
  }
  return local;
}

export function renderBoard(board, task, controls, selected) {
  const d = task.draft;
  const { onToken, onZone, onAnswer, onConfirm, onNext } = controls;
  const plan = scenePlan(task);
  const { visible, islandId } = plan;
  const scene = make("div", { class: "game-scene", "data-layout": task.layout === "travel" && d.phase === "move" ? "scatter" : task.layout });
  if (!plan.covered) {
    addScenery(scene, sceneDecor[0], "distant-island distant-a");
    addScenery(scene, sceneDecor[1], "distant-island distant-b");
  }
  const field = make("div", { class: "groups island-world", "data-count": visible.length });
  field.classList.toggle("source-prototype", Boolean(plan.sourcePrototype));
  if (k1Visual) {
    const widths = visible.map(({ id }) => assets.get(id).layout.worldSize[0]);
    field.style.setProperty("--island-row-units", widths.reduce((a, b) => a + b, 0));
    field.style.setProperty("--widest-island-units", Math.max(...widths));
  }
  const countHelp = !task.result && task.family === "count-field" && task.help >= 2;
  const actionable = !task.result && (["move", "travel", "pair"].includes(d.phase) || countHelp);
  const choosing = !task.result && ["compare", "select", "split-choice"].includes(task.kind) && d.phase === "answer" && task.mechanic !== "pair-number";
  for (const { group, tokens, id } of visible) {
    const zone = make("section", { class: "zone", "data-zone": group, "aria-label": zones[group] });
    const island = applyAsset(zone, id ?? islandId);
    zone.dataset.capacity = island.capacity;

    const floor = make("span", { class: "island-surface", "aria-hidden": "true" });
    zone.append(floor);
    const local = k1Visual ? calibratedIsland(zone, floor, island, plan.covered, Boolean(task.result)) : null;
    if (plan.sourcePrototype && group === "wagon") {
      const pond = applyAsset(floor, "world.island.02");
      void playVisualClip(floor, pond.animations.idle);
    }
    if (!k1Visual && visible.length === 3 && group === (visible.some(item => item.group === "goal") ? "goal" : "reference")) {
      zone.classList.add("island-with-trees");
      const trees = applyAsset(floor, "world.island.03");
      void playVisualClip(floor, trees.animations.idle);
    } else if (!k1Visual && !(plan.sourcePrototype && group === "wagon")) {
      addScenery(zone, group === "right" ? sceneDecor[4] : sceneDecor[3], "edge-plant");
    }
    if (!plan.covered && (group === "left" || group === "forward")) {
      addScenery(zone, sceneDecor[2], "butterfly-layer");
    }
    if (group === "left" && plan.portal) zone.append(portal(task, onConfirm));
    const five = group === "reference" || (group === "left" && task.layout === "five") ||
      (task.help >= 2 && group === "left" && task.kind === "five-add");
    if (five && task.help >= 2 && !task.result) zone.classList.add("hint-five");
    if (five && k1Visual) {
      for (const anchor of island.layout.tenFields[0]) {
        const cell = make("span", { class: "anchored-cell", "aria-hidden": "true" });
        position(cell, local(anchor), 16, 14, [8, 10]);
        cell.style.zIndex = "1";
        zone.append(cell);
      }
    } else if (five) {
      const tiles = make("span", { class: "five-grid", "aria-hidden": "true" });
      for (let i = 0; i < 10; i++) tiles.append(make("span"));
      zone.append(tiles);
    }
    const target = actionable && (d.phase === "travel" || d.phase === "move" && movementZones(task).includes(group)) || choosing && group !== "reference";
    if (target) {
      const hit = button("", () => onZone(group), zones[group]);
      hit.className = "zone-target";
      zone.append(hit);
    }
    if (!k1Visual && group === "right" && task.kind === "part" && !task.result) {
      const cover = make("span", { class: "hidden-part", role: "img", "aria-label": "Verdeckte Teilmenge" });
      applyAsset(cover, "world.vegetation.bushes.bush-01");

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
    if (d.rearranged) tokens.reverse();
    const points = island.layout?.tenFields.flat();
    const scattered = herd.classList.contains("scatter");
    const concealedIndex = { left: 0, right: 0 };
    for (const [i, token] of tokens.entries()) {
      const animal = piece(token, task, d.pairs.some(pair => pair.includes(token.id)), selected === token.id, actionable);
      animal.style.setProperty("--i", i);
      if (task.kind === "swap" && task.help >= 3 && !task.result && token.community === "left") animal.classList.add("hinted");
      if (countHelp && d.marked?.includes(token.id)) animal.classList.add("counted");
      if (actionable && task.help >= 3 && d.hintToken === token.id) animal.classList.add("hinted");
      animal.onclick = () => actionable ? onToken(token.id) : choosing && group !== "reference" && onZone(group);
      if (local) {
        const hidden = plan.covered && token.group === "right";
        const anchors = hidden ? concealment.hiddenAnchors : concealment.visibleAnchors;
        // Spread scattered groups across the calibrated area without using unsafe ground.
        const index = scattered ? (d.rearranged ? i * 9 + 9 : i * 7) % points.length : i;
        const anchor = plan.covered ? anchors[concealedIndex[token.group]++] : points[index];
        animal.dataset.anchor = anchor.join(",");
        position(animal, local(anchor), 19, 19, [9.5, 15]);
        animal.classList.add("anchored-lumi");
        if (five && i < 5) animal.classList.add("first-five");
        if (hidden && !task.result) {
          animal.hidden = true;
          animal.disabled = true;
        }
        zone.append(animal);
      } else herd.append(animal);
    }
    if (!local) zone.append(herd);
    field.append(zone);
    if (group === "left" && choosing && task.kind === "compare" && task.mechanic === "compare") {
      const equal = button("=", () => onAnswer(0), "Gleich viele");
      equal.className = "equal";
      field.append(equal);
    }
  }
  scene.append(field);
  const actions = make("div", { class: "task-actions" });
  if (task.result) {
    const burst = assets.get("effects.success.twinkle");
    if (task.result === "correct" && burst) {
      const spark = make("span", { class: "result-sparks", "aria-hidden": "true" });
      const target = task.kind === "join" ? "goal" : ["split", "build-missing"].includes(task.kind) ? "right" :
        task.mechanic === "compare" && expected(task) < 0 ? "right" : "left";
      const affected = field.querySelector(`[data-zone="${target}"]`) ?? field.querySelector(".zone");
      affected.append(spark);
      void playVisualClip(spark, { ...burst.variants[0], loop: false }).then(() => spark.remove());
    }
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
  if (task.kind === "join" && selected) {
    const source = board.querySelector(`[data-token="${selected}"]`)?.closest(".zone");
    const goal = board.querySelector('[data-zone="goal"]');
    if (source && source !== goal && goal) {
      const area = board.getBoundingClientRect();
      const from = source.getBoundingClientRect();
      const to = goal.getBoundingClientRect();
      const anchor = box => ({ x: box.x + box.width / 2 - area.x, y: box.y + box.height * .45 - area.y });
      const lumi = source.querySelector(".numari").getBoundingClientRect();
      magicBand(board, anchor(from), anchor(to), lumi.width, "goal", "island-link");
    }
  }
}

export function installDrag(board, move) {
  let drag = null;
  let handled = false;
  board.addEventListener("pointerdown", event => {
    const token = event.target.closest("[data-token]");
    if (!token || token.tabIndex < 0 || event.button !== 0) return;
    if (drag) return;
    const rect = token.getBoundingClientRect();
    drag = { token, pointer: event.pointerId, x: event.clientX, y: event.clientY,
      offsetX: event.clientX - rect.x, offsetY: event.clientY - rect.y };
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
      Object.assign(drag.proxy.style, { width: rect.width + "px", height: rect.height + "px" });
      drag.proxy.style.setProperty("--unit", rect.width + "px");
      document.body.append(drag.proxy);
      animateLumi(drag.proxy, "fly");
      drag.token.classList.add("drag-source");
    }
    if (drag.proxy) {
      Object.assign(drag.proxy.style, { left: event.clientX - drag.offsetX + "px", top: event.clientY - drag.offsetY + "px" });

    }
  });
  window.addEventListener("pointerup", event => {
    if (drag?.pointer !== event.pointerId) return;
    if (drag.proxy) {
      const destination = document.elementFromPoint(event.clientX, event.clientY);
      const target = destination?.closest("[data-token]")?.dataset.token;
      const zone = destination?.closest(".portal") ? "travel" : destination?.closest("[data-zone]")?.dataset.zone;
      handled = true;
      const box = drag.proxy.getBoundingClientRect();
      if (!move(drag.token.dataset.token, target, zone, box)) {
        const original = drag.token.getBoundingClientRect();
        void moveLumi(drag.token, box.x - original.x, box.y - original.y);
      }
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
