import { islandDialogueText } from "./island-dialogues.js";
import { introStories, introRecordings, lessonDialogues } from "./reference/story.js";
import { dialogueText } from "./dialogues.js";

export function playGameSound(detail) {
  document.dispatchEvent(new CustomEvent("game-sound", { detail }));
}

const book = {
  LOTTEL: [
    "Oh, das ist dein Zauberzahlenbuch! Es bewahrt die Zahlen und Zauber, die wir entdecken.",
    "Schau, die Tinte bewegt sich! Wenn sich die Mengen verändern, verändern sich auch die passenden Zahlen im Buch.",
    "Du kannst immer wieder nachschauen, was wir entdeckt haben."
  ],
  YOTO: [
    "Das ist dein Zauberzahlenbuch. Es bewahrt unsere Zahlen und die entdeckten Zauber.",
    "Sieh dir die wandelnde Tinte an. Das Buch hält fest, wie sich die Mengen durch unsere Handlungen verändern.",
    "Du kannst unsere Entdeckungen jederzeit erneut betrachten."
  ]
};

const missionArt = {
  I01: ["C-N01"], I04: ["C-R01", "C-R02"], I06: ["C-S01", "C-S02", "C-S03", "C-S04"], I09: ["C-F01"]
};

export async function storyLibrary() {
  const files = await Promise.all(["p1", "island"].map(async folder => {
    const response = await fetch(`assets/audio/${folder}-manifest.json`);
    if (!response.ok) throw Error("Audioregister konnte nicht geladen werden.");
    return response.json();
  }));
  const [manifest, island] = files;
  const clip = id => island[id] ? { id, source: "assets/audio/island/" + island[id].file } :
    manifest[id] && { id, source: "assets/audio/p1/" + manifest[id].file };
  const neutral = {
    "I06.LUNA.STORY03.v1": "I06.LUNA.NEUTRAL03.v1",
    "I09.LOTTEL.STORY02.v1": "I09.LOTTEL.NEUTRAL02.v1",
    "I09.LUNA.STORY03.v1": "I09.LUNA.NEUTRAL03.v1",
    "I09.YOTO.STORY02.v1": "I09.YOTO.NEUTRAL02.v1"
  };
  return {
    scenes(type, character, rescued = false) {
      const { id, name, guide } = character;
      const speakers = [name.toUpperCase(), guide.toUpperCase()];
      if (type === "intro") return introStories[id].scenes.map(scene => ({
        ...scene, intro: true, voiceClips: scene.dialogue.map(([speaker], i) => {
          const key = `${scene.image}.${String(i + 1).padStart(2, "0")}.${speaker.toUpperCase()}.v1`;
          const recording = introRecordings[key];
          return recording && { id: key, ...recording, source: "assets/audio/voices/de/intro/" + recording.file };
        })
      }));
      if (type === "arrival") {
        const path = id === "luna" ? "C-SKY-L." : "C-SKY-A.";
        const keys = Object.keys(island).filter(key => key.startsWith(path)).sort();
        return [{
          image: "C-SKY01",
          dialogue: keys.map(key => [key.split(".")[2] === speakers[0] ? name : guide, islandDialogueText[key]]),
          voiceClips: keys.map(clip)
        }];
      }
      if (type === "book") return book[speakers[1]].map((text, i) => ({
        image: `C-B0${i + 1}`, dialogue: [[guide, text]], voiceClips: [clip(`BOOK.${speakers[1]}.0${i + 1}.v1`)]
      }));
      if (type.startsWith("F")) {
        const key = `ADAPT.${speakers[1]}.${type}.v1`;
        return [{ dialogue: [[guide, dialogueText[key]]], voiceClips: [clip(key)] }];
      }

      const keys = Object.keys(manifest).filter(key => {
        const [scene, speaker] = key.split(".");
        return scene === type && speakers.includes(speaker);
      }).sort((a, b) => a.split(".")[2].localeCompare(b.split(".")[2]));
      const farn = lessonDialogues.reise.filter(([speaker]) => [name, guide].includes(speaker));
      const art = missionArt[type];
      const scenes = keys.map((key, index) => {
        const speaker = key.split(".")[1] === speakers[0] ? name : guide;
        const replacement = key.replace(/v1$/, "v2");
        const resolved = (!rescued && neutral[key]) || (island[replacement] ? replacement : key);
        return {
          image: art?.[Math.min(art.length - 1, Math.floor(index * art.length / keys.length))],
          dialogue: [[speaker, islandDialogueText[resolved] ?? (type === "I06" ? farn[index][1] : dialogueText[key])]],
          voiceClips: [{ ...clip(resolved), ...(type === "I06" ? { alias: key } : {}) }]
        };
      });
      if (!art) return scenes;
      return scenes.reduce((pages, scene) => {
        const previous = pages.at(-1);
        if (previous?.image === scene.image) {
          previous.dialogue.push(...scene.dialogue);
          previous.voiceClips.push(...scene.voiceClips);
        } else pages.push(scene);
        return pages;
      }, []);
    }
  };
}
