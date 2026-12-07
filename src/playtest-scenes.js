import { initial } from "./board-state.js";
import { chapterMissions } from "./families.js";
import { LearnerProfile, TaskFamilyRegistry } from "./reference/learning-engine.js";

export const playtestScenes = [
  ["Einzelinsel", "count-field", [5, 0]],
  ["Zehnerstruktur", "five-frame", [10, 0]],
  ["Gemeinschaftsvergleich", "difference-pairs", [10, 10]],
  ["Addition", "rescue-join", [4, 6]],
  ["Portalreise", "travel-remaining", [8, 3]]
];

export const sourceIslandPrototype = ["Quellinsel-Prototyp", "add-meadow", [6, 3]];

export function playtestProfile([, familyId, params]) {
  const family = TaskFamilyRegistry.all[familyId];
  const learning = LearnerProfile.create("luna", "Luna");
  const task = TaskFamilyRegistry.create(family, params, 10, 1);
  task.draft = initial(task);
  learning.world.mission = chapterMissions.findIndex(mission => mission.families.includes(familyId));
  learning.world.active = task;
  return { id: "luna", learning, voice: false, spells: [], story: { seen: ["book"] } };
}
