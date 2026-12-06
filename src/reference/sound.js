(() => {
  const sounds = {
    music: { file: "children-of-the-deep", volume: 0.28, loop: true },
    landing: { file: "landung", volume: 0.53 },
    taskComplete: { file: "aufgabe-geschafft", volume: 0.65 },
    lessonComplete: { file: "lektion-fertig", volume: 0.7 }
  };

  const audio = Object.fromEntries(Object.entries(sounds).map(([name, sound]) => {
    const track = new Audio(`assets/sounds/${sound.file}.mp3`);
    track.volume = sound.volume;
    track.loop = Boolean(sound.loop);
    track.preload = sound.loop ? "none" : "auto";
    return [name, track];
  }));

  function startMusic() {
    if (!audio.music.paused) return;
    void audio.music.play().then(() => {
      document.removeEventListener("click", startMusic, true);
      document.removeEventListener("keydown", startMusic, true);
    }).catch(() => {
      // Playback can start on the next interaction if the browser blocks it.
    });
  }

  document.addEventListener("click", startMusic, true);
  document.addEventListener("keydown", startMusic, true);
  document.addEventListener("game-sound", ({ detail }) => {
    if (detail === "comicVoiceStart" || detail === "comicVoiceEnd") {
      audio.music.volume = detail === "comicVoiceStart" ? .09 : sounds.music.volume;
      return;
    }
    if (!Object.hasOwn(sounds, detail) || detail === "music") return;
    const track = audio[detail];
    track.currentTime = 0;
    void track.play().catch(() => {});
  });
})();
