const learningConfig = Object.freeze({
  independentFamilies: 2,
  practicePerFamily: 2,
  practiceWhenIndependent: 1,
  checkpointFamilies: Object.freeze(["rescue-add", "rescue-join", "travel-portal", "missing-friends", "compare-groups", "difference-pairs"]),
  guidedAttemptsBeforePrerequisite: 2,
  reviewDays: Object.freeze([1, 3, 7, 14, 30]),
  reviewsPerVisit: 1,
  numberSpaces: Object.freeze([5, 10, 20, 100, 1000, 10000, 100000, 1000000])
});

const SkillRegistry = Object.freeze(Object.fromEntries(skillCatalog.map(([id, title, prerequisites, scope]) =>
  [id, Object.freeze({ id, title, prerequisites: Object.freeze(
    (prerequisites.match(/[A-F]\d{2}/g) ?? []).map(key => "K-" + key)), scope })]
)));

const LearnerProfile = {
  create(id, label, classic = []) {
    return {
      id, label, classic,
      settings: { grade: null, maxNumber: 10, focus: [], reviewFocus: false },
      evidence: {}, spells: [],
      world: { completed: [], seen: [], mission: 0, counts: {}, active: null, sequence: 0, reviews: 0 }
    };
  },
  status(profile, task) {
    return profile.evidence[task.skill]?.[task.scope] ?? null;
  }
};

const TaskFamilyRegistry = (() => {
  const families = {};
  function define(id, key, form, scope, kind, generate, source, options = {}) {
    families[id] = Object.freeze({ id, skill: "K-" + key, form, scope, kind, generate, source, grade: 1,
      formation: typeof pixelGrass === "undefined" ? undefined : pixelGrass.settings(id), ...options });
  }
  const numbers = (max, min = 0) => Array.from({ length: Math.max(0, max - min + 1) }, (_, i) => min + i);
  const pairs = (max, relation) => numbers(max).flatMap(a => numbers(max).filter(b => relation(a, b)).map(b => [a, b]));
  define("count-field", "A01", "Lichtung", 5, "count", max => numbers(max).map(a => [a]));
  define("count-row", "A01", "Reihe", 5, "count", max => numbers(max).map(a => [a]));
  define("count-ten", "A01", "Lichtung", 10, "count", max => numbers(max).map(a => [a]));
  define("count-ten-row", "A01", "Reihe", 10, "count", max => numbers(max).map(a => [a]));
  define("five-frame", "A02", "Fünferfeld", 10, "count", max => numbers(max).map(a => [a]));
  define("five-parts", "A02", "Fünfergruppen", 10, "count", max => numbers(max).map(a => [a]));
  define("split-open", "A05", "Zwei Lichtungen", 10, "split", max => numbers(max, 1).map(a => [a]), [7]);
  define("split-fixed", "A05", "Teil und Ganzes", 10, "split", max => pairs(max, (a, b) => a > 0 && b <= a), [7, 0]);
  define("rescue-add", "C02", "Lichtung", 5, "add", max => pairs(max, (a, b) => a > 0 && b > 0 && a + b <= max), [2, 3]);
  define("rescue-join", "C01", "Zwei Gruppen", 5, "join", max => pairs(max, (a, b) => a > 0 && b > 0 && a + b <= max), [3, 2]);
  define("add-meadow", "C02", "Lichtung", 10, "add", max => pairs(max, (a, b) => b > 0 && a + b <= max));
  define("add-join", "C01", "Zwei Gruppen", 10, "join", max => pairs(max, (a, b) => a > 0 && b > 0 && a + b <= max));
  define("swap-groups", "C04", "Zwei Gruppen", 10, "swap", max => pairs(max, (a, b) => a > 0 && b > 0 && a !== b && a + b <= max));
  define("swap-equation", "C04", "Gleichung", 10, "swap", max => pairs(max, (a, b) => a > 0 && b > 0 && a !== b && a + b <= max));
  define("travel-portal", "D01", "Lichtung", 10, "subtract", max => pairs(max, (a, b) => b > 0 && b <= a), [8, 3]);
  define("travel-remaining", "D01", "Gleichung", 10, "remain", max => pairs(max, (a, b) => b > 0 && b <= a));
  define("missing-friends", "D02", "Zielmenge", 10, "missing", max => pairs(max, (a, b) => a > b), [7, 4]);
  define("missing-inverse", "D02", "Gleichung", 10, "missing", max => pairs(max, (a, b) => a > b));
  define("missing-parts", "C03", "Zwei Gruppen", 10, "missing", max => pairs(max, (a, b) => a > b));
  define("missing-equation", "C03", "Gleichung", 10, "missing", max => pairs(max, (a, b) => a > b));
  define("compare-groups", "A04", "Zwei Gruppen", 10, "compare", max => pairs(max, () => true), [8, 5]);
  define("compare-pairs", "A04", "Paare", 10, "compare", max => pairs(max, () => true));
  define("difference-pairs", "D03", "Paare", 10, "difference", max => pairs(max, (a, b) => a !== b), [8, 5]);
  define("difference-equation", "D03", "Gleichung", 10, "difference", max => pairs(max, () => true));
  define("inverse-groups", "D04", "Zwei Gruppen", 10, "remain", max => pairs(max, (a, b) => b > 0 && a > b));
  define("inverse", "D04", "Gleichung", 10, "remain", max => pairs(max, (a, b) => b > 0 && a > b));

  function limit(family, maximum) { return Math.min(family.scope, maximum); }
  return {
    all: Object.freeze(families),
    candidates(family, maximum) { return family.generate(limit(family, maximum)); },
    create(family, params, maximum, sequence, review = false) {
      const [a, b = 0] = params;
      return {
        family: family.id, skill: family.skill, form: family.form, kind: family.kind, params,
        scope: limit(family, maximum), a, b, review,
        id: "I:" + family.id + ":" + params.join("-"), sequence,
        help: 0, errors: 0, draft: {}, result: null
      };
    }
  };
})();

