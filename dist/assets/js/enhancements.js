(() => {
  // Shared helpers and authored program data.
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const safe = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const uiIcon = (name, className = '') =>
    '<svg class="ui-icon' +
    (className ? ' ' + className : '') +
    '" aria-hidden="true" focusable="false"><use href="assets/icons/ui-icons.svg#icon-' +
    name +
    '"></use></svg>';
  const fmt = (s) => {
    s = Math.max(0, Math.round(s || 0));
    const h = Math.floor(s / 3600),
      m = Math.floor((s % 3600) / 60),
      sec = s % 60;
    return h
      ? h + ':' + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0')
      : m + ':' + String(sec).padStart(2, '0');
  };
  const read = (key, fallback = []) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch (e) {
      return fallback;
    }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const createVariationSeed = () => {
    if (globalThis.crypto?.getRandomValues) {
      const values = new Uint32Array(2);
      globalThis.crypto.getRandomValues(values);
      return values[0].toString(36) + values[1].toString(36);
    }
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  };
  const studioFocuses = [
    ['mixed', 'All-around boxing'],
    ['jabs', 'Jabs'],
    ['straight', 'Straight punches'],
    ['hooks', 'Hooks'],
    ['uppercuts', 'Uppercuts'],
    ['body', 'Body work'],
    ['defense', 'Defense and counters'],
    ['footwork', 'Footwork and angles'],
    ['enterexit', 'Enter and exit'],
    ['speed', 'Speed'],
    ['power', 'Power (bag / general)'],
    ['high', 'High output'],
    ['explosive', 'Explosive bursts'],
    ['punchout15', '15-second punch-out'],
    ['punchout30', '30-second punch-out'],
    ['inside', 'Inside fighting'],
    ['kicks', 'Kicks'],
    ['kickmix', 'Punch to kick'],
    ['freestyle', 'Freestyle'],
  ];
  const studioFocusLabel = (value) =>
    studioFocuses.find(([focus]) => focus === value)?.[1] || value;
  let api,
    installPrompt = null;
  const focusSessions = (focus) => [
    ['10-minute class drill', focus, 10],
    ['15-minute block drill', focus, 15],
    ['20-minute block drill', focus, 20],
  ];
  const workoutTemplate = (overrides = {}) => {
    const workout = {
      rounds: 6,
      warmupTime: 45,
      roundTime: 180,
      restTime: 30,
      pace: 6,
      ...(overrides.workout || {}),
    };
    return {
      trainingMode: 'general',
      skill: 'intermediate',
      complexity: 'medium',
      repeats: 'none',
      movementBetween: 'off',
      unique: 'yes',
      focusEnabled: 'no',
      focuses: [],
      includeTypes: ['punch', 'body', 'defense', 'footwork'],
      structured: 'off',
      coachCues: false,
      cueFrequency: 5,
      recoveryInstructions: false,
      guidedBeginner: false,
      ...overrides,
      workout,
    };
  };
  const firstWorkout = {
    id: 'firstworkout',
    equipment: 'shadow',
    name: 'First boxing workout',
    detail:
      '10 minutes without a bag. Start with the jab, add the cross, then finish with a lead hook. Follow the names and numbers at your own pace.',
    sessions: [
      ['Learn the first three punches', 'first-jab', '2:00 warmup · 3 × 2:00 rounds · 1:00 rests'],
    ],
    sessionConfigs: [
      workoutTemplate({
        trainingMode: 'shadow',
        skill: 'basic',
        complexity: 'low',
        guidedBeginner: true,
        coachCues: true,
        recoveryInstructions: true,
        includeTypes: ['punch'],
        focusEnabled: 'yes',
        focuses: ['first-jab', 'first-cross', 'first-hook'],
        roundFocusPlan: [['first-jab'], ['first-cross'], ['first-hook']],
        workout: { rounds: 3, warmupTime: 120, roundTime: 120, restTime: 60, pace: 7 },
      }),
    ],
  };
  const programs = [
    firstWorkout,
    {
      id: 'jabreaction',
      equipment: 'bag',
      name: 'Jab Reaction Drill',
      detail: 'Choose 10, 15, or 20 minutes. Repeat each jab assignment until the next callout.',
      sessions: focusSessions('jabvariations'),
    },
    {
      id: 'straightreaction',
      equipment: 'bag',
      name: 'High-Low Straights',
      detail: 'Choose 10, 15, or 20 minutes. Repeat the called head and body targets.',
      sessions: focusSessions('highlow'),
    },
    {
      id: 'hookreaction',
      equipment: 'bag',
      name: 'Hook Workshop',
      detail: 'Choose 10, 15, or 20 minutes. Repeat compact head and body hook assignments.',
      sessions: focusSessions('hooks'),
    },
    {
      id: 'insidereaction',
      equipment: 'bag',
      name: 'Inside Fighting Drill',
      detail: 'Choose 10, 15, or 20 minutes. Stay close and repeat short hooks and uppercuts.',
      sessions: focusSessions('inside'),
    },
    {
      id: 'effortreaction',
      equipment: 'bag',
      name: 'Speed and Power Calls',
      detail: 'Choose 10, 15, or 20 minutes. Keep working at the called effort until it changes.',
      sessions: focusSessions('effort'),
    },
    {
      id: 'defensereaction',
      equipment: 'shadow',
      name: 'Defense and Counter Calls',
      detail: 'Choose 10, 15, or 20 minutes. Imagine the attack, defend, then counter.',
      sessions: focusSessions('defense'),
    },
    {
      id: 'footworkreaction',
      equipment: 'shadow',
      name: 'Footwork Entry Calls',
      detail: 'Choose 10, 15, or 20 minutes. Repeat each movement and finish balanced.',
      sessions: focusSessions('footwork'),
    },
    {
      id: 'progressivecombos',
      equipment: 'general',
      name: 'Progressive Combinations',
      detail: 'Build from short combinations into advanced sequences as the rounds progress.',
      sessions: [
        [
          'Progressive combination workout',
          'progressive',
          '6 rounds · 2:30 each · combinations grow each round',
        ],
      ],
      sessionConfigs: [
        workoutTemplate({
          complexity: 'high',
          progressiveCombos: true,
          unique: 'yes',
          focusEnabled: 'no',
          workout: { rounds: 6, roundTime: 150, restTime: 30, pace: 6 },
        }),
      ],
    },
    {
      id: 'technicalthemes',
      equipment: 'shadow',
      name: 'Technical Round Themes',
      detail:
        'Practice a different tactical goal in every round, including targets, counters, exits, and range.',
      sessions: [
        [
          'Tactical theme workout',
          'technical',
          '6 rounds · 3:00 each · a different tactical theme every round',
        ],
      ],
      sessionConfigs: [
        workoutTemplate({
          trainingMode: 'shadow',
          skill: 'advanced',
          complexity: 'high',
          technicalThemes: true,
          focusEnabled: 'yes',
          focuses: [
            'headbody',
            'bodyhead',
            'enterexit',
            'counterdefense',
            'finishdefense',
            'finishfootwork',
            'doublelead',
            'rearcounter',
            'backward',
            'cutoff',
            'inside',
            'longrange',
          ],
          workout: { rounds: 6, warmupTime: 60, roundTime: 180, restTime: 45, pace: 6 },
        }),
      ],
    },
    {
      id: 'tabataboxing',
      equipment: 'bag',
      name: 'Tabata Boxing',
      detail:
        'A fixed high-output interval workout built around short bursts and brief recoveries.',
      sessions: [['Classic Tabata', 'high', '8 rounds · 0:20 work · 0:10 rest']],
      sessionConfigs: [
        workoutTemplate({
          trainingMode: 'bag',
          skill: 'intermediate',
          complexity: 'medium',
          focusEnabled: 'yes',
          focuses: ['high', 'explosive'],
          includeTypes: ['punch', 'body'],
          workout: { rounds: 8, warmupTime: 45, roundTime: 20, restTime: 10, pace: 3 },
        }),
      ],
    },
    {
      id: 'punchoutintervals',
      equipment: 'bag',
      name: 'Punch-Out Intervals',
      detail: 'Box normally until the coach calls for a short all-out punching burst.',
      sessions: [
        [
          '15-second punch-outs',
          'explosive',
          '6 rounds · 2:00 each · randomized 15-second punch-outs',
        ],
      ],
      sessionConfigs: [
        workoutTemplate({
          trainingMode: 'bag',
          skill: 'intermediate',
          complexity: 'medium',
          focusEnabled: 'yes',
          focuses: ['punchout15', 'explosive', 'speed'],
          includeTypes: ['punch', 'body'],
          workout: { rounds: 6, warmupTime: 45, roundTime: 120, restTime: 30, pace: 5 },
        }),
      ],
    },
    {
      id: 'fightsimulation',
      equipment: 'bag',
      name: 'Fight Simulation',
      detail:
        'A complete twelve-round workout with changing tactical focuses and full between-round recovery.',
      sessions: [['Twelve-round simulation', 'mixed', '12 rounds · 3:00 each · 1:00 rest']],
      sessionConfigs: [
        workoutTemplate({
          trainingMode: 'bag',
          skill: 'advanced',
          complexity: 'high',
          repeats: 'none',
          unique: 'yes',
          focusEnabled: 'yes',
          focuses: ['jabs', 'body', 'defense', 'power', 'movement', 'high', 'punchout30'],
          structured: '60',
          workout: { rounds: 12, warmupTime: 60, roundTime: 180, restTime: 60, pace: 5 },
        }),
      ],
    },
    {
      id: 'foundations',
      equipment: 'general',
      name: 'Boxing Foundations',
      detail: 'Technique-first sessions for new boxers.',
      sessions: [
        ['Jab and stance', 'jabs'],
        ['Straight punches', 'short'],
        ['Hooks and movement', 'movement'],
        ['Defense basics', 'defense'],
        ['Complete fundamentals', 'mixed'],
      ],
    },
    {
      id: 'heavybag',
      equipment: 'bag',
      name: '4-Week Heavy Bag',
      detail: 'Power, pace, body work, and conditioning.',
      sessions: [
        ['Bag fundamentals', 'mixed'],
        ['Body attack', 'body'],
        ['Power combinations', 'power'],
        ['Punch-out conditioning', 'high'],
        ['Angles and exits', 'footwork'],
        ['Inside work', 'inside'],
        ['Speed rounds', 'speed'],
        ['Final bag test', 'explosive'],
      ],
    },
    {
      id: 'defense',
      equipment: 'shadow',
      name: 'Defensive Movement',
      detail: 'Slips, rolls, counters, and exits.',
      sessions: [
        ['Slip basics', 'defense'],
        ['Roll and return', 'defense'],
        ['Counter rounds', 'defense'],
        ['Footwork exits', 'footwork'],
        ['Defensive flow', 'movement'],
      ],
    },
    {
      id: 'jab',
      equipment: 'general',
      name: 'Jab Development',
      detail: 'Build timing, variety, and control with the lead hand.',
      sessions: [
        ['Single and double jab', 'jabs'],
        ['Jab to the body', 'body'],
        ['Jab while moving', 'footwork'],
        ['Jab into combinations', 'mixed'],
      ],
    },
    {
      id: 'conditioning',
      equipment: 'bag',
      name: 'Conditioning Camp',
      detail: 'Fast rounds, short rests, and punch-out bursts.',
      sessions: [
        ['Speed base', 'speed'],
        ['Explosive rounds', 'explosive'],
        ['High output', 'high'],
        ['Conditioning test', 'high'],
      ],
    },
    {
      id: 'technique',
      equipment: 'shadow',
      name: 'Technique Learning Path',
      detail: 'Build individual skills into complete boxing sequences.',
      sessions: [
        ['Jab control', 'jabs'],
        ['Straight punches', 'straight'],
        ['Hooks', 'hooks'],
        ['Uppercuts', 'uppercuts'],
        ['Body targeting', 'body'],
        ['Defense and counters', 'counterdefense'],
        ['Entries and exits', 'enterexit'],
        ['Complete technical flow', 'mixed'],
      ],
    },
    {
      id: 'kickboxing',
      equipment: 'bag',
      name: 'Kickboxing Foundations',
      detail: 'Progress from basic kicks to mixed combinations.',
      sessions: [
        ['Basic kicks', 'kicks'],
        ['Punch to kick', 'kickmix'],
        ['Knees and elbows', 'knees'],
        ['Kickboxing flow', 'kickflow'],
      ],
    },
  ];
  const focusedDrills = {
    jabreaction: {
      skill: 'basic',
      focuses: ['jabs'],
      includeTypes: ['punch', 'body'],
      drill: {
        id: 'jab-variations',
        name: 'Jab variations',
        instructions:
          'Repeat each assignment at a controlled pace until the next callout. Return the lead hand to guard and keep moving between repetitions.',
        shortInstruction: 'Repeat until the next callout',
        minInterval: 27,
        maxInterval: 35,
        assignments: [
          { display: '1 Head', speech: 'One to the head', moves: 1 },
          { display: '1 Body', speech: 'One to the body', moves: 1 },
          { display: '1 Feint', speech: 'One feint', moves: 1 },
          { display: '1 Feint · 1-2', speech: 'One feint. One two', moves: 3 },
        ],
      },
    },
    straightreaction: {
      skill: 'basic',
      focuses: ['straight', 'body'],
      includeTypes: ['punch', 'body'],
      drill: {
        id: 'high-low-straights',
        name: 'High-low straights',
        instructions:
          'Repeat the called straight-punch pattern until the next callout. Change level with your knees for body shots and return both hands to guard.',
        shortInstruction: 'Repeat the target pattern',
        minInterval: 27,
        maxInterval: 35,
        assignments: [
          { display: '1 Head', speech: 'One to the head', moves: 1 },
          { display: '1 Body', speech: 'One to the body', moves: 1 },
          { display: '1-2 Head', speech: 'One two to the head', moves: 2 },
          { display: '1 Body · 2 Head', speech: 'One body. Two head', moves: 2 },
          { display: '1 Head · 2 Body', speech: 'One head. Two body', moves: 2 },
        ],
      },
    },
    hookreaction: {
      skill: 'intermediate',
      focuses: ['hooks', 'body'],
      includeTypes: ['punch', 'body'],
      drill: {
        id: 'hook-workshop',
        name: 'Hook workshop',
        instructions:
          'Repeat the called hook pattern until the next callout. Keep the punches compact, rotate through your feet, and protect your chin with the opposite hand.',
        shortInstruction: 'Repeat compact hooks',
        minInterval: 27,
        maxInterval: 35,
        assignments: [
          { display: '3 Head', speech: 'Three to the head', moves: 1 },
          { display: '3 Body', speech: 'Three to the body', moves: 1 },
          { display: '4 Body', speech: 'Four to the body', moves: 1 },
          { display: '3 Body · 3 Head', speech: 'Three body. Three head', moves: 2 },
          { display: '3-4 Head', speech: 'Three four to the head', moves: 2 },
        ],
      },
    },
    insidereaction: {
      skill: 'intermediate',
      focuses: ['inside', 'body', 'uppercuts'],
      includeTypes: ['punch', 'body'],
      drill: {
        id: 'inside-fighting',
        name: 'Inside fighting',
        instructions:
          'Work close to the bag and repeat the assignment until the next callout. Keep hooks and uppercuts short, stay balanced, and reset your guard after every combination.',
        shortInstruction: 'Stay close and repeat',
        minInterval: 27,
        maxInterval: 35,
        assignments: [
          { display: '3 Body', speech: 'Three to the body', moves: 1 },
          { display: '4 Body', speech: 'Four to the body', moves: 1 },
          { display: '5-6', speech: 'Five six', moves: 2 },
          { display: '3 Body · 5 · 3 Head', speech: 'Three body. Five. Three head', moves: 3 },
          { display: '6-3', speech: 'Six three', moves: 2 },
        ],
      },
    },
    effortreaction: {
      skill: 'intermediate',
      focuses: ['speed', 'power', 'movement'],
      includeTypes: ['punch', 'body', 'footwork'],
      drill: {
        id: 'speed-power',
        name: 'Speed and power calls',
        instructions:
          'Follow the effort named and keep working until the next callout. Technique means controlled clean punches, speed means fast light punches, power means strong balanced shots, and movement means active recovery around the bag.',
        shortInstruction: 'Match the called effort',
        minInterval: 27,
        maxInterval: 35,
        assignments: [
          { display: 'TECHNIQUE · 1-2', speech: 'Technique. One two', moves: 2 },
          { display: 'SPEED · 1-2', speech: 'Speed. One two', moves: 2 },
          { display: 'POWER · 2', speech: 'Power. Two', moves: 1 },
          { display: 'MOVEMENT · JAB', speech: 'Movement and jab', moves: 1 },
        ],
      },
    },
    defensereaction: {
      skill: 'intermediate',
      focuses: ['defense', 'counterdefense'],
      includeTypes: ['punch', 'defense'],
      drill: {
        id: 'defense-counters',
        name: 'Defense and counters',
        instructions:
          'Imagine the incoming punch, perform the defense first, then throw the counter. Repeat the complete reaction until the next callout and return to your stance each time.',
        shortInstruction: 'Defend first, then counter',
        minInterval: 27,
        maxInterval: 35,
        assignments: [
          { display: 'Slip Right · 2', speech: 'Slip right. Two', moves: 2 },
          { display: 'Slip Left · 3', speech: 'Slip left. Three', moves: 2 },
          { display: 'Catch · 1-2', speech: 'Catch. One two', moves: 3 },
          { display: 'Roll · 3-2', speech: 'Roll. Three two', moves: 3 },
          { display: 'Pull · 2', speech: 'Pull. Two', moves: 2 },
        ],
      },
    },
    footworkreaction: {
      skill: 'basic',
      focuses: ['footwork', 'enterexit'],
      includeTypes: ['punch', 'footwork'],
      drill: {
        id: 'footwork-entries',
        name: 'Footwork entries',
        instructions:
          'Repeat the complete movement and punch assignment until the next callout. Keep your feet from crossing and finish every repetition balanced in your boxing stance.',
        shortInstruction: 'Move, punch, and reset',
        minInterval: 27,
        maxInterval: 35,
        assignments: [
          { display: 'Step In · 1', speech: 'Step in. One', moves: 2 },
          { display: 'Double 1 Forward', speech: 'Double one moving forward', moves: 3 },
          { display: '1 · Circle Left', speech: 'One. Circle left', moves: 2 },
          { display: '1-2 · Pivot Out', speech: 'One two. Pivot out', moves: 3 },
          { display: '1 · Step Out', speech: 'One. Step out', moves: 2 },
        ],
      },
    },
  };
  const focusSessionFormats = {
    10: {
      rounds: 2,
      warmupTime: 60,
      roundTime: 240,
      restTime: 60,
      restSchedule: [60],
      description:
        'Two 4-minute rounds with a 1-minute recovery. This preserves the original class-style format.',
    },
    15: {
      rounds: 4,
      warmupTime: 60,
      roundTime: 180,
      restTime: 30,
      restSchedule: [30, 60, 30],
      description:
        'Four 3-minute rounds in two-round blocks. Recover for 30 seconds inside each block and 1 minute in the middle.',
    },
    20: {
      rounds: 6,
      warmupTime: 90,
      roundTime: 150,
      restTime: 30,
      restSchedule: [30, 60, 30, 60, 30],
      description:
        'Six 2:30 rounds in three two-round blocks. Recover for 30 seconds inside each block and 1 minute between blocks.',
    },
  };
  const workoutPresets = [
    [
      'Pad work',
      'Reactive combinations with defense and counters.',
      'mixed',
      workoutTemplate({
        trainingMode: 'general',
        includeTypes: ['punch', 'defense', 'footwork'],
        focuses: ['mixed', 'defense'],
        focusEnabled: 'yes',
        repeats: 'some',
        workout: { rounds: 6, warmupTime: 45, roundTime: 120, restTime: 30, pace: 7 },
      }),
    ],
    [
      'Heavy bag power',
      'Longer rests and power-focused rounds.',
      'power',
      workoutTemplate({
        trainingMode: 'bag',
        includeTypes: ['punch', 'body'],
        focuses: ['power', 'body'],
        focusEnabled: 'yes',
        workout: { rounds: 6, warmupTime: 45, roundTime: 120, restTime: 45, pace: 7 },
      }),
    ],
    [
      'Defense reactions',
      'Defense and counter combinations only.',
      'defense',
      workoutTemplate({
        trainingMode: 'shadow',
        includeTypes: ['punch', 'defense', 'footwork'],
        focuses: ['defense', 'counterdefense'],
        focusEnabled: 'yes',
        workout: { rounds: 6, warmupTime: 45, roundTime: 120, restTime: 30, pace: 7 },
      }),
    ],
    [
      'Footwork rounds',
      'Movement, pivots, exits, and angles.',
      'footwork',
      workoutTemplate({
        trainingMode: 'shadow',
        includeTypes: ['punch', 'footwork'],
        focuses: ['footwork', 'movement', 'enterexit'],
        focusEnabled: 'yes',
        workout: { rounds: 6, warmupTime: 45, roundTime: 120, restTime: 30, pace: 7 },
      }),
    ],
    [
      'Opposite-stance practice',
      'An editable workout in the stance opposite your current setup.',
      'mixed',
      workoutTemplate({
        trainingMode: 'shadow',
        skill: 'basic',
        complexity: 'low',
        includeTypes: ['punch', 'defense', 'footwork'],
        focuses: ['movement', 'mixed'],
        focusEnabled: 'yes',
        workout: { rounds: 4, warmupTime: 45, roundTime: 120, restTime: 30, pace: 7 },
      }),
    ],
    [
      'Freestyle coach',
      'Open boxing with occasional coaching reminders.',
      'freestyle',
      workoutTemplate({
        trainingMode: 'shadow',
        includeTypes: ['punch', 'body', 'defense', 'footwork'],
        focuses: ['freestyle'],
        focusEnabled: 'yes',
        coachCues: true,
        cueFrequency: 3,
      }),
    ],
    [
      'Partner pad work',
      'Simple, clear combinations for a partner holding pads.',
      'short',
      workoutTemplate({
        trainingMode: 'general',
        includeTypes: ['punch', 'defense', 'footwork'],
        complexity: 'medium',
        focuses: ['short', 'mixed'],
        focusEnabled: 'yes',
        repeats: 'some',
        workout: { rounds: 6, warmupTime: 45, roundTime: 120, restTime: 30, pace: 7 },
      }),
    ],
    [
      'Movement conditioning',
      'Footwork, pivots, and exits with short recovery periods.',
      'footwork',
      workoutTemplate({
        trainingMode: 'shadow',
        includeTypes: ['punch', 'footwork'],
        focuses: ['footwork', 'movement'],
        focusEnabled: 'yes',
        coachCues: true,
        workout: { rounds: 6, warmupTime: 30, roundTime: 120, restTime: 30, pace: 7 },
      }),
    ],
    [
      'Active rest',
      'Movement-focused rounds with very short recovery periods.',
      'movement',
      workoutTemplate({
        trainingMode: 'shadow',
        skill: 'basic',
        complexity: 'low',
        includeTypes: ['punch', 'footwork'],
        focuses: ['movement', 'short'],
        focusEnabled: 'yes',
        coachCues: true,
        cueFrequency: 3,
        workout: { rounds: 6, warmupTime: 30, roundTime: 120, restTime: 15, pace: 7 },
      }),
    ],
  ];
  const techniqueGroups = [
    'Fundamentals',
    'Punches',
    'Body shots',
    'Defense',
    'Footwork',
    'Kicks',
    'Knees & elbows',
  ];
  const lesson = (id, group, title, call, summary, steps, tip, mistake, pose = id) => ({
    id,
    group,
    title,
    call,
    summary,
    steps,
    tip,
    mistake,
    pose,
  });
  const techniques = [
    lesson(
      'stance',
      'Fundamentals',
      'Fighting stance',
      'Guard',
      'Your balanced starting position.',
      [
        'Stand with feet about shoulder-width apart, lead foot forward and rear foot angled out.',
        'Soften your knees, tuck your chin and bring both gloves up beside your cheeks.',
        'Keep your weight balanced so you can move in any direction.',
      ],
      'Lead means the front side; rear means the back side.',
      'Standing square, locking your knees or placing both feet on one line.',
    ),
    lesson(
      'jab',
      'Punches',
      'Jab',
      '1',
      'A straight punch with your lead hand.',
      [
        'Begin in guard with your chin tucked.',
        'Send the lead fist straight forward; keep the rear glove by your cheek.',
        'Retract along the same line and reset your guard.',
      ],
      'Stay relaxed and return the hand quickly.',
      'Reaching or locking your elbow.',
    ),
    lesson(
      'cross',
      'Punches',
      'Cross',
      '2',
      'A straight punch with your rear hand.',
      [
        'Begin in guard, with both knees soft.',
        'Turn your rear hip and shoulder forward as the rear heel rotates and the fist extends.',
        'Bring the rear fist straight back and settle into guard.',
      ],
      'Let the hips turn; keep your lead glove high.',
      'Leaning past the front foot or overextending.',
    ),
    lesson(
      'lead-hook',
      'Punches',
      'Lead hook',
      '3',
      'A compact curved punch with your lead hand.',
      [
        'Start in guard and keep your lead elbow bent.',
        'Turn your lead hip and shoulder, bringing the bent arm across in a short arc.',
        'Unwind smoothly and return both hands to guard.',
      ],
      'For this compact hook, keep your thumb up, fingers curled toward you and wrist aligned.',
      'Winding up, bending the wrist or slapping with the inside of the glove.',
    ),
    lesson(
      'rear-hook',
      'Punches',
      'Rear hook',
      '4',
      'A compact curved punch with your rear hand.',
      [
        'Start in guard with the rear elbow bent.',
        'Rotate your rear hip and shoulder, bringing the rear glove across in a short arc.',
        'Return your rear glove directly to your cheek.',
      ],
      'Keep the palm toward you, thumb up and elbow near the glove’s height.',
      'Swinging the arm far behind your body or bending the wrist.',
    ),
    lesson(
      'lead-uppercut',
      'Punches',
      'Lead uppercut',
      '5',
      'A short upward punch with the lead hand.',
      [
        'From guard, bend your knees slightly.',
        'Drive upward gently with your legs and hips as the bent lead arm rises.',
        'Bring the lead glove back to your cheek without dropping your guard.',
      ],
      'Keep the fist close to your body, palm turned toward you and wrist aligned.',
      'Dropping your hand low before the punch or bending the wrist.',
    ),
    lesson(
      'rear-uppercut',
      'Punches',
      'Rear uppercut',
      '6',
      'A short upward punch with the rear hand.',
      [
        'Begin in guard and slightly soften both knees.',
        'Turn the rear hip and raise the rear fist in a compact upward path.',
        'Retract the fist and recover your balanced stance.',
      ],
      'Turn your palm toward you as the fist rises; use your legs and hips.',
      'Leaning backward or launching the hand too far forward.',
    ),
    lesson(
      'feint',
      'Punches',
      'Jab feint',
      '1 Feint',
      'A small fake jab without committing to a punch.',
      [
        'Start in guard with your weight balanced.',
        'Make a small lead-hand and shoulder motion as if beginning a jab.',
        'Return to guard; stay ready for your next movement.',
      ],
      'Keep it subtle and relaxed.',
      'Overcommitting or completely extending the arm.',
    ),
    lesson(
      'body-jab',
      'Body shots',
      'Body jab',
      'Body 1',
      'A lower-level lead straight punch.',
      [
        'Start in guard and lower your level by bending your knees.',
        'Extend the lead fist toward body height while keeping your eyes up.',
        'Withdraw the fist and rise back into guard.',
      ],
      'Keep your back upright as you lower.',
      'Bending at the waist or looking down.',
    ),
    lesson(
      'body-cross',
      'Body shots',
      'Body cross',
      'Body 2',
      'A lower-level rear straight punch.',
      [
        'Lower your level with soft knees and both hands up.',
        'Turn the rear hip and extend the rear fist at body height.',
        'Retract and return to your normal stance.',
      ],
      'Maintain a stable base during rotation.',
      'Reaching down with the arm instead of changing level.',
    ),
    lesson(
      'body-lead-hook',
      'Body shots',
      'Lead body hook',
      'Body 3',
      'A compact lead hook at body height.',
      [
        'Lower slightly from guard by bending your knees.',
        'Rotate the lead hip and bring your bent lead arm across at body height.',
        'Bring your glove back and rise to guard.',
      ],
      'Keep your thumb up, palm turned toward you and opposite glove high.',
      'Dropping both hands, bending the wrist or making a wide swing.',
    ),
    lesson(
      'body-rear-hook',
      'Body shots',
      'Rear body hook',
      'Body 4',
      'A compact rear hook at body height.',
      [
        'Begin in guard and lower your level slightly.',
        'Turn your rear hip and guide the bent rear arm through a compact arc.',
        'Retract and recover your stance.',
      ],
      'Show the same thumb-up, palm-in position as a compact head hook.',
      'Twisting so far that you lose balance or turning the wrist sideways.',
    ),
    lesson(
      'slip',
      'Defense',
      'Slip',
      'Slip / Slip outside',
      'A small sideways movement of your head.',
      [
        'Face forward in guard, with your knees soft.',
        'Move your head just off the center line by bending and turning slightly. The demo shows one side.',
        'Return to balanced guard; practice both directions slowly.',
      ],
      'Keep your eyes forward and hands up.',
      'Moving so far sideways that you cannot regain your balance.',
    ),
    lesson(
      'roll',
      'Defense',
      'Roll',
      'Roll',
      'A shallow U-shaped head movement.',
      [
        'Start in guard, looking straight ahead.',
        'Bend your knees and move your head down and across in a shallow U.',
        'Rise on the opposite side with both gloves up.',
      ],
      'Use your legs rather than folding at the waist.',
      'Ducking too deep or looking at the floor.',
    ),
    lesson(
      'pull',
      'Defense',
      'Pull back',
      'Pull',
      'A small backward shift away from the center line.',
      [
        'Begin in a balanced stance with your hands high.',
        'Shift your upper body slightly backward over your rear leg.',
        'Return your weight to center and recover guard.',
      ],
      'Keep your feet grounded and your chin tucked.',
      'Leaning so far back that you lose balance.',
    ),
    lesson(
      'step-in',
      'Footwork',
      'Step in',
      'Step in',
      'Close distance while maintaining your stance.',
      [
        'Begin with your feet staggered and knees soft.',
        'Step your lead foot forward a short distance.',
        'Slide your rear foot forward to restore the original gap.',
      ],
      'Move quietly in small steps.',
      'Bringing your feet together or crossing them.',
    ),
    lesson(
      'step-out',
      'Footwork',
      'Step out',
      'Step out',
      'Move backward without crossing your feet.',
      [
        'Begin in your usual stance.',
        'Move your rear foot backward a short distance.',
        'Slide your lead foot back to restore your stance width.',
      ],
      'Rear foot moves first when retreating.',
      'Crossing your feet or hopping backward.',
    ),
    lesson(
      'pivot',
      'Footwork',
      'Pivot',
      'Pivot',
      'Turn around your lead foot to change your angle.',
      [
        'Start in guard with both knees soft.',
        'Rotate on the ball of the lead foot and let the rear foot arc around it.',
        'Finish with the same staggered stance, facing the new direction.',
      ],
      'Stay light on your feet; start with a small turn.',
      'Twisting a planted knee or crossing your feet.',
    ),
    lesson(
      'lead-kick',
      'Kicks',
      'Lead kick',
      'Lead kick',
      'A controlled round kick with your lead leg.',
      [
        'Begin in a kickboxing stance with your hands up.',
        'Lift the lead knee and turn the supporting foot and hips to guide the leg around.',
        'Re-chamber the leg and set it down in stance.',
      ],
      'Start low and slow, with room to move.',
      'Forcing height or twisting the supporting knee.',
    ),
    lesson(
      'rear-kick',
      'Kicks',
      'Rear kick',
      'Rear kick',
      'A controlled round kick with your rear leg.',
      [
        'Begin in guard, balanced over both feet.',
        'Lift the rear knee, pivot the supporting foot and turn your hips as the leg sweeps around.',
        'Re-chamber the leg and return it behind you.',
      ],
      'Let your standing foot rotate naturally.',
      'Locking the support knee or overrotating.',
    ),
    lesson(
      'lead-knee',
      'Knees & elbows',
      'Lead knee',
      'Lead knee',
      'A controlled knee lift from the front leg.',
      [
        'Begin in guard with a stable rear foot.',
        'Bring the lead knee forward and up while staying upright.',
        'Lower the leg and restore your stance.',
      ],
      'Keep both hands up and practice slowly.',
      'Leaning too far back or losing balance.',
    ),
    lesson(
      'rear-knee',
      'Knees & elbows',
      'Rear knee',
      'Rear knee',
      'A controlled knee lift from the back leg.',
      [
        'Begin in guard with a stable lead foot.',
        'Bring the rear knee up and forward as your hip follows.',
        'Lower the rear leg and recover your stance.',
      ],
      'Keep the standing knee soft.',
      'Throwing your head or shoulders backward.',
    ),
    lesson(
      'lead-elbow',
      'Knees & elbows',
      'Lead elbow',
      'Lead elbow',
      'A short, bent-arm elbow motion.',
      [
        'Begin in guard with your lead arm bent.',
        'Rotate the lead shoulder and hip, guiding the bent elbow across in a controlled arc.',
        'Return the glove to guard.',
      ],
      'Practice in the air at low speed.',
      'Swinging wildly or dropping the other glove.',
    ),
    lesson(
      'rear-elbow',
      'Knees & elbows',
      'Rear elbow',
      'Rear elbow',
      'A short, bent-arm elbow motion from the rear side.',
      [
        'Begin in guard with your rear arm bent.',
        'Turn the rear hip and shoulder, guiding the bent elbow across.',
        'Bring the rear glove back and reset.',
      ],
      'Keep your opposite glove high; practice slowly.',
      'Overrotating or losing your balance.',
    ),
  ];
  // Shared dialog builders and workout configuration helpers.
  function modal(id, title, content, wide = '') {
    const el = document.createElement('dialog');
    el.id = id;
    el.className = 'feature-dialog ' + wide;
    el.tabIndex = -1;
    el.innerHTML =
      '<div class="feature-shell"><div class="feature-head"><h2>' +
      title +
      '</h2><button class="feature-close" data-feature-close aria-label="Close"></button></div>' +
      content +
      '</div>';
    document.body.appendChild(el);
    el.querySelector('[data-feature-close]').onclick = () => el.close();
    el.onclick = (e) => {
      if (e.target === el) el.close();
    };
    return el;
  }
  function open(el) {
    if (!el.open) {
      el.showModal();
      el.focus({ preventScroll: true });
    }
    el.querySelectorAll('select').forEach((select) => select._syncCustomSelect?.());
  }
  function mergedConfig(overrides = {}) {
    const current = api.snapshot(),
      workout = { ...current.workout, ...(overrides.workout || {}) };
    return { ...current, ...overrides, workout };
  }
  function workoutRestTotal(workout = {}) {
    const rounds = Math.max(0, +workout.rounds || 0),
      schedule = Array.isArray(workout.restSchedule) ? workout.restSchedule : [];
    return Array.from({ length: Math.max(0, rounds - 1) }, (_, index) =>
      Number.isFinite(+schedule[index])
        ? Math.max(0, +schedule[index])
        : Math.max(0, +workout.restTime || 0),
    ).reduce((total, value) => total + value, 0);
  }
  function describeRest(workout = {}) {
    if (!Array.isArray(workout.restSchedule) || !workout.restSchedule.length)
      return fmt(workout.restTime) + ' rest';
    const values = [...new Set(workout.restSchedule.map(Number).filter(Number.isFinite))].sort(
      (a, b) => a - b,
    );
    return values.length > 1
      ? fmt(values[0]) + ' to ' + fmt(values[values.length - 1]) + ' rest'
      : fmt(values[0]) + ' rest';
  }
  function describeConfig(config) {
    const w = config.workout || {},
      focus = (config.focuses || [])
        .map(
          (name) =>
            ({
              'first-jab': 'Jab',
              'first-cross': 'Cross',
              'first-hook': 'Lead hook',
              jabs: 'Jabs',
              short: 'Short combos',
              mixed: 'Mixed combos',
              explosive: 'Explosive',
              punchout15: 'Punch-out 15 sec',
              punchout30: 'Punch-out 30 sec',
              high: 'High output',
              speed: 'Speed',
              power: 'Power',
              defense: 'Defense',
              footwork: 'Footwork',
              movement: 'Movement',
              body: 'Body work',
              uppercuts: 'Uppercuts',
              inside: 'Inside work',
              freestyle: 'Freestyle',
              kicks: 'Kicks',
              kickmix: 'Punch-to-kick',
              headbody: 'Head-to-body',
              bodyhead: 'Body-to-head',
              enterexit: 'Enter and exit',
              counterdefense: 'Counter after defense',
              finishdefense: 'Finish with defense',
              finishfootwork: 'Finish with footwork',
              doublelead: 'Double lead hand',
              rearcounter: 'Rear-hand counters',
              backward: 'Moving backward',
              cutoff: 'Cut off the ring',
              longrange: 'Long-range boxing',
            })[name] || name,
        )
        .join(', ');
    return [
      w.rounds + ' rounds',
      fmt(w.roundTime) + ' work',
      describeRest(w),
      config.skill,
      config.progressiveCombos ? 'Progressive combinations' : '',
      focus,
    ]
      .filter(Boolean)
      .join(' · ');
  }
  function apply(overrides, source = 'quick', meta = {}) {
    if (read('cornerwork-setup-mode', 'custom') === 'custom')
      api.syncUserDataSection('customWorkout', api.snapshot());
    if (source !== 'program') sessionStorage.removeItem('cornerwork-active-program');
    const workout = { ...(overrides.workout || {}) };
    if (!Array.isArray(workout.restSchedule)) workout.restSchedule = null;
    const config = mergedConfig({
      focusedDrill: null,
      progressiveCombos: false,
      adaptivePace: false,
      technicalThemes: false,
      roundFocusPlan: null,
      variationSeed: '',
      ...overrides,
      workout,
      allowedCombos: null,
    });
    write('cornerwork-setup-mode', source);
    write('cornerwork-active-selection', {
      kind: meta.kind || source,
      name: meta.name || 'Preset workout',
      detail: describeConfig(config),
    });
    api.applyConfig(config);
  }
  function buildQuickStart() {
    const el = modal(
      'quickStartDialog',
      'Quick Start',
      `<button id="firstWorkout" type="button">
          ${uiIcon('glove')}
          <span><strong>First boxing workout</strong><small>10 min · Guided shadowboxing · No bag</small></span>
          ${uiIcon('play')}
        </button>
        <div class="quick-divider">Build your own</div>
        <div class="feature-form quick-start-form">
            <label>Workout length<select id="quickDuration"><option value="10">10 minutes</option><option value="20" selected>20 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option></select></label>
            <label>Training goal<select id="quickGoal"><option value="technique">Technique</option><option value="cardio">Cardio</option><option value="power">Power</option><option value="defense">Defense</option><option value="mixed" selected>Mixed</option></select></label>
            <label>Equipment<select id="quickEquipment"><option value="bag">Heavy bag</option><option value="shadow">Shadowboxing</option><option value="either">General / no preference</option></select></label>
          <details class="quick-advanced">
            <summary>Advanced options<i class="collapse-indicator" aria-hidden="true"></i></summary>
            <div class="feature-form">
            <label>Skill level<select id="quickLevel"><option value="basic">Basic</option><option value="intermediate" selected>Intermediate</option><option value="advanced">Advanced</option></select></label>
            <label>Main focus<select id="quickFocus"><option value="auto" selected>Choose for me</option><option value="fundamentals">Fundamentals</option><option value="body">Body work</option><option value="defense">Defense &amp; counters</option><option value="footwork">Footwork &amp; angles</option><option value="speed">Speed &amp; conditioning</option><option value="power">Power</option><option value="mixed">All-around boxing</option></select></label>
            <label>Round style<select id="quickRoundStyle"><option value="balanced" selected>Balanced</option><option value="short">Short &amp; fast</option><option value="standard">Standard boxing rounds</option><option value="technical">Long technical rounds</option></select></label>
            <label>Techniques<select id="quickTechniques"><option value="boxing" selected>Boxing mix</option><option value="punches">Punches only</option><option value="movement">Boxing &amp; movement</option><option value="striking">Full striking</option></select></label>
            <label>Coach guidance<select id="quickCoaching"><option value="regular">Regular</option><option value="occasional" selected>Occasional</option><option value="off">Off</option></select></label>
            </div>
          </details>
        </div>
        <div class="feature-actions"><button class="feature-primary" id="buildQuickWorkout">Build workout</button></div>`,
    );
    el.querySelector('#firstWorkout').onclick = () =>
      loadProgramSession(firstWorkout, 0, createVariationSeed());
    el.querySelector('#quickLevel').value = api.settings.skill;
    el.querySelector('#quickEquipment').value =
      api.settings.trainingMode === 'general' ? 'either' : api.settings.trainingMode;
    el.querySelector('#buildQuickWorkout').onclick = () => {
      const minutes = +$('#quickDuration').value,
        goal = $('#quickGoal').value,
        selectedFocus = $('#quickFocus').value,
        skill = $('#quickLevel').value,
        equipment = $('#quickEquipment').value,
        roundStyle = $('#quickRoundStyle').value,
        techniques = $('#quickTechniques').value,
        coaching = $('#quickCoaching').value,
        pick = (list) => list[Math.floor(Math.random() * list.length)],
        shuffle = (list) => [...list].sort(() => Math.random() - 0.5);
      const roundStyles = {
          balanced: {
            basic: [90, 120],
            intermediate: [120, 150, 180],
            advanced: [150, 180],
            rest: [25, 30, 40],
          },
          short: {
            basic: [60, 75, 90],
            intermediate: [60, 90, 120],
            advanced: [90, 120],
            rest: [15, 20, 30],
          },
          standard: { basic: [120], intermediate: [180], advanced: [180], rest: [30, 45, 60] },
          technical: {
            basic: [120, 150],
            intermediate: [180, 240],
            advanced: [240, 300],
            rest: [30, 45, 60],
          },
        },
        style = roundStyles[roundStyle],
        timing = api.fitQuickTiming(
          minutes,
          pick(style[skill]),
          pick(style.rest),
          minutes <= 10 ? pick([20, 30]) : pick([30, 45, 60]),
        );
      const goalFocus = {
          technique: ['jabs', 'short', 'movement', 'uppercuts'],
          cardio: ['speed', 'high', 'explosive', 'punchout15'],
          power: ['power', 'body', 'inside'],
          defense: ['defense', 'footwork', 'movement'],
          mixed: ['jabs', 'body', 'defense', 'mixed', 'footwork'],
        },
        chosenFocus = {
          fundamentals: ['jabs', 'short'],
          body: ['body', 'headbody', 'bodyhead'],
          defense: ['defense', 'counterdefense', 'finishdefense'],
          footwork: ['footwork', 'movement', 'enterexit'],
          speed: ['speed', 'high', 'explosive'],
          power: ['power', 'body', 'inside'],
          mixed: ['mixed', 'jabs', 'body', 'defense', 'footwork'],
        }[selectedFocus],
        focusPool = chosenFocus || goalFocus[goal];
      const techniqueTypes = {
          punches: ['punch'],
          boxing: ['punch', 'body', 'defense'],
          movement: ['punch', 'body', 'defense', 'footwork'],
          striking: ['punch', 'body', 'defense', 'footwork', 'kick', 'knee'],
        },
        includeTypes = [...techniqueTypes[techniques]];
      if ((goal === 'defense' || selectedFocus === 'defense') && !includeTypes.includes('defense'))
        includeTypes.push('defense');
      if (selectedFocus === 'footwork' && !includeTypes.includes('footwork'))
        includeTypes.push('footwork');
      if (
        (goal === 'power' || selectedFocus === 'body' || selectedFocus === 'power') &&
        !includeTypes.includes('body')
      )
        includeTypes.push('body');
      // Keep the stated goal achievable with the selected equipment and techniques.
      const compatible = focusPool.filter((f) => {
        if (f === 'power') return equipment !== 'shadow';
        if (['footwork', 'movement', 'enterexit'].includes(f))
          return includeTypes.includes('footwork');
        if (['defense', 'counterdefense', 'finishdefense'].includes(f))
          return includeTypes.includes('defense');
        if (['body', 'bodyhead', 'headbody'].includes(f)) return includeTypes.includes('body');
        return true;
      });
      const focuses = shuffle(compatible).slice(0, pick([2, 3]));
      const paceMap = {
          technique: [6, 7, 8],
          cardio: [3, 4, 5],
          power: [7, 8],
          defense: [6, 7],
          mixed: [5, 6, 7],
        },
        goalName = {
          technique: 'Technique',
          cardio: 'Cardio',
          power: 'Power',
          defense: 'Defense',
          mixed: 'Mixed',
        }[goal],
        coachCues = coaching !== 'off',
        cueFrequency = coaching === 'regular' ? 3 : 8;
      apply(
        {
          skill,
          trainingMode: equipment === 'either' ? 'general' : equipment,
          complexity: skill === 'basic' ? 'low' : skill === 'advanced' ? 'high' : 'medium',
          focusEnabled: 'yes',
          focuses,
          includeTypes,
          coachCues,
          cueFrequency,
          guidedBeginner: skill === 'basic',
          structured: 'off',
          technicalThemes: true,
          movementBetween: 'off',
          recoveryInstructions: coaching === 'regular',
          workout: { ...timing, pace: pick(paceMap[goal]) },
        },
        'quick',
        { kind: 'Quick Start', name: goalName + ' · ' + minutes + ' minutes' },
      );
    };
    return el;
  }
  function equipmentLabel(value) {
    return value === 'bag'
      ? 'Heavy bag'
      : value === 'shadow'
        ? 'Shadowboxing'
        : 'General / flexible';
  }
  function programConfig(program, focus, index) {
    const focused = focusedDrills[program.id];
    if (focused) {
      const minutes = program.sessions[index]?.[2] || 10,
        format = focusSessionFormats[minutes] || focusSessionFormats[10],
        { description, ...workout } = format;
      return {
        trainingMode: program.equipment,
        skill: focused.skill,
        complexity: focused.skill === 'basic' ? 'low' : 'medium',
        unique: 'yes',
        focusEnabled: 'yes',
        focuses: focused.focuses,
        coachCues: false,
        guidedBeginner: false,
        includeTypes: focused.includeTypes,
        structured: 'off',
        focusedDrill: { ...focused.drill, sessionMinutes: minutes },
        workout: { ...workout, pace: 30 },
      };
    }
    const authored = program.sessionConfigs?.[index];
    if (authored)
      return {
        ...authored,
        focuses: [...(authored.focuses || [])],
        includeTypes: [...(authored.includeTypes || [])],
        workout: { ...(authored.workout || {}) },
      };
    const ratio = index / Math.max(1, program.sessions.length - 1),
      skill = ratio < 0.34 ? 'basic' : ratio < 0.8 ? 'intermediate' : 'advanced',
      complexity = skill === 'basic' ? 'low' : skill === 'advanced' ? 'high' : 'medium',
      rounds = skill === 'basic' ? 4 : skill === 'intermediate' ? 5 : 6;
    let includeTypes = ['punch', 'body', 'defense', 'footwork'],
      trainingMode = program.equipment || 'general';
    if (program.id === 'kickboxing') {
      trainingMode = 'bag';
      includeTypes =
        focus === 'kicks' || focus === 'kickmix'
          ? ['punch', 'kick']
          : focus === 'knees'
            ? ['punch', 'knee']
            : ['punch', 'kick', 'knee', 'footwork'];
    } else if (program.id === 'conditioning') includeTypes = ['punch', 'body'];
    else if (program.id === 'jab')
      includeTypes =
        focus === 'body'
          ? ['punch', 'body']
          : focus === 'footwork'
            ? ['punch', 'footwork']
            : ['punch'];
    else if (program.id === 'defense') includeTypes = ['punch', 'defense', 'footwork'];
    else if (program.id === 'foundations')
      includeTypes =
        focus === 'defense'
          ? ['punch', 'defense']
          : focus === 'movement'
            ? ['punch', 'footwork']
            : ['punch'];
    else if (program.id === 'technique')
      includeTypes = [
        'punch',
        ...(focus === 'body' ? ['body'] : []),
        ...(['counterdefense', 'enterexit', 'mixed'].includes(focus)
          ? ['defense', 'footwork']
          : []),
      ];
    const focuses = ['high', 'explosive'].includes(focus) ? [focus, 'punchout15'] : [focus];
    return {
      trainingMode,
      skill,
      complexity,
      unique: 'yes',
      focusEnabled: 'yes',
      focuses,
      coachCues: true,
      guidedBeginner: skill === 'basic',
      includeTypes,
      structured: 'off',
      progressiveCombos: program.id === 'technique',
      workout: {
        rounds,
        warmupTime: 45,
        roundTime: skill === 'basic' ? 120 : 180,
        restTime: skill === 'advanced' ? 45 : 30,
        pace: skill === 'basic' ? 7 : skill === 'intermediate' ? 6 : 5,
      },
    };
  }
  function loadProgramSession(program, selectedIndex, seed) {
    const selected = program.sessions[selectedIndex],
      config = programConfig(program, selected[1], selectedIndex),
      focused = focusedDrills[program.id],
      variationKey = program.id + ':' + selectedIndex,
      variationSeeds = read('cornerwork-program-variations', {});
    variationSeeds[variationKey] = seed;
    api.syncUserDataSection('programVariations', variationSeeds);
    sessionStorage.setItem(
      'cornerwork-active-program',
      JSON.stringify({
        id: program.id,
        index: selectedIndex,
        name: program.name,
        session: selected[0],
      }),
    );
    apply({ ...config, variationSeed: seed }, 'program', {
      kind: focused ? 'Focus Drill' : 'Training Program',
      name:
        program.name +
        (focused
          ? ' · ' + selected[2] + ' minutes'
          : program.sessions.length > 1
            ? ' · Session ' +
              (selectedIndex + 1) +
              ' of ' +
              program.sessions.length +
              ': ' +
              selected[0]
            : ''),
    });
  }
  function completedProgramSessions(progress, program) {
    const stored = progress[program.id];
    if (Array.isArray(stored))
      return new Set(
        stored
          .map(Number)
          .filter(
            (index) => Number.isInteger(index) && index >= 0 && index < program.sessions.length,
          ),
      );
    const count = Math.min(program.sessions.length, Math.max(0, Number(stored) || 0));
    return new Set(Array.from({ length: count }, (_, index) => index));
  }
  function programSessionDescription(program, session) {
    const focused = focusedDrills[program.id];
    if (focused) {
      const format = focusSessionFormats[session[2]] || focusSessionFormats[10];
      return (
        format.rounds + ' rounds · ' + fmt(format.roundTime) + ' each · ' + describeRest(format)
      );
    }
    if (typeof session[2] === 'string') return session[2];
    const descriptions = {
      jabs: 'Develop a reliable jab with clean technique, timing, and control.',
      short: 'Practice short combinations while keeping every punch sharp and balanced.',
      straight:
        'Build clean straight punches with efficient hip rotation and a fast return to guard.',
      hooks: 'Practice compact hooks without swinging wide or losing your stance.',
      uppercuts: 'Develop short uppercuts with controlled leg and hip drive.',
      mixed: 'Combine the skills from earlier sessions into varied complete rounds.',
      body: 'Change levels safely and build combinations that attack the body.',
      power: 'Slow the pace enough to practice strong, balanced power combinations.',
      high: 'Maintain a high work rate and finish selected efforts with punch-out bursts.',
      explosive: 'Switch quickly from controlled boxing into short explosive efforts.',
      footwork: 'Use entries, exits, pivots, and angles while staying balanced.',
      movement: 'Blend punches with purposeful movement around the training space.',
      inside: 'Practice compact hooks and uppercuts at close range.',
      speed: 'Throw quick, relaxed combinations and recover immediately to guard.',
      defense: 'Practice defensive movements, counters, and safe exits.',
      counterdefense: 'Defend first, answer with a counter, and reset in stance.',
      enterexit: 'Enter behind punches, finish the combination, and exit safely.',
      kicks: 'Learn the basic kicking mechanics before adding longer combinations.',
      kickmix: 'Connect boxing combinations to balanced lead and rear kicks.',
      knees: 'Add compact knees and elbows while maintaining guard and position.',
      kickflow: 'Blend punches, kicks, knees, movement, and recovery into complete rounds.',
    };
    return (
      descriptions[session[1]] ||
      'Practice the session theme through compatible combinations and guided round focuses.'
    );
  }
  function buildProgramStudio(coaching) {
    const parseStudioTime = (value) => {
      const text = String(value || '').trim();
      if (/^\d+$/.test(text)) return Number(text);
      const parts = text.split(':').map(Number);
      if (parts.some((part) => !Number.isFinite(part)) || parts.length < 2 || parts.length > 3)
        return null;
      return parts.reduce((total, part) => total * 60 + part, 0);
    };
    const stepper = ({ id, value, min, max, step, label, time = true, compact = false }) =>
      '<div class="number-control studio-stepper' +
      (compact ? ' studio-stepper-compact' : '') +
      '"><button class="step-btn" type="button" data-studio-step="down" data-for="' +
      id +
      '" aria-label="Decrease ' +
      label +
      '">−</button><input id="' +
      id +
      '" ' +
      (time
        ? 'class="time-input" type="text" inputmode="numeric" value="' +
          fmt(value) +
          '" data-seconds="' +
          value +
          '" data-min="' +
          min +
          '" data-max="' +
          max +
          '" data-step="' +
          step +
          '"'
        : 'type="number" value="' +
          value +
          '" min="' +
          min +
          '" max="' +
          max +
          '" step="' +
          step +
          '"') +
      ' aria-label="' +
      label +
      '"><button class="step-btn" type="button" data-studio-step="up" data-for="' +
      id +
      '" aria-label="Increase ' +
      label +
      '">+</button></div>';
    const focusOptions = studioFocuses
        .map(([value, label]) => '<option value="' + value + '">' + label + '</option>')
        .join(''),
      roundRows = Array.from(
        { length: 12 },
        (_, index) =>
          '<div class="studio-round" data-studio-round="' +
          index +
          '"><span>Round ' +
          (index + 1) +
          '</span><label><span>Focus</span><select data-studio-focus aria-label="Round ' +
          (index + 1) +
          ' focus">' +
          focusOptions +
          '</select></label><label class="studio-round-rest"><span>Rest after</span>' +
          stepper({
            id: 'studioRoundRest' + index,
            value: 30,
            min: 0,
            max: 600,
            step: 5,
            label: 'rest after round ' + (index + 1),
            compact: true,
          }) +
          '</label></div>',
      ).join(''),
      el = modal(
        'programStudioDialog',
        'Program Studio',
        '<section class="program-studio-library"><div class="studio-library-intro"><p class="feature-note">Build locked, multi-round workouts with a clear purpose for every round. Your saved programs stay here and sync when you sign in.</p><button class="feature-primary" id="studioCreate" type="button">Create program</button></div><div class="studio-library-heading"><strong>Saved programs</strong><span>Edit, repeat, share, or delete a program.</span></div><div class="program-grid studio-saved-grid"></div></section><section class="program-studio-editor hidden-feature"><button class="program-back studio-editor-back" type="button">' +
          uiIcon('arrow-left') +
          'Saved programs</button><div class="feature-form program-studio-form"><label class="wide">Program name<input id="studioName" maxlength="48" placeholder="My boxing program"></label><label class="wide">What is this program for?<textarea id="studioDescription" maxlength="180" rows="2" placeholder="Explain the goal so it is clear before starting."></textarea></label><div class="studio-timing-grid wide"><label>Rounds' +
          stepper({
            id: 'studioRounds',
            value: 6,
            min: 1,
            max: 12,
            step: 1,
            label: 'rounds',
            time: false,
          }) +
          '</label><label>Round length' +
          stepper({
            id: 'studioRoundTime',
            value: 180,
            min: 10,
            max: 1800,
            step: 5,
            label: 'round length',
          }) +
          '</label><label>Default rest' +
          stepper({
            id: 'studioRest',
            value: 30,
            min: 0,
            max: 600,
            step: 5,
            label: 'default rest',
          }) +
          '</label><label>Warmup' +
          stepper({ id: 'studioWarmup', value: 45, min: 0, max: 600, step: 5, label: 'warmup' }) +
          '</label><label>Combo timing' +
          stepper({ id: 'studioPace', value: 6, min: 2, max: 60, step: 1, label: 'combo timing' }) +
          '</label><label>Coaching<button class="studio-coaching-button" id="studioEditCoaching" type="button">Edit coaching</button></label></div><div class="studio-option-grid wide"><label>Equipment<select id="studioEquipment"><option value="bag">Heavy bag</option><option value="shadow">Shadowboxing</option><option value="general">General / flexible</option></select></label><label>Skill level<select id="studioSkill"><option value="basic">Basic</option><option value="intermediate" selected>Intermediate</option><option value="advanced">Advanced</option></select></label><label>Combo complexity<select id="studioComplexity"><option value="low">Low</option><option value="medium" selected>Medium</option><option value="high">High</option></select></label></div></div><div class="studio-round-heading"><strong>Round plan</strong><span>Choose a focus and adjust the rest after any round.</span></div><div class="studio-round-grid">' +
          roundRows +
          '</div><div class="feature-actions"><button class="feature-secondary studio-editor-back" type="button">Cancel</button><button class="feature-primary" id="studioSave" type="button">Save program</button></div></section><section class="program-studio-detail program-detail hidden-feature" aria-live="polite"></section>',
        'program-studio-dialog',
      );
    let editingId = '',
      librarySignature = '',
      studioCoaching = {
        coachCues: true,
        cueFrequency: 5,
        recoveryInstructions: false,
        guidedBeginner: false,
        adaptivePace: false,
      };
    const starterPlan = [
      'jabs',
      'straight',
      'hooks',
      'body',
      'defense',
      'mixed',
      'footwork',
      'speed',
      'power',
      'inside',
      'explosive',
      'freestyle',
    ];
    const library = el.querySelector('.program-studio-library'),
      editor = el.querySelector('.program-studio-editor'),
      detail = el.querySelector('.program-studio-detail'),
      roundElements = [...el.querySelectorAll('[data-studio-round]')];
    const studioPrograms = () => api.studioPrograms || read('cornerwork-studio-programs', []);
    const inputSeconds = (input) =>
      input.classList.contains('time-input')
        ? Number(input.dataset.seconds) || 0
        : Number(input.value) || 0;
    const setInput = (input, value, emit = false) => {
      const min = Number(input.dataset.min ?? input.min),
        max = Number(input.dataset.max ?? input.max),
        fallback = inputSeconds(input),
        parsed = input.classList.contains('time-input') ? parseStudioTime(value) : Number(value),
        normalized = Math.min(
          max,
          Math.max(min, parsed === null || !Number.isFinite(parsed) ? fallback : parsed),
        );
      if (input.classList.contains('time-input')) {
        input.dataset.seconds = normalized;
        input.value = fmt(normalized);
      } else input.value = String(Math.round(normalized));
      if (emit) input.dispatchEvent(new Event('change'));
      return normalized;
    };
    el.querySelectorAll('.studio-stepper input').forEach((input) => {
      input.onfocus = () => input.select();
      input.addEventListener('change', () => setInput(input, input.value));
      input.addEventListener('keydown', (event) => {
        if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const direction = event.key === 'ArrowUp' ? 1 : -1,
          step = Number(input.dataset.step ?? input.step) || 1;
        setInput(input, inputSeconds(input) + direction * step, true);
      });
    });
    el.querySelectorAll('[data-studio-step]').forEach((button) => {
      button.onclick = () => {
        const input = el.querySelector('#' + button.dataset.for),
          direction = button.dataset.studioStep === 'up' ? 1 : -1,
          amount = Number(input.dataset.step ?? input.step) || 1;
        setInput(input, inputSeconds(input) + direction * amount, true);
      };
    });
    const syncRounds = () => {
      const count = inputSeconds(el.querySelector('#studioRounds'));
      roundElements.forEach((row, index) => {
        row.classList.toggle('hidden-feature', index >= count);
        row
          .querySelector('.studio-round-rest')
          .classList.toggle('hidden-feature', index === count - 1);
      });
    };
    const setValue = (selector, value) => {
      const field = el.querySelector(selector);
      if (field.matches('.studio-stepper input')) setInput(field, value);
      else {
        field.value = String(value);
        field._syncCustomSelect?.();
      }
    };
    const showLibrary = () => {
      editingId = '';
      editor.classList.add('hidden-feature');
      detail.classList.add('hidden-feature');
      library.classList.remove('hidden-feature');
      el.querySelector('.feature-head h2').textContent = 'Program Studio';
      const saved = studioPrograms(),
        grid = el.querySelector('.studio-saved-grid'),
        signature = JSON.stringify(saved);
      if (signature === librarySignature) return;
      librarySignature = signature;
      grid.innerHTML = saved.length
        ? saved
            .map(
              (program) =>
                '<button class="program-card" type="button" data-studio-program="' +
                safe(program.id) +
                '"><span class="equipment-badge">' +
                equipmentLabel(program.equipment) +
                '</span><strong>' +
                safe(program.name) +
                '</strong><span>' +
                safe(program.detail) +
                '</span><span>' +
                safe(describeConfig(program.config)) +
                '</span></button>',
            )
            .join('')
        : '<p class="program-empty">Your saved programs will appear here.</p>';
      grid.querySelectorAll('[data-studio-program]').forEach((button) => {
        button.onclick = () =>
          showDetail(saved.find((program) => program.id === button.dataset.studioProgram));
      });
    };
    el.openFor = (saved = null) => {
      editingId = saved?.id || '';
      library.classList.add('hidden-feature');
      detail.classList.add('hidden-feature');
      editor.classList.remove('hidden-feature');
      el.querySelector('.feature-head h2').textContent = saved ? 'Edit Program' : 'Create Program';
      setValue('#studioName', saved?.name || '');
      setValue('#studioDescription', saved?.detail || '');
      setValue('#studioEquipment', saved?.equipment || 'bag');
      setValue('#studioSkill', saved?.config?.skill || 'intermediate');
      setValue('#studioRounds', saved?.config?.workout?.rounds || 6);
      setValue('#studioRoundTime', saved?.config?.workout?.roundTime || 180);
      setValue('#studioRest', saved?.config?.workout?.restTime ?? 30);
      setValue('#studioWarmup', saved?.config?.workout?.warmupTime ?? 45);
      setValue('#studioPace', saved?.config?.workout?.pace || 6);
      setValue('#studioComplexity', saved?.config?.complexity || 'medium');
      const coachingSource = saved?.config || api.settings;
      studioCoaching = {
        coachCues: coachingSource.coachCues ?? true,
        cueFrequency: Number(coachingSource.cueFrequency) || 5,
        recoveryInstructions: !!coachingSource.recoveryInstructions,
        guidedBeginner: !!coachingSource.guidedBeginner,
        adaptivePace: !!coachingSource.adaptivePace,
      };
      updateStudioCoachingButton();
      roundElements.forEach((row, index) => {
        const focus = saved?.config?.roundFocusPlan?.[index]?.[0] || starterPlan[index];
        const focusSelect = row.querySelector('[data-studio-focus]'),
          restInput = row.querySelector('.studio-round-rest input'),
          savedRest = saved?.config?.workout?.restSchedule?.[index],
          rest = Number.isFinite(+savedRest)
            ? +savedRest
            : (saved?.config?.workout?.restTime ?? 30);
        focusSelect.value = focus;
        setInput(restInput, rest);
        focusSelect._syncCustomSelect?.();
      });
      syncRounds();
      if (!el.open) open(el);
    };
    el.openLibrary = () => {
      showLibrary();
      if (!el.open) open(el);
    };
    const updateStudioCoachingButton = () => {
      const button = el.querySelector('#studioEditCoaching'),
        frequency = { 3: 'Often', 5: 'Balanced', 8: 'Occasional' }[studioCoaching.cueFrequency];
      button.textContent = studioCoaching.coachCues ? 'On · ' + (frequency || 'Custom') : 'Off';
    };
    el.querySelector('#studioRounds').onchange = syncRounds;
    el.querySelector('#studioRest').onchange = (event) => {
      roundElements.forEach((row) => {
        setInput(row.querySelector('.studio-round-rest input'), inputSeconds(event.target));
      });
    };
    el.querySelector('#studioCreate').onclick = () => el.openFor();
    el.querySelector('#studioEditCoaching').onclick = () =>
      coaching.openFor(studioCoaching, updateStudioCoachingButton);
    el.querySelectorAll('.studio-editor-back').forEach((button) => (button.onclick = showLibrary));
    el.querySelector('#studioSave').onclick = () => {
      const name = el.querySelector('#studioName').value.trim();
      if (!name) {
        el.querySelector('#studioName').focus();
        return;
      }
      const rounds = inputSeconds(el.querySelector('#studioRounds')),
        equipment = el.querySelector('#studioEquipment').value,
        roundFocusPlan = roundElements.slice(0, rounds).map((row) => {
          const focus = row.querySelector('[data-studio-focus]').value;
          return [focus === 'power' && equipment === 'shadow' ? 'mixed' : focus];
        }),
        restSchedule = roundElements
          .slice(0, Math.max(0, rounds - 1))
          .map((row) => inputSeconds(row.querySelector('.studio-round-rest input'))),
        focuses = [...new Set(roundFocusPlan.flat())],
        includeTypes = new Set(['punch']);
      if (focuses.some((focus) => ['body', 'inside'].includes(focus))) includeTypes.add('body');
      if (focuses.some((focus) => ['defense', 'counterdefense'].includes(focus)))
        includeTypes.add('defense');
      if (focuses.some((focus) => ['footwork', 'movement', 'enterexit'].includes(focus)))
        includeTypes.add('footwork');
      if (focuses.some((focus) => ['kicks', 'kickmix'].includes(focus))) includeTypes.add('kick');
      const savedPrograms = studioPrograms(),
        existing = savedPrograms.find((program) => program.id === editingId),
        program = {
          id: editingId || 'studio-' + Date.now().toString(36),
          name: name.slice(0, 48),
          detail:
            el.querySelector('#studioDescription').value.trim() ||
            'A custom multi-round program built in Program Studio.',
          equipment,
          lastVariationSeed: existing?.lastVariationSeed || '',
          createdAt: existing?.createdAt || Date.now(),
          updatedAt: Date.now(),
          config: workoutTemplate({
            trainingMode: equipment,
            skill: el.querySelector('#studioSkill').value,
            complexity: el.querySelector('#studioComplexity').value,
            focusEnabled: 'yes',
            focuses,
            roundFocusPlan,
            includeTypes: [...includeTypes],
            ...studioCoaching,
            workout: {
              rounds,
              warmupTime: inputSeconds(el.querySelector('#studioWarmup')),
              roundTime: inputSeconds(el.querySelector('#studioRoundTime')),
              restTime: inputSeconds(el.querySelector('#studioRest')),
              restSchedule,
              pace: inputSeconds(el.querySelector('#studioPace')),
            },
          }),
        };
      const saved = api.upsertStudioProgram(program);
      if (existing) {
        const variations = read('cornerwork-program-variations', {});
        delete variations[program.id + ':0'];
        api.syncUserDataSection('programVariations', variations);
      }
      showDetail(saved);
    };
    function showDetail(program) {
      if (!program) return showLibrary();
      library.classList.add('hidden-feature');
      editor.classList.add('hidden-feature');
      detail.classList.remove('hidden-feature');
      el.querySelector('.feature-head h2').textContent = 'Program Details';
      const config = program.config,
        workout = config.workout || {},
        rounds = Math.max(1, Number(workout.rounds) || 1),
        totalTime =
          Math.max(0, Number(workout.warmupTime) || 0) +
          rounds * Math.max(0, Number(workout.roundTime) || 0) +
          workoutRestTotal(workout),
        replaySeed = program.lastVariationSeed || '';
      detail.innerHTML =
        '<button class="program-back studio-detail-back" type="button">' +
        uiIcon('arrow-left') +
        'Saved programs</button><div class="program-detail-head studio-detail-overview"><div><span class="equipment-badge">Your program</span><span class="equipment-badge">' +
        equipmentLabel(program.equipment) +
        '</span><h3>' +
        safe(program.name) +
        '</h3><p>' +
        safe(program.detail) +
        '</p></div><div class="studio-detail-stats"><span><b>' +
        rounds +
        '</b><small>Rounds</small></span><span><b>' +
        fmt(workout.roundTime) +
        '</b><small>Work</small></span><span><b>' +
        fmt(totalTime) +
        '</b><small>Total</small></span></div></div><div class="studio-program-plan"><strong>Round plan</strong><div>' +
        config.roundFocusPlan
          .map(
            (focuses, index) =>
              '<span><b>' + (index + 1) + '</b>' + safe(studioFocusLabel(focuses[0])) + '</span>',
          )
          .join('') +
        '</div></div><div class="program-variation"><div><strong>Program variation</strong><span>Fresh creates a new valid sequence. Replay exact uses the same coaching and combo order as your last start.</span></div><div class="program-variation-actions"><button class="feature-secondary studio-replay" type="button"' +
        (replaySeed ? '' : ' disabled') +
        '>Replay exact</button><button class="feature-primary studio-start" type="button">Start fresh</button></div></div><div class="program-manage-actions"><button class="feature-secondary studio-edit" type="button">Edit program</button><button class="feature-secondary studio-share" type="button">Share setup</button><button class="feature-danger studio-delete" type="button">Delete</button></div>';
      detail.querySelector('.studio-detail-back').onclick = showLibrary;
      const start = (seed) => {
        const updated = api.upsertStudioProgram({ ...program, lastVariationSeed: seed });
        apply({ ...updated.config, variationSeed: seed }, 'studio', {
          kind: 'Studio Program',
          name: updated.name,
        });
      };
      detail.querySelector('.studio-start').onclick = () => start(createVariationSeed());
      if (replaySeed) detail.querySelector('.studio-replay').onclick = () => start(replaySeed);
      detail.querySelector('.studio-edit').onclick = () => el.openFor(program);
      detail.querySelector('.studio-delete').onclick = () => {
        if (!confirm('Delete "' + program.name + '"?')) return;
        api.removeStudioProgram(program.id);
        showLibrary();
      };
      detail.querySelector('.studio-share').onclick = async () => {
        const payload = btoa(
            unescape(
              encodeURIComponent(JSON.stringify({ name: program.name, config: program.config })),
            ),
          )
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, ''),
          url = location.origin + location.pathname + '#workout=' + payload;
        try {
          await navigator.clipboard.writeText(url);
          showUndoMessage('Program setup link copied');
        } catch (error) {
          prompt('Copy this program setup link', url);
        }
      };
    }
    window.addEventListener('cornerwork-studio-programs-sync', () => {
      if (!library.classList.contains('hidden-feature')) showLibrary();
    });
    syncRounds();
    showLibrary();
    return el;
  }
  // Program, preset, technique, and history interfaces.
  function buildPrograms() {
    const categories = {
      focus: {
        label: 'Focus drills',
        description: 'Repeat one clearly explained assignment until the coach changes it.',
      },
      bag: {
        label: 'Heavy bag',
        description:
          'Progressive bag programs for power, combinations, conditioning, and complete sessions.',
      },
      shadow: {
        label: 'Shadowboxing',
        description: 'Programs for defense, movement, technique, and visualization without a bag.',
      },
      general: {
        label: 'Foundations',
        description: 'Flexible learning paths that work with a bag, pads, or shadowboxing.',
      },
    };
    const el = modal(
      'programDialog',
      'Training Programs',
      '<div class="program-browser"><p class="feature-note">Choose what you want to improve. Every program has a distinct teaching or practice goal.</p><div class="program-tabs" role="tablist">' +
        Object.entries(categories)
          .map(
            ([id, item]) =>
              '<button role="tab" data-program-tab="' + id + '">' + item.label + '</button>',
          )
          .join('') +
        '</div><p class="program-category-note"></p><div class="program-grid"></div></div><section class="program-detail hidden-feature" aria-live="polite"></section>',
    );
    let active = read('cornerwork-program-tab', 'focus');
    if (!categories[active]) active = 'focus';
    const browser = el.querySelector('.program-browser'),
      detail = el.querySelector('.program-detail');
    const showBrowser = () => {
      detail.classList.add('hidden-feature');
      browser.classList.remove('hidden-feature');
      el.querySelector('.feature-head h2').textContent = 'Training Programs';
      render();
    };
    const showProgram = (program) => {
      const progress = read('cornerwork-program-progress', {}),
        completed = completedProgramSessions(progress, program),
        suggested = program.sessions.findIndex((session, index) => !completed.has(index)),
        defaultIndex = suggested < 0 ? program.sessions.length - 1 : suggested;
      browser.classList.add('hidden-feature');
      detail.classList.remove('hidden-feature');
      el.querySelector('.feature-head h2').textContent = 'Program Details';
      const renderDetail = (selectedIndex) => {
        const focused = focusedDrills[program.id],
          selected = program.sessions[selectedIndex],
          done = completed.size,
          variationKey = program.id + ':' + selectedIndex,
          variationSeeds = read('cornerwork-program-variations', {}),
          replaySeed = variationSeeds[variationKey] || '';
        const itemLabel = (session, index) =>
            focused ? session[0] : 'Session ' + (index + 1) + ': ' + session[0],
          progressLabel = focused ? 'versions' : 'sessions';
        const overview = focused ? focused.drill.instructions : program.detail;
        const progressMarkup =
            '<strong>' +
            done +
            ' of ' +
            program.sessions.length +
            ' ' +
            progressLabel +
            ' completed</strong>',
          progressBar =
            '<div class="program-progress program-detail-progress"><i style="width:' +
            Math.round((done / program.sessions.length) * 100) +
            '%"></i></div>';
        detail.innerHTML =
          '<button class="program-back" type="button">' +
          uiIcon('arrow-left') +
          'All programs</button><div class="program-detail-head"><div>' +
          (focused ? '<span class="equipment-badge focus-badge">Focus drill</span>' : '') +
          '<span class="equipment-badge">' +
          equipmentLabel(program.equipment) +
          '</span><h3>' +
          safe(program.name) +
          '</h3><p>' +
          safe(overview) +
          '</p></div>' +
          progressMarkup +
          '</div>' +
          progressBar +
          '<div class="program-session-list">' +
          program.sessions
            .map(
              (session, index) =>
                '<button type="button" class="program-session' +
                (completed.has(index) ? ' completed' : '') +
                (index === selectedIndex ? ' selected' : '') +
                '" data-program-session="' +
                index +
                '"><span class="program-session-state">' +
                (completed.has(index) ? uiIcon('check', 'program-check') : index + 1) +
                '</span><span><strong>' +
                safe(itemLabel(session, index)) +
                '</strong><small>' +
                safe(programSessionDescription(program, session)) +
                '</small></span></button>',
            )
            .join('') +
          '</div>' +
          '<div class="program-variation"><div><strong>Session variation</strong><span>Fresh creates a new valid sequence. Replay exact uses the same coaching and combo order as your last start.</span></div><div class="program-variation-actions"><button class="feature-secondary program-replay-session" type="button"' +
          (replaySeed ? '' : ' disabled') +
          '>Replay exact</button><button class="feature-primary program-load-session" type="button">Start fresh</button></div></div>';
        detail.querySelector('.program-back').onclick = showBrowser;
        detail
          .querySelectorAll('[data-program-session]')
          .forEach(
            (button) => (button.onclick = () => renderDetail(+button.dataset.programSession)),
          );
        const startSession = (seed) => loadProgramSession(program, selectedIndex, seed);
        detail.querySelector('.program-load-session').onclick = () =>
          startSession(createVariationSeed());
        const replayButton = detail.querySelector('.program-replay-session');
        if (replaySeed) replayButton.onclick = () => startSession(replaySeed);
      };
      renderDetail(defaultIndex);
    };
    const render = () => {
      const progress = read('cornerwork-program-progress', {}),
        grid = el.querySelector('.program-grid'),
        list = programs.filter((program) =>
          active === 'focus'
            ? !!focusedDrills[program.id]
            : !focusedDrills[program.id] && program.equipment === active,
        );
      el.querySelectorAll('[data-program-tab]').forEach((button) => {
        const selected = button.dataset.programTab === active;
        button.classList.toggle('active', selected);
        button.setAttribute('aria-selected', String(selected));
      });
      el.querySelector('.program-category-note').textContent = categories[active].description;
      grid.innerHTML = list.length
        ? list
            .map((program) => {
              const focused = focusedDrills[program.id],
                completed = completedProgramSessions(progress, program),
                done = completed.size,
                nextIndex = program.sessions.findIndex((session, index) => !completed.has(index)),
                next = program.sessions[nextIndex < 0 ? program.sessions.length - 1 : nextIndex],
                progressLabel = focused ? 'versions' : 'sessions',
                status =
                  done === program.sessions.length
                    ? 'All ' + program.sessions.length + ' ' + progressLabel + ' completed'
                    : 'Next: ' +
                      next[0] +
                      ' · ' +
                      done +
                      ' of ' +
                      program.sessions.length +
                      ' completed',
                badges =
                  (focused ? '<span class="equipment-badge focus-badge">Focus drill</span>' : '') +
                  '<span class="equipment-badge">' +
                  equipmentLabel(program.equipment) +
                  '</span>';
              return (
                '<button class="program-card" data-program="' +
                program.id +
                '">' +
                badges +
                '<strong>' +
                program.name +
                '</strong><span>' +
                program.detail +
                '</span><span>' +
                status +
                '</span><div class="program-progress"><i style="width:' +
                Math.round((done / program.sessions.length) * 100) +
                '%"></i></div></button>'
              );
            })
            .join('')
        : '';
      grid
        .querySelectorAll('[data-program]')
        .forEach(
          (button) =>
            (button.onclick = () =>
              showProgram(programs.find((program) => program.id === button.dataset.program))),
        );
    };
    el.querySelectorAll('[data-program-tab]').forEach(
      (button) =>
        (button.onclick = () => {
          active = button.dataset.programTab;
          write('cornerwork-program-tab', active);
          render();
        }),
    );
    el.addEventListener('close', () => {
      detail.classList.add('hidden-feature');
      browser.classList.remove('hidden-feature');
    });
    el.refresh = () => {
      if (!browser.classList.contains('hidden-feature')) render();
    };
    render();
    return el;
  }
  function buildPresets() {
    const order = ['bag', 'shadow', 'general'],
      content = order
        .map(
          (equipment) =>
            '<div class="catalog-group-title">' +
            equipmentLabel(equipment) +
            '</div>' +
            workoutPresets
              .map((preset, index) => ({ preset, index }))
              .filter((item) => item.preset[3].trainingMode === equipment)
              .map(
                ({ preset, index }) =>
                  '<button class="mode-card" data-workout-preset="' +
                  index +
                  '"><span class="equipment-badge">' +
                  equipmentLabel(equipment) +
                  '</span><strong>' +
                  preset[0] +
                  '</strong><span>' +
                  preset[1] +
                  '</span></button>',
              )
              .join(''),
        )
        .join(''),
      el = modal(
        'workoutPresetsDialog',
        'Workout Presets',
        '<p class="feature-note">Choose an editable starting point. Selecting a preset reloads its original setup, so save the workout if you want to keep your changes.</p><div class="mode-grid">' +
          content +
          '</div>',
      );
    el.querySelectorAll('[data-workout-preset]').forEach(
      (button) =>
        (button.onclick = () => {
          const preset = workoutPresets[+button.dataset.workoutPreset],
            config = {
              ...preset[3],
              focuses: [...(preset[3].focuses || [])],
              includeTypes: [...(preset[3].includeTypes || [])],
              workout: { ...(preset[3].workout || {}) },
            };
          if (preset[0] === 'Opposite-stance practice')
            config.stance = api.snapshot().stance === 'orthodox' ? 'southpaw' : 'orthodox';
          apply(config, 'mode', { kind: 'Workout Preset', name: preset[0] });
        }),
    );
    return el;
  }
  const techniqueColors = {
    lead: '#ef6b66',
    rear: '#79b3de',
    ink: '#e5e5e5',
    muted: '#92979d',
    motion: '#f3b981',
  };
  const techniqueGrip = (move) => {
    if (/hook/.test(move))
      return {
        type: 'hook',
        title: 'Thumb up · Palm toward you',
        detail:
          'Turn your closed fist so the curled fingers (palm side) face your body and your thumb points up. Keep your wrist in line with the forearm; use the padded knuckle surface, not the inside of the glove.',
        note: 'Shown: the compact palm-in hook. A palm-down hook is also taught, especially at longer range.',
      };
    if (/uppercut/.test(move))
      return {
        type: 'uppercut',
        title: 'Palm toward you',
        detail:
          'As the glove rises, turn the palm toward your face. Keep the fist closed and the wrist aligned with your forearm.',
      };
    if (/jab|cross/.test(move))
      return {
        type: 'straight',
        title: 'Palm down · Knuckles forward',
        detail:
          'Turn the fist so your palm faces the floor as you extend. Keep the wrist in line with your forearm and the padded knuckles pointing forward.',
      };
    if (move === 'feint')
      return {
        type: 'guard',
        title: 'Relaxed guard',
        detail:
          'Make only a small movement; keep your wrist aligned and your rear glove close to your cheek.',
      };
    return null;
  };
  function artGradient(c, x1, y1, x2, y2, colors) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    colors.forEach(([stop, color]) => g.addColorStop(stop, color));
    return g;
  }
  function artFill(c, color, stroke = null, width = 1) {
    c.fillStyle = color;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function artLine(c, points, color, width = 1, dash = []) {
    c.beginPath();
    c.setLineDash(dash);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.moveTo(...points[0]);
    points.slice(1).forEach((p) => c.lineTo(...p));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
    c.setLineDash([]);
  }
  function artEllipse(c, x, y, rx, ry, color, angle = 0, stroke = null, width = 1) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    artFill(c, color, stroke, width);
  }
  function artRoundRect(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r);
    else c.rect(x, y, w, h);
  }
  function artBackdrop(c, width, height, detail = false) {
    c.fillStyle = '#141415';
    c.fillRect(0, 0, width, height);
    const glow = c.createRadialGradient(
      width / 2,
      height * 0.4,
      10,
      width / 2,
      height * 0.5,
      Math.max(width, height) * 0.61,
    );
    glow.addColorStop(0, '#2e2e31');
    glow.addColorStop(0.65, '#1b1b1e');
    glow.addColorStop(1, '#141415');
    c.fillStyle = glow;
    c.fillRect(0, 0, width, height);
    if (!detail) {
      const rim = c.createRadialGradient(
        width * 0.34,
        height * 0.75,
        2,
        width * 0.34,
        height * 0.75,
        width * 0.38,
      );
      rim.addColorStop(0, '#b83e3e18');
      rim.addColorStop(1, '#b83e3e00');
      c.fillStyle = rim;
      c.fillRect(0, 0, width, height);
      artLine(
        c,
        [
          [16, height - 18],
          [width - 16, height - 18],
        ],
        '#ffffff15',
        0.9,
      );
    }
  }
  const artMix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const artAngle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  function drawGripCloseup(canvas, move, stance) {
    const c = canvas.getContext('2d');
    if (!c) return;
    const grip = techniqueGrip(move);
    if (!grip) return;
    c.setTransform(canvas.width / 320, 0, 0, canvas.height / 256, 0, 0);
    artBackdrop(c, 320, 256, true);
    const side = /rear|cross/.test(move) ? 'R' : 'L';
    const g = window.CornerworkTechniqueAthlete.drawGrip(c, grip.type, side, stance);
    canvas.dataset.renderer = g.mode;
    function label(text, target, tx, ty, align = 'left') {
      const [px, py] = target;
      c.font = '700 11.5px system-ui, sans-serif';
      c.textAlign = align;
      c.textBaseline = 'middle';
      const width = c.measureText(text).width;
      const edge = align === 'left' ? tx + width + 5 : tx - width - 5;
      artLine(
        c,
        [
          [px, py],
          [px, ty],
          [edge, ty],
        ],
        '#e7b17e',
        1.25,
      );
      artEllipse(c, px, py, 2.3, 2.3, '#f3b981');
      c.fillStyle = '#f0edeb';
      c.fillText(text, tx, ty);
    }
    const place = (text, target, y, left) =>
      label(text, target, left ? 13 : 307, y, left ? 'left' : 'right');
    if (g.hook) {
      const left = g.hand === 1;
      place('Thumb up', g.thumb, 53, left);
      place('Knuckle pad', g.knuckle, 84, !left);
      place('Wrist aligned', g.wrist, 213, left);
      place('Palm side', g.palm, 187, !left);
    } else {
      const left = g.thumb[0] < 160;
      place(grip.type === 'straight' ? 'Inner thumb' : 'Thumb', g.thumb, 117, left);
      place('Knuckle pad', g.knuckle, 55, !left);
      place('Wrist aligned', g.wrist, 216, !left);
      place(grip.type === 'straight' ? 'Back of glove' : 'Palm side', g.palm, 164, !left);
    }
  }
  function artArrow(c, points, color = techniqueColors.motion, curved = false) {
    if (points.length < 2) return;
    c.beginPath();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.moveTo(...points[0]);
    if (curved && points.length === 3) c.quadraticCurveTo(...points[1], ...points[2]);
    else if (curved && points.length === 4)
      c.bezierCurveTo(...points[1], ...points[2], ...points[3]);
    else points.slice(1).forEach((p) => c.lineTo(...p));
    c.strokeStyle = color;
    c.lineWidth = 1.9;
    c.stroke();
    const end = points.at(-1),
      prev = points.at(-2),
      a = artAngle(prev, end);
    c.beginPath();
    c.moveTo(...end);
    c.lineTo(end[0] - 8 * Math.cos(a - 0.48), end[1] - 8 * Math.sin(a - 0.48));
    c.lineTo(end[0] - 8 * Math.cos(a + 0.48), end[1] - 8 * Math.sin(a + 0.48));
    c.closePath();
    artFill(c, color);
  }
  function drawFootwork(c, move, phase, t, progress) {
    const initial = [
      [136, 90],
      [190, 180],
    ];
    const poses =
      move === 'step-in'
        ? [
            initial,
            [
              [136, 49],
              [190, 180],
            ],
            [
              [136, 49],
              [190, 139],
            ],
          ]
        : move === 'step-out'
          ? [
              initial,
              [
                [136, 90],
                [190, 219],
              ],
              [
                [136, 129],
                [190, 219],
              ],
            ]
          : [
              initial,
              [
                [136, 90],
                [234, 139],
              ],
              [
                [136, 90],
                [234, 139],
              ],
            ];
    const shoe = (point, color, angle, ghost = false) => {
      c.save();
      c.translate(...point);
      c.rotate(angle);
      c.globalAlpha = ghost ? 0.23 : 1;
      c.beginPath();
      c.moveTo(-10, 18);
      c.bezierCurveTo(-13, 12, -10, 2, -12, -10);
      c.bezierCurveTo(-12, -22, -5, -27, 2, -27);
      c.bezierCurveTo(12, -27, 14, -19, 12, -8);
      c.bezierCurveTo(9, 1, 10, 11, 8, 19);
      c.quadraticCurveTo(0, 24, -10, 18);
      c.closePath();
      artFill(
        c,
        artGradient(c, -12, -24, 12, 19, [
          [0, '#696a6e'],
          [0.42, '#45464a'],
          [1, '#292a2e'],
        ]),
        color,
        1.7,
      );
      artLine(
        c,
        [
          [-7, -10],
          [7, -10],
        ],
        '#dddddd55',
        1,
      );
      for (let y = -6; y <= 9; y += 4)
        artLine(
          c,
          [
            [-6, y],
            [6, y],
          ],
          '#d9d9db8c',
          0.85,
        );
      artLine(
        c,
        [
          [-6, 17],
          [5, 17],
        ],
        color,
        2.3,
      );
      c.restore();
    };
    artLine(
      c,
      [
        [160, 18],
        [160, 235],
      ],
      '#a9a9ad35',
      1.1,
      [4, 6],
    );
    artArrow(
      c,
      [
        [160, 43],
        [160, 17],
      ],
      '#92979d',
    );
    for (let i = 0; i < 2; i++) {
      const f = t * t * (3 - 2 * t);
      const turn = move === 'pivot' ? Math.min(progress, 1) : 0;
      const theta = -0.8 * turn * turn * (3 - 2 * turn);
      const pivotPoint = (angle) => {
        const dx = initial[1][0] - initial[0][0],
          dy = initial[1][1] - initial[0][1];
        return [
          initial[0][0] + dx * Math.cos(angle) - dy * Math.sin(angle),
          initial[0][1] + dx * Math.sin(angle) + dy * Math.cos(angle),
        ];
      };
      const p =
        move === 'pivot' && i === 1
          ? pivotPoint(theta)
          : artMix(poses[phase][i], poses[phase + 1][i], f);
      const color = i === 0 ? techniqueColors.lead : techniqueColors.rear;
      const angle = (i ? 0.35 : 0) + theta;
      shoe(initial[i], color, i ? 0.35 : 0, true);
      if (progress > 0.1 && Math.hypot(p[0] - initial[i][0], p[1] - initial[i][1]) > 5) {
        if (move === 'pivot' && i === 1)
          artArrow(
            c,
            Array.from({ length: 9 }, (_, j) => pivotPoint((theta * j) / 8)),
            color,
          );
        else artArrow(c, [initial[i], p], color);
      }
      shoe(p, color, angle);
    }
  }

  function drawTechnique(canvas, move, stance, progress = 1) {
    const c = canvas.getContext('2d');
    if (!c) return;
    const W = 320,
      H = 256;
    c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    artBackdrop(c, W, H);
    const phase = Math.min(1, Math.floor(progress)),
      t = Math.min(1, progress - phase);
    c.save();
    const overhead = ['step-in', 'step-out', 'pivot'].includes(move);
    if (overhead ? stance === 'southpaw' : stance !== 'southpaw') {
      c.translate(W, 0);
      c.scale(-1, 1);
    }
    if (overhead) {
      drawFootwork(c, move, phase, t, progress);
      c.restore();
      return;
    }
    const athlete = window.CornerworkTechniqueAthlete;
    const p = athlete.points(move, progress);
    const front = /hook|elbow|slip|roll/.test(move);
    if (front)
      artLine(
        c,
        [
          [160, 21],
          [160, 234],
        ],
        '#a1a1a64a',
        0.8,
        [4, 6],
      );
    else
      artLine(
        c,
        [
          [266, 25],
          [266, 220],
        ],
        '#a1a1a64a',
        0.8,
        [4, 6],
      );
    const punch = /jab|cross|hook|uppercut/.test(move);
    const attackSide = /rear|cross/.test(move) ? 'R' : 'L';
    const targetY = punch ? athlete.points(move, 1)['hand' + attackSide][1] : 0;
    if (punch) {
      artLine(
        c,
        front
          ? [
              [35, targetY],
              [285, targetY],
            ]
          : [
              [222, targetY],
              [288, targetY],
            ],
        '#f3b98170',
        0.8,
        [3, 4],
      );
    }
    canvas.dataset.renderer = athlete.draw(c, move, progress);
    if (progress > 0.08 && progress < 1.98 && move !== 'stance') {
      // Sample the real 3D trajectory rather than drawing generic arrows
      // which can disagree with the actual hand / head / shin position.
      const s = /rear|cross/.test(move) ? 'R' : 'L';
      const key = /slip|roll|pull/.test(move)
        ? 'head'
        : /kick/.test(move)
          ? 'ankle' + s
          : /knee/.test(move)
            ? 'knee' + s
            : /elbow/.test(move)
              ? 'elbow' + s
              : 'hand' + s;
      const curved = /hook|uppercut|elbow|kick|knee|roll/.test(move);
      const begin = /hook|elbow/.test(move)
        ? 0.24
        : /uppercut|kick/.test(move)
          ? 0.34
          : /^body-/.test(move)
            ? 0.48
            : 0;
      const finish = move === 'roll' ? 1.63 : 1;
      const offset = /hook|elbow/.test(move)
        ? [0, -25]
        : /uppercut/.test(move)
          ? [29, 0]
          : /kick|knee/.test(move)
            ? [23, 8]
            : move === 'roll'
              ? [0, -32]
              : [0, -24];
      const samples = Array.from({ length: curved ? 17 : 2 }, (_, i) => {
        const t = begin + ((finish - begin) * i) / (curved ? 16 : 1);
        return athlete.points(move, t)[key].map((v, axis) => v + offset[axis]);
      });
      if (
        Math.hypot(samples.at(-1)[0] - samples[0][0], samples.at(-1)[1] - samples[0][1]) > 6 ||
        curved
      )
        artArrow(c, samples, techniqueColors.motion);
    }
    c.restore();
  }

  // Build-time atlas rendered by this same model; card navigation remains
  // instant even on older phones. Keep a procedural fallback for a failed
  // image/offline cache and cache those results during the current session.
  const techniquePreviewOrder = [
    'stance',
    'jab',
    'cross',
    'lead-hook',
    'rear-hook',
    'lead-uppercut',
    'rear-uppercut',
    'feint',
    'body-jab',
    'body-cross',
    'body-lead-hook',
    'body-rear-hook',
    'slip',
    'roll',
    'pull',
    'step-in',
    'step-out',
    'pivot',
    'lead-kick',
    'rear-kick',
    'lead-knee',
    'rear-knee',
    'lead-elbow',
    'rear-elbow',
  ];
  // Mobile playback uses one small, browser-rendered image sheet per move.
  // The visible frame is selected by moving a normal HTML image, not by
  // repeatedly copying a large atlas into the canvas.
  const demoFrameCount = 21,
    demoColumns = 5;
  const demoImageUrl = (move) => 'assets/technique-motion/' + move + '-v2.webp';
  window.CornerworkTechniqueArtwork = {
    draw: drawTechnique,
    moves: techniquePreviewOrder.slice(),
    demoImageUrl,
  };

  const techniqueAtlas = new Image();
  techniqueAtlas.src = 'assets/technique-atlas-v4.webp';
  const techniquePreviewCache = new Map();
  function drawTechniquePreview(canvas, move, stance) {
    const index = techniquePreviewOrder.indexOf(move);
    if (index >= 0 && techniqueAtlas.complete && techniqueAtlas.naturalWidth === 1920) {
      const c = canvas.getContext('2d');
      c.save();
      if (stance === 'southpaw') {
        c.translate(canvas.width, 0);
        c.scale(-1, 1);
      }
      c.drawImage(
        techniqueAtlas,
        (index % 4) * 480,
        Math.floor(index / 4) * 384,
        480,
        384,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      c.restore();
      canvas.dataset.renderer = 'atlas';
      return;
    }
    const key = move + ':' + stance;
    const cached = techniquePreviewCache.get(key);
    if (cached) {
      canvas.getContext('2d').drawImage(cached, 0, 0);
      canvas.dataset.renderer = cached.dataset.renderer || 'overhead';
      return;
    }
    drawTechnique(canvas, move, stance, ['step-in', 'step-out', 'pivot'].includes(move) ? 2 : 1);
    const copy = document.createElement('canvas');
    copy.width = canvas.width;
    copy.height = canvas.height;
    copy.getContext('2d').drawImage(canvas, 0, 0);
    copy.dataset.renderer = canvas.dataset.renderer || 'overhead';
    techniquePreviewCache.set(key, copy);
  }

  function buildTechniques() {
    const el = modal(
      'techniqueDialog',
      'Technique Catalogue',
      `
      <section id="techniqueBrowse">
        <p class="technique-intro">Learn the moves your coach calls out. Tap any technique for a step-by-step visual guide.</p>
        <div class="technique-controls">
          <label class="technique-search-wrap"><span class="technique-search-icon" aria-hidden="true"></span>
            <input class="history-search" type="search" id="techniqueSearch" aria-label="Search techniques" placeholder="Search moves or numbers…"></label>
          <div class="technique-filters" role="group" aria-label="Filter by technique">
            ${['All', ...techniqueGroups].map((group) => `<button type="button" data-technique-group="${safe(group)}" aria-pressed="${group === 'All'}">${safe(group)}</button>`).join('')}
          </div>
          <div class="technique-results"><span id="techniqueCount" role="status"></span><span>Tap to learn</span></div>
        </div>
        <div class="technique-grid" id="techniqueGrid"></div>
        <p id="techniqueEmpty" class="technique-empty" hidden>No matching moves. Try another search or category.</p>
      </section>
      <section id="techniqueDetail" class="technique-detail" hidden>
        <div class="technique-detail-heading">
          <div class="technique-detail-title">
            <span id="techniqueCategory"></span>
            <div class="technique-title-line"><h3 id="techniqueTitle" tabindex="-1"></h3><span class="technique-call" id="techniqueCall"></span></div>
            <p id="techniqueSummary"></p>
          </div>
          <div class="technique-stance" role="group" aria-label="Demonstration stance">
            <button type="button" data-technique-stance="orthodox">Orthodox</button>
            <button type="button" data-technique-stance="southpaw">Southpaw</button>
          </div>
        </div>
        <div class="technique-target-controls">
          <span class="technique-control-label">Target</span>
          <div class="technique-target-options" role="group" aria-label="Training target">
            <button type="button" data-technique-target="none" aria-pressed="true">None</button>
            <button type="button" data-technique-target="hanging" aria-pressed="false" aria-label="Hanging bag">Hanging bag</button>
            <button type="button" data-technique-target="floor" aria-pressed="false" aria-label="Century XXL Pro floor bag" title="Century XXL Pro-style freestanding bag">XXL floor bag</button>
            <button type="button" data-technique-target="bob" aria-pressed="false" aria-label="BOB dummy">BOB dummy</button>
          </div>
        </div>
        <div class="technique-lesson-layout">
          <div class="technique-demo-column">
            <h4>Demonstration</h4>
            <div class="technique-player">
              <div class="technique-stage">
                <span class="technique-view" id="techniqueView"></span>
                <button type="button" id="techniqueGripToggle" aria-pressed="false" hidden>${uiIcon('glove')}<span>Glove close-up</span></button>
                <div class="technique-visual-frame">
                  <canvas id="techniqueCanvas" width="800" height="640" role="img"></canvas>
                  <div id="techniqueSprite" class="technique-sprite" role="img" hidden><img id="techniqueSpriteImage" alt="" draggable="false" hidden><span id="techniqueSpriteStatus" class="technique-sprite-status" role="status">Loading movement…</span></div>
                  <div id="techniqueTargetLayer" class="technique-target-layer" hidden aria-hidden="true"><img id="techniqueTargetImage" alt="" draggable="false"><span class="technique-target-footprint"></span></div>
                </div>
              </div>
              <div class="technique-player-bar">
                <button type="button" id="techniquePlay" class="feature-primary">${uiIcon('play')}<span>Play demo</span></button>
                <div class="technique-transport">
                  <span id="techniqueStageLabel">Step 1 of 3</span>
                  <div class="technique-seek" role="group" aria-label="Jump to demonstration step">
                    ${['Set up', 'Movement', 'Recover'].map((name, index) => `<button type="button" data-technique-seek="${index}" aria-label="Jump to ${name}" title="${name}"><span>${index + 1}</span></button>`).join('')}
                  </div>
                </div>
              </div>
              <div class="technique-legend" id="techniqueLegend"><span><i></i><span id="techniqueLeadLegend">Left lead</span></span><span><i></i><span id="techniqueRearLegend">Right rear</span></span><span><i></i> Movement</span></div>
              <div class="technique-grip-caption" id="techniqueGripCaption" hidden></div>
              <p class="technique-target-note" id="techniqueTargetNote" hidden></p>
            </div>
          </div>
          <div class="technique-instructions">
            <h4>How to do it</h4>
            <div class="technique-steps" id="techniqueSteps"></div>
            <div class="technique-grip-info" id="techniqueGripInfo" hidden>
              <strong>Hand position</strong>
              <h5 id="techniqueGripTitle"></h5>
              <p id="techniqueGripDetail"></p>
              <p id="techniqueGripNote" class="technique-grip-note" hidden></p>
            </div>
            <div class="technique-tip"><strong>Remember</strong><p id="techniqueTip"></p></div>
            <div class="technique-mistake"><strong>Common mistake</strong><p id="techniqueMistake"></p></div>
          </div>
        </div>
        <p class="technique-disclaimer">Illustrated movement guide. Practice slowly, use space around you, and ask a qualified coach to check your form.</p>
      </section>`,
      'technique-catalogue',
    );
    el.setAttribute('aria-label', 'Technique Catalogue');
    const find = (s) => el.querySelector(s),
      grid = find('#techniqueGrid'),
      search = find('#techniqueSearch'),
      browse = find('#techniqueBrowse'),
      detail = find('#techniqueDetail'),
      canvas = find('#techniqueCanvas'),
      sprite = find('#techniqueSprite'),
      spriteImage = find('#techniqueSpriteImage'),
      spriteStatus = find('#techniqueSpriteStatus'),
      targetLayer = find('#techniqueTargetLayer'),
      targetImage = find('#techniqueTargetImage'),
      targetNote = find('#techniqueTargetNote'),
      steps = find('#techniqueSteps'),
      play = find('#techniquePlay'),
      gripToggle = find('#techniqueGripToggle'),
      headerAction = find('[data-feature-close]'),
      shell = find('.feature-shell');
    let category = 'All',
      stance = 'orthodox',
      selected = null,
      demoTimer = 0,
      demoFrame = 0,
      demoMode = null,
      spriteRequest = null,
      spriteFailedMove = null,
      demoToken = 0,
      playing = false,
      progress = 0,
      closeup = false,
      activeStep = 0,
      browseScroll = 0,
      lastCard = null,
      target = 'none';
    const targetLabels = {
      none: 'None',
      hanging: 'Hanging bag',
      floor: 'Century XXL Pro floor bag',
      bob: 'BOB dummy',
    };
    try {
      const savedTarget = localStorage.getItem('cornerwork-technique-target');
      if (Object.hasOwn(targetLabels, savedTarget)) target = savedTarget;
    } catch {}
    function setPlayLabel(value) {
      // Preserve the clicked element during event bubbling so Settings still
      // recognizes that the click came from inside the lesson dialog.
      play.querySelector('span').textContent = value;
      play
        .querySelector('use')
        .setAttribute(
          'href',
          'assets/icons/ui-icons.svg#icon-' + (value === 'Stop demo' ? 'pause' : 'play'),
        );
    }
    const stop = () => {
      clearTimeout(demoTimer);
      cancelAnimationFrame(demoFrame);
      demoTimer = 0;
      demoFrame = 0;
      demoMode = null;
      demoToken++;
      playing = false;
      setPlayLabel('Play demo');
      play.setAttribute('aria-pressed', 'false');
    };
    function updateHeader() {
      const back = !!selected;
      el.classList.toggle('is-lesson', back);
      headerAction.classList.toggle('technique-return', back);
      headerAction.textContent = back ? '‹ Back' : '';
      headerAction.setAttribute('aria-label', back ? 'Back to catalogue' : 'Close');
      headerAction.title = back ? 'Back to catalogue' : 'Close catalogue';
    }
    function renderList() {
      const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      const matches = techniques.filter(
        (t) =>
          (category === 'All' || t.group === category) &&
          words.every((q) =>
            [t.title, t.call, t.group, t.summary, ...t.steps].join(' ').toLowerCase().includes(q),
          ),
      );
      grid.innerHTML = matches
        .map(
          (t) => `<button type="button" class="technique-card" data-technique="${t.id}">
        <div class="technique-card-visual"><canvas width="640" height="512" aria-hidden="true"></canvas><span class="technique-call">${safe(t.call)}</span></div>
        <div class="technique-card-info"><span class="technique-card-group">${safe(t.group)}</span><strong>${safe(t.title)}</strong><span>${safe(t.summary)}</span><span class="technique-card-link">View technique <b aria-hidden="true">›</b></span></div></button>`,
        )
        .join('');
      grid.querySelectorAll('[data-technique]').forEach((card, index) => {
        drawTechniquePreview(card.querySelector('canvas'), matches[index].pose, stance);
        card.onclick = () => {
          lastCard = card.dataset.technique;
          showDetail(matches[index]);
        };
      });
      find('#techniqueCount').textContent =
        matches.length + (matches.length === 1 ? ' technique' : ' techniques');
      find('#techniqueEmpty').hidden = !!matches.length;
      el.querySelectorAll('[data-technique-group]').forEach((btn) =>
        btn.setAttribute('aria-pressed', String(btn.dataset.techniqueGroup === category)),
      );
    }
    const getView = (technique) =>
      technique.group === 'Footwork'
        ? 'Overhead view'
        : /hook|elbow|slip|roll/.test(technique.pose)
          ? 'Front three-quarter view'
          : 'Lead-side view';
    // Retain the proven live 3D renderer on desktop. Touch phones use a
    // decoded DOM image, whose transform is handled by the browser compositor.
    const prefersSprite = () => matchMedia('(pointer: coarse), (max-width: 740px)').matches;
    function showCanvas() {
      sprite.hidden = true;
      canvas.hidden = false;
    }
    function loadSprite(move) {
      if (spriteRequest?.move === move) return spriteRequest.ready;
      if (spriteRequest) spriteRequest.finish(false);
      let resolve, timer;
      const ready = new Promise((done) => {
        resolve = done;
      });
      const request = {
        move,
        ready,
        finish(ok) {
          clearTimeout(timer);
          if (!ok && spriteRequest === request) spriteRequest = null;
          resolve(ok);
        },
      };
      spriteRequest = request;
      const loaded = () =>
        request.finish(
          spriteRequest === request &&
            spriteImage.naturalWidth === 1600 &&
            spriteImage.naturalHeight === 1280,
        );
      spriteImage.onload = loaded;
      spriteImage.onerror = () => request.finish(false);
      timer = setTimeout(() => request.finish(false), 5000);
      spriteImage.src = demoImageUrl(move);
      if (spriteImage.complete) loaded();
      return ready;
    }
    function drawSprite(value) {
      if (
        !selected ||
        spriteRequest?.move !== selected.pose ||
        !spriteImage.complete ||
        spriteImage.naturalWidth !== 1600 ||
        spriteImage.naturalHeight !== 1280
      )
        return false;
      const frame = Math.max(0, Math.min(demoFrameCount - 1, Math.round(value * 10)));
      const col = frame % demoColumns,
        row = Math.floor(frame / demoColumns);
      spriteImage.style.transform = 'translate(' + -col * 20 + '%, ' + -row * 20 + '%)';
      sprite.classList.toggle('is-mirrored', stance === 'southpaw');
      sprite.dataset.frame = String(frame);
      sprite.dataset.renderer = 'native-image';
      sprite.setAttribute('aria-busy', 'false');
      spriteImage.hidden = false;
      spriteStatus.hidden = true;
      sprite.hidden = false;
      canvas.hidden = true;
      return true;
    }
    function drawSelected() {
      if (!selected) return;
      if (closeup) {
        showCanvas();
        drawGripCloseup(canvas, selected.pose, stance);
        return;
      }
      if (
        demoMode === 'sprite' ||
        (!demoMode && prefersSprite() && spriteFailedMove !== selected.pose)
      ) {
        if (drawSprite(progress)) return;
        // Do not render even one live canvas pose on phones while the image
        // is loading. Show a visible loading state and preserve the chosen step.
        const technique = selected;
        spriteImage.hidden = true;
        spriteStatus.hidden = false;
        sprite.setAttribute('aria-busy', 'true');
        sprite.hidden = false;
        canvas.hidden = true;
        loadSprite(technique.pose).then((ready) => {
          if (selected !== technique || closeup || !el.open) return;
          if (!ready) spriteFailedMove = technique.pose;
          if (!playing) drawSelected();
        });
        return;
      }
      showCanvas();
      drawTechnique(canvas, selected.pose, stance, progress);
    }
    function updateTarget() {
      el.querySelectorAll('[data-technique-target]').forEach((button) =>
        button.setAttribute('aria-pressed', String(button.dataset.techniqueTarget === target)),
      );
      targetLayer.hidden = !selected || closeup || target === 'none';
      targetNote.hidden = true;
      if (targetLayer.hidden) return;
      const move = selected.pose;
      const overhead = ['step-in', 'step-out', 'pivot'].includes(move);
      const front = /hook|elbow|slip|roll/.test(move);
      // Keep the equipment independent of the existing live/atlas boxer. Coordinates
      // use the artwork's 320x256 stage and its y=233 floor reference. Straight
      // and body punches share a single target surface in world/screen space.
      const near = /uppercut|knee/.test(move);
      const side = /rear|cross/.test(move) ? 'R' : 'L';
      const hit = /uppercut|knee|kick/.test(move)
        ? window.CornerworkTechniqueAthlete.points(move, 1)[
            (/kick/.test(move) ? 'ankle' : /knee/.test(move) ? 'knee' : 'hand') + side
          ]
        : null;
      const contact = hit ? 320 - hit[0] : 73;
      targetLayer.dataset.target = target;
      targetLayer.dataset.view = overhead ? 'overhead' : front ? 'front' : 'side';
      targetLayer.classList.toggle('is-mirrored', stance === 'southpaw' && !overhead);
      targetLayer.classList.toggle('is-translucent', front || near);
      targetLayer.style.setProperty(
        '--target-left',
        ((front ? 115 : contact - 72) / 320) * 100 + '%',
      );
      if (!overhead) {
        const art = target === 'bob' && front ? 'bob-front' : target;
        const asset = 'assets/technique-targets/' + art + '-v1.webp';
        if (targetImage.getAttribute('src') !== asset) targetImage.src = asset;
      }
      if (front || near || overhead) {
        targetNote.textContent = overhead
          ? 'Target footprint · overhead reference'
          : 'Translucent target keeps your hands and movement visible.';
        targetNote.hidden = false;
      }
    }
    function updateSeek() {
      el.querySelectorAll('[data-technique-seek]').forEach((button) => {
        const index = Number(button.dataset.techniqueSeek);
        if (!closeup && index === activeStep) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
        button.classList.toggle('is-complete', !closeup && index < activeStep);
      });
    }
    function labelVisual() {
      const grip = techniqueGrip(selected.pose);
      const label =
        closeup && grip
          ? selected.title + ', ' + stance + ' hand position: ' + grip.title + '. ' + grip.detail
          : selected.title + ', ' + stance + ': ' + selected.steps[activeStep];
      const targetContext =
        !closeup && target !== 'none' ? ' Training target: ' + targetLabels[target] + '.' : '';
      canvas.setAttribute('aria-label', label + targetContext);
      sprite.setAttribute('aria-label', label + targetContext);
    }
    function updateView() {
      if (!selected) return;
      const grip = techniqueGrip(selected.pose);
      const label =
        closeup && grip
          ? grip.type === 'straight'
            ? 'Top view · palm down'
            : 'Boxer’s view'
          : getView(selected) +
            (/jab|cross|hook/.test(selected.pose)
              ? selected.pose.startsWith('body-')
                ? ' · Body level'
                : ' · Head level'
              : '');
      find('#techniqueView').textContent = label;
      find('.technique-stage').classList.toggle('is-grip-closeup', closeup);
      find('#techniqueLegend').hidden = closeup;
      find('#techniqueGripCaption').hidden = !closeup;
      find('#techniqueGripCaption').textContent = grip?.title || '';
      find('#techniqueStageLabel').textContent = closeup
        ? 'Grip reference'
        : 'Step ' + (activeStep + 1) + ' of 3';
      gripToggle.hidden = !grip;
      gripToggle.setAttribute('aria-pressed', String(closeup));
      gripToggle.querySelector('span').textContent = closeup ? 'Full move' : 'Glove close-up';
      updateTarget();
      updateSeek();
      labelVisual();
      drawSelected();
    }
    function setCloseup(value) {
      closeup = !!(value && selected && techniqueGrip(selected.pose));
      updateView();
    }
    function setProgress(value) {
      if (!selected) return;
      progress = value;
      // Commit the visual before advancing the accompanying instruction.
      drawSelected();
      const step = Math.min(2, Math.round(progress));
      if (step !== activeStep || !steps.querySelector('[aria-current="step"]')) {
        activeStep = step;
        steps.querySelectorAll('button').forEach((button, index) => {
          if (index === step) button.setAttribute('aria-current', 'step');
          else button.removeAttribute('aria-current');
        });
        find('#techniqueStageLabel').textContent = 'Step ' + (step + 1) + ' of 3';
        updateSeek();
        if (!closeup) labelVisual();
      }
    }
    function updateStance() {
      el.querySelectorAll('[data-technique-stance]').forEach((btn) =>
        btn.setAttribute('aria-pressed', String(btn.dataset.techniqueStance === stance)),
      );
      find('#techniqueLeadLegend').textContent = stance === 'southpaw' ? 'Right lead' : 'Left lead';
      find('#techniqueRearLegend').textContent = stance === 'southpaw' ? 'Left rear' : 'Right rear';
      updateView();
    }
    function showDetail(technique) {
      stop();
      selected = technique;
      updateHeader();
      closeup = false;
      spriteFailedMove = null;
      browseScroll = shell.scrollTop;
      browse.hidden = true;
      detail.hidden = false;
      find('#techniqueCategory').textContent = technique.group;
      find('#techniqueTitle').textContent = technique.title;
      find('#techniqueSummary').textContent = technique.summary;
      find('#techniqueCall').textContent = 'Call: ' + technique.call;
      find('#techniqueTip').textContent = technique.tip;
      find('#techniqueMistake').textContent = technique.mistake;
      const grip = techniqueGrip(technique.pose);
      find('#techniqueGripInfo').hidden = !grip;
      find('#techniqueGripTitle').textContent = grip?.title || '';
      find('#techniqueGripDetail').textContent = grip?.detail || '';
      find('#techniqueGripNote').textContent = grip?.note || '';
      find('#techniqueGripNote').hidden = !grip?.note;
      steps.innerHTML = technique.steps
        .map(
          (step, index) =>
            `<button type="button" data-technique-step="${index}"><span class="technique-step-number">${index + 1}</span><span><strong>${['Set up', 'Movement', 'Recover'][index]}</strong>${safe(step)}</span></button>`,
        )
        .join('');
      steps.querySelectorAll('button').forEach(
        (btn) =>
          (btn.onclick = () => {
            stop();
            if (closeup) setCloseup(false);
            setProgress(+btn.dataset.techniqueStep);
          }),
      );
      activeStep = -1;
      setProgress(0);
      updateStance();
      shell.scrollTop = 0;
      find('#techniqueTitle').focus({ preventScroll: true });
    }
    function backToCatalogue() {
      stop();
      selected = null;
      updateHeader();
      detail.hidden = true;
      browse.hidden = false;
      renderList();
      shell.scrollTop = browseScroll;
      grid.querySelector('[data-technique="' + lastCard + '"]')?.focus({ preventScroll: true });
    }
    headerAction.onclick = () => (selected ? backToCatalogue() : el.close());
    el.onclick = (event) => {
      if (event.target === el) {
        if (selected) backToCatalogue();
        else el.close();
      }
    };
    el.addEventListener('cancel', (event) => {
      if (selected) {
        event.preventDefault();
        backToCatalogue();
      }
    });
    search.oninput = renderList;
    el.querySelectorAll('[data-technique-group]').forEach(
      (btn) =>
        (btn.onclick = () => {
          category = btn.dataset.techniqueGroup;
          renderList();
        }),
    );
    el.querySelectorAll('[data-technique-stance]').forEach(
      (btn) =>
        (btn.onclick = () => {
          stance = btn.dataset.techniqueStance;
          updateStance();
        }),
    );
    el.querySelectorAll('[data-technique-target]').forEach((button) => {
      button.onclick = () => {
        target = button.dataset.techniqueTarget;
        try {
          localStorage.setItem('cornerwork-technique-target', target);
        } catch {}
        if (closeup && target !== 'none') setCloseup(false);
        else {
          updateTarget();
          if (selected) labelVisual();
        }
      };
    });
    el.querySelectorAll('[data-technique-seek]').forEach((button) => {
      button.onclick = () => {
        stop();
        if (closeup) setCloseup(false);
        setProgress(Number(button.dataset.techniqueSeek));
      };
    });
    gripToggle.onclick = () => {
      stop();
      setCloseup(!closeup);
    };
    function activeDemo(token) {
      return playing && token === demoToken && el.open && !detail.hidden;
    }
    function startSpriteDemo(token) {
      if (!activeDemo(token)) return;
      demoMode = 'sprite';
      setPlayLabel('Stop demo');
      let index = 0;
      const tick = () => {
        if (!activeDemo(token)) return;
        setProgress(index / 10);
        const delay = index === 0 ? 800 : index === 10 ? 1000 : index === 20 ? 700 : 100;
        if (index++ === 20) {
          demoTimer = setTimeout(stop, delay);
          return;
        }
        demoTimer = setTimeout(tick, delay);
      };
      tick();
    }
    function startLiveDemo(token) {
      if (!activeDemo(token)) return;
      demoMode = 'live';
      setPlayLabel('Stop demo');
      setProgress(0);
      // Restore the previous desktop path: generate the actual interpolated
      // athlete pose on requestAnimationFrame, rather than painting sprites.
      const startTime = performance.now();
      const animate = (now) => {
        if (!activeDemo(token)) return;
        const elapsed = now - startTime;
        const value =
          elapsed < 800
            ? 0
            : elapsed < 1800
              ? (elapsed - 800) / 1000
              : elapsed < 2800
                ? 1
                : elapsed < 3800
                  ? 1 + (elapsed - 2800) / 1000
                  : 2;
        // Skip repeated held poses and cap costly live redraws at ~16fps.
        if (Math.abs(value - progress) >= 0.0625 || (Number.isInteger(value) && value !== progress))
          setProgress(value);
        if (elapsed < 4500) demoFrame = requestAnimationFrame(animate);
        else stop();
      };
      demoFrame = requestAnimationFrame(animate);
    }
    // Explicit Play works with reduced motion enabled; there is no autoplay.
    play.onclick = () => {
      if (playing) {
        stop();
        return;
      }
      if (!selected) return;
      playing = true;
      const token = ++demoToken;
      if (closeup) setCloseup(false);
      play.setAttribute('aria-pressed', 'true');
      if (!prefersSprite()) {
        startLiveDemo(token);
        return;
      }
      setPlayLabel('Loading demo…');
      // Only start the clock when the image actually loads. A failed fetch
      // falls back to the same live path as desktop; no invisible timed demo.
      const sheetMove = selected.pose;
      loadSprite(sheetMove).then((ready) => {
        if (!activeDemo(token) || selected.pose !== sheetMove) return;
        if (ready) startSpriteDemo(token);
        else {
          spriteFailedMove = sheetMove;
          startLiveDemo(token);
        }
      });
    };
    el.addEventListener('close', stop);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
    });
    el.openCatalogue = () => {
      stop();
      selected = null;
      updateHeader();
      stance = api.settings.stance === 'southpaw' ? 'southpaw' : 'orthodox';
      detail.hidden = true;
      browse.hidden = false;
      renderList();
      open(el);
      shell.scrollTop = 0;
    };
    return el;
  }
  function buildComboCreator() {
    const moves = [
      ['1', 1, 'punch'],
      ['2', 2, 'punch'],
      ['3', 3, 'punch'],
      ['4', 4, 'punch'],
      ['5', 5, 'punch'],
      ['6', 6, 'punch'],
      ['Body 1', 'body 1', 'body'],
      ['Body 2', 'body 2', 'body'],
      ['Body 3', 'body 3', 'body'],
      ['Body 4', 'body 4', 'body'],
      ['Slip', 'slip', 'defense'],
      ['Roll', 'roll', 'defense'],
      ['Pull', 'pull', 'defense'],
      ['Step in', 'step in', 'footwork'],
      ['Step out', 'step out', 'footwork'],
      ['Pivot', 'pivot', 'footwork'],
      ['Lead kick', 'lead kick', 'kick'],
      ['Rear kick', 'rear kick', 'kick'],
      ['Lead knee', 'lead knee', 'knee'],
      ['Rear knee', 'rear knee', 'knee'],
      ['Lead elbow', 'lead elbow', 'knee'],
      ['Rear elbow', 'rear elbow', 'knee'],
    ];
    let sequence = [],
      editingId = null;
    const el = modal(
      'comboCreatorDialog',
      'Custom Combo Creator',
      '<p class="feature-note" id="comboCreatorNote">Tap movements in the order they should be performed. Cornerwork will add the finished combo to the randomized pool.</p><div class="combo-builder"><div class="feature-form"><label>Combo name<input id="customComboName" maxlength="60" placeholder="My counter combo"></label><label>Skill level<select id="customComboLevel"><option value="1">Basic</option><option value="2">Intermediate</option><option value="3">Advanced</option></select></label></div><div class="move-palette">' +
        moves.map((m, i) => '<button data-move="' + i + '">' + m[0] + '</button>').join('') +
        '</div><div class="combo-sequence" id="comboSequence"><span class="feature-note">Choose the first movement</span></div><div class="builder-warning" id="builderWarning"></div><div class="feature-actions"><button class="feature-danger hidden-feature" id="deleteCustomCombo">Delete combo</button><button class="feature-secondary" id="undoMove">Undo</button><button class="feature-secondary" id="clearMoves">Clear</button><button class="feature-primary" id="saveCustomCombo">Add combo</button></div></div>',
    );
    const render = () => {
      el.querySelector('#comboSequence').innerHTML = sequence.length
        ? sequence.map((x) => '<span class="combo-token">' + moves[x][0] + '</span>').join('')
        : '<span class="feature-note">Choose the first movement</span>';
      const last = sequence.slice(-3).map((x) => moves[x][1]),
        warning =
          sequence.length > 10
            ? 'Long combos are difficult to perform cleanly.'
            : last.length === 3 && last.every((x) => x === last[0])
              ? 'Three identical movements in a row may be impractical.'
              : '';
      el.querySelector('#builderWarning').textContent = warning;
    };
    el.openFor = (combo) => {
      editingId = combo?.id || null;
      sequence = combo
        ? combo.m
            .map((value) => moves.findIndex((move) => String(move[1]) === String(value)))
            .filter((index) => index >= 0)
        : [];
      el.querySelector('.feature-head h2').textContent = editingId
        ? 'Edit Custom Combo'
        : 'Create Custom Combo';
      el.querySelector('#comboCreatorNote').textContent = editingId
        ? 'Adjust the name, skill level, or movement sequence for this custom combo.'
        : 'Tap movements in the order they should be performed. Cornerwork will add the finished combo to the randomized pool.';
      el.querySelector('#customComboName').value = combo?.n || '';
      el.querySelector('#customComboLevel').value = String(combo?.level || 1);
      el.querySelector('#saveCustomCombo').textContent = editingId ? 'Save changes' : 'Add combo';
      el.querySelector('#deleteCustomCombo').classList.toggle('hidden-feature', !editingId);
      render();
      open(el);
    };
    el.querySelectorAll('[data-move]').forEach(
      (b) =>
        (b.onclick = () => {
          if (sequence.length < 12) {
            sequence.push(+b.dataset.move);
            render();
          }
        }),
    );
    el.querySelector('#undoMove').onclick = () => {
      sequence.pop();
      render();
    };
    el.querySelector('#clearMoves').onclick = () => {
      sequence = [];
      render();
    };
    el.querySelector('#saveCustomCombo').onclick = () => {
      if (!sequence.length) {
        el.querySelector('#builderWarning').textContent = 'Add at least one movement.';
        return;
      }
      const selected = sequence.map((i) => moves[i]),
        combo = {
          n: el.querySelector('#customComboName').value || selected.map((x) => x[0]).join(' '),
          m: selected.map((x) => x[1]),
          types: [
            ...new Set(selected.flatMap((x) => (x[2] === 'body' ? ['punch', 'body'] : [x[2]]))),
          ],
          level: +el.querySelector('#customComboLevel').value,
        };
      editingId ? api.updateCustomCombo(editingId, combo) : api.addCustomCombo(combo);
    };
    el.querySelector('#deleteCustomCombo').onclick = () => {
      if (editingId && confirm('Delete this custom combo?')) api.removeCustomCombo(editingId);
    };
    return el;
  }
  function recordedTime(entry) {
    return Number(entry.duration ?? entry.plannedDuration) || 0;
  }
  function historyStats(history) {
    const total = history.reduce((n, x) => n + recordedTime(x), 0),
      rounds = history.reduce((n, x) => n + (Number(x.rounds) || 0), 0),
      moves = history.reduce((n, x) => n + (Number(x.moves) || 0), 0),
      // Calendar dates here must match the local dates displayed in the history list.
      days = new Set(history.filter(recordedTime).map((x) => new Date(x.date).toDateString()));
    const cursor = new Date();
    let streak = 0;
    if (!days.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);
    while (days.has(cursor.toDateString())) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return { total, rounds, moves, streak };
  }
  // Use local calendar days so late-night workouts and DST stay on the right day.
  function weeklyActivity(history, selectedDay) {
    const today = new Date();
    const days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() - 6 + i);
      return { date, seconds: 0, work: 0, count: 0, legacy: false };
    });
    const byDay = new Map(days.map((day) => [day.date.toDateString(), day]));
    for (const entry of history) {
      const day = byDay.get(new Date(entry.date).toDateString());
      if (!day || !recordedTime(entry)) continue;
      day.seconds += recordedTime(entry);
      if (Number.isFinite(entry.workSeconds)) day.work += entry.workSeconds;
      else day.legacy = true;
      day.count++;
    }
    const total = days.reduce((sum, day) => sum + day.seconds, 0);
    const peak = Math.max(1, ...days.map((day) => day.seconds));
    const activeDays = days.filter((day) => day.count).length;
    const work = days.reduce((sum, day) => sum + day.work, 0);
    const legacy = days.some((day) => day.legacy);
    return `<section class="activity-week" aria-label="Training time over the last seven days">
      <div class="week-heading">Last 7 days <strong>${fmt(total)} total</strong></div>
      <div class="week-detail">${activeDays} of 7 days trained · ${legacy ? 'Tracked work' : 'Round time'} ${fmt(work)}</div>
      ${legacy ? '<small class="week-legacy">Older workouts include total time only.</small>' : ''}
      <div class="week-bars">${days
        .map(({ date, seconds, count }, i) => {
          const detail =
            date.toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            }) +
            ' · ' +
            fmt(seconds) +
            ' · ' +
            count +
            (count === 1 ? ' workout' : ' workouts');
          const key = date.toDateString();
          return `<button type="button" class="week-day" data-day="${key}" ${count ? '' : 'disabled'}
          aria-pressed="${key === selectedDay}" aria-label="${safe(detail)}" title="${safe(detail)}">
          <span class="week-track"><i style="height:${count ? Math.max(6, (seconds / peak) * 100) : 0}%"></i></span>
          <span>${i === 6 ? 'Today' : date.toLocaleDateString(undefined, { weekday: 'short' })}</span>
        </button>`;
        })
        .join('')}</div>
    </section>`;
  }
  // Keep one reusable setup on this device instead of adding a full combo
  // library and round plan to each record in the synced history document.
  const replayKey = 'cornerwork-last-complete';
  function saveReplay(entry, program) {
    if (entry.partial) return;
    try {
      if (!api.settings.historyRepeat) {
        localStorage.removeItem(replayKey);
        return;
      }
      write(replayKey, {
        id: entry.id,
        name:
          entry.workoutName ||
          (entry.mode === 'shadow'
            ? 'Shadowboxing'
            : entry.mode === 'bag'
              ? 'Bag workout'
              : 'Workout'),
        config: api.trainingConfig(),
        mode: read('cornerwork-setup-mode', 'custom'),
        program: api.settings.endlessMode ? null : program,
        endless: api.settings.endlessMode,
        warmup: api.settings.endlessWarmup,
        difficulty: api.settings.endlessDifficulty,
      });
    } catch {
      // Low storage must not interrupt the completion recap.
    }
  }
  function buildHistory() {
    const el = modal(
      'historyDialog',
      'Workout History',
      '<div id="historyContent"></div><div class="feature-actions"><button class="feature-secondary" id="historyBackup">Backup data</button><button class="feature-secondary" id="clearHistory">Clear history</button></div>',
    );
    el.querySelector('#clearHistory').onclick = () => {
      if (
        confirm(
          "Clear your workout history? If you're signed in, it will also be cleared from your synced devices.",
        )
      ) {
        localStorage.removeItem(replayKey);
        api.clearWorkoutHistory();
        renderHistory(el);
      }
    };
    window.addEventListener('cornerwork-history-sync', () => renderHistory(el));
    renderHistory(el);
    return el;
  }
  function renderHistory(el = $('#historyDialog'), selectedDay = '') {
    if (!el) return;
    const history = api?.workoutHistory || read('cornerwork-history', []),
      s = historyStats(history),
      month = history.filter((x) => Date.now() - x.date < 2592000000).length;
    const replay = read(replayKey, null);
    const repeatable =
      api.settings.historyRepeat &&
      replay?.config?.workout &&
      ['ready', 'complete'].includes(api.phase) &&
      !selectedDay &&
      history.some((item) => item.id === replay.id && !item.partial);
    const entries = selectedDay
      ? history.filter((x) => new Date(x.date).toDateString() === selectedDay)
      : history.slice(0, 50);
    const summary = selectedDay
      ? `${selectedDay} · ${fmt(historyStats(entries).total)} <button class="all-days">Show all</button>`
      : `${month} workout${month === 1 ? '' : 's'} in the last 30 days · ${s.moves} move${s.moves === 1 ? '' : 's'} called overall`;
    el.querySelector('#clearHistory').hidden = !history.length || !!selectedDay;
    el.querySelector('#historyContent').innerHTML =
      '<div class="stats-grid"><div class="stat-card"><strong>' +
      history.length +
      '</strong><span>Workouts</span></div><div class="stat-card"><strong>' +
      s.rounds +
      '</strong><span>Rounds</span></div><div class="stat-card"><strong>' +
      fmt(s.total) +
      '</strong><span>Total time</span></div><div class="stat-card"><strong>' +
      s.streak +
      '</strong><span>Day streak</span></div></div>' +
      weeklyActivity(history, selectedDay) +
      (repeatable
        ? '<button type="button" id="repeatLast"><span><strong>Repeat last workout</strong><small>' +
          safe(replay.name) +
          ' · ' +
          (replay.endless
            ? safe(replay.difficulty)
            : safe(replay.config.workout.rounds) + ' × ' + fmt(replay.config.workout.roundTime)) +
          '</small></span>' +
          uiIcon('play') +
          '</button>'
        : '') +
      '<div class="feature-note history-summary" aria-live="polite">' +
      summary +
      '</div><div class="history-list">' +
      (entries.length
        ? entries
            .map(
              (x) =>
                '<div class="history-item"><div><strong>' +
                safe(
                  x.workoutName ||
                    (x.mode === 'bag'
                      ? 'Bag workout'
                      : x.mode === 'shadow'
                        ? 'Shadowboxing'
                        : 'Workout'),
                ) +
                (x.partial ? ' <em>Partial</em>' : '') +
                '</strong><span>' +
                new Date(x.date).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }) +
                ' · ' +
                safe(x.skill) +
                ' · ' +
                (x.partial
                  ? Number(x.rounds) + ' of ' + Number(x.plannedRounds)
                  : Number(x.rounds)) +
                (x.mode === 'Endless'
                  ? x.rounds === 1
                    ? ' level · '
                    : ' levels · '
                  : (x.plannedRounds ?? x.rounds) === 1
                    ? ' round · '
                    : ' rounds · ') +
                (Number.isFinite(x.workSeconds) ? fmt(x.workSeconds) + ' work · ' : '') +
                fmt(recordedTime(x)) +
                ' total' +
                '</span></div><b>' +
                (x.mode === 'Endless' && Number.isFinite(Number(x.points))
                  ? Number(x.points) + ' point' + (Number(x.points) === 1 ? '' : 's')
                  : Number(x.combos) + (Number(x.combos) === 1 ? ' combo' : ' combos')) +
                '</b></div>',
            )
            .join('')
        : '<p class="feature-note">Your workouts will appear here.</p>') +
      '</div>';
    if (repeatable)
      el.querySelector('#repeatLast').onclick = () => {
        if (!['ready', 'complete'].includes(api.phase)) return;
        el.close();
        repeatFromHistory(replay);
      };
    el.querySelectorAll('.week-day:enabled, .all-days').forEach((button) => {
      button.onclick = () => {
        const day = button.dataset.day || '';
        renderHistory(el, day === selectedDay ? '' : day);
        el.querySelector(`[data-day="${day || selectedDay}"]`)?.focus({ preventScroll: true });
      };
    });
  }
  function setupEarlyFinish() {
    const dialog = modal(
      'finishDialog',
      'Finish early?',
      `
      <p id="finishDetail" class="feature-note"></p>
      <div class="feature-actions">
        <button class="feature-secondary" id="keepTraining">Stay paused</button>
        <button class="feature-primary" id="confirmFinish">Finish &amp; save</button>
      </div>`,
    );
    $('#finishEarly').onclick = () => {
      const { workSeconds, completedRounds, rounds, running } = api.workoutState;
      if (running || api.settings.endlessMode || $('#finishEarly').hidden) return;
      $('#finishDetail').textContent = workSeconds
        ? `Save ${fmt(workSeconds)} of round time and ${completedRounds} of ${rounds} full rounds to history? This session will be marked partial.`
        : 'No round time recorded yet. Ending now will leave history unchanged.';
      $('#confirmFinish').textContent = workSeconds ? 'Finish & save' : 'End workout';
      open(dialog);
    };
    $('#keepTraining').onclick = () => dialog.close();
    $('#confirmFinish').onclick = () => {
      dialog.close();
      api.finishWorkout();
    };
  }
  function buildCompletion() {
    setupEarlyFinish();
    return modal(
      'completionDialog',
      'Workout Complete',
      `<div class="completion-hero">
          <div class="finish-medal" aria-hidden="true">
            <div class="medal-face">
              <svg class="medal-ring" viewBox="0 0 72 72">
                <circle cx="36" cy="36" r="33" pathLength="1" />
              </svg>
              ${uiIcon('glove')}
            </div>
          </div>
          <div id="completionName"></div>
          <strong id="completionTime"></strong>
          <div id="completionStreak"></div>
          <div class="finish-rounds" aria-hidden="true"></div>
        </div>
        <div class="completion-stats" id="completionStats"></div>
        <div class="feature-actions">
          <button class="feature-primary" id="completionRepeat">${uiIcon('play')}Repeat workout</button>
          <button class="feature-secondary" id="completionHistory">History</button>
          <button class="feature-secondary" id="completionSave">Save setup</button>
        </div>`,
    );
  }
  // Backup, coaching, sharing, and saved workout tools.
  function buildBackup() {
    const el = modal(
      'backupDialog',
      'Backup and Restore',
      '<p class="feature-note">Export all local settings, workouts, Studio programs, custom combos, repeatable variations, and history. The file can restore Cornerwork in another browser.</p><div class="backup-grid"><button class="feature-primary" id="exportCornerwork">Export backup</button><label class="feature-secondary" style="text-align:center;cursor:pointer">Import backup<input id="importCornerwork" type="file" accept="application/json" hidden></label></div>',
    );
    el.querySelector('#exportCornerwork').onclick = () => {
      const blob = new Blob([JSON.stringify(api.exportData(), null, 2)], {
          type: 'application/json',
        }),
        url = URL.createObjectURL(blob),
        a = document.createElement('a');
      a.href = url;
      a.download = 'cornerwork-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    el.querySelector('#importCornerwork').onchange = async (e) => {
      try {
        api.importData(JSON.parse(await e.target.files[0].text()));
      } catch (err) {
        alert('That backup file could not be read.');
      }
    };
    return el;
  }
  function buildAbout() {
    return modal(
      'aboutDialog',
      'About Cornerwork',
      '<div class="info-copy"><p class="info-summary">Cornerwork is a free, customizable boxing timer and training coach built for workouts at home.</p><h3>Why I built it</h3><p>I wanted a training app that worked the way I wanted, but I could not find a free option with enough control. The free apps I tried often limited workouts, combinations, or customization, so I decided to build my own.</p><h3>What I want it to be</h3><p>My goal is to make boxing practice easier to start and more useful to repeat. You can build your own workout, start from a preset, or follow a focused program while adjusting the coaching, timing, combinations, and display to suit how you train.</p><p>Cornerwork is an independent project created by <strong>Aiirik</strong>. It will continue to improve as I use it, learn, and find better ways to train.</p></div>',
      'info-dialog',
    );
  }
  function buildPrivacy() {
    return modal(
      'privacyDialog',
      'Privacy Policy',
      '<div class="info-copy"><p class="info-summary"><strong>The short version:</strong> Most Cornerwork data stays in your browser. If you sign in with Google, your saved workouts, workout history, Studio programs, and program progress sync so they can appear on your other devices. Cornerwork does not sell your data or use advertising or analytics trackers.</p><h3>Data saved on this device</h3><p>Your settings, custom combinations, Studio programs, repeatable session variations, workout history, saved workouts, and program progress are stored in your browser. This information stays on that browser unless you sign in, export a backup, or share a workout.</p><p>Clearing Cornerwork\'s browser data can remove this local information. Data stored in another browser or device does not automatically appear unless it was synced through your account or restored from a backup.</p><h3>When you sign in with Google</h3><p>Google verifies your identity and Firebase keeps you signed in. Cornerwork uses your Google account identifier and email address to connect your account. Your saved workouts, workout history, custom combinations, current Custom setup, Studio programs, repeatable variations, and built-in program progress are stored in Firebase Cloud Firestore so they can sync between devices. Display, audio, accessibility, icon, and layout preferences remain local to each browser.</p><p>Cornerwork never receives your Google password. Google and Firebase may process normal technical information, such as your IP address and browser details, under their own privacy policies.</p><h3>Backups and shared workouts</h3><p>An exported backup is downloaded directly to your device. Cornerwork only reads a backup when you choose a file to import. Shared workouts place the workout setup inside the share link, so anyone who receives that link can view and import that workout.</p><h3>Removing your data</h3><p>You can remove local information by clearing the site data for Cornerwork in your browser. If you are signed in, clear workout history and delete synced saved workouts and Studio programs inside Cornerwork before signing out. Clearing only the browser data does not remove information already synced to Firebase.</p><p class="info-updated">Last updated September 16, 2026.</p></div>',
      'info-dialog',
    );
  }
  function buildCoaching() {
    const el = modal(
      'coachingDialog',
      'Coaching',
      '<p class="feature-note">Spoken reminders fit into the gaps between combos without replacing the displayed combo. Reminder and recovery settings are saved with your workout.</p><div class="coaching-dialog-options"><div class="enhanced-row"><label>Coach reminders</label><button class="enhanced-switch" data-coaching-setting="coachCues" aria-label="Toggle coach reminders"><i></i></button></div><div class="enhanced-row"><label>Cue frequency</label><select id="coachingCueFrequency" aria-label="Coach reminder frequency"><option value="3">Often</option><option value="5">Balanced</option><option value="8">Occasional</option></select></div><div class="enhanced-row"><label>Recovery instructions during rest</label><button class="enhanced-switch" data-coaching-setting="recoveryInstructions" aria-label="Toggle recovery instructions"><i></i></button></div><div class="enhanced-row"><label>Guided beginner</label><button class="enhanced-switch" data-coaching-setting="guidedBeginner" aria-label="Toggle guided beginner coaching"><i></i></button></div></div>',
    );
    const pacing = document.createElement('div');
    pacing.className = 'enhanced-row';
    pacing.innerHTML = `<label for="adaptivePace">Extra time for long combos
      <small>Allow half a second per move after the first two, up to two extra seconds.</small></label>
      <button id="adaptivePace" class="enhanced-switch" data-coaching-setting="adaptivePace" aria-label="Extra time for long combos"><i></i></button>`;
    const options = el.querySelector('.coaching-dialog-options');
    options.append(pacing);
    const advanced = document.createElement('section');
    advanced.className = 'advanced-coach';
    advanced.innerHTML = `
      <div class="enhanced-row">
        <label for="advancedCoach">Advanced coach options</label>
        <button class="enhanced-switch" id="advancedCoach" type="button"><i></i></button>
      </div>
      <div id="advancedCoachControls" hidden>
        <p class="feature-note">Applies on this device when Coach reminders are on.</p>
        <div class="coach-slider">
          <label for="coachLevel">Coaching level</label><output for="coachLevel"></output>
          <input type="range" min="0" max="2" step="1" id="coachLevel" />
          <div aria-hidden="true"><span>Beginner</span><span>Advanced</span></div>
        </div>
        <div class="coach-slider">
          <label for="coachTone">Aggressiveness</label><output for="coachTone"></output>
          <input type="range" min="0" max="2" step="1" id="coachTone" />
          <div aria-hidden="true"><span>Friendly</span><span>Hardline</span></div>
        </div>
        <button class="feature-secondary" id="previewCoach" type="button">${uiIcon('volume-high')} Preview coach</button>
      </div>`;
    options.append(advanced);
    const warning = modal(
      'coachLanguageWarning',
      'Hardline coaching',
      `<p class="feature-note">Recommended for ages 18+. This coach uses profanity and blunt commands during workouts.</p>
      <div class="feature-actions">
        <button type="button" class="feature-secondary" id="cancelHardline" autofocus>Go back</button>
        <button type="button" class="feature-primary" id="confirmHardline">Enable Hardline</button>
      </div>`,
    );
    warning.querySelector('h2').id = 'coachLanguageTitle';
    warning.setAttribute('aria-labelledby', 'coachLanguageTitle');
    let target = api.settings,
      onUpdate = () => write('cornerwork-settings', api.settings);
    const frequency = el.querySelector('#coachingCueFrequency');
    const advancedToggle = advanced.querySelector('#advancedCoach');
    advancedToggle.setAttribute('aria-controls', 'advancedCoachControls');
    const advancedControls = advanced.querySelector('#advancedCoachControls');
    const preview = advanced.querySelector('#previewCoach');
    const sliders = {
      coachLevel: ['Beginner', 'Intermediate', 'Advanced'],
      coachTone: ['Friendly', 'Firm', 'Hardline'],
    };
    let previewing = false;
    const stopPreview = () => {
      if (previewing) api.stopCoachingPreview();
      previewing = false;
      preview.innerHTML = uiIcon('volume-high') + ' Preview coach';
    };
    const syncAdvanced = () => {
      const enabled = api.settings.advancedCoach === true;
      advancedToggle.classList.toggle('on', enabled);
      advancedToggle.setAttribute('aria-pressed', String(enabled));
      advancedControls.hidden = !enabled;
      for (const [key, labels] of Object.entries(sliders)) {
        const input = advanced.querySelector('#' + key);
        input.value = String(
          Number.isInteger(api.settings[key]) && labels[api.settings[key]] ? api.settings[key] : 0,
        );
        input.setAttribute('aria-valuetext', labels[input.value]);
        advanced.querySelector('output[for="' + key + '"]').value = labels[input.value];
      }
      preview.disabled = api.phase !== 'ready' || !api.settings.voice || api.settings.volume <= 0;
    };
    const saveAdvanced = () => {
      write('cornerwork-settings', api.settings);
      syncAdvanced();
    };
    advancedToggle.onclick = () => {
      stopPreview();
      api.settings.advancedCoach = api.settings.advancedCoach !== true;
      saveAdvanced();
    };
    for (const [key, labels] of Object.entries(sliders)) {
      const input = advanced.querySelector('#' + key);
      input.oninput = () => {
        input.setAttribute('aria-valuetext', labels[input.value]);
        advanced.querySelector('output[for="' + key + '"]').value = labels[input.value];
      };
      input.onchange = () => {
        stopPreview();
        if (key === 'coachTone' && input.valueAsNumber === 2 && api.settings.coachTone !== 2) {
          syncAdvanced();
          warning.showModal();
          return;
        }
        api.settings[key] = input.valueAsNumber;
        saveAdvanced();
      };
    }
    warning.querySelector('#cancelHardline').onclick = () => warning.close();
    warning.querySelector('#confirmHardline').onclick = () => {
      api.settings.coachTone = 2;
      saveAdvanced();
      warning.close();
    };
    preview.onclick = () => {
      if (previewing) {
        stopPreview();
        return;
      }
      previewing = api.previewCoaching(() => {
        previewing = false;
        stopPreview();
      });
      if (previewing) preview.innerHTML = uiIcon('pause') + ' Stop preview';
    };
    el.addEventListener('close', stopPreview);
    const syncCoachingState = () => {
      const status = $('#coachingState');
      const enabled = !!api.settings.coachCues;
      status.textContent = enabled ? 'ON' : 'OFF';
      status.classList.toggle('on', enabled);
      status.title = enabled ? 'Coach reminders on' : 'Coach reminders off';
    };
    window.addEventListener('cornerwork-config-applied', syncCoachingState);
    el.refresh = () => {
      syncCoachingState();
      el.querySelectorAll('[data-coaching-setting]').forEach((button) => {
        const on = !!target[button.dataset.coachingSetting];
        button.classList.toggle('on', on);
        button.setAttribute('aria-pressed', String(on));
      });
      frequency.value = String(target.cueFrequency || 5);
      frequency._syncCustomSelect?.();
      syncAdvanced();
    };
    el.openFor = (settings = api.settings, update) => {
      target = settings;
      pacing.hidden = !!target.endlessMode;
      onUpdate =
        typeof update === 'function'
          ? update
          : () => {
              write('cornerwork-settings', api.settings);
              if (api.settings.endlessMode)
                window.dispatchEvent(new Event('cornerwork-endless-update'));
            };
      el.refresh();
      if (!el.open) open(el);
    };
    el.querySelectorAll('[data-coaching-setting]').forEach(
      (button) =>
        (button.onclick = () => {
          const key = button.dataset.coachingSetting;
          target[key] = !target[key];
          onUpdate(target);
          el.refresh();
        }),
    );
    frequency.onchange = () => {
      target.cueFrequency = +frequency.value;
      onUpdate(target);
    };
    el.refresh();
    return el;
  }
  function buildQr() {
    return modal(
      'qrDialog',
      'Share Workout',
      '<p class="feature-note">Scan this code on another device to open the shared workout.</p><div class="qr-wrap"><canvas id="qrCanvas"></canvas><div class="qr-fallback hidden-feature"><p></p><button type="button">Copy share link</button></div></div>',
    );
  }
  function waitForQrCode(timeout = 5000) {
    return new Promise((resolve, reject) => {
      const started = Date.now();
      const check = () => {
        if (window.QRCode?.toCanvas) {
          resolve(window.QRCode);
          return;
        }
        if (Date.now() - started >= timeout) {
          reject(new Error('QR code library unavailable'));
          return;
        }
        setTimeout(check, 100);
      };
      check();
    });
  }
  async function renderWorkoutQr(qr, url) {
    const canvas = qr.querySelector('#qrCanvas'),
      fallback = qr.querySelector('.qr-fallback'),
      fallbackText = fallback.querySelector('p'),
      copyButton = fallback.querySelector('button');
    canvas.classList.remove('hidden-feature');
    fallback.classList.add('hidden-feature');
    copyButton.onclick = async () => {
      try {
        await navigator.clipboard.writeText(url);
        const previous = copyButton.textContent;
        copyButton.textContent = 'Link copied';
        setTimeout(() => (copyButton.textContent = previous), 1400);
      } catch (e) {
        prompt('Copy this workout link', url);
      }
    };
    try {
      const library = await waitForQrCode();
      await new Promise((resolve, reject) => {
        library.toCanvas(
          canvas,
          url,
          {
            width: 260,
            margin: 2,
            errorCorrectionLevel: 'L',
            color: { dark: '#0b1017', light: '#ffffff' },
          },
          (error) => (error ? reject(error) : resolve()),
        );
      });
    } catch (error) {
      canvas.classList.add('hidden-feature');
      fallbackText.textContent =
        error?.message === 'QR code library unavailable'
          ? 'The QR generator could not load. You can still copy the share link.'
          : 'This workout contains too much detail for a QR code. You can still copy its share link.';
      fallback.classList.remove('hidden-feature');
    }
  }
  function enhanceSavedWorkouts(qr) {
    const list = $('#presetList'),
      modalEl = $('#loadPresetModal');
    if (!list || !modalEl) return;
    let favoriteOnly = false;
    const applyFilters = () => {
      const input = modalEl.querySelector('#presetSearch'),
        favourites = new Map(
          read('cornerwork-presets', []).map((preset) => [preset.id, Boolean(preset.favorite)]),
        ),
        query = input?.value.trim().toLowerCase() || '';
      let visible = 0;
      list.querySelectorAll('.preset-item').forEach((item) => {
        const id = item.querySelector('[data-load]')?.dataset.load,
          name = item.querySelector('.preset-name')?.textContent.toLowerCase() || '',
          show = (!query || name.includes(query)) && (!favoriteOnly || favourites.get(id));
        item.classList.toggle('hidden-feature', !show);
        if (show) visible += 1;
      });
      modalEl
        .querySelector('.preset-filter-empty')
        ?.classList.toggle('hidden-feature', visible > 0 || !list.querySelector('.preset-item'));
    };
    if (!modalEl.querySelector('#presetSearch')) {
      const controls = document.createElement('div'),
        input = document.createElement('input'),
        favoriteFilter = document.createElement('button'),
        empty = document.createElement('p');
      controls.className = 'preset-search-controls';
      input.id = 'presetSearch';
      input.className = 'history-search';
      input.placeholder = 'Search saved workouts';
      favoriteFilter.type = 'button';
      favoriteFilter.className = 'preset-filter-favourites';
      favoriteFilter.innerHTML = uiIcon('star');
      favoriteFilter.title = 'Show favourites only';
      favoriteFilter.setAttribute('aria-label', favoriteFilter.title);
      favoriteFilter.setAttribute('aria-pressed', 'false');
      empty.className = 'preset-filter-empty hidden-feature';
      empty.textContent = 'No matching saved workouts.';
      controls.append(input, favoriteFilter);
      modalEl.querySelector('.preset-list').before(controls, empty);
      input.oninput = applyFilters;
      favoriteFilter.onclick = () => {
        favoriteOnly = !favoriteOnly;
        favoriteFilter.classList.toggle('active', favoriteOnly);
        favoriteFilter.innerHTML = uiIcon(favoriteOnly ? 'star-filled' : 'star');
        favoriteFilter.title = favoriteOnly ? 'Show all workouts' : 'Show favourites only';
        favoriteFilter.setAttribute('aria-label', favoriteFilter.title);
        favoriteFilter.setAttribute('aria-pressed', String(favoriteOnly));
        applyFilters();
      };
    }
    const decorate = () => {
      const presets = read('cornerwork-presets', []);
      list.querySelectorAll('.preset-item').forEach((item) => {
        if (item.dataset.enhanced) return;
        const id = item.querySelector('[data-load]')?.dataset.load,
          p = presets.find((x) => x.id === id);
        if (!p) return;
        item.dataset.enhanced = '1';
        const actions = item.querySelector('.preset-actions'),
          star = document.createElement('button');
        star.className = 'preset-favorite';
        star.innerHTML = uiIcon(p.favorite ? 'star-filled' : 'star');
        star.title = p.favorite ? 'Remove from favourites' : 'Add to favourites';
        star.setAttribute('aria-label', star.title);
        star.onclick = () => {
          const favorite = !p.favorite;
          api.upsertPreset({ ...p, favorite });
          showUndoMessage(favorite ? 'Added to favourites' : 'Removed from favourites');
        };
        const duplicate = document.createElement('button');
        duplicate.className = 'preset-duplicate';
        duplicate.textContent = 'Duplicate';
        duplicate.setAttribute('aria-label', 'Duplicate ' + p.name);
        duplicate.onclick = () => {
          const copy = api.upsertPreset({
            ...p,
            id: Date.now().toString(36),
            name: (p.name + ' copy').slice(0, 36),
            favorite: false,
            config: JSON.parse(JSON.stringify(p.config)),
          });
          showUndoMessage('Saved “' + copy.name + '”');
        };
        const qrButton = document.createElement('button');
        qrButton.className = 'preset-qr';
        qrButton.textContent = 'QR';
        qrButton.setAttribute('aria-label', 'Show QR code for ' + p.name);
        qrButton.onclick = () => {
          const url =
            location.origin +
            location.pathname +
            '#workout=' +
            btoa(unescape(encodeURIComponent(JSON.stringify({ name: p.name, config: p.config }))))
              .replace(/\+/g, '-')
              .replace(/\//g, '_')
              .replace(/=+$/, '');
          open(qr);
          requestAnimationFrame(() => renderWorkoutQr(qr, url));
        };
        actions.prepend(star, duplicate, qrButton);
        if (p.note) {
          const note = document.createElement('span');
          note.className = 'preset-note';
          note.textContent = p.note;
          item.querySelector('.preset-name').after(note);
        }
      });
      applyFilters();
    };
    new MutationObserver(decorate).observe(list, { childList: true });
    decorate();
    list.addEventListener(
      'click',
      (e) => {
        const button = e.target.closest('[data-delete]');
        if (!button) return;
        const backup = presets.find((x) => x.id === button.dataset.delete);
        if (!backup) return;
        setTimeout(() => showUndo(backup), 100);
      },
      { capture: true },
    );
  }
  function showUndo(preset) {
    document.querySelector('.toast')?.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = 'Workout deleted <button>Undo</button>';
    toast.querySelector('button').onclick = () => {
      api.upsertPreset(preset);
      toast.remove();
    };
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
  }
  // Settings enhancements.
  function injectSettings() {
    const keyboard = [...document.querySelectorAll('.settings-group')].find(
      (x) => x.querySelector('h2')?.textContent === 'Keyboard shortcuts',
    );
    if (!keyboard) return;
    const accessibility = document.createElement('div');
    accessibility.className = 'settings-group enhanced-settings';
    accessibility.innerHTML =
      '<div class="settings-title"><h2>Accessibility</h2><button class="help settings-help" aria-label="About accessibility settings">?</button><div class="settings-tip" role="tooltip"><span><strong>High contrast:</strong> Improves separation between text, controls, and the background.</span></div></div><div class="enhanced-row"><label>High contrast</label><button class="enhanced-switch" data-setting="highContrast"><i></i></button></div>';
    keyboard.before(accessibility);
    accessibility.querySelectorAll('[data-setting]').forEach((button) => {
      const key = button.dataset.setting;
      button.classList.toggle('on', !!api.settings[key]);
      button.onclick = () => {
        api.settings[key] = !api.settings[key];
        write('cornerwork-settings', api.settings);
        button.classList.toggle('on', api.settings[key]);
        document.body.classList.toggle('high-contrast', !!api.settings.highContrast);
      };
    });
    accessibility.querySelector('.settings-help').onclick = (event) => {
      event.stopPropagation();
      event.currentTarget.classList.toggle('open');
    };
  }
  function installTitleHelp() {
    const closeAll = (except) =>
      document
        .querySelectorAll('.title-help.help-open,.settings-title.help-open')
        .forEach((title) => {
          if (title !== except) {
            title.classList.remove('help-open');
            title.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false');
          }
        });
    document.querySelectorAll('.help').forEach((help) => {
      const title = help.closest('.eyebrow-row,.settings-title'),
        label = title?.querySelector('.eyebrow,h2');
      if (!title || !label) return;
      if (help.dataset.tip) {
        title.classList.add('title-help');
        title.dataset.tip = help.dataset.tip;
      } else title.classList.add('title-help-settings');
      label.tabIndex = 0;
      label.setAttribute('role', 'button');
      label.setAttribute('aria-expanded', 'false');
      label.setAttribute(
        'aria-label',
        help.getAttribute('aria-label') || 'About ' + label.textContent.trim(),
      );
      const toggle = (event) => {
        event.stopPropagation();
        const opening = !title.classList.contains('help-open');
        closeAll(title);
        title.classList.toggle('help-open', opening);
        label.setAttribute('aria-expanded', String(opening));
      };
      label.addEventListener('click', toggle);
      label.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggle(event);
        }
      });
      help.remove();
    });
    document.addEventListener('click', () => closeAll());
  }
  function setupBackgroundPicker() {
    const photos = { arena: 'Arena', gym: 'Gym', sunset: 'Sunset', neon: 'Neon', dojo: 'Dojo' },
      styles = {
        classic: 'Classic',
        glow: 'Glow',
        waves: 'Waves',
        rays: 'Beams',
        grid: 'Grid',
        rings: 'Rings',
      },
      colours = {
        Slate: '#42516a',
        Garnet: '#bb273c',
        Copper: '#cd652c',
        Forest: '#229477',
        Ocean: '#2466bb',
        Iris: '#8554c4',
        Graphite: '#404044',
      },
      trigger = $('#openBackground'),
      saved = api.settings.background,
      dialog = modal(
        'backgroundDialog',
        'Background',
        `
        <div class="background-mode" role="group" aria-label="Background type">
          <button data-mode="photo">Photos</button><button data-mode="colour">Colour</button>
        </div>
        <div id="backgroundPreview" class="backdrop-sample" aria-hidden="true">
          <span>Round 1 of 6</span><strong>3:00</strong>
        </div>
        <div id="photoChoices" role="group" aria-label="Photos">
          ${Object.entries(photos)
            .map(
              ([key, label]) =>
                `<button data-photo="${key}"><i class="backdrop-sample" data-scene="${key}"></i>${label}</button>`,
            )
            .join('')}
        </div>
        <div id="colourChoices" hidden>
          <div class="swatches" role="group" aria-label="Base colour">
            ${Object.entries(colours)
              .map(
                ([name, hex]) =>
                  `<button title="${name}" aria-label="${name}" data-tint="${hex}" style="--swatch:${hex}"></button>`,
              )
              .join('')}
            <label class="custom-swatch" title="Custom colour"><input type="color" id="customTint" aria-label="Custom colour"></label>
          </div>
          <div id="styleChoices" role="group" aria-label="Background style">
            ${Object.entries(styles)
              .map(
                ([key, label]) =>
                  `<button data-style="${key}"><i class="backdrop-sample" data-scene="${key}"></i>${label}</button>`,
              )
              .join('')}
          </div>
        </div>
        <label class="dim-control" for="backgroundDim">Dim background
          <input id="backgroundDim" type="range" min="0" max="100" step="5" value="0">
          <output id="dimValue" for="backgroundDim">0%</output>
        </label>
        <p class="feature-note" id="backgroundContrast" hidden>High contrast keeps the training screen black. Turn it off in Accessibility to see this background.</p>
        <div class="feature-actions">
          <button class="feature-secondary" id="cancelBackground">Cancel</button>
          <button class="feature-primary" id="applyBackground">Apply</button>
        </div>`,
      );
    dialog.setAttribute('aria-label', 'Background');
    let current = {
        mode: saved?.mode === 'colour' ? 'colour' : 'photo',
        photo: Object.hasOwn(photos, saved?.photo) ? saved.photo : $('.app').dataset.scene,
        style: Object.hasOwn(styles, saved?.style) ? saved.style : 'classic',
        dim: Number.isFinite(saved?.dim) ? Math.min(100, Math.max(0, saved.dim)) : 0,
        tint: /^#[a-f0-9]{6}$/i.test(saved?.tint) ? saved.tint.toLowerCase() : colours.Slate,
      },
      draft;
    function paint(target, selection) {
      target.dataset.scene = selection.mode === 'photo' ? selection.photo : selection.style;
      target.style.setProperty('--tint', selection.tint);
      target.style.setProperty('--dim', selection.dim + '%');
    }
    function showCurrent() {
      paint($('.app'), current);
      paint(trigger.querySelector('i'), current);
      const label = current.mode === 'photo' ? photos[current.photo] : styles[current.style];
      trigger.querySelector('span').textContent = label;
      trigger.setAttribute('aria-label', 'Choose background, ' + label);
    }
    function preview() {
      const colour = draft.mode === 'colour';
      $('#photoChoices').hidden = colour;
      $('#colourChoices').hidden = !colour;
      $('#backgroundContrast').hidden = !api.settings.highContrast;
      $('#colourChoices').style.setProperty('--tint', draft.tint);
      $('#backgroundDim').value = draft.dim;
      $('#dimValue').textContent = draft.dim + '%';
      $('#customTint').value = draft.tint;
      $('.custom-swatch').classList.toggle(
        'selected',
        !Object.values(colours).includes(draft.tint),
      );
      for (const key of ['mode', 'photo', 'style', 'tint']) {
        dialog.querySelectorAll('[data-' + key + ']').forEach((button) => {
          button.setAttribute('aria-pressed', String(button.dataset[key] === draft[key]));
        });
      }
      paint($('#backgroundPreview'), draft);
      paint($('.app'), draft);
    }
    trigger.onclick = () => {
      draft = { ...current };
      preview();
      open(dialog);
    };
    dialog.querySelector('.feature-shell').addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      for (const key of ['mode', 'photo', 'style', 'tint']) {
        if (button.dataset[key]) {
          draft[key] = button.dataset[key];
          preview();
          break;
        }
      }
    });
    $('#backgroundDim').oninput = (event) => {
      draft.dim = Number(event.target.value);
      preview();
    };
    $('#customTint').oninput = (event) => {
      draft.tint = event.target.value;
      preview();
    };
    $('#cancelBackground').onclick = () => dialog.close();
    $('#applyBackground').onclick = () => {
      current = { ...draft };
      api.settings.background = current;
      write('cornerwork-settings', api.settings);
      dialog.close();
    };
    dialog.addEventListener('close', showCurrent);
    showCurrent();
  }
  function injectAppearanceSettings() {
    const group = [...document.querySelectorAll('.settings-group')].find(
      (x) => x.querySelector('h2')?.textContent === 'Accessibility',
    );
    if (!group) return;
    const tip = group.querySelector('.settings-tip');
    tip?.insertAdjacentHTML(
      'beforeend',
      '<span><strong>Button white text:</strong> Changes accent-coloured labels inside outlined buttons to white for easier reading.</span><span><strong>App colour:</strong> Recolours Cornerwork buttons, outlines, highlights, and active states.</span>',
    );
    group.insertAdjacentHTML(
      'beforeend',
      '<div class="enhanced-row"><label>Button white text</label><button class="enhanced-switch ' +
        (api.settings.whiteOutlineText ? 'on' : '') +
        '" id="whiteOutlineText"><i></i></button></div><div class="enhanced-row"><label for="accentColor">App colour</label><select id="accentColor"><option value="red">Red</option><option value="orange">Orange</option><option value="blue">Blue</option><option value="green">Green</option><option value="purple">Purple</option></select></div>',
    );
    const white = group.querySelector('#whiteOutlineText'),
      colour = group.querySelector('#accentColor'),
      colours = {
        red: '#ff3b30',
        orange: '#ff7a1a',
        blue: '#438cff',
        green: '#24b86a',
        purple: '#9b6cff',
      };
    colour.value = api.settings.accentColor || 'red';
    white.onclick = () => {
      api.settings.whiteOutlineText = !api.settings.whiteOutlineText;
      white.classList.toggle('on', api.settings.whiteOutlineText);
      document.body.classList.toggle('white-outline-text', api.settings.whiteOutlineText);
      write('cornerwork-settings', api.settings);
    };
    colour.onchange = () => {
      api.settings.accentColor = colour.value;
      document.documentElement.style.setProperty('--red', colours[colour.value] || colours.red);
      write('cornerwork-settings', api.settings);
    };
  }
  function injectButtonBrightnessSetting() {
    const group = [...document.querySelectorAll('.settings-group')].find(
      (x) => x.querySelector('h2')?.textContent === 'Accessibility',
    );
    if (!group) return;
    group
      .querySelector('.settings-tip')
      ?.insertAdjacentHTML(
        'beforeend',
        '<span><strong>White text brightness:</strong> Softens or brightens white interface labels, including workout choices, saved-workout controls, and smaller buttons. The clock and combo callouts stay unchanged.</span>',
      );
    group.insertAdjacentHTML(
      'beforeend',
      '<div class="enhanced-row"><label for="buttonTextBrightness">White text brightness</label><span class="enhanced-range"><input id="buttonTextBrightness" type="range" min="65" max="100" step="1" value="98" aria-label="White text brightness"><output id="buttonTextBrightnessValue">98%</output></span></div>',
    );
    const slider = group.querySelector('#buttonTextBrightness'),
      output = group.querySelector('#buttonTextBrightnessValue'),
      apply = () => {
        const value = Math.min(100, Math.max(65, +slider.value || 98));
        api.settings.buttonTextBrightness = value;
        output.textContent = value + '%';
        document.documentElement.style.setProperty(
          '--button-text',
          'rgb(255 255 255 / ' + value + '%)',
        );
      };
    slider.value = api.settings.buttonTextBrightness ?? 98;
    apply();
    slider.oninput = () => {
      apply();
      write('cornerwork-settings', api.settings);
    };
  }
  function injectWorkoutTabMemorySettings() {
    const group = [...document.querySelectorAll('.settings-group')].find(
      (x) => x.querySelector('h2')?.textContent === 'Display',
    );
    if (!group) return;
    const enabled = !!api.settings.rememberWorkoutTabs,
      allowed = ['workout', 'combos', 'focus'],
      selected = (
        Array.isArray(api.settings.rememberedWorkoutTabs)
          ? api.settings.rememberedWorkoutTabs
          : ['workout', 'combos']
      ).filter((value) => allowed.includes(value));
    api.settings.rememberedWorkoutTabs = selected;
    group
      .querySelector('.settings-tip')
      ?.insertAdjacentHTML(
        'beforeend',
        '<span><strong>Use saved tab layout:</strong> When off, Cornerwork restores the tabs exactly as you last left them. Turn it on to always launch with only the tabs selected using the gear open. Saved workouts always stays visible.</span>',
      );
    group.insertAdjacentHTML(
      'beforeend',
      '<div class="setting-row workout-memory-row"><span>Use saved tab layout</span><span class="workout-memory-actions"><button class="sound-gear ' +
        (enabled ? '' : 'hidden-feature') +
        '" id="workoutTabsGear" aria-label="Choose saved workout tab layout" aria-expanded="false">' +
        uiIcon('settings') +
        '</button><button class="enhanced-switch ' +
        (enabled ? 'on' : '') +
        '" id="rememberWorkoutTabs" aria-label="Use saved workout tab layout" aria-pressed="' +
        enabled +
        '"><i></i></button></span></div><div class="workout-memory-options" id="workoutMemoryOptions"><label><input type="checkbox" value="workout"> Workout</label><label><input type="checkbox" value="combos"> Combo setup</label><label><input type="checkbox" value="focus"> Round focuses</label></div>',
    );
    const toggle = group.querySelector('#rememberWorkoutTabs'),
      gear = group.querySelector('#workoutTabsGear'),
      options = group.querySelector('#workoutMemoryOptions'),
      applySelected = () =>
        document
          .querySelectorAll('#setup .setup-fold')
          .forEach(
            (fold) => (fold.open = api.settings.rememberedWorkoutTabs.includes(fold.dataset.fold)),
          );
    options.querySelectorAll('input').forEach((input) => {
      input.checked = selected.includes(input.value);
      input.onchange = () => {
        api.settings.rememberedWorkoutTabs = [...options.querySelectorAll('input:checked')].map(
          (item) => item.value,
        );
        write('cornerwork-settings', api.settings);
        applySelected();
      };
    });
    toggle.onclick = () => {
      api.settings.rememberWorkoutTabs = !api.settings.rememberWorkoutTabs;
      toggle.classList.toggle('on', api.settings.rememberWorkoutTabs);
      toggle.setAttribute('aria-pressed', String(api.settings.rememberWorkoutTabs));
      gear.classList.toggle('hidden-feature', !api.settings.rememberWorkoutTabs);
      if (api.settings.rememberWorkoutTabs) applySelected();
      else {
        options.classList.remove('open');
        gear.classList.remove('active');
        gear.setAttribute('aria-expanded', 'false');
        const state = {};
        document
          .querySelectorAll('#setup .setup-fold')
          .forEach((fold) => (state[fold.dataset.fold] = fold.open));
        write('cornerwork-workout-fold-state', state);
      }
      write('cornerwork-settings', api.settings);
    };
    gear.onclick = () => {
      const open = options.classList.toggle('open');
      gear.classList.toggle('active', open);
      gear.setAttribute('aria-expanded', String(open));
    };
  }
  function injectUtilities(techniquesEl, backup, about, privacy) {
    const shell = $('#settingsPage .settings-shell'),
      keyboard = [...document.querySelectorAll('.settings-group')].find(
        (x) => x.querySelector('h2')?.textContent === 'Keyboard shortcuts',
      );
    if (!keyboard) return;
    const technique = document.createElement('button');
    technique.className = 'settings-technique-button';
    technique.textContent = 'Open Technique Catalogue';
    keyboard.before(technique);
    technique.onclick = () => techniquesEl.openCatalogue();
    const utilities = document.createElement('div');
    utilities.className = 'settings-utilities';
    utilities.innerHTML =
      '<button id="settingsBackup">Backup / export</button><i></i><button id="settingsInstall">Install for offline use</button><span class="settings-utility-break"></span><button id="settingsAbout">About us</button><i></i><button id="settingsPrivacy">Privacy policy</button>';
    shell.append(utilities);
    utilities.querySelector('#settingsBackup').onclick = () => {
      $('#closePreferences').click();
      open(backup);
    };
    utilities.querySelector('#settingsInstall').onclick = async () => {
      if (installPrompt) {
        await installPrompt.prompt();
        return;
      }
      showUndoMessage(
        /iP(hone|ad|od)/.test(navigator.userAgent)
          ? 'Use Share, then Add to Home Screen'
          : 'Use your browser menu to install Cornerwork',
      );
    };
    utilities.querySelector('#settingsAbout').onclick = () => {
      $('#closePreferences').click();
      open(about);
    };
    utilities.querySelector('#settingsPrivacy').onclick = () => {
      $('#closePreferences').click();
      open(privacy);
    };
  }
  let customSelectId = 0;
  function closeCustomSelects() {
    document.querySelectorAll('.custom-select.open').forEach((wrap) => {
      wrap.querySelector('.custom-select-menu').hidePopover?.();
      wrap.classList.remove('open');
      wrap.querySelector('.custom-select-trigger').setAttribute('aria-expanded', 'false');
    });
  }
  function openCustomSelect(trigger, menu) {
    // A backdrop filter makes viewport-fixed descendants relative to the glass panel.
    // Use the top layer to escape the panel, keeping the menu inside its form in the DOM.
    const topLayer = !!menu.showPopover;
    if (topLayer) menu.showPopover();
    const rect = trigger.getBoundingClientRect(),
      panel =
        !topLayer && trigger.closest('.settings-page, .feature-shell')?.getBoundingClientRect(),
      edge = 8,
      gap = 5,
      left = Math.max(0, panel?.left || 0) + edge,
      right = Math.min(innerWidth, panel?.right || innerWidth) - edge,
      below = Math.min(innerHeight, panel?.bottom || innerHeight) - edge - gap - rect.bottom,
      above = rect.top - Math.max(0, panel?.top || 0) - edge - gap,
      width = Math.min(Math.max(rect.width, 152), right - left);
    menu.style.width = width + 'px';
    menu.style.maxHeight = '240px';
    const openUp = below < menu.offsetHeight && above > below;
    menu.style.maxHeight = Math.min(240, openUp ? above : below) + 'px';
    // Older browsers use absolute positioning within the select wrapper.
    const origin = topLayer ? { left: 0, top: 0 } : trigger.parentElement.getBoundingClientRect();
    menu.style.left = Math.max(left, Math.min(rect.left, right - width)) - origin.left + 'px';
    menu.style.top =
      (openUp ? rect.top - gap - menu.offsetHeight : rect.bottom + gap) - origin.top + 'px';
    const active =
      menu.querySelector('.active:not(:disabled)') || menu.querySelector('button:not(:disabled)');
    if (active) {
      menu.scrollTop = active.offsetTop - (menu.clientHeight - active.offsetHeight) / 2;
      active.focus({ preventScroll: true });
    }
  }
  // Custom select menus and collapsible panel behavior.
  function installCustomSelects(root = document) {
    root.querySelectorAll('select:not([data-custom-select])').forEach((select) => {
      select.dataset.customSelect = 'true';
      select.classList.add('native-select-proxy');
      select.tabIndex = -1;
      const wrap = document.createElement('div'),
        trigger = document.createElement('button'),
        menu = document.createElement('div'),
        menuId = 'custom-select-' + ++customSelectId,
        label =
          select.getAttribute('aria-label') ||
          select.closest('label')?.childNodes[0]?.textContent.trim() ||
          'Choose option';
      wrap.className = 'custom-select';
      trigger.type = 'button';
      trigger.className = 'custom-select-trigger';
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', menuId);
      trigger.setAttribute('aria-label', label);
      menu.className = 'custom-select-menu';
      if (menu.showPopover) menu.setAttribute('popover', 'manual');
      menu.id = menuId;
      menu.setAttribute('aria-label', label);
      menu.setAttribute('role', 'listbox');
      select.before(wrap);
      wrap.append(select, trigger, menu);
      const sync = () => {
        const option = select.selectedOptions[0];
        trigger.textContent = option?.textContent || '';
        trigger.setAttribute('aria-label', label + ', ' + trigger.textContent);
        trigger.disabled = select.disabled;
        menu.querySelectorAll('.custom-select-option').forEach((choice) => {
          const active = choice.dataset.value === select.value;
          choice.classList.toggle('active', active);
          choice.setAttribute('aria-selected', String(active));
        });
      };
      const populate = () => {
        menu.replaceChildren();
        [...select.options].forEach((option) => {
          const choice = document.createElement('button');
          choice.type = 'button';
          choice.tabIndex = -1;
          choice.className = 'custom-select-option';
          choice.dataset.value = option.value;
          choice.innerHTML =
            '<span>' +
            safe(option.textContent) +
            '</span>' +
            uiIcon('check', 'custom-select-check');
          choice.disabled = option.disabled;
          choice.setAttribute('role', 'option');
          choice.onclick = (event) => {
            event.preventDefault();
            closeCustomSelects();
            trigger.focus({ preventScroll: true });
            select.value = option.value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
          };
          menu.append(choice);
        });
        sync();
      };
      select._syncCustomSelect = sync;
      select.addEventListener('change', sync);
      new MutationObserver((mutations) => {
        if (mutations.some((mutation) => mutation.type === 'childList')) populate();
        else sync();
      }).observe(select, {
        attributes: true,
        attributeFilter: ['disabled'],
        childList: true,
      });
      trigger.onclick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        const opening = !wrap.classList.contains('open');
        closeCustomSelects();
        if (!opening) return;
        wrap.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        openCustomSelect(trigger, menu);
      };
      trigger.onkeydown = (event) => {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
          event.preventDefault();
          trigger.click();
        } else if (event.key === 'Escape' && wrap.classList.contains('open')) {
          event.preventDefault();
          event.stopPropagation();
          closeCustomSelects();
        }
      };
      menu.onkeydown = (event) => {
        const choices = [...menu.querySelectorAll('.custom-select-option:not(:disabled)')],
          index = choices.indexOf(document.activeElement);
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          choices[
            (index + (event.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length
          ]?.focus();
        } else if (event.key === 'Escape' || event.key === 'Tab') {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
          }
          closeCustomSelects();
          trigger.focus({ preventScroll: true });
        }
      };
      populate();
    });
    if (!document.documentElement.dataset.customSelectListener) {
      document.documentElement.dataset.customSelectListener = 'true';
      document.addEventListener('click', closeCustomSelects);
      document.addEventListener('close', closeCustomSelects, true);
      document.addEventListener('focusin', (event) => {
        if (!event.target.closest('.custom-select.open')) closeCustomSelects();
      });
      window.addEventListener('resize', () => closeCustomSelects());
      document.addEventListener(
        'scroll',
        (event) => {
          if (!event.target.closest?.('.custom-select-menu')) closeCustomSelects();
        },
        { capture: true },
      );
    }
  }
  window.addEventListener('cornerwork-enhance-content', (event) =>
    installCustomSelects(event.detail?.root || document),
  );
  function installPanelAccordions() {
    const setup = $('#setup'),
      launch = setup.querySelector('.feature-launch');
    const sectionNamed = (name) =>
      [...setup.querySelectorAll(':scope>section')].find(
        (section) => section.querySelector(':scope .eyebrow')?.textContent.trim() === name,
      );
    const makeGroup = (title, id, sections, open = false) => {
      const details = document.createElement('details');
      details.className = 'setup-fold';
      details.dataset.fold = id;
      details.open = open;
      const head = document.createElement('summary');
      head.innerHTML =
        uiIcon({ workout: 'watch', combos: 'glove', focus: 'target' }[id]) +
        '<span><strong>' +
        title +
        '</strong><small data-fold-summary></small></span><i class="collapse-indicator" aria-hidden="true"></i>';
      const body = document.createElement('div');
      body.className = 'setup-fold-body';
      sections.filter(Boolean).forEach((section) => body.append(section));
      details.append(head, body);
      return details;
    };
    const timing = sectionNamed('Workout'),
      focus = sectionNamed('Round focuses');
    const advanced = document.createElement('details');
    advanced.className = 'advanced-fold';
    advanced.innerHTML =
      '<summary><span>Advanced combo setup</span><i class="collapse-indicator" aria-hidden="true"></i></summary><div class="advanced-fold-body"></div>';
    ['Combo complexity', 'Combo repeats', 'Movement between combos', 'Unique rounds']
      .map(sectionNamed)
      .filter(Boolean)
      .forEach((section) => advanced.querySelector('.advanced-fold-body').append(section));
    const basic = ['Include', 'Training mode', 'Skill level', 'Allowed combos'].map(sectionNamed);
    const remembered = !!api.settings.rememberWorkoutTabs,
      openTabs = Array.isArray(api.settings.rememberedWorkoutTabs)
        ? api.settings.rememberedWorkoutTabs
        : ['workout', 'combos'],
      lastTabs = read('cornerwork-workout-fold-state', null),
      shouldOpen = (id, fallback) =>
        remembered
          ? openTabs.includes(id)
          : lastTabs && typeof lastTabs[id] === 'boolean'
            ? lastTabs[id]
            : fallback;
    const workout = makeGroup('Timing', 'workout', [timing], shouldOpen('workout', true)),
      combos = makeGroup(
        'Combo setup',
        'combos',
        [...basic.slice(0, 3), advanced, basic[3]],
        shouldOpen('combos', false),
      ),
      rounds = makeGroup('Round focuses', 'focus', [focus], shouldOpen('focus', false));
    launch.after(workout, combos, rounds);
    [workout, combos, rounds].forEach((fold) =>
      fold.addEventListener('toggle', () => {
        if (api.settings.rememberWorkoutTabs) return;
        const state = read('cornerwork-workout-fold-state', {});
        state[fold.dataset.fold] = fold.open;
        write('cornerwork-workout-fold-state', state);
      }),
    );
    const refresh = () => {
      const s = api.settings,
        w = s.workout || {},
        roundCount = +w.rounds || 0,
        total = (+w.warmupTime || 0) + roundCount * (+w.roundTime || 0) + workoutRestTotal(w);
      workout.querySelector('[data-fold-summary]').textContent =
        roundCount +
        ' rounds · ' +
        fmt(w.roundTime || 0) +
        ' work · ' +
        describeRest(w) +
        ' · ' +
        fmt(total) +
        ' total';
      combos.querySelector('[data-fold-summary]').textContent =
        ((s.includeTypes || [])
          .map(
            (x) =>
              ({
                punch: 'Punches',
                body: 'Body',
                defense: 'Defense',
                footwork: 'Footwork',
                kick: 'Kicks',
                knee: 'Knees & elbows',
              })[x] || x,
          )
          .join(' + ') || 'No techniques') +
        ' · ' +
        (s.skill || 'basic');
      rounds.querySelector('[data-fold-summary]').textContent =
        s.focusEnabled === 'yes' ? (s.focuses || []).length + ' focuses selected' : 'Off';
    };
    setup.addEventListener('click', () => setTimeout(refresh, 0));
    setup.addEventListener('change', () => setTimeout(refresh, 0));
    window.addEventListener('cornerwork-config-applied', refresh);
    refresh();
    const groups = [...document.querySelectorAll('#settingsPage .settings-group')],
      alwaysOpen = new Set(['Combo callouts', 'Boxing stance']);
    groups.forEach((group) => {
      const title = group.querySelector(':scope>.settings-title'),
        name = title?.querySelector('h2')?.textContent || '';
      if (!title) return;
      if (name === 'Keyboard shortcuts') group.classList.add('keyboard-settings-group');
      if (alwaysOpen.has(name)) {
        group.classList.add('settings-static');
        return;
      }
      group.classList.add('settings-collapsible', 'collapsed');
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'settings-collapse-toggle collapse-indicator';
      toggle.setAttribute('aria-label', 'Open ' + name);
      toggle.setAttribute('aria-expanded', 'false');
      title.append(toggle);
      const activate = (event) => {
        if (event?.target.closest('.help,.settings-tip')) return;
        const opening = group.classList.toggle('collapsed');
        toggle.setAttribute('aria-expanded', String(!opening));
        toggle.setAttribute('aria-label', (opening ? 'Open ' : 'Close ') + name);
      };
      title.onclick = activate;
    });
  }
  let repeatFromHistory;
  // Enhancement initialization.
  function init() {
    if (window.__cornerworkFeatures) return;
    window.__cornerworkFeatures = true;
    api = window.CornerworkApp;
    const launch = document.createElement('section');
    launch.className = 'feature-launch';
    launch.innerHTML = `<div class="eyebrow">Everyday workouts</div>
      <div class="feature-grid">
        <button id="customWorkout">${uiIcon('sliders')}Custom</button>
        <button id="quickStart">${uiIcon('bolt')}Quick Start</button>
        <button id="workoutPresets">${uiIcon('layers')}Presets</button>
        <div class="eyebrow training-tools-heading">Training tools</div>
        <button class="training-tool" id="programs">${uiIcon('programs')}Programs</button>
        <button class="training-tool" id="programStudio" aria-label="Program Studio">${uiIcon('studio')}Studio</button>
      </div>`;
    $('#setup').prepend(launch);
    launch.after($('#rounds').closest('section'));
    const quick = buildQuickStart(),
      coaching = buildCoaching(),
      studio = buildProgramStudio(coaching),
      program = buildPrograms(),
      presetBrowser = buildPresets(),
      techniquesEl = buildTechniques(),
      creator = buildComboCreator(),
      history = buildHistory(),
      completion = buildCompletion(),
      backup = buildBackup(),
      about = buildAbout(),
      privacy = buildPrivacy(),
      qr = buildQr();
    window.addEventListener('cornerwork-open-coaching', () => coaching.openFor(api.settings));
    window.addEventListener('cornerwork-program-progress-sync', () => program.refresh());
    const selectedWorkout = read('cornerwork-active-selection', null),
      selectionKind =
        selectedWorkout?.kind === 'Training Mode' ? 'Workout Preset' : selectedWorkout?.kind,
      selectionCard = document.createElement('div');
    selectionCard.className = 'workout-selection';
    if (selectedWorkout && read('cornerwork-setup-mode', 'custom') !== 'custom') {
      selectionCard.innerHTML =
        '<span>' +
        safe(selectionKind) +
        '</span><strong>' +
        safe(selectedWorkout.name) +
        '</strong><small>' +
        safe(selectedWorkout.detail) +
        '</small>';
    } else selectionCard.classList.add('hidden-feature');
    $('.combo-wrap').prepend(selectionCard);
    const completionShare = document.createElement('button');
    completionShare.className = 'feature-secondary';
    completionShare.textContent = 'Share';
    completionShare.onclick = async () => {
      const payload = btoa(
          unescape(
            encodeURIComponent(
              JSON.stringify({ name: 'Cornerwork workout', config: api.snapshot() }),
            ),
          ),
        )
          .replace(/\+/g, '-')
          .replace(/\//g, '_')
          .replace(/=+$/, ''),
        url = location.origin + location.pathname + '#workout=' + payload;
      try {
        await navigator.clipboard.writeText(url);
        showUndoMessage('Workout link copied');
      } catch (e) {
        prompt('Copy this workout link', url);
      }
    };
    completion.querySelector('.feature-actions').append(completionShare);
    function setSetupMode(mode) {
      write('cornerwork-setup-mode', mode);
      const lockedMode = mode === 'program' || mode === 'studio';
      $('#setup').classList.toggle('preset-setup', lockedMode);
      launch.classList.toggle('preset-selected', lockedMode);
      launch
        .querySelectorAll('#customWorkout,#programStudio,#quickStart,#programs,#workoutPresets')
        .forEach((button) =>
          button.classList.toggle(
            'active',
            button.id ===
              (mode === 'custom'
                ? 'customWorkout'
                : mode === 'quick'
                  ? 'quickStart'
                  : mode === 'studio'
                    ? 'programStudio'
                    : mode === 'program'
                      ? 'programs'
                      : 'workoutPresets'),
          ),
        );
      const sections = [...$('#setup').children];
      for (const section of sections) {
        if (
          section === launch ||
          section.id === 'pausedPanel' ||
          section.classList.contains('endless-setup') ||
          section.classList.contains('shortcut-card') ||
          section.contains($('#cloudAccount'))
        )
          continue;
        section.classList.toggle('config-locked', lockedMode);
        section
          .querySelectorAll('button,input,select')
          .forEach((control) => (control.disabled = lockedMode));
      }
    }
    window.addEventListener('cornerwork-endless-mode', () => {
      if (!api.settings.endlessMode) setSetupMode(read('cornerwork-setup-mode', 'custom'));
    });
    $('#customWorkout').onclick = () => {
      if (read('cornerwork-setup-mode', 'custom') === 'custom') return;
      const saved = read('cornerwork-custom-workout', null);
      const currentDisplay = Object.fromEntries(
        [
          'displayMode',
          'autoLayout',
          'landscapeSide',
          'gloveMode',
          'compactRoundLabels',
          'clockSize',
          'clockFont',
          'calloutSize',
          'highContrast',
        ]
          .filter((key) => key in api.settings)
          .map((key) => [key, api.settings[key]]),
      );
      write('cornerwork-setup-mode', 'custom');
      localStorage.removeItem('cornerwork-active-selection');
      sessionStorage.removeItem('cornerwork-active-program');
      selectionCard.classList.add('hidden-feature');
      setSetupMode('custom');
      // Display preferences belong to the app view, not a workout type. Keep the active layout
      // when returning from Endless or another preset instead of restoring an older snapshot.
      if (saved) api.applyConfig({ ...saved, ...currentDisplay }, { reload: false });
    };
    repeatFromHistory = (replay) => {
      if (read('cornerwork-setup-mode', 'custom') === 'custom')
        api.syncUserDataSection('customWorkout', api.snapshot());
      if (replay.program)
        sessionStorage.setItem('cornerwork-active-program', JSON.stringify(replay.program));
      else sessionStorage.removeItem('cornerwork-active-program');
      if (replay.endless) {
        api.setEndlessWarmup(replay.warmup);
        api.setEndlessDifficulty(replay.difficulty);
      } else {
        const mode = ['studio', 'program'].includes(replay.mode) ? replay.mode : 'mode';
        const selection = {
          kind: 'History',
          name: replay.name,
          detail: describeConfig(replay.config),
        };
        write('cornerwork-setup-mode', mode);
        write('cornerwork-active-selection', selection);
        selectionCard.innerHTML =
          '<span>History</span><strong>' +
          safe(selection.name) +
          '</strong><small>' +
          safe(selection.detail) +
          '</small>';
        selectionCard.classList.remove('hidden-feature');
        setSetupMode(mode);
        api.applyConfig(replay.config, { reload: false });
      }
      api.setEndlessMode(!!replay.endless);
      if ($('#setup').classList.contains('drawer')) $('#openSettings').click();
      api.startWorkout();
    };
    $('#quickStart').onclick = () => open(quick);
    $('#programStudio').onclick = () => studio.openLibrary();
    $('#programs').onclick = () => {
      program.refresh();
      open(program);
    };
    $('#workoutPresets').onclick = () => open(presetBrowser);
    $('#editCoaching').onclick = () => coaching.openFor(api.settings);
    const customizeButton = $('#customize'),
      allowedHead = customizeButton.parentElement,
      wrap = document.createElement('div');
    wrap.className = 'customize-tools';
    customizeButton.remove();
    wrap.append(customizeButton);
    const custom = document.createElement('button');
    custom.className = 'customize';
    custom.textContent = 'Create combo';
    custom.onclick = () => creator.openFor();
    wrap.append(custom);
    allowedHead.after(wrap);
    window.addEventListener('cornerwork-edit-combo', (event) => {
      const combo = api.customCombos.find((item) => item.id === event.detail?.id);
      if (combo) creator.openFor(combo);
    });
    $('#historyShortcut').onclick = $('#openHistory').onclick = () => {
      renderHistory(history);
      open(history);
    };
    history.querySelector('#historyBackup').onclick = () => {
      history.close();
      open(backup);
    };
    const fullscreen = document.createElement('button');
    fullscreen.className = 'top-feature-button';
    fullscreen.title = 'Full screen';
    fullscreen.setAttribute('aria-label', 'Toggle full screen');
    fullscreen.innerHTML = uiIcon('fullscreen');
    fullscreen.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        showUndoMessage('Full screen is unavailable in this browser');
      }
    };
    document.addEventListener('fullscreenchange', () => {
      fullscreen.title = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
      fullscreen.setAttribute('aria-pressed', String(!!document.fullscreenElement));
    });
    $('#preferences').before(fullscreen);
    injectSettings();
    injectAppearanceSettings();
    setupBackgroundPicker();
    injectButtonBrightnessSetting();
    injectWorkoutTabMemorySettings();
    injectUtilities(techniquesEl, backup, about, privacy);
    installPanelAccordions();
    // Lock the finished groups so switching modes clears the lock on every child.
    setSetupMode(read('cornerwork-setup-mode', 'custom'));
    installTitleHelp();
    installCustomSelects();
    enhanceSavedWorkouts(qr);
    const pending = readSession('cornerwork-pending-shared');
    if (pending?.config) {
      sessionStorage.removeItem('cornerwork-pending-shared');
      const shared = modal(
        'sharedWorkoutDialog',
        'Shared Workout',
        '<p class="feature-note"><strong>' +
          safe(pending.name || 'Shared workout') +
          '</strong> is ready to import. Your current workout will not change until you choose an option.</p><div class="completion-stats"><div><strong>' +
          safe(pending.config.workout?.rounds || '') +
          '</strong><span>Rounds</span></div><div><strong>' +
          fmt(pending.config.workout?.roundTime || 0) +
          '</strong><span>Round</span></div><div><strong>' +
          describeRest(pending.config.workout || {}) +
          '</strong><span>Recovery</span></div></div><div class="feature-actions"><button class="feature-secondary" id="saveSharedWorkout">Save only</button><button class="feature-primary" id="loadSharedWorkout">Use workout</button></div>',
      );
      shared.querySelector('#saveSharedWorkout').onclick = () => {
        api.upsertPreset({
          name: String(pending.name || 'Shared workout').slice(0, 36),
          config: pending.config,
        });
        shared.close();
        showUndoMessage('Workout saved');
      };
      shared.querySelector('#loadSharedWorkout').onclick = () => {
        api.loadEditableWorkout(pending.config, pending.name || 'Shared workout', 'Shared workout');
      };
      open(shared);
    }
    const saveModal = $('#savePresetModal .preset-create');
    if (saveModal && !$('#presetNote')) {
      const note = document.createElement('textarea');
      note.id = 'presetNote';
      note.maxLength = 160;
      note.placeholder = 'Workout note (optional)';
      note.setAttribute('aria-label', 'Workout note');
      saveModal.insertBefore(note, $('#savePreset'));
      $('#savePreset').addEventListener('click', () => {
        const value = note.value.trim();
        if (!value) return;
        setTimeout(() => {
          const presets = read('cornerwork-presets', []);
          if (presets[0]) {
            presets[0].note = value;
            write('cornerwork-presets', presets);
          }
          note.value = '';
        }, 0);
      });
    }
    window.addEventListener('cornerwork-complete', (e) => {
      const endlessCompletion = e.detail.mode === 'Endless',
        selected = endlessCompletion ? null : read('cornerwork-active-selection', null),
        detail = { ...e.detail, workoutName: endlessCompletion ? 'Endless' : selected?.name || '' };
      completion.querySelector('#completionSave').hidden = completionShare.hidden =
        endlessCompletion;
      const recorded = detail.workSeconds > 0;
      const earnedFinish = recorded && !detail.partial && detail.rounds > 0;
      completion.classList.toggle('earned-finish', earnedFinish);
      const recapRounds = completion.querySelector('.finish-rounds');
      recapRounds.innerHTML =
        earnedFinish && !endlessCompletion
          ? Array.from(
              { length: detail.rounds },
              (_, index) =>
                `<span style="--delay:${170 + (index * 370) / detail.rounds}ms"></span>`,
            ).join('')
          : '';
      const active = readSession('cornerwork-active-program');
      if (recorded) saveReplay(api.addWorkoutHistory(detail), active);
      if (active && !endlessCompletion && !detail.partial && recorded) {
        const progress = read('cornerwork-program-progress', {}),
          trackedProgram = programs.find((item) => item.id === active.id);
        if (trackedProgram) {
          const completed = completedProgramSessions(progress, trackedProgram);
          completed.add(active.index);
          progress[active.id] = [...completed].sort((a, b) => a - b);
          api.syncProgramProgress(progress);
        }
        sessionStorage.removeItem('cornerwork-active-program');
        program.refresh();
      }
      const streak = historyStats(api.workoutHistory).streak;
      const name =
        detail.workoutName ||
        { bag: 'Heavy bag', shadow: 'Shadowboxing' }[detail.mode] ||
        'Workout';
      completion.querySelector('h2').innerHTML = !recorded
        ? 'Workout ended'
        : detail.partial
          ? 'Partial workout saved'
          : uiIcon('check') + (endlessCompletion ? 'Run complete' : 'Workout complete');
      $('#completionName').textContent = name + ' · ' + detail.skill;
      $('#completionTime').textContent = fmt(detail.workSeconds);
      $('#completionStreak').textContent = recorded
        ? 'Round time · ' +
          fmt(detail.duration) +
          ' total' +
          (streak > 1 ? ' · ' + streak + ' days in a row' : '')
        : 'No round time recorded. History unchanged.';
      const stats = [
        [
          detail.partial ? detail.rounds + ' / ' + detail.plannedRounds : detail.rounds,
          endlessCompletion ? 'Levels cleared' : 'Full rounds',
        ],
        [detail.combos, 'Combos called'],
        [detail.moves, 'Moves called'],
      ];
      if (endlessCompletion) stats.push([detail.points, 'Points']);
      $('#completionStats').innerHTML = stats
        .map(([value, label]) => `<div><strong>${value}</strong><span>${label}</span></div>`)
        .join('');
      open(completion);
    });
    completion.addEventListener('close', () => {
      if (api.phase === 'complete') api.resetWorkout();
    });
    completion.querySelector('#completionHistory').onclick = () => {
      completion.close();
      renderHistory(history);
      open(history);
    };
    completion.querySelector('#completionSave').onclick = () => {
      completion.close();
      $('#openSavePreset').click();
    };
    completion.querySelector('#completionRepeat').onclick = () => {
      completion.close();
      api.startWorkout();
    };
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        const version = event.data?.version;
        if (
          event.data?.type === 'CORNERWORK_UPDATE' &&
          version &&
          sessionStorage.getItem('cornerwork-sw-version') !== version
        ) {
          sessionStorage.setItem('cornerwork-sw-version', version);
        }
      });
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }
  function readSession(key) {
    try {
      return JSON.parse(sessionStorage.getItem(key));
    } catch (e) {
      return null;
    }
  }
  function showUndoMessage(message) {
    document.querySelector('.toast')?.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2600);
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    $$('.install-button').forEach((b) => b.classList.add('show'));
  });
  if (window.CornerworkApp) init();
  else window.addEventListener('cornerwork-ready', init, { once: true });
})();
