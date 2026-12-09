const neighbors = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Search from the destination so all six landing points can share one search.
export function landingPath(navigation, landing, target, occupied, worldWidth) {
  const valid = (x, y) => {
    const row = navigation.rows[y - navigation.y];
    if (!row?.some((edge, i) => i % 2 === 0 && x >= edge && x < row[i + 1])) return false;
    return !occupied.some(([ox, oy]) => Math.abs(x - ox) < 15 && Math.abs(y - oy) < 14);
  };
  const id = (x, y) => y * worldWidth + x;
  const landings = new Set(landing.map(point => id(...point)));
  const queue = [target];
  const next = new Map([[id(...target), null]]);
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i];
    const current = id(x, y);
    if (landings.has(current)) {
      const path = [[x, y]];
      for (let point = next.get(current); point; point = next.get(id(...point))) {
        const previous = path.at(-1), before = path.at(-2);
        if (before && (before[0] === previous[0] && previous[0] === point[0] ||
                       before[1] === previous[1] && previous[1] === point[1])) path.pop();
        path.push(point);
      }
      return path;
    }
    for (const [dx, dy] of neighbors) {
      const nx = x + dx, ny = y + dy, key = id(nx, ny);
      if (next.has(key) || !valid(nx, ny)) continue;
      next.set(key, queue[i]);
      queue.push([nx, ny]);
    }
  }
  return [];
}