const chapterMissions = [
  ["I01", "Die Sprache der Lumis", ["count-field", "count-row"], "lumis"],
  ["I02", "Gemeinsam sind wir stärker", ["five-frame", "count-ten", "five-parts", "count-ten-row"]],
  ["I03", "Die geteilte Lichtung", ["split-open", "split-fixed"]],
  ["I04", "Die erste Rettung", ["rescue-add", "rescue-join"], null, "F01"],
  ["I05", "Immer mehr Lumis", ["add-meadow", "swap-groups", "swap-equation", "add-join"]],
  ["I06", "Neue Wege", ["travel-portal", "travel-remaining"], "reise", "F03"],
  ["I07", "Die fehlenden Freunde", ["missing-friends", "missing-equation", "missing-inverse", "missing-parts"]],
  ["I08", "Zwei Gemeinschaften", ["compare-groups", "difference-pairs", "compare-pairs", "difference-equation"]],
  ["I09", "Das Fest der Lumis", ["inverse", "split-fixed", "add-meadow", "missing-equation", "difference-pairs", "inverse-groups"]]
].map(([id, title, families, story, spell]) => ({ id, title, families, story, spell }));

const AttemptEvaluator = (() => {
  const day = time => Math.floor(time / 86400000);
  function expected(task) {
    const calculate = TaskFamilyRegistry.all[task.family]?.expected;
    if (calculate) return calculate(task);
    const { a, b, kind } = task;
    return {
      count: a, join: a + b, add: a + b, swap: a + b, subtract: a - b,
      remain: a - b, missing: a - b, difference: Math.abs(a - b), compare: Math.sign(a - b)
    }[kind];
  }
  function correct(task, answer) {
    const validate = TaskFamilyRegistry.all[task.family]?.validate;
    if (validate) return validate(task, answer);
    if (task.kind === "split") {
      const parts = answer?.parts;
      return Array.isArray(parts) && parts.length === 2 &&
        parts.every(value => Number.isInteger(value) && value >= 0) &&
        parts[0] + parts[1] === task.a &&
        (task.family !== "split-fixed" || parts.includes(task.b)) &&
        (task.family !== "split-open" || task.draft.changed === true);
    }
    return task.kind === "swap" ? answer?.swapped === true && answer.total === expected(task) :
      answer === expected(task);
  }
  function observations(profile, task) {
    const evidence = (profile.evidence[task.skill] ??= {});
    const entry = (evidence[task.scope] ??= {
      forms: {}, independent: {}, status: "begonnen", stage: 0, due: null,
      difficulties: 0, lastReviewDay: null
    });
    const form = (entry.forms[task.form] ??= { correct: 0, attempts: 0, support: {} });
    return { entry, form };
  }
  function demonstrate(profile, sequence, now = Date.now()) {
    const task = profile.world.active;
    if (!task || task.sequence !== sequence || task.result) return false;
    const { entry, form } = observations(profile, task);
    form.support[4] = (form.support[4] ?? 0) + 1;
    entry.difficulties++;
    entry.due ??= day(now) + learningConfig.reviewDays[0];
    task.help = 4;
    task.result = "demonstrated";
    return true;
  }
  function submit(profile, sequence, answer, now = Date.now()) {
    const task = profile.world.active;
    if (!task || task.sequence !== sequence || task.result) return null;
    const { entry, form } = observations(profile, task);
    const valid = correct(task, answer);
    const attemptKey = JSON.stringify(answer);
    if (!valid && task.lastWrong === attemptKey) return "retry";
    form.attempts++;
    form.support[task.help] = (form.support[task.help] ?? 0) + 1;

    if (!valid) {
      task.lastWrong = attemptKey;
      task.errors++;
      entry.difficulties++;
      return "retry";
    }
    form.correct++;
    task.result = "correct";
    const today = day(now);
    if (task.help < 2 && task.errors === 0) {
      const firstEvidence = Object.values(entry.independent);
      entry.independent[task.family] ??= { day: today, form: task.form };
      if (Object.keys(entry.independent).length >= learningConfig.independentFamilies) {
        if (entry.status !== "gefestigt") entry.status = "selbstständig";
        if (firstEvidence.some(prior => prior.day < today && prior.form !== task.form)) entry.status = "gefestigt";
      }
      entry.difficulties = 0;
      if (entry.due === null) entry.due = today + learningConfig.reviewDays[0];
      if (task.review && entry.due <= today && entry.lastReviewDay !== today) {
        entry.stage = Math.min(entry.stage + 1, learningConfig.reviewDays.length - 1);
        entry.lastReviewDay = today;
        entry.due = today + learningConfig.reviewDays[entry.stage];
      }
    } else {
      entry.difficulties++;
      entry.due ??= today + learningConfig.reviewDays[0];
    }
    return "correct";
  }
  return { expected, submit, demonstrate, day };
})();

