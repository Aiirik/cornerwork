// Skill selects the instruction. Tone selects how the same instruction is delivered.
export const coachCues = [
  [
    [
      'Nice work. Bring both hands back to guard.',
      'Take a breath. Keep your feet steady.',
      'You have time. Make each punch clean.',
    ],
    [
      'Hands back to guard. Every time.',
      'Breathe out. Plant your feet.',
      'Slow down and make that punch clean.',
    ],
    [
      'Get those damn hands back up!',
      'Breathe! Quit holding your damn breath!',
      'Clean punches! Stop rushing the damn combo!',
    ],
  ],
  [
    [
      'Good rhythm. Try a small angle after the combo.',
      'Stay loose. Let your hips start the cross.',
      'Nice work. See if you can reset your stance a little sooner.',
    ],
    [
      'Change the angle as soon as you finish.',
      'Hips first. Keep the cross straight.',
      'Reset your feet before the next call.',
    ],
    [
      'Finish the combo and get off that damn line!',
      'Turn those hips! Stop throwing with just your arms!',
      'Reset your damn feet before the next call!',
    ],
  ],
  [
    [
      'Try changing rhythm between the setup and the finish.',
      'Let the feint sell the next shot.',
      'Keep the exit tight after the last punch.',
    ],
    [
      'Break the rhythm. Make the setup count.',
      'Sell the feint before you commit.',
      'Finish sharp. Take a balanced exit.',
    ],
    [
      'Change the damn rhythm! Make the setup count!',
      'Sell the feint! Make it look like a damn punch!',
      'Sharp finish! Get your ass off the line!',
    ],
  ],
];

export const coachDelivery = [
  { speed: 1.16, rate: 0.92, pitch: 0.93 },
  { speed: 1.24, rate: 0.98, pitch: 0.87 },
  { speed: 1.28, rate: 1.06, pitch: 1.02 },
];

export function coachIndex(value) {
  return Number.isInteger(value) && value >= 0 && value < 3 ? value : 0;
}

export function coachCuePool(settings) {
  return coachCues[coachIndex(settings.coachLevel)][coachIndex(settings.coachTone)];
}
