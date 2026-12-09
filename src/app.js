import { playtestProfile, playtestScenes, sourceIslandPrototype } from "./playtest-scenes.js";
import { assets, chapterAssets, k1Visual, pixelLab, releaseMode } from "./assets.js";
import { numberBook, storyBook } from "./books.js";
import { characters, load, save, reset } from "./store.js";
import { chapterMissions, expected } from "./families.js";
import { AttemptEvaluator, LearnerProfile, MissionSelector, TaskFamilyRegistry } from "./reference/learning-engine.js";
import { action, canConfirm, confirmAction, count, initial, lumis, prompt, keptAfterTravel, travelCount, moveGoal, movementZones, spokenTask } from "./board-state.js";
import { button, installDrag, moveToken, prepareBoard, renderBoard } from "./numari.js";
import { landingPath } from "./island-path.js";
import { moveLumi, playDeparture } from "./animation.js";
import { playGameSound, storyLibrary } from "./story-scenes.js";
import { narrateComic } from "./reference/comic-audio.js";
import "./reference/sound.js";

const $ = id => document.getElementById(id);
const sky = assets.get("world.sky");
document.documentElement.style.setProperty("--forest-image", `url("${sky.file}")`);
document.documentElement.dataset.worldMode = releaseMode ? "release" : "development";
if (pixelLab) {
  document.documentElement.dataset.assetPack = "pixellab";
  $("dev-world").textContent = "PixelLab-Spieltest";
  for (const key of ["frame","panel","button","confirm","next","star","settings","magic","progress"]) {
    const ui = assets.get("ui.pixel." + key);
    document.documentElement.style.setProperty("--pixel-" + key, `url("${ui.file}")`);
  }
}
if (k1Visual) {
  const root = document.documentElement;
  root.dataset.visual = "k1";
  for (const key of ["square", "wide", "small", "dialog"]) {
    const frame = assets.get("ui.k1." + key);
    root.style.setProperty("--k1-" + key, `url("${frame.file}") ${frame.slice.join(" ")} fill round`);
    root.style.setProperty("--k1-" + key + "-width", frame.slice.map(px => px + "px").join(" "));
  }
}
const board = $("board");
const openNumberBook = numberBook($("book-dialog"), $("book"), $("close-book"));
let data, active, selected, story, stopNarration, busy, feedback, sample, preparing;
const profile = () => sample ?? data.profiles[active];
const character = () => characters.find(c => c.id === active);
const learner = () => profile().learning;
const persist = () => { if (!sample) save(localStorage, data); };
const task = () => learner().world.active;
const stories = storyLibrary();
const voiceVolume = () => profile().voiceVolume ?? 1;

function stopVoice() {
  stopNarration?.();
  stopNarration = null;
  window.speechSynthesis?.cancel();
}

