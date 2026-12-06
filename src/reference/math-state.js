const mathState = (() => {
  function create({ start, change, unbundled = false }) {
    const round = {
      tens: unbundled ? 0 : Math.floor(start / 10),
      ones: unbundled ? start : start % 10,
      rest: Math.abs(change),
      overflow: 0,
      message: ""
    };
    if (unbundled) round.unbundled = true;
    if (change <= 0) round.travel = { ones: 0, tens: 0, phase: "selecting" };
    return round;
  }

  function value(zone) {
    return zone.tens * 10 + zone.ones + (zone.overflow ?? 0);
  }

  function complete(round) {
    if (round.travel) return round.travel.phase === "departed";
    return round.rest === 0 && (round.unbundled || round.ones < 10) && !round.overflow;
  }

  function add(round, amount) {
    if (round.travel || round.ones >= 10 || ![1, 5, 10].includes(amount) || amount > round.rest) return false;
    if (amount === 10) round.tens += 1;
    else {
      const ones = round.ones + amount;
      round.ones = Math.min(10, ones);
      round.overflow = Math.max(0, ones - 10);
    }
    round.rest -= amount;
    return true;
  }

  function bundle(round) {
    if (round.ones !== 10 || round.travel) return false;
    round.tens += 1;
    round.ones = round.overflow;
    round.overflow = 0;
    return true;
  }

  function move(from, to, kind) {
    const key = kind === "ten" ? "tens" : "ones";
    if (!from[key]) return false;
    from[key] -= 1;
    to[key] += 1;
    return true;
  }

  function split(zone) {
    if (!zone.tens) return false;
    zone.tens -= 1;
    zone.ones += 10;
    return true;
  }

  function startDeparture(round, target) {
    const travel = round.travel;
    if (travel?.phase !== "selecting" || value(travel) !== target) return false;
    travel.phase = "departing";
    return true;
  }

  function finishDeparture(round) {
    const travel = round.travel;
    if (travel?.phase !== "departing") return false;
    travel.ones = 0;
    travel.tens = 0;
    travel.phase = "departed";
    return true;
  }

  return { create, value, complete, add, bundle, move, split, startDeparture, finishDeparture };
})();

export { mathState };
