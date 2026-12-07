import { assets } from "./assets.js";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function atlasFrame(element, columns, rows, frame) {
  element.style.backgroundSize = `${columns * 100}% ${rows * 100}%`;
  element.style.backgroundPosition = `${100 * (frame % columns) / Math.max(columns - 1, 1)}% ${100 * Math.floor(frame / columns) / Math.max(rows - 1, 1)}%`;
}

export async function playAtlas(element, { frames, columns, rows, duration = 100, reverse = false, start = 0 }) {
  for (let i = 0; i < frames; i++) {
    if (!element.isConnected) return;
    atlasFrame(element, columns, rows, start + (reverse ? frames - 1 - i : i));
    if (!reduced()) await new Promise(resolve => setTimeout(resolve, duration));
  }
}

export function animate(element, frames, options) {
  return element.animate(frames, { ...options, duration: reduced() ? 0 : options.duration, delay: reduced() ? 0 : options.delay })
    .finished.catch(() => {});
}

export function animateLumi(element, channel) {
  const descriptor = assets.get(element.dataset.asset);
  playVisualClip(element.querySelector(".sprite"), descriptor?.animations?.[channel]);
}

export function playVisualClip(sprite, clip) {
  if (!clip?.atlas) return;
  const { columns, rows, frames, duration, start = 0 } = clip.atlas;
  sprite.getAnimations().forEach(animation => animation.cancel());
  sprite.style.backgroundImage = `url("${clip.file}")`;
  atlasFrame(sprite, columns, rows, start);
  if (reduced()) return;
  const keyframes = Array.from({ length: frames }, (_, index) => {
    atlasFrame(sprite, columns, rows, start + index);
    return { backgroundPosition: sprite.style.backgroundPosition, easing: "steps(1,end)" };
  });
  sprite.animate([...keyframes, keyframes.at(-1)], {
    duration: frames * duration, iterations: clip.loop ? Infinity : 1, fill: "both"
  });
}

export async function playDeparture(board) {
  const gate = board.querySelector(".portal");
  const effect = gate.querySelector(".portal-effect");
  const travelers = [...board.querySelectorAll("[data-traveler]")];
  const gateBox = gate.getBoundingClientRect();
  const definition = assets.get("world.portal");
  function phase(state, frames, duration) {
    gate.dataset.state = state;
    const clip = definition.animations?.[state];
    if (clip?.atlas) {
      effect.style.backgroundImage = `url("${clip.file ?? definition.file}")`;
      effect.style.opacity = "1";
      const opacity = state === "opening"
        ? animate(effect, [{ opacity: 0 }, { opacity: 1 }], { duration: clip.atlas.frames * clip.atlas.duration })
        : Promise.resolve();
      return Promise.all([playAtlas(effect, clip.atlas), opacity]);
    }
    return animate(effect, frames, { duration, fill: "both", easing: "ease-in-out" });
  }
  await phase("opening", [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)" }], 600);
  gate.getAnimations({ subtree: true }).filter(animation => animation.playState === "finished").forEach(animation => animation.cancel());
  gate.dataset.state = "active";
  const active = definition.animations?.active;
  let loop;
  if (active?.atlas) {
    effect.style.backgroundImage = `url("${active.file ?? definition.file}")`;
    const { frames, columns, rows, duration, start = 0 } = active.atlas;
    let frame = 0;
    atlasFrame(effect, columns, rows, start);
    if (!reduced()) loop = setInterval(() => atlasFrame(effect, columns, rows, start + ++frame % frames), duration);
  }
  const particles = Array.from({ length: 5 }, (_, i) => {
    const mote = document.createElement("i");
    mote.className = "portal-particle";
    mote.style.setProperty("--particle-angle", i * 72 + "deg");
    gate.append(mote);
    return mote;
  });
  const [openingX, openingY] = definition.opening;
  await Promise.all(travelers.map(async (piece, i) => {
    const rect = piece.getBoundingClientRect();
    const x = gateBox.left + gateBox.width * openingX - rect.left - rect.width / 2;
    const y = gateBox.top + gateBox.height * openingY - rect.top - rect.height / 2;
    piece.classList.add("flying");
    animateLumi(piece, "fly");
    await animate(piece, [
      { transform: "translate(0,0)" },
      { transform: `translate(${x}px,${y}px)` }
    ], { duration: 570, delay: i * 95, fill: "forwards", easing: "ease-in-out" });
    piece.classList.remove("flying");
    piece.classList.add("glowing");
    animateLumi(piece, "glow");
    await animate(piece, [
      { filter: "brightness(1.3)", opacity: 1 },
      { filter: "brightness(2.5)", opacity: 0 }
    ], { duration: 230, fill: "forwards" });
  }));
  clearInterval(loop);
  particles.forEach(mote => mote.remove());
  await phase("closing", [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.2)" }], 420);
  effect.style.opacity = "";
  effect.style.backgroundImage = "";
  gate.dataset.state = "idle";
}
