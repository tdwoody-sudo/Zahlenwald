import { playGameSound } from "../story-scenes.js";

function narrateComic(chapter, caption) {
  const turns = (chapter.dialogue ?? [["", chapter.text]]).map(([speaker, text]) => ({
    speaker, text, words: [...text.matchAll(/\S+/gu)]
  })).filter(turn => turn.words.length);
  const lastLine = turns.length - 1;
  const narrator = window.speechSynthesis;
  let audio;
  let utterance;
  let timer;
  let frame;
  let stopped = false;
  let shownLine = -1;
  let shownCount = 0;
  let wordNodes = [];
  const name = document.createElement("strong");

  function show(line, count) {
    if (stopped) return;
    if (line !== shownLine) {
      shownLine = line;
      shownCount = 0;
      const { speaker, words: tokens } = turns[line];
      name.textContent = speaker ? `${speaker}: ` : "";
      wordNodes = tokens.map(([word]) => {
        const node = document.createElement("span");
        node.className = "comic-word";
        node.textContent = word;
        node.setAttribute("aria-hidden", "true");
        return node;
      });
      caption.replaceChildren(name, ...wordNodes.flatMap((node, i) => i ? [" ", node] : [node]));
      caption.scrollTop = 0;
    }
    if (count <= shownCount) return;
    for (const word of wordNodes.slice(shownCount, count)) {
      word.removeAttribute("aria-hidden");
      word.classList.add("comic-word-visible");
    }
    shownCount = count;
    const last = wordNodes[count - 1];
    const bottom = last.offsetTop + last.offsetHeight;
    if (bottom > caption.scrollTop + caption.clientHeight) {
      caption.scrollTop = bottom - caption.clientHeight;
    }
  }

  function end() {
    if (stopped) return;
    if (turns[lastLine]) show(lastLine, turns[lastLine].words.length);
    playGameSound("comicVoiceEnd");
  }

  function playRecording(recording, from, to, onEnd, onError) {
    const { source, volume, speechStart = 0, speechEnd } =
      typeof recording === "string" ? { source: recording } : recording;
    const track = new Audio(source);
    if (volume !== undefined) track.volume = volume;
    audio = track;
    const words = turns.slice(from, to + 1).flatMap((turn, i) =>
      turn.words.map((word, index) => ({
        line: from + i, count: index + 1,
        weight: Math.max(2, word[0].length) + (/[.!?…]["»]?$/.test(word[0]) ? 7 : 0)
      }))
    );
    const total = words.reduce((sum, word) => sum + word.weight, 0);
    let index = 0;
    let elapsed = 0;
    function sync() {
      if (stopped || audio !== track) return;
      const speechLength = (speechEnd ?? track.duration) - speechStart;
      const progress = speechLength > 0 ? (track.currentTime - speechStart) / speechLength : -1;
      while (index < words.length && elapsed / total <= progress) {
        const word = words[index++];
        show(word.line, word.count);
        elapsed += word.weight;
      }
      if (!track.ended) frame = requestAnimationFrame(sync);
    }
    function finish(callback) {
      if (stopped || audio !== track) return;
      audio = null;
      cancelAnimationFrame(frame);
      callback();
    }
    track.addEventListener("ended", () => finish(onEnd), { once: true });
    const recovery = error => finish(() => {
      track.pause();
      if (error?.name === "NotAllowedError") {
        show(from, turns[from].words.length);
        playGameSound("comicVoiceEnd");
      } else if (track.currentTime > speechStart) {
        onEnd();
      } else {
        onError();
      }
    });
    track.addEventListener("error", recovery, { once: true });
    void track.play().then(sync, recovery);
  }

  function speakTurn(line, useRecording = true) {
    if (stopped) return;
    if (line > lastLine) { end(); return; }
    const turn = turns[line];
    show(line, 0);
    let at = 0;
    let hasBoundaries = false;
    let complete = false;

    function nextTurn() {
      if (complete || stopped) return;
      complete = true;
      clearTimeout(timer);
      show(line, turn.words.length);
      if (line === lastLine) end();
      else timer = setTimeout(() => speakTurn(line + 1), chapter.intro ? 140 : 550);
    }

    const clip = chapter.voiceClips?.[line];
    if (useRecording && clip) {
      playRecording(clip, line, line, nextTurn, () => speakTurn(line, false));
      return;
    }

    function pace() {
      if (stopped || complete || hasBoundaries) return;
      if (at === turn.words.length) {
        if (!utterance) nextTurn();
        return;
      }
      const word = turn.words[at++];
      show(line, at);
      timer = setTimeout(pace, 150 + 18 * word[0].length);
    }

    utterance = null;
    if (!narrator || typeof SpeechSynthesisUtterance !== "function") { pace(); return; }
    const speech = new SpeechSynthesisUtterance(turn.text);
    utterance = speech;
    speech.lang = "de-DE";
    speech.rate = .87;
    speech.onstart = () => {
      clearTimeout(timer);
      timer = setTimeout(pace, 300);
    };
    speech.onboundary = event => {
      if (stopped || complete || event.name !== "word") return;
      hasBoundaries = true;
      clearTimeout(timer);
      at = turn.words.filter(word => word.index <= event.charIndex).length;
      show(line, at);
    };
    speech.onend = () => {
      utterance = null;
      nextTurn();
    };
    speech.onerror = () => {
      if (stopped || complete) return;
      clearTimeout(timer);
      utterance = null;
      hasBoundaries = false;
      pace();
    };
    timer = setTimeout(() => {
      if (stopped || complete) return;
      speech.onend = speech.onerror = null;
      narrator.cancel();
      utterance = null;
      pace();
    }, 2000);
    narrator.speak(speech);
  }

  if (turns.length) {
    show(0, 0);
    playGameSound("comicVoiceStart");
    if (chapter.voice) playRecording(chapter.voice, 0, lastLine, end, () => speakTurn(0));
    else speakTurn(0);
  }

  return () => {
    stopped = true;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    audio?.pause();
    if (utterance) narrator.cancel();
    playGameSound("comicVoiceEnd");
  };
}

export { narrateComic };
