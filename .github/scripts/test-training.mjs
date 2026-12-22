import assert from 'node:assert/strict';
import { fitQuickTiming, createTrainingLog } from '../../dist/assets/js/training-session.js';

let plans = 0;
for (const minutes of [10, 20, 30, 45, 60]) {
  for (const work of [60, 75, 90, 120, 150, 180, 240, 300]) {
    for (const rest of [15, 20, 25, 30, 40, 45, 60]) {
      for (const warmup of minutes === 10 ? [20, 30] : [30, 45, 60]) {
        const { rounds, roundTime, restTime, warmupTime } = fitQuickTiming(
          minutes,
          work,
          rest,
          warmup,
        );
        assert.equal(warmupTime + rounds * roundTime + (rounds - 1) * restTime, minutes * 60);
        assert(rounds >= 2 && rounds <= 30);
        assert(roundTime >= 60 && roundTime <= 300 && roundTime % 5 === 0);
        assert(restTime >= 15 && restTime <= 60 && restTime % 5 === 0);
        assert(warmupTime >= 20 && warmupTime <= 120 && warmupTime % 5 === 0);
        plans++;
      }
    }
  }
}
const log = createTrainingLog();
log.advance('warmup', 1, 20, 0);
log.advance('rest', 1, 10, 0);
assert.deepEqual(log.result(2), {
  duration: 30,
  workSeconds: 0,
  rounds: 0,
  plannedRounds: 2,
  partial: true,
});
log.advance('work', 2, 90, 70);
log.advance('work', 2, 70, 0);
log.advance('work', 2, 90, 0);
log.advance('work', 1, 90, 45);
assert(log.hasRound(2) && !log.hasRound(1));
assert.deepEqual(log.result(2), {
  duration: 255,
  workSeconds: 225,
  rounds: 1,
  plannedRounds: 2,
  partial: true,
});
// A reloaded tab restores actual completed round numbers, including skips and repeats.
const restored = createTrainingLog(JSON.parse(JSON.stringify(log.snapshot())));
assert.deepEqual(restored.result(2), log.result(2));
assert(restored.hasRound(2) && !restored.hasRound(1));
restored.advance('rest', 2, 25, 10);
restored.advance('work', 1, 45, 0);
assert.deepEqual(restored.result(2), {
  rounds: 2,
  plannedRounds: 2,
  duration: 315,
  workSeconds: 270,
  partial: false,
});
assert.equal(log.rounds, 1);
log.advance('work', 1, 45, 0);
assert.equal(log.result(2).partial, false);
assert.equal(log.result(null).partial, false);
assert.equal(createTrainingLog().duration, 0);
console.log(plans, 'exact plans and workout accounting passed');
