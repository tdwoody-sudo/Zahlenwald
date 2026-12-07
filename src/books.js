import { assets, applyAsset, comicSource } from "./assets.js";
import { animate, atlasFrame, playAtlas } from "./animation.js";
import { button } from "./numari.js";

export function numberBook(dialog, dock, close) {
  const turn = dialog.querySelector(".book-turn");
  const cover = dock.querySelector(".book-cover");
  const { atlas } = assets.get("ui.numberBook");
  applyAsset(turn, "ui.numberBook");
  applyAsset(cover, "ui.numberBook");
  let turning = false;

  async function toggle(open, introduction) {
    if (turning || dialog.open === open) return;
    turning = true;
    const dockRect = cover.getBoundingClientRect();
    dialog.dataset.turning = open ? "open" : "close";
    atlasFrame(turn, 3, 2, open ? 0 : 5);
    if (open) dialog.showModal();
    const rect = turn.getBoundingClientRect();
    const transform = `translate(${dockRect.left - rect.left}px, ${dockRect.top - rect.top}px) scale(${dockRect.width / rect.width})`;
    close.disabled = true;
    try {
      if (open) await animate(turn, [{ transform }, { transform: "none" }], {
        duration: 360, easing: "cubic-bezier(.2,.7,.3,1)"
      });
      await playAtlas(turn, { ...atlas, reverse: !open });
      if (!open) await animate(turn, [{ transform: "none" }, { transform }], {
        duration: 320, easing: "ease-in", fill: "forwards"
      });
    } finally {
      turn.getAnimations().forEach(animation => animation.cancel());
      turning = false;
      close.disabled = false;
      delete dialog.dataset.turning;
      if (!open || introduction) {
        dialog.close();
        dock.focus();
      } else close.focus();
    }
    introduction?.();
  }

  close.onclick = () => void toggle(false);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    void toggle(false);
  });
  return introduction => void toggle(true, introduction);
}

export function storyBook({ image, caption, transcript, next }) {
  const book = document.createElement("section");
  book.className = "comic";
  if (image) {
    const spread = document.createElement("div");
    spread.className = "story-spread";
    applyAsset(spread, "ui.storyBook");
    const pages = document.createElement("div");
    pages.className = "story-pages";
    const art = new Image();
    art.src = comicSource(image);
    art.alt = "";
    pages.append(art, caption);
    spread.append(pages);
    book.append(spread);
  } else {
    book.classList.add("companion-dialogue");
    book.append(caption);
  }
  if (next) {
    const controls = document.createElement("div");
    controls.className = "comic-controls";
    if (transcript) {
      const details = document.createElement("details");
      details.className = "story-transcript";
      const summary = document.createElement("summary");
      summary.textContent = "Ganzen Text lesen";
      details.append(summary);
      for (const [speaker, text] of transcript) {
        const line = document.createElement("p");
        line.textContent = speaker ? `${speaker}: ${text}` : text;
        details.append(line);
      }
      controls.append(details);
    }
    controls.append(button("Weiter", next));
    book.append(controls);
  }
  return book;
}
