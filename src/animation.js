const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function atlasFrame(element, columns, rows, frame) {
  element.style.backgroundSize = `${columns * 100}% ${rows * 100}%`;
  element.style.backgroundPosition = `${100 * (frame % columns) / Math.max(columns - 1, 1)}% ${100 * Math.floor(frame / columns) / Math.max(rows - 1, 1)}%`;
}

export async function playAtlas(element, { frames, columns, rows, duration = 100, reverse = false }) {
  for (let i = 0; i < frames; i++) {
    if (!element.isConnected) return;
    atlasFrame(element, columns, rows, reverse ? frames - 1 - i : i);
    if (!reduced()) await new Promise(resolve => setTimeout(resolve, duration));
  }
}

export function animate(element, frames, options) {
  return element.animate(frames, { ...options, duration: reduced() ? 0 : options.duration, delay: reduced() ? 0 : options.delay })
    .finished.catch(() => {});
}

export async function playDeparture(board) {
  const gate = board.querySelector(".portal");
  const effect = gate.querySelector(".portal-effect");
  const rune = board.querySelector(".rune");
  const travelers = [...board.querySelectorAll('[data-zone="travel"] [data-token]')];
  const gateBox = gate.getBoundingClientRect();
  const options = { frames: 16, columns: 4, rows: 4 };
  const playRune = (number, reverse = false) => {
    rune.className = "rune";
    rune.style.backgroundImage = `url(assets/hybrid/reiselichtung/ST-01-FX0${number}.png)`;
    return playAtlas(rune, { frames: 8, columns: 4, rows: 2, reverse });
  };

  gate.dataset.state = "opening";
  const ringBox = rune.getBoundingClientRect();
  const fieldBox = board.getBoundingClientRect();
  const light = document.createElement("span");
  light.className = "portal-magic";
  const x = ringBox.left + ringBox.width / 2;
  const y = ringBox.top + ringBox.height / 2;
  light.style.left = x - fieldBox.left + "px";
  light.style.top = y - fieldBox.top + "px";
  board.append(light);
  const dx = gateBox.left + gateBox.width * .5 - x;
  const dy = gateBox.top + gateBox.height * .49 - y;
  const ray = animate(light, [
    { opacity: 0, transform: "scale(.4)" },
    { opacity: 1, transform: `translate(${dx * .5}px,${dy * .35 - 20}px)`, offset: .62 },
    { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(.5)` }
  ], { duration: 1000, easing: "ease-in-out", fill: "both" }).finally(() => light.remove());
  await Promise.all([playAtlas(effect, options), playRune(2), ray]);
  gate.dataset.state = "active";
  await Promise.all(travelers.map((piece, i) => {
    const rect = piece.getBoundingClientRect();
    const x = gateBox.left + gateBox.width * .5 - rect.left - rect.width * .5;
    const y = gateBox.top + gateBox.height * .49 - rect.top - rect.height * .5;
    piece.classList.add("flying");
    return animate(piece, [
      { transform: "translate(0,0)", opacity: 1 },
      { transform: `translate(${x * .45}px,${y * .35 - 18}px)`, opacity: 1, offset: .45 },
      { transform: `translate(${x}px,${y}px) scale(.5)`, opacity: 0 }
    ], { duration: 720, delay: i * 95, fill: "forwards", easing: "ease-in-out" });
  }));
  gate.dataset.state = "closing";
  await Promise.all([playAtlas(effect, { ...options, reverse: true }), playRune(3)]);
  gate.dataset.state = "idle";
}
