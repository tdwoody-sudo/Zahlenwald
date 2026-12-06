import { LearnerProfile, TaskFamilyRegistry } from "./reference/learning-engine.js";
import { migrateTaskProgress } from "./reference/tasks.js";

export const characters = Object.freeze([
  { id: "luna", name: "Luna", guide: "Lottel" },
  { id: "amelia", name: "Amelia", guide: "Yoto" }
]);

export const key = "zahlenwald-v2";
const classicKey = "zahlenwesen-profile-v1";
const learningKey = "zahlenwald-learners";
const aliases = { lina: "luna", mira: "amelia" };

export function empty(id) {
  return { id, started: false, learning: {}, story: {}, spells: [], resume: null };
}

function migrate(storage) {
  const profiles = Object.fromEntries(characters.map(c => [c.id, empty(c.id)]));
  const classic = JSON.parse(storage.getItem(classicKey) ?? "[]");
  const legacy = JSON.parse(storage.getItem(learningKey) ?? "null");
  if (!Array.isArray(classic) || (legacy && (legacy.version !== 1 || !Array.isArray(legacy.learners)))) {
    throw Error("Unbekannter älterer Spielstand");
  }
  const belongs = (record, id) => (aliases[record?.character] ?? record?.character) === id;
  for (const { id, name } of characters) {
    const matches = legacy?.learners.filter(p => p.id === id || p.classic?.some(c => belongs(c, id))) ?? [];
    const source = matches.find(p => p.id === id) ?? matches.find(p => p.id === legacy.selected) ?? matches[0];
    const records = [...classic, ...(source?.classic ?? [])].filter(record => belongs(record, id) && Array.isArray(record.done));
    if (!source && !records.length) continue;
    const p = profiles[id];
    p.started = true;
    p.learning = LearnerProfile.create(id, name, records.map(migrateTaskProgress));
    if (!source) continue;
    p.learning.evidence = Object.fromEntries(Object.entries(source.evidence ?? {}).filter(([skill]) =>
      Object.values(TaskFamilyRegistry.all).some(family => family.skill === skill)
    ));
    const exclusive = source.id === id || !characters.some(other => other.id !== id && source.classic?.some(c => belongs(c, other.id)));
    if (!exclusive) p.learning.evidence = {};
    if (exclusive) {
      p.spells = (source.spells ?? []).filter(spell => spell === "F01" || spell === "F03");
      p.learning.spells = p.spells.slice();
    }
  }
  return { version: 1, profiles };
}

export function load(storage) {
  const raw = storage.getItem(key);
  if (raw === null) return migrate(storage);
  const data = JSON.parse(raw);
  if (data.version !== 1 || characters.some(c => data.profiles?.[c.id]?.id !== c.id)) throw Error("Unbekannter Spielstand");
  return data;
}

export function save(storage, data) {
  storage.setItem(key, JSON.stringify(data));
}

export function reset(data, id) {
  if (!characters.some(c => c.id === id)) throw Error("Unbekannte Figur");
  return { ...data, profiles: { ...data.profiles, [id]: empty(id) } };
}
