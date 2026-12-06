const rounds = [
  { id: "plus-5-3", start: 5, change: 3, story: "Fünf Einer sind schon da. Drei kommen dazu." },
  { id: "minus-9-4", start: 9, change: -4, story: "Vier Einer ziehen zur nächsten Lichtung." },
  { id: "plus-8-5", start: 8, change: 5, story: "Fünf Einer kommen in die Waldwerkstatt." },
  { id: "minus-13-5", start: 13, change: -5, story: "Fünf Einer ziehen weiter. Wie viele bleiben?" },
  { id: "plus-7-3", start: 7, change: 3, story: "Drei Einer kommen dazu und folgen dir auf die Lichtung." },
  { id: "minus-6-6", start: 6, change: -6, story: "Alle sechs Einer ziehen zur nächsten Lichtung." },
  { id: "plus-3-10", start: 3, change: 10, story: "Eine Gruppe mit zehn kommt zu den drei Einern." },
  { id: "plus-12-8", start: 12, change: 8, story: "Acht Einer folgen dir auf die Lichtung." },
  { id: "minus-20-6", start: 20, change: -6, story: "Sechs Einer machen sich auf den Weg." },
  { id: "plus-1-2", start: 1, change: 2 },
  { id: "plus-2-2", start: 2, change: 2 },
  { id: "plus-3-2", start: 3, change: 2 },
  { id: "plus-4-2", start: 4, change: 2 },
  { id: "plus-4-3", start: 4, change: 3 },
  { id: "plus-5-4", start: 5, change: 4 },
  { id: "plus-1-9", start: 1, change: 9 },
  { id: "plus-2-8", start: 2, change: 8 },
  { id: "minus-3-1", start: 3, change: -1 },
  { id: "minus-4-2", start: 4, change: -2 },
  { id: "minus-5-1", start: 5, change: -1 },
  { id: "minus-5-3", start: 5, change: -3 },
  { id: "minus-7-2", start: 7, change: -2 },
  { id: "minus-8-3", start: 8, change: -3 },
  { id: "minus-10-1", start: 10, change: -1 },
  { id: "minus-10-4", start: 10, change: -4 },
  { id: "plus-9-2", start: 9, change: 2 },
  { id: "plus-7-6", start: 7, change: 6 },
  { id: "plus-9-5", start: 9, change: 5 },
  { id: "plus-11-4", start: 11, change: 4 },
  { id: "plus-14-3", start: 14, change: 3 },
  { id: "plus-15-4", start: 15, change: 4 },
  { id: "plus-16-4", start: 16, change: 4 },
  { id: "minus-11-2", start: 11, change: -2 },
  { id: "minus-12-4", start: 12, change: -4 },
  { id: "minus-14-6", start: 14, change: -6 },
  { id: "minus-15-7", start: 15, change: -7 },
  { id: "minus-16-3", start: 16, change: -3 },
  { id: "minus-17-8", start: 17, change: -8 },
  { id: "minus-18-5", start: 18, change: -5 },
  { id: "minus-19-9", start: 19, change: -9 }
];

// These are the saved array positions used by the original profile schema.
const legacyTaskIds = Object.freeze([
  "plus-5-3", "minus-9-4", "plus-8-5", "minus-13-5", "plus-7-3",
  "minus-6-6", "plus-3-10", "plus-12-8", "minus-20-6", "plus-1-2",
  "plus-2-2", "plus-3-2", "plus-4-2", "plus-4-3", "plus-5-4",
  "plus-1-9", "plus-2-8", "minus-3-1", "minus-4-2", "minus-5-1",
  "minus-5-3", "minus-7-2", "minus-8-3", "minus-10-1", "minus-10-4",
  "plus-9-2", "plus-7-6", "plus-9-5", "plus-11-4", "plus-14-3",
  "plus-15-4", "plus-16-4", "minus-11-2", "minus-12-4", "minus-14-6",
  "minus-15-7", "minus-16-3", "minus-17-8", "minus-18-5", "minus-19-9"
]);

function savedTaskId(value) {
  const id = Number.isInteger(value) ? legacyTaskIds[value] : value;
  return typeof id === "string" && rounds.some(task => task.id === id) ? id : undefined;
}

function taskIndex(id) {
  return rounds.findIndex(task => task.id === id);
}

function migrateTaskProgress(profile) {
  return {
    ...profile,
    done: [...new Set(profile.done.map(savedTaskId).filter(Boolean))],
    currentLesson: savedTaskId(profile.currentLesson)
  };
}

export { migrateTaskProgress };
