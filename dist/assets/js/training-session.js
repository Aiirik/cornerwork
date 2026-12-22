// Keep the generated workout editable with the same five-second steps as Custom.
// Work backwards from the time budget so all breaks and the warmup fit exactly.
export function fitQuickTiming(minutes, preferredRound, preferredRest, preferredWarmup) {
  const budget = minutes * 60;
  let best,
    bestCost = Infinity;
  for (let rounds = 2; rounds <= 30; rounds++) {
    for (let restTime = 15; restTime <= 60; restTime += 5) {
      const available = budget - (rounds - 1) * restTime;
      for (let warmupTime = 20; warmupTime <= 120; warmupTime += 5) {
        const roundTime = (available - warmupTime) / rounds;
        if (roundTime < 60 || roundTime > 300 || roundTime % 5) continue;
        const cost =
          3 * Math.abs(roundTime - preferredRound) +
          2 * Math.abs(restTime - preferredRest) +
          Math.abs(warmupTime - preferredWarmup);
        if (cost < bestCost) {
          best = { rounds, roundTime, restTime, warmupTime };
          bestCost = cost;
        }
      }
    }
  }
  if (!best) throw new RangeError('No valid workout for this duration');
  return best;
}

// Only the timer credits work. Navigation can skip or repeat a round but can
// never complete it. Replays add training time without duplicating progress.
export function createTrainingLog(saved) {
  const completed = new Set(saved?.completed || []);
  let duration = saved?.duration || 0,
    workSeconds = saved?.workSeconds || 0;
  return {
    snapshot() {
      return { duration, workSeconds, completed: [...completed] };
    },
    advance(phase, round, before, after) {
      duration += before - after;
      if (phase !== 'work') return;
      workSeconds += before - after;
      if (before > 0 && after === 0) completed.add(round);
    },
    hasRound(round) {
      return completed.has(round);
    },
    get duration() {
      return duration;
    },
    get workSeconds() {
      return workSeconds;
    },
    get rounds() {
      return completed.size;
    },
    result(plannedRounds) {
      return {
        duration,
        workSeconds,
        rounds: completed.size,
        plannedRounds,
        partial: plannedRounds !== null && completed.size < plannedRounds,
      };
    },
  };
}