function speak() {
  if (!profile().voice || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(spokenTask($("task").textContent));
  utterance.lang = "de-DE";
  utterance.volume = voiceVolume();
  window.speechSynthesis.speak(utterance);
}

function home() {
  stopVoice();
  active = null;
  sample = null;
  preparing = null;
  board.inert = false;
  story = null;
  $("forest").hidden = true;
  $("home").hidden = false;
  $("characters").replaceChildren();
  for (const c of characters) {
    const p = data.profiles[c.id];
    const card = document.createElement("article");
    card.className = "character";
    const title = document.createElement("h2");
    title.textContent = c.name + " & " + c.guide;
    const portrait = new Image();
    portrait.src = `assets/characters/${c.id}-auswahl.webp`;
    portrait.alt = "";
    card.append(portrait, title, button(p.started ? "Weiterspielen" : "Beginnen", () => open(c.id)));
    if (p.started) card.append(button("Spielstand löschen", () => {
      if (!confirm(c.name + "s Spielstand wirklich löschen?")) return;
      data = reset(data, c.id);
      persist();
      home();
    }));
    $("characters").append(card);
  }
}

async function openSample(scene) {
  sample = playtestProfile(scene);
  active = sample.id;
  selected = feedback = story = null;
  $("home").hidden = true;
  $("forest").hidden = false;
  updateVoiceButton();
  if (await ready(task())) render();
}

async function open(id) {
  const library = await stories.catch(() => null);
  if (!library) {
    $("error").textContent = "Das Audioregister konnte nicht geladen werden.";
    return;
  }
  active = id;
  selected = feedback = null;
  const p = profile();
  p.started = true;
  p.voice ??= true;
  p.story.seen ??= [];
  if (p.learning.world?.active && !p.learning.world.active.result && p.learning.world.active.contractRevision !== 5) {
    const world = p.learning.world;
    const previous = world.active;
    const family = TaskFamilyRegistry.all[previous.family];
    const options = family ? TaskFamilyRegistry.candidates(family, p.learning.settings.maxNumber) : [];
    const params = options.find(values => String(values) === String(previous.params));
    world.active = params ? TaskFamilyRegistry.create(family, params, p.learning.settings.maxNumber, previous.sequence, previous.review) : null;
  }
  if (!p.learning.world) {
    p.learning = LearnerProfile.create(id, character().name);
    p.learning.spells = p.spells.slice();
  }
  p.learning.world.reviews = 0;
  persist();
  $("home").hidden = true;
  $("forest").hidden = false;
  updateVoiceButton();
  if (p.story.pending) showStory(library, p.story.pending.type, p.story.pending.index);
  else continueChapter(library);
}

function startStory(library, type) {
  showStory(library, type, 0);
}

function showStory(library, type, index) {
  stopVoice();
  const scenes = library.scenes(type, character(), profile().story.rescued === true);
  if (index >= scenes.length) {
    if (!profile().story.seen.includes(type)) profile().story.seen.push(type);
    delete profile().story.pending;
    persist();
    story = null;
    if (type === "book") showBook();
    continueChapter(library);
    return;
  }
  story = { library, type, index, scene: scenes[index] };
  profile().story.pending = { type, index };
  persist();
  renderStory();
}

function renderStory() {
  stopVoice();
  $("help").hidden = true;
  const { library, type, index, scene } = story;
  $("task").textContent = type === "intro" ? "Das Abenteuer beginnt" : type === "arrival" ? "Ankunft über den Wolken" : type === "book" ? "Das Zauberzahlenbuch" :
    chapterMissions.find(m => m.id === type)?.title ?? "Ein neuer Zauber";
  const caption = document.createElement("p");
  caption.className = "caption";
  const book = storyBook({
    image: scene.image, caption,
    transcript: scene.dialogue,
    next: () => showStory(library, type, index + 1)
  });
  const sceneUnderlay = !scene.image && board.querySelector(".game-scene");
  if (sceneUnderlay) {
    sceneUnderlay.inert = true;
    sceneUnderlay.classList.add("scene-underlay");
    board.replaceChildren(sceneUnderlay, book);
  } else board.replaceChildren(book);
  if (profile().voice) stopNarration = narrateComic(scene, caption, voiceVolume());
  else caption.textContent = scene.dialogue.map(([name, text]) => name ? name + ": " + text : text).join(" ");
}

async function continueChapter(library = null) {
  library ??= await stories;
  const p = profile();
  const { world } = learner();
  const seen = p.story.seen;
  if (!seen.includes("intro")) return startStory(library, "intro");
  if (!seen.includes("arrival")) return startStory(library, "arrival");
  const unavailable = assets.missing(chapterAssets);
  if (world.mission < chapterMissions.length && unavailable.length) {
    $("task").textContent = "Kapitel I wartet auf die freigegebenen Inselgrafiken.";
    board.replaceChildren();
    return;
  }
  const spell = learner().spells.find(id => !seen.includes(id) && ["F01", "F03"].includes(id));
  if (spell) return startStory(library, spell);
  const mission = chapterMissions[world.mission];
  if (!mission) {
    if (!seen.includes("I09")) return startStory(library, "I09");
    $("task").textContent = "Die ersten Freunde des Waldes";
    const text = document.createElement("p");
    text.className = "caption";
    text.textContent = "Kapitel I abgeschlossen";
    const done = storyBook({ image: "C-F01", caption: text });
    done.classList.add("chapter-end");
    board.replaceChildren(done);
    return;
  }
  if (mission.id !== "I09" && !seen.includes(mission.id)) {
    return startStory(library, mission.id);
  }
  const next = MissionSelector.next(learner());
  p.spells = learner().spells.slice();
  persist();
  if (!next) return continueChapter(library);
  if (!world.seen.includes(mission.id)) {
    world.seen.push(mission.id);
    persist();
  }
  if (!next.draft.tokens) {
    next.draft = initial(next);
    persist();
  }
  if (!await ready(next)) return;
  render();
  if (next.draft.departing) await depart();
  else speak();
}

async function ready(current) {
  if (!current) return false;
  const owner = profile();
  const request = {};
  preparing = request;
  board.inert = true;
  try {
    await prepareBoard(current);
    return preparing === request && active && profile() === owner && task() === current;
  } catch (error) {
    if (preparing === request && active && profile() === owner && task() === current) {
      showSceneError(current, error);
    }
    return false;
  } finally {
    if (preparing === request) {
      preparing = null;
      board.inert = false;
    }
  }
}

function showSceneError(current, error) {
  $("task").textContent = "Aufgabe konnte nicht geladen werden.";
  const notice = document.createElement("p");
  notice.className = "caption";
  notice.setAttribute("role", "alert");
  notice.textContent = current.id + " · " + error.message;
  board.replaceChildren(notice, button("Erneut versuchen", () => void (sample ? openSample([...playtestScenes, sourceIslandPrototype].find(scene => scene[1] === current.family)) : continueChapter())));
}

function render(animateMovement = false, release = null) {
  const current = task();
  $("help").hidden = Boolean(current.result);
  const before = new Map(animateMovement ? [...board.querySelectorAll("[data-token]")].map(node =>
    [node.dataset.token, { rect: node.getBoundingClientRect(), zone: node.closest(".zone").dataset.zone }]
  ) : []);
  if (release && before.has(release.id)) before.get(release.id).rect = release.rect;
  const focus = document.activeElement?.dataset.token;
  $("task").textContent = current.result === "demonstrated" ? "Schau dir die Lösung an. " + solution(current) + " Danach probierst du eine ähnliche Aufgabe." :
    current.result === "correct" ? solution(current) : feedback || prompt(current);
  try {
    renderBoard(board, current, { onToken, onZone, onAnswer, onConfirm, onNext }, selected);
  } catch (error) {
    showSceneError(current, error);
    return;
  }
  if (before.size) {
    for (const node of board.querySelectorAll("[data-token]")) {
      const start = before.get(node.dataset.token);
      if (!start) continue;
      const end = node.getBoundingClientRect();
      const dx = start.rect.x - end.x, dy = start.rect.y - end.y;
      const zone = node.closest(".zone");
      const points = [];
      if (k1Visual && start.zone !== zone.dataset.zone && node.dataset.anchor && !node.hidden &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const island = assets.get(zone.dataset.asset);
        const point = element => element.dataset.anchor.split(",").map(Number);
        const occupied = [...zone.querySelectorAll("[data-anchor]:not([hidden])")].filter(other => other !== node).map(point);
        const target = point(node);
        const scale = end.width / 19;
        for (const [x, y] of landingPath(island.navigation, island.layout.landingReserve, target, occupied, island.layout.worldSize[0])) {
          points.push([(x - target[0]) * scale, (y - target[1]) * scale]);
        }
      }
      if (Math.hypot(dx, dy) >= 2 || current.draft.dropped === node.dataset.token) void moveLumi(node, dx, dy, points);
    }
  }
  if (focus) board.querySelector(`[data-token="${focus}"]`)?.focus({ preventScroll: true });
}

function solution(current) {
  const answer = expected(current);
  if (current.kind === "compare" && current.mechanic === "compare") {
    const larger = Math.max(current.a, current.b);
    return answer === 0 ? "Beide Gemeinschaften haben gleich viele Lumis." :
      `Die Gemeinschaft mit ${larger === 1 ? "einem Lumi" : lumis(larger)} ist größer.`;
  }
  if (current.kind === "discover" || current.kind === "split") {
    return `${count(current.draft, "left")} + ${count(current.draft, "right")} = ${current.a}`;
  }
  if (current.kind === "swap") return `${current.a} + ${current.b} = ${current.a + current.b} und ${current.b} + ${current.a} = ${current.a + current.b}`;
  if (current.mechanic.includes("travel")) return `${current.a} − ${current.b} = ${current.a - current.b}`;
  if (current.kind === "story") return answer ? "Die Lumis kommen zu ihren Freunden auf die Insel." :
    `${lumis(current.b, true)} ${current.b === 1 ? "reist" : "reisen"} weiter. ${lumis(current.a, true)} ${current.a === 1 ? "bleibt" : "bleiben"} auf der Insel.`;
  if (current.kind === "round-trip") {
    const stay = keptAfterTravel(current);
    const away = travelCount(current);
    return `${stay} + ${away} = ${stay + away} und ${stay + away} − ${away} = ${stay}`;
  }
  if (current.kind === "redistribute") return `${count(current.draft, "left")} + ${count(current.draft, "right")} = ${answer}`;
  return lumis(answer, true);
}

function onToken(id) {
  if (busy) return;
  const current = task();
  const d = current.draft;
  if (d.phase === "travel") {
    const group = d.tokens.find(token => token.id === id)?.group;
    if (action(current, id, group === "travel" ? "left" : "travel")) return changed();
    return;
  }
  if (current.family === "count-field" && current.help >= 2) {
    d.marked ??= [];
    d.marked = d.marked.includes(id) ? d.marked.filter(mark => mark !== id) : [...d.marked, id];
    return changed();
  }
  if (selected && d.phase !== "pair") {
    const zone = d.tokens.find(token => token.id === id)?.group;
    if (action(current, selected, zone)) return changed();
  }
  if (d.phase === "pair") {
    const existing = current.draft.pairs.findIndex(pair => pair.includes(id));
    if (existing >= 0) {
      current.draft.pairs.splice(existing, 1);
      return changed();
    }
    if (selected && selected !== id) {
      if (action(current, selected, id)) return changed();
    }
  }
  selected = selected === id ? null : id;
  render();
}

function changed(release = null) {
  selected = feedback = null;
  persist();
  render(true, release);
}

function onZone(zone) {
  if (busy) return;
  const current = task();
  if (selected && action(current, selected, zone)) return changed();
  if (current.draft.phase !== "answer") return;
  if (current.kind === "compare") return onAnswer(zone === "left" ? 1 : -1);
  if (["select", "split-choice"].includes(current.kind)) return onAnswer(count(current.draft, zone));
}

function onAnswer(answer) {
  if (busy) return;
  const current = task();
  if (current.family === "compare-reorder" && !current.draft.rearranged && answer === expected(current)) {
    current.draft.rearranged = true;
    changed();
    speak();
    return;
  }
  const result = AttemptEvaluator.submit(learner(), current.sequence, answer);
  selected = null;
  feedback = result === "retry" ? "Schau noch einmal genau hin. " + prompt(current) : null;
  if (result === "correct") {
    if (learner().world.mission === 3 && current.family.startsWith("rescue-") && current.b > 0) profile().story.rescued = true;
    if (current.kind === "story") {
      if (answer === 0) current.draft.tokens = current.draft.tokens.filter(token => token.community === "left");
      else current.draft.tokens.forEach(token => { token.group = "left"; });
    }
    window.speechSynthesis?.cancel();
    playGameSound("taskComplete");
  }
  persist();
  render();
  if (result === "correct" || result === "retry") speak();
}

async function depart() {
  const current = task();
  busy = true;
  await playDeparture(board);
  busy = false;
  current.draft.tokens = current.draft.tokens.filter(token => token.group !== "travel");
  delete current.draft.departing;
  if (current.mechanic === "travel" || current.kind === "round-trip") onAnswer(expected(current));
  else {
    current.draft.phase = "answer";
    changed();
    speak();
  }
}

function onConfirm() {
  if (busy) return;
  const current = task();
  if (!canConfirm(current)) return onAnswer(null);
  if (current.draft.phase === "travel" && travelCount(current) > 0) {
    current.draft.departing = true;
    persist();
    return depart();
  }
  const result = confirmAction(current);
  if (result === "correct") onAnswer(expected(current));
  else {
    changed();
    speak();
  }
}

async function onNext() {
  const current = task();
  if (!current?.result || board.inert) return;
  feedback = selected = null;
  if (sample) return home();
  board.inert = true;
  if (current.result === "demonstrated") {
    learner().world.active = null;
    MissionSelector.next(learner(), Date.now(), current);
  } else MissionSelector.advance(learner());
  persist();
  try {
    await continueChapter();
  } finally {
    if (!preparing) board.inert = false;
  }
}

function showBook() {
  const content = $("spells");
  content.replaceChildren();
  for (const spell of profile().spells) {
    const p = document.createElement("p");
    p.textContent = { F01: "Rettungszauber", F03: "Reisezauber" }[spell];
    content.append(p);
  }
  if (!content.childElementCount) content.textContent = "Die ersten Zauber warten im Wald auf dich.";
  if (!story && task()?.result === "correct") {
    const entry = document.createElement("p");
    entry.textContent = solution(task());
    content.append(entry);
  }
  openNumberBook();
}

installDrag(board, (id, target, zone, rect) => {
  if (busy || !moveToken(task(), id, target, zone)) return false;
  changed({ id, rect });
  return true;
});
$("menu").onclick = () => {
  if (busy) return;
  $("replay-arrival").hidden = Boolean(story) || !profile().story.seen.includes("arrival");
  $("voice-volume").value = String(Math.round(100 * voiceVolume()));
  $("chapter-progress").hidden = !pixelLab || Boolean(sample);
  $("chapter-progress").value = learner().world.completed.length;
  $("menu-dialog").showModal();
};
$("replay-arrival").onclick = async () => {
  $("menu-dialog").close();
  startStory(await stories, "arrival");
};
$("close-menu").onclick = () => $("menu-dialog").close();
$("exit").onclick = () => { $("menu-dialog").close(); home(); };
$("restart").onclick = () => {
  $("menu-dialog").close();
  if (story) return showStory(story.library, story.type, 0);
  if (!task() || task().result) return;
  task().draft = initial(task());
  changed();
};
$("book").onclick = async () => {
  if (busy) return;
  if (story || profile().story.seen.includes("book")) showBook();
  else {
    const library = await stories;
    openNumberBook(() => startStory(library, "book"));
  }
};

function updateVoiceButton() {
  $("voice").setAttribute("aria-pressed", String(profile().voice));
  $("voice").textContent = profile().voice ? "🔊" : "🔇";
}

$("voice-volume").onchange = event => {
  profile().voiceVolume = Number(event.currentTarget.value) / 100;
  persist();
};
$("replay-voice").onclick = () => {
  if (busy || board.inert) return;
  if (!profile().voice) {
    profile().voice = true;
    updateVoiceButton();
    persist();
  }
  if (story) renderStory();
  else speak();
};
$("voice").onclick = () => {
  profile().voice = !profile().voice;
  persist();
  updateVoiceButton();
  stopVoice();
  if (story) renderStory();
  else if (profile().voice) speak();
};

$("help").onclick = () => {
  if (busy || story || !task() || task().result) return;
  const current = task();
  current.help = Math.min(4, current.help + 1);
  if (current.help === 1) {
    persist();
    speak();
    return;
  }
  if (current.help === 2) feedback = "Schau dir die Gemeinschaften und ihre Anordnung an. " + prompt(current);
  if (current.help === 3) {
    feedback = thirdHint(current);
    const d = current.draft;
    const source = d.phase === "travel" && count(d, "travel") > travelCount(current) ? "travel" :
      d.phase === "move" && ["add", "five-add", "missing", "build", "build-missing", "round-trip"].includes(current.kind) ? "wagon" :
      current.kind === "join" || current.kind === "organize" ? "right" : "left";
    d.hintToken = d.tokens.find(token => token.group === source && !d.pairs.some(pair => pair.includes(token.id)))?.id;
  }
  if (current.help === 4) {
    demonstrate(current);
    AttemptEvaluator.demonstrate(learner(), current.sequence);
  }
  persist();
  render(current.help === 4);
  speak();
};

function thirdHint(current) {
  const d = current.draft;
  if (d.phase === "travel" && count(d, "travel") === travelCount(current)) return prompt(current);
  if (d.phase === "travel") return "Vergleiche die Reisenden mit dem Auftrag. Schiebe einen Lumi in die passende Richtung.";
  if (d.phase === "pair" && canConfirm(current)) return "Schau, welche Lumis ohne Partner geblieben sind.";
  if (d.phase === "pair") return "Wähle einen freien Lumi und suche ihm einen freien Partner mit der anderen Rune.";
  if (d.phase === "move" && canConfirm(current)) return prompt(current);
  if (d.phase === "move") return "Wähle einen Lumi und verschiebe ihn auf die andere Fläche. Prüfe danach, was sich verändert hat.";
  if (current.kind === "swap") return "Vergleiche die Teilgruppen mit derselben Rune.";
  if (current.kind === "compare") return "Ordne in Gedanken jedem Lumi einen Partner zu. Schau, ob einer ohne Partner bleibt.";
  if (current.family === "five-frame") return "In der ersten Reihe stehen fünf Lumis. Zähle von dort weiter.";
  if (current.kind === "count") return "Beginne links und zähle jeden Lumi genau einmal.";
  return "Schau zuerst auf eine sichtbare Teilmenge. Überlege, wie die andere Teilmenge dazu passt.";
}

function demonstrate(current) {
  const d = current.draft;
  if (d.phase === "pair") {
    const left = d.tokens.filter(token => token.community === "left");
    const right = d.tokens.filter(token => token.community === "right");
    d.pairs = left.slice(0, right.length).map((token, i) => [token.id, right[i].id]);
  } else if (d.phase === "travel" || current.kind === "round-trip") {
    const stay = keptAfterTravel(current);
    if (current.kind === "round-trip") d.tokens = d.tokens.filter(token => token.community === "left");
    else d.tokens = d.tokens.slice(0, stay);
    d.tokens.forEach(token => { token.group = "left"; });
  } else if (d.phase === "move") {
    const [zone, n] = current.kind === "discover" || current.kind === "redistribute"
      ? ["left", current.a === 1 ? 0 : 1] : moveGoal(current);
    const other = movementZones(current).find(group => group !== zone);
    d.tokens.filter(token => movementZones(current).includes(token.group)).forEach((token, i) => {
      token.group = i < n ? zone : other;
    });
  }
  d.phase = "answer";
}

try {
  data = load(localStorage);
  if (pixelLab && new URLSearchParams(location.search).get("spieltest") === "1") {
    const scenes = $("playtest-scenes");
    scenes.hidden = false;
    const choices = new URLSearchParams(location.search).get("quellinsel") === "1"
      ? [...playtestScenes, sourceIslandPrototype] : playtestScenes;
    scenes.querySelector("div").replaceChildren(...choices.map(scene => button(scene[0], () => openSample(scene))));
  }
  home();
} catch {
  $("error").textContent = "Der Spielstand konnte nicht gelesen werden.";
}