const MissionSelector = (() => {
  const familyById = TaskFamilyRegistry.all;
  function pick(family, profile, purpose, avoid, now) {
    const review = purpose === "review" || purpose === "prerequisite";
    const { world, settings } = profile;
    const options = TaskFamilyRegistry.candidates(family, settings.maxNumber);
    if (!options.length) return null;
    const sequence = ++world.sequence;
    const preferred = !review && !world.counts[family.id] && !avoid &&
      options.find(params => String(params) === String(family.source));
    const hash = [...profile.id + family.id].reduce((value, char) =>
      (Math.imul(value, 31) + char.charCodeAt(0)) >>> 0, sequence);
    const rotated = options.slice(hash % options.length).concat(options.slice(0, hash % options.length));
    const entry = profile.evidence[family.skill]?.[Math.min(family.scope, settings.maxNumber)];
    const useful = rotated.filter(params => "I:" + family.id + ":" + params.join("-") !== avoid &&
      (!review || !entry?.independent[family.id] || entry.independent[family.id].day < AttemptEvaluator.day(now)));
    const task = TaskFamilyRegistry.create(family, preferred || useful[0] || rotated[0], settings.maxNumber, sequence, review);
    task.purpose = purpose;
    return task;
  }
  function next(profile, now = Date.now(), avoid) {
    const { world, settings } = profile;
    if (world.active) return world.active;
    const mission = chapterMissions[world.mission];
    const opened = new Set(chapterMissions.slice(0, world.mission + 1).flatMap(item => item.families));
    const withinRange = family => TaskFamilyRegistry.candidates(family, settings.maxNumber).length > 0;
    const evidenceFor = family => profile.evidence[family.skill]?.[Math.min(family.scope, settings.maxNumber)];
    const available = [...opened].map(id => familyById[id]).filter(withinRange);
    const mastered = family => ["selbstständig", "gefestigt"].includes(evidenceFor(family)?.status);
    const reviewWindow = !mission || world.seen.includes(mission.id) || world.completed.length > 0;
    if (reviewWindow && (settings.reviewFocus || !mission || !world.seen.includes(mission.id)) &&
        world.reviews < learningConfig.reviewsPerVisit && !avoid) {
      const today = AttemptEvaluator.day(now);
      const due = available.filter(family => {
        const entry = evidenceFor(family);
        return entry?.due != null && entry.due <= today;
      }).sort((a, b) => {
        const preferred = settings.grade === 4 ? 3 : settings.grade;
        return Number(b.grade === preferred) - Number(a.grade === preferred) ||
          Number(settings.focus.includes(b.skill)) - Number(settings.focus.includes(a.skill)) ||
          Number(Boolean(evidenceFor(a).independent[a.id])) - Number(Boolean(evidenceFor(b).independent[b.id])) ||
          evidenceFor(a).due - evidenceFor(b).due;
      });
      if (due.length) return world.active = pick(due[0], profile, "review", null, now);
    }
    if (avoid) return world.active = pick(familyById[avoid.family], profile, avoid.review ? avoid.purpose ?? "review" : "analogy", avoid.id, now);
    if (!mission) return null;
    const candidates = mission.families.map(id => familyById[id]).filter(withinRange);
    const target = family => mastered(family) || learningConfig.checkpointFamilies.includes(family.id) ?
      learningConfig.practiceWhenIndependent : learningConfig.practicePerFamily;
    const pending = candidates.filter(family => (world.counts[family.id] ?? 0) < target(family))
      .sort((a, b) => (world.counts[a.id] ?? 0) - (world.counts[b.id] ?? 0) ||
        Number(settings.focus.includes(b.skill)) - Number(settings.focus.includes(a.skill)));
    if (pending.length) {
      const family = pending[0];
      const entry = evidenceFor(family);
      const prerequisite = entry?.difficulties >= learningConfig.guidedAttemptsBeforePrerequisite &&
        available.find(candidate => SkillRegistry[family.skill].prerequisites.includes(candidate.skill) && !mastered(candidate));
      if (prerequisite && world.guidedFor !== family.id) {
        world.guidedFor = family.id;
        return world.active = pick(prerequisite, profile, "prerequisite", null, now);
      }
      return world.active = pick(family, profile, world.counts[family.id] ? "practice" : "discovery", world.lastTask, now);
    }
    world.completed.push(mission.id);
    if (mission.spell && !profile.spells.includes(mission.spell)) profile.spells.push(mission.spell);
    world.mission++;
    world.counts = {};
    world.guidedFor = null;
    return null;
  }
  function advance(profile) {
    const { world } = profile;
    const task = world.active;
    if (task?.result !== "correct") return false;
    if (task.review) world.reviews++;
    else world.counts[task.family] = (world.counts[task.family] ?? 0) + 1;
    world.lastTask = task.id;
    world.active = null;
    return true;
  }
  return { next, advance };
})();

const ProgressStore = {
  key: "zahlenwald-learners",
  version: 1,
  load(storage, legacy = []) {
    const raw = storage.getItem(this.key);
    if (raw !== null) {
      const saved = JSON.parse(raw);
      if (saved.version !== this.version || !saved.learners?.some(profile => profile.id === saved.selected)) {
        throw new Error("Unbekannter Lernspielstand");
      }
      return saved;
    }
    return { version: this.version, selected: "child-1", pin: null,
      learners: [LearnerProfile.create("child-1", "Spiel 1", legacy)] };
  },
  write(storage, saved) { storage.setItem(this.key, JSON.stringify(saved)); },
  add(saved, label) {
    const id = "child-" + (saved.learners.length + 1);
    const profile = LearnerProfile.create(id, label);
    saved.learners.push(profile);
    saved.selected = id;
    return profile;
  }
};
