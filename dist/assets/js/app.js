import { coachCuePool, coachDelivery, coachIndex } from './coach-options.js?v=1';
import { createTrainingLog, fitQuickTiming } from './training-session.js?v=2';
import { extraCombos } from './combo-library.js?v=1';
import {
  createIconTheme,
  isIconThemeId,
  loadIconThemes,
  renderIconThemeOptions,
} from './icon-themes.js?v=186';
import { createVoiceEngine } from './voice-engine.js?v=235';
(() => {
  // Core combo library and workout defaults.
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const names = {
    1: 'Jab',
    2: 'Cross',
    3: 'Lead hook',
    4: 'Rear hook',
    5: 'Lead uppercut',
    6: 'Rear uppercut',
  };
  const combos = [
    { id: 'jab', n: 'Jab', m: [1], types: ['punch'], level: 1 },
    {
      id: 'endless-jab-feint',
      n: 'Jab feint',
      m: ['jab feint'],
      types: ['punch'],
      level: 1,
      endlessOnly: true,
    },
    {
      id: 'endless-jab-feint-one-two',
      n: 'Jab feint one two',
      m: ['jab feint', 1, 2],
      types: ['punch'],
      level: 1,
      endlessOnly: true,
    },
    {
      id: 'endless-cross',
      n: 'Cross',
      m: [2],
      types: ['punch'],
      level: 1,
      endlessOnly: true,
    },
    { id: 'double-jab-only', n: 'Double jab', m: [1, 1], types: ['punch'], level: 1 },
    { id: 'one-two', n: 'One two', m: [1, 2], types: ['punch'], level: 1 },
    { id: 'double-jab', n: 'Double jab cross', m: [1, 1, 2], types: ['punch'], level: 1 },
    { id: 'triple-jab', n: 'Triple jab', m: [1, 1, 1], types: ['punch'], level: 1 },
    { id: 'jab-reset', n: 'Jab cross jab', m: [1, 2, 1], types: ['punch'], level: 1 },
    { id: 'jab-rear-hook', n: 'Jab rear hook', m: [1, 4], types: ['punch'], level: 1 },
    { id: 'jab-rear-uppercut', n: 'Jab rear uppercut', m: [1, 6], types: ['punch'], level: 1 },
    {
      id: 'long-jab-hook',
      n: 'Double jab cross hook',
      m: [1, 1, 2, 3],
      types: ['punch'],
      level: 2,
    },
    {
      id: 'body-jab-cross',
      n: 'Body jab cross',
      m: ['body 1', 2],
      types: ['punch', 'body'],
      level: 1,
    },
    { id: 'body-cross', n: 'Jab body cross', m: [1, 'body 2'], types: ['punch', 'body'], level: 1 },
    {
      id: 'jab-cross-body-hook',
      n: 'Jab cross body hook',
      m: [1, 2, 'body 3'],
      types: ['punch', 'body'],
      level: 1,
    },
    {
      id: 'double-jab-body-hook',
      n: 'Double jab rear body hook',
      m: [1, 1, 'body 4'],
      types: ['punch', 'body'],
      level: 1,
    },
    {
      id: 'triple-jab-body-cross',
      n: 'Triple jab body cross',
      m: [1, 1, 1, 'body 2'],
      types: ['punch', 'body'],
      level: 2,
    },
    {
      id: 'jab-body-cross-hook',
      n: 'Jab body cross lead hook',
      m: [1, 'body 2', 3],
      types: ['punch', 'body'],
      level: 2,
    },
    {
      id: 'rear-hook-body-jab',
      n: 'Rear hook body jab',
      m: [4, 'body 1'],
      types: ['punch', 'body'],
      level: 2,
    },
    {
      id: 'basic-slip',
      n: 'Jab slip cross',
      m: [1, 'slip', 2],
      types: ['punch', 'defense'],
      level: 1,
    },
    { id: 'hook-finish', n: 'One two hook', m: [1, 2, 3], types: ['punch'], level: 1 },
    { id: 'hook-cross', n: 'Jab hook cross', m: [1, 3, 2], types: ['punch'], level: 1 },
    {
      id: 'slip-return',
      n: 'Slip and return',
      m: [1, 2, 'slip outside', 2],
      types: ['punch', 'defense'],
      level: 2,
    },
    {
      id: 'roll-return',
      n: 'Hook roll hook cross',
      m: [1, 3, 'roll', 3, 2],
      types: ['punch', 'defense'],
      level: 2,
    },
    {
      id: 'pull-counter',
      n: 'Pull counter',
      m: [1, 2, 'pull', 2],
      types: ['punch', 'defense'],
      level: 2,
    },
    {
      id: 'one-two-slip-six',
      n: 'One two slip rear uppercut',
      m: [1, 2, 'slip lead', 6],
      types: ['punch', 'defense'],
      level: 2,
    },
    {
      id: 'one-two-pull-six',
      n: 'One two pull rear uppercut',
      m: [1, 2, 'pull', 6],
      types: ['punch', 'defense'],
      level: 2,
    },
    {
      id: 'slip-slip-body-upper-hook',
      n: 'Slip slip body hook uppercut hook',
      m: ['slip lead', 'slip rear', 'body 3', 6, 3],
      types: ['punch', 'body', 'defense'],
      level: 2,
    },
    {
      id: 'roll-counter-chain',
      n: 'Cross hook roll counter chain',
      m: [2, 3, 'roll lead', 3, 2, 'roll rear'],
      types: ['punch', 'defense'],
      level: 3,
    },
    {
      id: 'full-defense-chain',
      n: 'Punches into defensive flow',
      m: [1, 2, 3, 'slip lead', 'slip rear', 'roll lead', 'roll rear'],
      types: ['punch', 'defense'],
      level: 3,
    },
    {
      id: 'step-out',
      n: 'One two step out',
      m: [1, 2, 'step out'],
      types: ['punch', 'footwork'],
      level: 1,
    },
    {
      id: 'step-in-jab',
      n: 'Step in jab',
      m: ['step in', 1],
      types: ['punch', 'footwork'],
      level: 1,
    },
    {
      id: 'pivot-exit',
      n: 'One two hook pivot',
      m: [1, 2, 3, 'pivot'],
      types: ['punch', 'footwork'],
      level: 2,
    },
    {
      id: 'angle-out',
      n: 'Combination angle out',
      m: [2, 3, 2, 'angle out'],
      types: ['punch', 'footwork'],
      level: 2,
    },
    {
      id: 'step-back-cross',
      n: 'Cross hook cross step back cross',
      m: [2, 3, 2, 'step back', 2],
      types: ['punch', 'footwork'],
      level: 2,
    },
    {
      id: 'movement-flow',
      n: 'Defensive movement flow',
      m: ['slip lead', 'slip rear', 'roll lead', 'roll rear', 'shuffle back', 'shuffle forward'],
      types: ['defense', 'footwork'],
      level: 2,
    },
    { id: 'uppercuts', n: 'Uppercut combination', m: [1, 6, 3, 2], types: ['punch'], level: 2 },
    {
      id: 'close-body-return',
      n: 'Rear body hook uppercut hook cross',
      m: ['body 4', 6, 3, 2],
      types: ['punch', 'body'],
      level: 3,
    },
    {
      id: 'body-hooks-return',
      n: 'Body hooks cross jab cross',
      m: ['body 4', 'body 3', 2, 1, 2],
      types: ['punch', 'body'],
      level: 3,
    },
    {
      id: 'body-hooks-uppercut',
      n: 'Jab body hooks uppercut jab',
      m: [1, 'body 4', 'body 3', 6, 1],
      types: ['punch', 'body'],
      level: 3,
    },
    {
      id: 'advanced-box',
      n: 'Slip roll exit',
      m: [1, 'slip', 2, 3, 'roll', 3, 2, 'angle out'],
      types: ['punch', 'defense', 'footwork'],
      level: 3,
    },
    {
      id: 'defense-only',
      n: 'Slip roll reset',
      m: ['slip', 'roll', 'guard'],
      types: ['defense'],
      level: 1,
    },
    {
      id: 'movement-only',
      n: 'Step pivot reset',
      m: ['step in', 'pivot', 'step out'],
      types: ['footwork'],
      level: 1,
    },
    {
      id: 'kick-only',
      n: 'Lead rear kick',
      m: ['lead kick', 'rear kick'],
      types: ['kick'],
      level: 1,
    },
    {
      id: 'rear-kick',
      n: 'Cross lead hook rear kick',
      m: [2, 3, 'rear kick'],
      types: ['punch', 'kick'],
      level: 2,
    },
    {
      id: 'jab-kick',
      n: 'Jab cross lead kick',
      m: [1, 2, 'lead kick'],
      types: ['punch', 'kick'],
      level: 1,
    },
    {
      id: 'jab-cross-hook-rear-kick',
      n: 'Jab cross hook rear kick',
      m: [1, 2, 3, 'rear kick'],
      types: ['punch', 'kick'],
      level: 1,
    },
    {
      id: 'double-jab-double-kick',
      n: 'Double jab lead kick rear kick',
      m: [1, 1, 'lead kick', 'rear kick'],
      types: ['punch', 'kick'],
      level: 2,
    },
    {
      id: 'cross-hook-cross-lead-kick',
      n: 'Cross hook cross lead kick',
      m: [2, 3, 2, 'lead kick'],
      types: ['punch', 'kick'],
      level: 2,
    },
    {
      id: 'jab-cross-jab-rear-kick',
      n: 'Jab cross jab rear kick',
      m: [1, 2, 1, 'rear kick'],
      types: ['punch', 'kick'],
      level: 2,
    },
    {
      id: 'mixed-kick-chain',
      n: 'Jab lead kick cross rear hook rear kick',
      m: [1, 'lead kick', 2, 4, 'rear kick'],
      types: ['punch', 'kick'],
      level: 3,
    },
    {
      id: 'advanced-kick-chain',
      n: 'Front kick step punches elbow hook rear kick',
      m: ['front kick', 'step in', 2, 3, 'rear elbow', 3, 'rear kick'],
      types: ['punch', 'kick', 'knee', 'footwork'],
      level: 3,
    },
    {
      id: 'kick-return',
      n: 'Check and return',
      m: ['check kick', 2, 3, 'rear kick'],
      types: ['defense', 'punch', 'kick'],
      level: 3,
    },
    {
      id: 'uppercut-speed',
      n: 'Jab cross lead uppercut rear uppercut',
      m: [1, 2, 5, 6],
      types: ['punch'],
      level: 2,
    },
    {
      id: 'knees-only',
      n: 'Lead rear knee',
      m: ['lead knee', 'rear knee'],
      types: ['knee'],
      level: 1,
    },
    {
      id: 'knee-entry',
      n: 'Punches to knee',
      m: [1, 2, 3, 'rear knee'],
      types: ['punch', 'knee'],
      level: 2,
    },
    {
      id: 'elbow-exit',
      n: 'Elbow and exit',
      m: [2, 'lead elbow', 'step out'],
      types: ['punch', 'knee', 'footwork'],
      level: 2,
    },
    {
      id: 'clinch-work',
      n: 'Knee elbow combination',
      m: ['lead knee', 'rear knee', 'lead elbow'],
      types: ['knee'],
      level: 3,
    },
    ...extraCombos,
  ];
  let customCombos = [];
  try {
    const stored = JSON.parse(localStorage.getItem('cornerwork-custom-combos'));
    if (Array.isArray(stored))
      customCombos = stored.filter(
        (c) => c && c.id && c.n && Array.isArray(c.m) && Array.isArray(c.types),
      );
  } catch (e) {}
  combos.push(...customCombos);
  const bodyComboIds = [
    'body-jab-cross',
    'body-cross',
    'jab-cross-body-hook',
    'double-jab-body-hook',
    'triple-jab-body-cross',
    'jab-body-cross-hook',
    'rear-hook-body-jab',
    'close-body-return',
    'body-hooks-return',
    'body-hooks-uppercut',
  ];
  const catalogAdditions = [
    'one-two-slip-six',
    'one-two-pull-six',
    'slip-slip-body-upper-hook',
    'roll-counter-chain',
    'full-defense-chain',
    'step-in-jab',
    'step-back-cross',
    'movement-flow',
    'jab-cross-hook-rear-kick',
    'double-jab-double-kick',
    'cross-hook-cross-lead-kick',
    'jab-cross-jab-rear-kick',
    'mixed-kick-chain',
    'advanced-kick-chain',
    'uppercut-speed',
  ];
  const clockFonts = {
    league: '"Cornerwork League Spartan"',
    montserrat: '"Cornerwork Montserrat"',
    barlow: '"Cornerwork Barlow Condensed"',
    allerta: '"Allerta Stencil"',
    keania: '"Keania One"',
  };
  // Each bundled font has different visible numeral proportions. These caps let the
  // largest setting approach the phone edges while retaining a small clipping margin.
  const mobileClockWidthLimits = {
    league: 46,
    montserrat: 41,
    barlow: 61,
    allerta: 41,
    keania: 42,
  };
  let iconThemes = new Map([['default', createIconTheme('default')]]);
  const displayDefaults = {
    clockSize: 100,
    calloutSize: 100,
    clockFont: 'league',
  };
  const soundDefaults = {
    warning: {
      warningSound: 'wood',
      warningVolume: 75,
      warningHits: 2,
      warningSpacing: 200,
      warningPitch: 75,
    },
    start: {
      roundStartSound: 'classic',
      roundStartVolume: 75,
      roundStartHits: 1,
      roundStartSpacing: 300,
      roundStartPitch: 100,
      roundStartDecay: 1000,
    },
    end: {
      roundEndSound: 'boxing',
      roundEndVolume: 75,
      roundEndHits: 2,
      roundEndSpacing: 300,
      roundEndPitch: 100,
      roundEndDecay: 1100,
    },
  };
  let settings = {
    comboCatalogVersion: 3,
    roundStartDefaultV2: true,
    effectVolumeCurveV2: true,
    brandLayoutHeaderV3: true,
    wordSpeechRateScaleV2: true,
    speechGapControlsV2: true,
    voiceSourceDeviceDefaultV1: true,
    trainingMode: 'bag',
    structured: 'off',
    focusedDrill: null,
    skill: 'basic',
    complexity: 'low',
    repeats: 'none',
    movementBetween: 'off',
    progressiveCombos: false,
    adaptivePace: false,
    technicalThemes: false,
    roundFocusPlan: null,
    variationSeed: '',
    unique: 'yes',
    focusEnabled: 'no',
    focuses: ['jabs', 'short', 'mixed'],
    stance: 'orthodox',
    format: 'numbers',
    displayMode: 'standard',
    autoLayout: false,
    panelStartup: 'remember',
    panelOpen: true,
    panelAutoClose: true,
    panelOpenOnPause: true,
    panelOpenOnStop: true,
    landscapeSide: 'clock-left',
    appIconTheme: 'default',
    headerIconShape: 'square',
    brandLayout: 'default',
    compactRoundLabels: false,
    gloveMode: false,
    keepPaused: true,
    recoverSession: true,
    resumeCountdown: true,
    resumeCountdownSeconds: 3,
    restCountdown: true,
    extraRest: true,
    extraRestSeconds: 15,
    pausedPanel: true,
    historyRepeat: true,
    shortcutLabels: true,
    sidebarShortcuts: false,
    showFullscreen: true,
    voice: true,
    voiceSource: 'device',
    bundledVoice: 'bella',
    deviceVoice: '',
    speechRate: 5,
    wordSpeechRate: 5,
    targetGap: 0,
    wordMoveGap: 90,
    volume: 80,
    ...displayDefaults,
    clapperEnabled: true,
    clapperTime: '10',
    ...soundDefaults.warning,
    ...soundDefaults.start,
    ...soundDefaults.end,
    showTimerBar: true,
    showTimeLeft: true,
    secondary: false,
    coachCues: false,
    cueFrequency: 5,
    recoveryInstructions: false,
    guidedBeginner: false,
    advancedCoach: false,
    coachLevel: 0,
    coachTone: 0,
    highContrast: false,
    enhancedEffects: false,
    effectLayers: {},
    endlessMode: false,
    endlessWarmup: 30,
    endlessDifficulty: 'basic',
    buttonTextBrightness: 98,
    whiteOutlineText: false,
    accentColor: 'red',
    includeTypes: ['punch'],
    workout: { rounds: 6, warmupTime: 45, roundTime: 180, restTime: 30, pace: 6 },
    allowedCombos: null,
    shortcuts: { start: 'Space', next: 'N', restart: 'R', mute: 'M', extraRest: '' },
  };
  const appleMobile =
    /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (navigator.standalone === true) document.documentElement.classList.add('ios-standalone');
  const touchGloves = matchMedia('(pointer: coarse)');
  const gloveModeActive = () => touchGloves.matches && settings.gloveMode;
  let running = false,
    phase = 'ready',
    round = 1,
    time = 180,
    tick = null,
    nextTickAt = 0,
    pausedDelay = 1000,
    resumeTimer = null,
    addedRest = 0,
    comboTick = null,
    coachReminderTimer = null,
    coachReminderSpeaking = false,
    drillIntroDone = false,
    drillIntroSpeaking = false,
    drillIntroTimer = null,
    warningPlayed = false,
    primaryHoldTimer = null,
    primaryHoldTriggered = false,
    primaryTouchTap = false,
    wakeLock = null,
    wakeLockPending = false,
    audioContext = null,
    audioSessionClassified = false,
    speechTimers = [],
    deviceSpeechStartTimer = null,
    activeDeviceUtterances = new Set(),
    speechSequence = 0,
    soundTimers = [],
    current = [],
    focusedAssignment = null,
    focusedAssignmentIndex = -1,
    focusedAssignmentDeck = [],
    focusedAssignmentDrillId = '',
    betweenCue = '',
    pendingMovement = '',
    comboVisible = true,
    roundAnnouncementActive = false,
    lastKey = '',
    roundUsed = new Set(),
    repeatLeft = 0,
    comboTotal = 0,
    moveTotal = 0,
    scoreTotal = 0,
    locked = new Set(combos.map((c) => c.id)),
    focusPlan = {},
    blockPlan = {},
    blockIndex = 0,
    combosSinceCue = 0,
    punchOutActive = false,
    punchOutAt = -1,
    punchOutUntil = -1,
    workoutStartedAt = 0,
    log = createTrainingLog(),
    paceOffset = 0,
    pendingPace = 0,
    lastReminder = '',
    completionReported = false;
  let endlessLevelsCompleted = 0,
    endlessRoundFocus = '',
    endlessLastFocusRound = 0,
    endlessPreviousFocus = '',
    endlessRepeatCombo = null;
  let sessionRandomState = 0;
  function createVariationSeed() {
    if (globalThis.crypto?.getRandomValues) {
      const values = new Uint32Array(2);
      globalThis.crypto.getRandomValues(values);
      return values[0].toString(36) + values[1].toString(36);
    }
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
  function seedNumber(value) {
    let hash = 2166136261;
    for (const character of String(value)) {
      hash ^= character.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0 || 1;
  }
  function resetSessionRandom() {
    sessionRandomState = seedNumber(settings.variationSeed || createVariationSeed());
  }
  function sessionRandom() {
    sessionRandomState += 0x6d2b79f5;
    let value = sessionRandomState;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }
  function endlessLevelProfile(level = round) {
    const currentLevel = Math.max(1, Math.floor(Number(level) || 1)),
      workTier = Math.floor((currentLevel - 1) / 3),
      restTier = Math.floor((currentLevel - 1) / 4),
      cadenceTier = Math.floor((currentLevel - 1) / 4),
      progression = settings.endlessDifficulty === 'advanced' ? 'advanced' : 'basic',
      skill =
        progression === 'advanced'
          ? currentLevel <= 2
            ? 'basic'
            : currentLevel <= 6
              ? 'intermediate'
              : 'advanced'
          : currentLevel <= 5
            ? 'basic'
            : currentLevel <= 11
              ? 'intermediate'
              : 'advanced',
      includeTypes = ['punch'];
    if (currentLevel >= 3) includeTypes.push('body');
    if (currentLevel >= 5) includeTypes.push('defense');
    if (currentLevel >= 7) includeTypes.push('footwork');
    return {
      level: currentLevel,
      roundTime: Math.min(300, 60 + workTier * 15),
      restTime: Math.min(60, 20 + restTier * 5),
      pace: Math.max(3, 7 - cadenceTier),
      skill,
      maxMoves: Math.min(8, 2 + workTier),
      includeTypes,
    };
  }
  function resetEndlessFocuses() {
    endlessRoundFocus = '';
    endlessLastFocusRound = 0;
    endlessPreviousFocus = '';
    endlessRepeatCombo = null;
  }
  function planEndlessRoundFocus(level = round) {
    endlessRoundFocus = '';
    endlessRepeatCombo = null;
    if (!settings.endlessMode || level < 3 || level - endlessLastFocusRound < 3) return;
    if (sessionRandom() >= 0.28) return;
    const choices = ['endless-jabs', 'endless-crosses', 'endless-repeat'];
    if (level >= 4) choices.push('endless-hooks');
    if (level >= 5) choices.push('body');
    const fresh = choices.filter((focus) => focus !== endlessPreviousFocus),
      pool = fresh.length ? fresh : choices;
    endlessRoundFocus = pool[Math.floor(sessionRandom() * pool.length)];
    endlessPreviousFocus = endlessRoundFocus;
    endlessLastFocusRound = level;
  }
  function val(id) {
    if (settings.endlessMode) {
      const profile = endlessLevelProfile();
      if (id === 'warmupTime') return Math.max(0, Number(settings.endlessWarmup) || 0);
      if (id === 'roundTime') return profile.roundTime;
      if (id === 'restTime') return profile.restTime;
      if (id === 'pace') return profile.pace;
    }
    const el = $('#' + id);
    return el.classList.contains('time-input') ? +(el.dataset.seconds || 0) : +el.value;
  }
  function restAfterRound(roundNumber) {
    if (settings.endlessMode) return endlessLevelProfile(roundNumber).restTime;
    const schedule = settings.workout?.restSchedule,
      value = Array.isArray(schedule) ? +schedule[roundNumber - 1] : NaN;
    return Number.isFinite(value) ? Math.max(0, value) : val('restTime');
  }
  function restTotal(firstRound = 1, lastRound = val('rounds') - 1) {
    let total = 0;
    for (
      let currentRound = Math.max(1, firstRound);
      currentRound <= Math.min(lastRound, val('rounds') - 1);
      currentRound++
    )
      total += restAfterRound(currentRound);
    return total;
  }
  function saveSettings() {
    try {
      localStorage.setItem('cornerwork-settings', JSON.stringify(settings));
    } catch (e) {}
  }
  const presetFields = [
    'trainingMode',
    'structured',
    'focusedDrill',
    'skill',
    'complexity',
    'repeats',
    'movementBetween',
    'progressiveCombos',
    'adaptivePace',
    'technicalThemes',
    'roundFocusPlan',
    'variationSeed',
    'unique',
    'focusEnabled',
    'stance',
    'format',
    'displayMode',
    'compactRoundLabels',
    'speechRate',
    'wordSpeechRate',
    'targetGap',
    'wordMoveGap',
    'clockSize',
    'clockFont',
    'calloutSize',
    'clapperEnabled',
    'clapperTime',
    'effectVolumeCurveV2',
    'warningSound',
    'warningVolume',
    'warningHits',
    'warningSpacing',
    'warningPitch',
    'roundStartSound',
    'roundStartVolume',
    'roundStartHits',
    'roundStartSpacing',
    'roundStartPitch',
    'roundStartDecay',
    'roundEndSound',
    'roundEndVolume',
    'roundEndHits',
    'roundEndSpacing',
    'roundEndPitch',
    'roundEndDecay',
    'coachCues',
    'cueFrequency',
    'recoveryInstructions',
    'guidedBeginner',
    'highContrast',
  ];
  let presets = [];
  try {
    const stored = JSON.parse(localStorage.getItem('cornerwork-presets'));
    if (Array.isArray(stored))
      presets = stored.map((p) => ({ ...p, updatedAt: Number(p.updatedAt) || 0 }));
  } catch (e) {}
  // Optional account sync and saved workout persistence.
  const firebaseConfig = {
    apiKey: 'AIzaSyBauaNiL69nGyj_ZJiZB91ienhipHGjU1M',
    authDomain: 'cornerwork-c8e9b.firebaseapp.com',
    projectId: 'cornerwork-c8e9b',
    storageBucket: 'cornerwork-c8e9b.firebasestorage.app',
    messagingSenderId: '420962558840',
    appId: '1:420962558840:web:91b294b3e3db551fe49e8d',
  };
  const googleClientId = '420962558840-fisu6dai881btckmoi34pqg5a6f7j678.apps.googleusercontent.com';
  let auth = null,
    db = null,
    cloudUser = null,
    cloudReady = false,
    cloudUnsubscribe = null,
    googleButtonReady = false,
    cloudWritePending = false,
    cloudWriteQueued = false,
    cloudRetryTimer = null;
  const syncDocument = 'cornerwork-sync',
    programProgressDocument = '__program_progress__',
    workoutHistoryDocument = '__workout_history__',
    studioProgramsDocument = 'cornerwork-studio-programs',
    legacyStudioProgramsDocument = '__studio_programs__',
    userDataDocument = 'cornerwork-user-data',
    studioProgramsKey = 'cornerwork-studio-programs',
    studioDeletionsKey = 'cornerwork-studio-program-deletions',
    workoutHistoryKey = 'cornerwork-history',
    workoutHistoryClearedAtKey = 'cornerwork-history-cleared-at',
    customCombosKey = 'cornerwork-custom-combos',
    programVariationsKey = 'cornerwork-program-variations',
    customWorkoutKey = 'cornerwork-custom-workout',
    userDataMetaKey = 'cornerwork-user-data-meta',
    presetDeletionsKey = 'cornerwork-preset-deletions';
  function workoutSnapshot() {
    const config = {};
    presetFields.forEach((k) => (config[k] = settings[k]));
    config.focuses = [...settings.focuses];
    config.includeTypes = [...settings.includeTypes];
    config.roundFocusPlan = Array.isArray(settings.roundFocusPlan)
      ? settings.roundFocusPlan.map((focuses) =>
          Array.isArray(focuses) ? [...focuses] : [focuses],
        )
      : null;
    config.workout = { ...settings.workout };
    config.allowedCombos = Array.isArray(settings.allowedCombos)
      ? [...settings.allowedCombos]
      : null;
    return config;
  }
  // Replays carry training choices only. Display, volume, sounds and keyboard
  // bindings continue to come from the browser that is running the workout.
  function trainingConfig() {
    const config = workoutSnapshot();
    const keys = [
      'trainingMode',
      'structured',
      'focusedDrill',
      'skill',
      'complexity',
      'repeats',
      'movementBetween',
      'progressiveCombos',
      'adaptivePace',
      'technicalThemes',
      'roundFocusPlan',
      'variationSeed',
      'unique',
      'focusEnabled',
      'focuses',
      'includeTypes',
      'workout',
      'allowedCombos',
      'coachCues',
      'cueFrequency',
      'recoveryInstructions',
      'guidedBeginner',
    ];
    return Object.fromEntries(keys.map((key) => [key, config[key]]));
  }
  function applyEffectVolumes(source) {
    for (const key of ['warningVolume', 'roundStartVolume', 'roundEndVolume']) {
      if (!(key in source)) continue;
      let value = Number(source[key]);
      if (!Number.isFinite(value)) value = 75;
      if (!source.effectVolumeCurveV2) {
        // The old 100% reference becomes 75%, including the previous default
        // warning. Keep explicit higher boosts so their new range is available.
        if (key === 'warningVolume' && value === 150) value = 75;
        else if (value <= 100) value = 75 * Math.pow(Math.max(0, value) / 100, 1.25 / 1.8);
      }
      settings[key] = Math.max(0, Math.min(250, Math.round(value / 5) * 5));
    }
    settings.effectVolumeCurveV2 = true;
  }
  function applyWorkout(config) {
    if (!config || typeof config !== 'object') return false;
    if (!('focusedDrill' in config)) settings.focusedDrill = null;
    if (!('roundFocusPlan' in config)) settings.roundFocusPlan = null;
    if (!('variationSeed' in config)) settings.variationSeed = '';
    if (!('adaptivePace' in config)) settings.adaptivePace = false;
    presetFields.forEach((k) => {
      if (k in config) settings[k] = config[k];
    });
    applyEffectVolumes(config);
    if (Array.isArray(config.focuses)) settings.focuses = [...config.focuses];
    if (config.roundFocusPlan === null || Array.isArray(config.roundFocusPlan))
      settings.roundFocusPlan = Array.isArray(config.roundFocusPlan)
        ? config.roundFocusPlan.map((focuses) =>
            Array.isArray(focuses) ? [...focuses] : [focuses],
          )
        : null;
    if (config.punchOuts) {
      settings.focuses = [
        ...new Set([
          ...(settings.focuses || []),
          Number(config.punchOutDuration) >= 30 ? 'punchout30' : 'punchout15',
        ]),
      ];
      settings.focusEnabled = 'yes';
    }
    if (Array.isArray(config.includeTypes) && config.includeTypes.length)
      settings.includeTypes = [...config.includeTypes];
    if (config.workout && typeof config.workout === 'object') {
      settings.workout = { ...settings.workout, ...config.workout };
      if (!Array.isArray(config.workout.restSchedule)) delete settings.workout.restSchedule;
    }
    if (config.allowedCombos === null || Array.isArray(config.allowedCombos))
      settings.allowedCombos = config.allowedCombos === null ? null : [...config.allowedCombos];
    saveSettings();
    return true;
  }
  // A loaded save or shared link is editable, and never completes a previously selected program.
  function loadEditableWorkout(config, name, kind = 'Saved workout') {
    if (!config || typeof config !== 'object') return;
    if (readJsonLocal('cornerwork-setup-mode', 'custom') === 'custom') {
      updateUserDataSection('customWorkout', workoutSnapshot());
    }
    settings.endlessMode = false;
    if (!applyWorkout(config)) return;
    sessionStorage.removeItem('cornerwork-active-program');
    localStorage.setItem('cornerwork-setup-mode', JSON.stringify('mode'));
    localStorage.setItem('cornerwork-active-selection', JSON.stringify({ name, kind, detail: '' }));
    location.reload();
  }
  function savePresets() {
    try {
      localStorage.setItem('cornerwork-presets', JSON.stringify(presets));
    } catch (e) {}
  }
  function normalizeProgramProgress(value) {
    const normalized = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return normalized;
    Object.entries(value).forEach(([programId, sessions]) => {
      const indexes = Array.isArray(sessions)
        ? sessions.map(Number)
        : Array.from({ length: Math.max(0, Number(sessions) || 0) }, (_, index) => index);
      normalized[programId] = [
        ...new Set(indexes.filter((index) => Number.isInteger(index) && index >= 0)),
      ].sort((a, b) => a - b);
    });
    return normalized;
  }
  function mergeProgramProgress(local, remote) {
    const merged = normalizeProgramProgress(local);
    Object.entries(normalizeProgramProgress(remote)).forEach(([programId, sessions]) => {
      merged[programId] = [...new Set([...(merged[programId] || []), ...sessions])].sort(
        (a, b) => a - b,
      );
    });
    return merged;
  }
  function readProgramProgressLocal() {
    try {
      return normalizeProgramProgress(
        JSON.parse(localStorage.getItem('cornerwork-program-progress')),
      );
    } catch (e) {
      return {};
    }
  }
  function sameProgramProgress(left, right) {
    left = normalizeProgramProgress(left);
    right = normalizeProgramProgress(right);
    const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
    return [...keys].every((key) => (left[key] || []).join(',') === (right[key] || []).join(','));
  }
  function saveProgramProgressLocal(progress) {
    const normalized = normalizeProgramProgress(progress);
    try {
      localStorage.setItem('cornerwork-program-progress', JSON.stringify(normalized));
    } catch (e) {}
    return normalized;
  }
  function historyEntryId(entry) {
    if (entry?.id) return String(entry.id);
    return [
      'history',
      Number(entry?.date) || 0,
      Number(entry?.duration || entry?.plannedDuration) || 0,
      Number(entry?.rounds) || 0,
      Number(entry?.combos) || 0,
      Number(entry?.moves) || 0,
      String(entry?.workoutName || entry?.mode || ''),
    ].join('-');
  }
  function normalizeHistoryEntries(value, clearedAt = 0) {
    if (!Array.isArray(value)) return [];
    const entries = new Map();
    value.forEach((entry) => {
      if (!entry || typeof entry !== 'object') return;
      const date = Number(entry.date) || 0;
      if (!date || date <= clearedAt) return;
      const normalized = { ...entry, id: historyEntryId(entry), date };
      entries.set(normalized.id, normalized);
    });
    return [...entries.values()].sort((a, b) => b.date - a.date).slice(0, 500);
  }
  function readHistoryStateLocal() {
    try {
      const clearedAt = Math.max(0, Number(localStorage.getItem(workoutHistoryClearedAtKey)) || 0);
      return {
        entries: normalizeHistoryEntries(
          JSON.parse(localStorage.getItem(workoutHistoryKey) || '[]'),
          clearedAt,
        ),
        clearedAt,
      };
    } catch (e) {
      return { entries: [], clearedAt: 0 };
    }
  }
  function readHistoryStateCloud(value) {
    const payload = value?.config?.payload ?? value?.payload;
    if (typeof payload === 'string') {
      try {
        return JSON.parse(payload);
      } catch (e) {}
    }
    return {
      entries: value?.history ?? value?.entries,
      clearedAt: value?.clearedAt,
    };
  }
  function mergeHistoryState(local, remote) {
    const clearedAt = Math.max(0, Number(local?.clearedAt) || 0, Number(remote?.clearedAt) || 0),
      entries = normalizeHistoryEntries(
        [
          ...(Array.isArray(remote?.entries) ? remote.entries : []),
          ...(Array.isArray(local?.entries) ? local.entries : []),
        ],
        clearedAt,
      );
    return { entries, clearedAt };
  }
  function saveHistoryStateLocal(state) {
    const normalized = mergeHistoryState(state, {});
    try {
      localStorage.setItem(workoutHistoryKey, JSON.stringify(normalized.entries));
      localStorage.setItem(workoutHistoryClearedAtKey, String(normalized.clearedAt));
    } catch (e) {}
    window.dispatchEvent(
      new CustomEvent('cornerwork-history-sync', { detail: normalized.entries }),
    );
    return normalized;
  }
  function sameHistoryState(left, right) {
    const normalize = (state) => {
      const merged = mergeHistoryState(state, {});
      return JSON.stringify({
        clearedAt: merged.clearedAt,
        entries: merged.entries.map((entry) => entry.id).sort(),
      });
    };
    return normalize(left) === normalize(right);
  }
  function normalizeStudioPrograms(value) {
    if (!Array.isArray(value)) return [];
    return value
      .filter(
        (program) =>
          program &&
          typeof program === 'object' &&
          program.id &&
          program.name &&
          program.config?.workout,
      )
      .map((program) => ({
        ...program,
        id: String(program.id),
        name: String(program.name).slice(0, 48),
        updatedAt: Number(program.updatedAt) || 0,
      }));
  }
  function normalizeStudioDeletions(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value)
        .map(([id, timestamp]) => [String(id), Number(timestamp) || 0])
        .filter(([, timestamp]) => timestamp > 0),
    );
  }
  function readStudioStateLocal() {
    try {
      return {
        programs: normalizeStudioPrograms(JSON.parse(localStorage.getItem(studioProgramsKey))),
        deletions: normalizeStudioDeletions(JSON.parse(localStorage.getItem(studioDeletionsKey))),
      };
    } catch (e) {
      return { programs: [], deletions: {} };
    }
  }
  function readStudioStateCloud(value) {
    const payload = value?.config?.payload ?? value?.payload;
    if (typeof payload === 'string') {
      try {
        const parsed = JSON.parse(payload);
        return {
          programs: parsed?.programs,
          deletions: parsed?.deletions,
        };
      } catch (e) {}
    }
    return {
      programs: value?.programs,
      deletions: value?.deletions,
    };
  }
  function mergeStudioState(local, remote) {
    const deletions = { ...normalizeStudioDeletions(local?.deletions) };
    Object.entries(normalizeStudioDeletions(remote?.deletions)).forEach(([id, timestamp]) => {
      deletions[id] = Math.max(deletions[id] || 0, timestamp);
    });
    const programs = new Map();
    [
      ...normalizeStudioPrograms(remote?.programs),
      ...normalizeStudioPrograms(local?.programs),
    ].forEach((program) => {
      const current = programs.get(program.id);
      if (!current || program.updatedAt >= current.updatedAt) programs.set(program.id, program);
    });
    return {
      programs: [...programs.values()]
        .filter((program) => (deletions[program.id] || 0) < program.updatedAt)
        .sort((a, b) => b.updatedAt - a.updatedAt),
      deletions,
    };
  }
  function saveStudioStateLocal(state) {
    const normalized = mergeStudioState(state, {});
    try {
      localStorage.setItem(studioProgramsKey, JSON.stringify(normalized.programs));
      localStorage.setItem(studioDeletionsKey, JSON.stringify(normalized.deletions));
    } catch (e) {}
    window.dispatchEvent(
      new CustomEvent('cornerwork-studio-programs-sync', { detail: normalized.programs }),
    );
    return normalized;
  }
  function sameStudioState(left, right) {
    const normalize = (state) => {
      const merged = mergeStudioState(state, {});
      return JSON.stringify({
        programs: [...merged.programs].sort((a, b) => a.id.localeCompare(b.id)),
        deletions: Object.fromEntries(Object.entries(merged.deletions).sort()),
      });
    };
    return normalize(left) === normalize(right);
  }
  function readProgramProgressCloud(value) {
    const payload = value?.config?.payload ?? value?.payload;
    if (typeof payload === 'string') {
      try {
        return normalizeProgramProgress(JSON.parse(payload)?.progress);
      } catch (e) {}
    }
    return normalizeProgramProgress(value?.progress);
  }
  function readJsonLocal(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch (e) {
      return fallback;
    }
  }
  function normalizeCustomCombos(value) {
    if (!Array.isArray(value)) return [];
    return value
      .filter(
        (combo) =>
          combo && combo.id && combo.n && Array.isArray(combo.m) && Array.isArray(combo.types),
      )
      .map((combo) => ({
        ...combo,
        id: String(combo.id),
        n: String(combo.n).slice(0, 60),
        m: combo.m.slice(0, 12),
        types: [...new Set(combo.types)],
        level: Math.min(3, Math.max(1, Number(combo.level) || 1)),
        custom: true,
      }));
  }
  function normalizeProgramVariations(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key, seed]) => key && typeof seed === 'string')
        .map(([key, seed]) => [String(key), seed]),
    );
  }
  function normalizeCustomWorkout(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const clean = JSON.parse(JSON.stringify(value));
    [
      'displayMode',
      'autoLayout',
      'panelStartup',
      'panelOpen',
      'panelAutoClose',
      'panelOpenOnPause',
      'panelOpenOnStop',
      'landscapeSide',
      'compactRoundLabels',
      'clockSize',
      'clockFont',
      'calloutSize',
      'statsSize',
      'showTimerBar',
      'highContrast',
      'enhancedEffects',
      'effectStyle',
      'effectMotion',
      'effectLayers',
      'advancedCoach',
      'coachLevel',
      'coachTone',
      'fireHeight',
      'background',
      'gloveMode',
      'resumeCountdown',
      'resumeCountdownSeconds',
      'extraRest',
      'extraRestSeconds',
      'restCountdown',
      'keepPaused',
      'recoverSession',
      'pausedPanel',
      'historyRepeat',
    ].forEach((key) => delete clean[key]);
    return clean;
  }
  function userDataSectionEmpty(section, value) {
    if (section === 'customCombos') return !Array.isArray(value) || !value.length;
    if (section === 'programVariations')
      return !value || typeof value !== 'object' || !Object.keys(value).length;
    return !value || typeof value !== 'object';
  }
  function normalizeUserData(value) {
    const meta =
        value?.updatedAt && typeof value.updatedAt === 'object' && !Array.isArray(value.updatedAt)
          ? value.updatedAt
          : {},
      normalized = {
        customCombos: normalizeCustomCombos(value?.customCombos),
        programVariations: normalizeProgramVariations(value?.programVariations),
        customWorkout: normalizeCustomWorkout(value?.customWorkout),
        updatedAt: {},
      };
    ['customCombos', 'programVariations', 'customWorkout'].forEach((section) => {
      const timestamp = Math.max(0, Number(meta[section]) || 0);
      normalized.updatedAt[section] =
        timestamp || (userDataSectionEmpty(section, normalized[section]) ? 0 : 1);
    });
    return normalized;
  }
  function readUserDataLocal() {
    return normalizeUserData({
      customCombos,
      programVariations: readJsonLocal(programVariationsKey, {}),
      customWorkout: readJsonLocal(customWorkoutKey, null),
      updatedAt: readJsonLocal(userDataMetaKey, {}),
    });
  }
  function readUserDataCloud(value) {
    const payload = value?.config?.payload ?? value?.payload;
    if (typeof payload === 'string') {
      try {
        return normalizeUserData(JSON.parse(payload));
      } catch (e) {}
    }
    return normalizeUserData(value);
  }
  function mergeUserData(local, remote) {
    local = normalizeUserData(local);
    remote = normalizeUserData(remote);
    const merged = { updatedAt: {} };
    ['customCombos', 'programVariations', 'customWorkout'].forEach((section) => {
      const localTime = local.updatedAt[section] || 0,
        remoteTime = remote.updatedAt[section] || 0,
        useRemote =
          remoteTime > localTime ||
          (remoteTime === localTime &&
            userDataSectionEmpty(section, local[section]) &&
            !userDataSectionEmpty(section, remote[section]));
      merged[section] = useRemote ? remote[section] : local[section];
      merged.updatedAt[section] = Math.max(localTime, remoteTime);
    });
    return normalizeUserData(merged);
  }
  function sameUserData(left, right) {
    return JSON.stringify(normalizeUserData(left)) === JSON.stringify(normalizeUserData(right));
  }
  function saveUserDataLocal(state) {
    const normalized = normalizeUserData(state),
      previousCustomIds = new Set(customCombos.map((combo) => combo.id));
    customCombos = normalized.customCombos;
    try {
      localStorage.setItem(customCombosKey, JSON.stringify(customCombos));
      localStorage.setItem(programVariationsKey, JSON.stringify(normalized.programVariations));
      if (normalized.customWorkout)
        localStorage.setItem(customWorkoutKey, JSON.stringify(normalized.customWorkout));
      else localStorage.removeItem(customWorkoutKey);
      localStorage.setItem(userDataMetaKey, JSON.stringify(normalized.updatedAt));
    } catch (e) {}
    for (let index = combos.length - 1; index >= 0; index--)
      if (combos[index].custom) combos.splice(index, 1);
    combos.push(...customCombos);
    previousCustomIds.forEach((id) => locked.delete(id));
    // Syncing a workout must not switch on custom combos the user unchecked.
    customCombos.forEach(({ id }) => {
      if (
        !settings.allowedCombos ||
        settings.allowedCombos.includes(id) ||
        !previousCustomIds.has(id)
      )
        locked.add(id);
    });
    if (Array.isArray(settings.allowedCombos)) {
      settings.allowedCombos = settings.allowedCombos.filter(
        (id) => !previousCustomIds.has(id) || customCombos.some((combo) => combo.id === id),
      );
      customCombos.forEach((combo) => {
        if (!previousCustomIds.has(combo.id) && !settings.allowedCombos.includes(combo.id))
          settings.allowedCombos.push(combo.id);
      });
      saveSettings();
    }
    renderComboList();
    return normalized;
  }
  function updateUserDataSection(section, value, syncNow = true) {
    if (!['customCombos', 'programVariations', 'customWorkout'].includes(section)) return;
    const state = readUserDataLocal();
    state[section] = value;
    state.updatedAt[section] = Date.now();
    const saved = saveUserDataLocal(state);
    if (syncNow) saveUserDataToCloud(saved, true);
    return saved;
  }
  function normalizePresetDeletions(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value)
        .map(([id, timestamp]) => [String(id), Math.max(0, Number(timestamp) || 0)])
        .filter(([, timestamp]) => timestamp > 0)
        .sort((left, right) => right[1] - left[1])
        .slice(0, 1000),
    );
  }
  function readPresetDeletionsLocal() {
    return normalizePresetDeletions(readJsonLocal(presetDeletionsKey, {}));
  }
  function savePresetDeletionsLocal(value) {
    const normalized = normalizePresetDeletions(value);
    try {
      localStorage.setItem(presetDeletionsKey, JSON.stringify(normalized));
    } catch (e) {}
    return normalized;
  }
  function normalizeSyncedPresets(value) {
    if (!Array.isArray(value)) return [];
    return value
      .filter((preset) => preset && preset.id && preset.name && preset.config)
      .map((preset) => ({
        ...preset,
        id: String(preset.id),
        name: String(preset.name).slice(0, 80),
        updatedAt: Math.max(0, Number(preset.updatedAt) || 0),
      }));
  }
  function mergePresetState(localPresets, localDeletions, remotePresets, remoteDeletions) {
    const deletions = { ...normalizePresetDeletions(localDeletions) };
    Object.entries(normalizePresetDeletions(remoteDeletions)).forEach(([id, timestamp]) => {
      deletions[id] = Math.max(deletions[id] || 0, timestamp);
    });
    const merged = new Map();
    [...normalizeSyncedPresets(remotePresets), ...normalizeSyncedPresets(localPresets)].forEach(
      (preset) => {
        const current = merged.get(preset.id);
        if (!current || preset.updatedAt >= current.updatedAt) merged.set(preset.id, preset);
      },
    );
    return {
      presets: [...merged.values()]
        .filter((preset) => !deletions[preset.id] || deletions[preset.id] < preset.updatedAt)
        .sort(
          (left, right) =>
            Number(Boolean(right.favorite)) - Number(Boolean(left.favorite)) ||
            right.updatedAt - left.updatedAt,
        ),
      deletions,
    };
  }
  function normalizeCloudBundle(value = {}) {
    const presetState = mergePresetState(value.presets, value.presetDeletions, [], {});
    return {
      schemaVersion: 2,
      presets: presetState.presets,
      presetDeletions: presetState.deletions,
      progress: normalizeProgramProgress(value.progress),
      history: mergeHistoryState(value.history, {}),
      studio: mergeStudioState(value.studio, {}),
      userData: normalizeUserData(value.userData),
    };
  }
  function readCloudBundle(value) {
    const payload = value?.config?.payload ?? value?.payload;
    if (typeof payload !== 'string') return null;
    try {
      const parsed = JSON.parse(payload);
      return Number(parsed?.schemaVersion) >= 2 ? normalizeCloudBundle(parsed) : null;
    } catch (e) {
      return null;
    }
  }
  function readLocalCloudBundle() {
    return normalizeCloudBundle({
      presets,
      presetDeletions: readPresetDeletionsLocal(),
      progress: readProgramProgressLocal(),
      history: readHistoryStateLocal(),
      studio: readStudioStateLocal(),
      userData: readUserDataLocal(),
    });
  }
  function mergeCloudBundles(local, remote) {
    local = normalizeCloudBundle(local);
    remote = normalizeCloudBundle(remote);
    const presetState = mergePresetState(
      local.presets,
      local.presetDeletions,
      remote.presets,
      remote.presetDeletions,
    );
    return normalizeCloudBundle({
      presets: presetState.presets,
      presetDeletions: presetState.deletions,
      progress: mergeProgramProgress(local.progress, remote.progress),
      history: mergeHistoryState(local.history, remote.history),
      studio: mergeStudioState(local.studio, remote.studio),
      userData: mergeUserData(local.userData, remote.userData),
    });
  }
  function stableStringify(value) {
    if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
    if (value && typeof value === 'object')
      return (
        '{' +
        Object.keys(value)
          .sort()
          .map((key) => JSON.stringify(key) + ':' + stableStringify(value[key]))
          .join(',') +
        '}'
      );
    return JSON.stringify(value);
  }
  function sameCloudBundle(left, right) {
    return (
      stableStringify(normalizeCloudBundle(left)) === stableStringify(normalizeCloudBundle(right))
    );
  }
  function applyCloudBundle(bundle) {
    const normalized = normalizeCloudBundle(bundle);
    presets = normalized.presets;
    sortPresets();
    savePresets();
    savePresetDeletionsLocal(normalized.presetDeletions);
    renderPresets();
    saveProgramProgressLocal(normalized.progress);
    saveHistoryStateLocal(normalized.history);
    saveStudioStateLocal(normalized.studio);
    saveUserDataLocal(normalized.userData);
    window.dispatchEvent(
      new CustomEvent('cornerwork-program-progress-sync', { detail: normalized.progress }),
    );
    return normalized;
  }
  function cloudStatus(title, detail, error = false) {
    const el = $('#cloudStatus');
    el.classList.toggle('cloud-error', error);
    $('#cloudAccount').classList.toggle('connected', !!cloudUser && !error);
    el.innerHTML = '<strong>' + safeText(title) + '</strong>' + safeText(detail);
  }
  function queueCloudSync() {
    if (!cloudUser || !db) return;
    cloudWriteQueued = true;
    if (cloudReady) flushCloudSync();
  }
  async function flushCloudSync() {
    if (
      !cloudUser ||
      !db ||
      !cloudReady ||
      cloudWritePending ||
      cloudRetryTimer ||
      !cloudWriteQueued
    )
      return;
    cloudWritePending = true;
    cloudWriteQueued = false;
    const user = cloudUser,
      bundle = readLocalCloudBundle();
    try {
      await setDoc(doc(db, 'users', user.uid, 'workouts', syncDocument), {
        name: 'Cornerwork synced data',
        config: {
          type: 'cornerwork-sync',
          formatVersion: 2,
          payload: JSON.stringify(bundle),
        },
        note: '',
        favorite: false,
        updatedAt: Date.now(),
      });
      clearTimeout(cloudRetryTimer);
      cloudRetryTimer = null;
      if (cloudUser?.uid === user.uid)
        cloudStatus('All data synced', user.email || 'Google account connected');
    } catch (error) {
      console.error('Cornerwork cloud sync failed', error);
      cloudWriteQueued = true;
      cloudStatus('Sync retrying', 'Your data is safe on this device', true);
      clearTimeout(cloudRetryTimer);
      cloudRetryTimer = setTimeout(() => {
        cloudRetryTimer = null;
        flushCloudSync();
      }, 5000);
    } finally {
      cloudWritePending = false;
      if (cloudWriteQueued && !cloudRetryTimer) queueMicrotask(flushCloudSync);
    }
  }
  function savePresetToCloud(preset) {
    const deletions = readPresetDeletionsLocal();
    delete deletions[preset.id];
    savePresetDeletionsLocal(deletions);
    queueCloudSync();
  }
  function saveProgramProgressToCloud() {
    queueCloudSync();
  }
  function saveHistoryToCloud() {
    queueCloudSync();
  }
  function saveStudioProgramsToCloud() {
    queueCloudSync();
  }
  function saveUserDataToCloud() {
    queueCloudSync();
  }
  function deletePresetFromCloud(id) {
    const deletions = readPresetDeletionsLocal();
    deletions[id] = Date.now();
    savePresetDeletionsLocal(deletions);
    queueCloudSync();
  }
  function beginCloudSync(user) {
    if (cloudUnsubscribe) cloudUnsubscribe();
    clearTimeout(cloudRetryTimer);
    cloudRetryTimer = null;
    cloudUser = user;
    cloudReady = false;
    cloudWritePending = false;
    cloudWriteQueued = false;
    cloudStatus('Syncing…', user.email || 'Google account connected');
    const ref = collection(db, 'users', user.uid, 'workouts');
    cloudUnsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        const unifiedSnapshot = snapshot.docs.find((item) => item.id === syncDocument);
        let remoteBundle = readCloudBundle(unifiedSnapshot?.data());
        if (!remoteBundle) {
          const progressSnapshot = snapshot.docs.find(
              (item) => item.id === programProgressDocument,
            ),
            historySnapshot = snapshot.docs.find((item) => item.id === workoutHistoryDocument),
            studioSnapshot =
              snapshot.docs.find((item) => item.id === studioProgramsDocument) ||
              snapshot.docs.find((item) => item.id === legacyStudioProgramsDocument),
            userDataSnapshot = snapshot.docs.find((item) => item.id === userDataDocument),
            legacyPresets = snapshot.docs
              .filter(
                (item) =>
                  item.id !== syncDocument &&
                  item.id !== programProgressDocument &&
                  item.id !== workoutHistoryDocument &&
                  item.id !== studioProgramsDocument &&
                  item.id !== legacyStudioProgramsDocument &&
                  item.id !== userDataDocument,
              )
              .map((item) => ({
                id: item.id,
                ...item.data(),
                updatedAt: Number(item.data().updatedAt) || 0,
              }))
              .filter((preset) => preset.name && preset.config);
          remoteBundle = normalizeCloudBundle({
            presets: legacyPresets,
            progress: readProgramProgressCloud(progressSnapshot?.data()),
            history: readHistoryStateCloud(historySnapshot?.data()),
            studio: readStudioStateCloud(studioSnapshot?.data()),
            userData: readUserDataCloud(userDataSnapshot?.data()),
          });
        }
        const merged = mergeCloudBundles(readLocalCloudBundle(), remoteBundle);
        applyCloudBundle(merged);
        cloudReady = true;
        if (!unifiedSnapshot || !sameCloudBundle(remoteBundle, merged)) queueCloudSync();
        else cloudStatus('All data synced', user.email || 'Google account connected');
      },
      (error) => {
        console.error('Cornerwork cloud listener failed', error);
        cloudReady = false;
        cloudStatus('Sync unavailable', 'Your data is safe on this device', true);
      },
    );
  }
  async function acceptGoogleCredential(response) {
    if (!response?.credential || !auth) return;
    cloudStatus('Signing in…', 'Connecting workouts, history, Studio programs, and progress');
    try {
      const result = await signInWithCredential(
        auth,
        GoogleAuthProvider.credential(response.credential),
      );
      if (result.user && result.user.uid !== cloudUser?.uid) beginCloudSync(result.user);
    } catch (e) {
      cloudStatus('Could not sign in', 'Please try again', true);
    }
  }
  function initGoogleSignIn() {
    if (googleButtonReady || !auth) return;
    if (!window.google?.accounts?.id) {
      $('#googleIdentityScript').addEventListener('load', initGoogleSignIn, { once: true });
      return;
    }
    google.accounts.id.initialize({
      client_id: googleClientId,
      callback: acceptGoogleCredential,
      auto_select: false,
      cancel_on_tap_outside: true,
    });
    google.accounts.id.renderButton($('#googleSignIn'), {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      shape: 'rectangular',
      text: 'signin_with',
      logo_alignment: 'left',
      width: 250,
    });
    googleButtonReady = true;
  }
  // Keep local training usable even when Google's SDKs are slow or unavailable.
  let GoogleAuthProvider, signInWithCredential, signOut, collection, doc, onSnapshot, setDoc;
  async function initCloud() {
    try {
      const sdk = 'https://www.gstatic.com/firebasejs/12.18.0/';
      const [{ initializeApp }, authSdk, storeSdk] = await Promise.all([
        import(sdk + 'firebase-app.js'),
        import(sdk + 'firebase-auth.js'),
        import(sdk + 'firebase-firestore.js'),
      ]);
      const { getAuth, onAuthStateChanged } = authSdk;
      const { getFirestore } = storeSdk;
      ({ GoogleAuthProvider, signInWithCredential, signOut } = authSdk);
      ({ collection, doc, onSnapshot, setDoc } = storeSdk);
      const app = initializeApp(firebaseConfig);
      auth = getAuth(app);
      db = getFirestore(app);
      initGoogleSignIn();
      onAuthStateChanged(auth, (user) => {
        if (user) {
          $('#googleSignIn').classList.add('hidden');
          $('#googleSignOut').classList.remove('hidden');
          if (cloudUser?.uid !== user.uid) beginCloudSync(user);
        } else {
          if (cloudUnsubscribe) {
            cloudUnsubscribe();
            cloudUnsubscribe = null;
          }
          cloudUser = null;
          cloudReady = false;
          cloudWriteQueued = false;
          clearTimeout(cloudRetryTimer);
          cloudRetryTimer = null;
          $('#googleSignIn').classList.remove('hidden');
          $('#googleSignOut').classList.add('hidden');
          cloudStatus('Saved on this device', 'Google sign-in is optional');
          initGoogleSignIn();
        }
      });
    } catch (e) {
      cloudStatus(
        'Cloud sync unavailable',
        'Workouts, history, and progress still save on this device',
        true,
      );
    }
  }
  function shareCode(value) {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    let binary = '';
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function readShare(code) {
    try {
      const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/')),
        bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) {
      return null;
    }
  }
  function safeText(value) {
    return String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  }
  function uiIcon(name, className = '') {
    const classes = className ? 'ui-icon ' + className : 'ui-icon';
    return (
      '<svg class="' +
      classes +
      '" aria-hidden="true" focusable="false"><use href="assets/icons/ui-icons.svg#icon-' +
      name +
      '"></use></svg>'
    );
  }
  function renderVolumeIcon() {
    const name =
      settings.volume === 0 ? 'volume-off' : settings.volume < 50 ? 'volume-low' : 'volume-high';
    $('#volumeIcon').innerHTML = uiIcon(name);
    $('#audioCheck').disabled = settings.volume <= 0;
    if (settings.volume <= 0) stopAudioCheck();
  }
  function sortPresets() {
    presets.sort(
      (a, b) =>
        Number(Boolean(b.favorite)) - Number(Boolean(a.favorite)) ||
        (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0),
    );
    return presets;
  }
  function renderPresets() {
    const list = $('#presetList');
    sortPresets();
    if (!presets.length) {
      list.innerHTML = '<div class="preset-empty">Your saved workouts will appear here.</div>';
      return;
    }
    list.innerHTML = presets
      .map(
        (p) =>
          '<div class="preset-item"><span class="preset-name" title="' +
          safeText(p.name) +
          '">' +
          safeText(p.name) +
          '</span><span class="preset-actions"><button data-load="' +
          p.id +
          '">Load</button><button data-share="' +
          p.id +
          '">Share</button><button class="delete-preset" data-delete="' +
          p.id +
          '" aria-label="Delete ' +
          safeText(p.name) +
          '">' +
          uiIcon('trash', 'small-icon') +
          '</button></span></div>',
      )
      .join('');
    list.querySelectorAll('[data-load]').forEach(
      (b) =>
        (b.onclick = () => {
          const p = presets.find((x) => x.id === b.dataset.load);
          if (p) loadEditableWorkout(p.config, p.name);
        }),
    );
    list.querySelectorAll('[data-share]').forEach(
      (b) =>
        (b.onclick = async () => {
          const p = presets.find((x) => x.id === b.dataset.share);
          if (!p) return;
          const url =
            location.origin +
            location.pathname +
            '#workout=' +
            shareCode({ name: p.name, config: p.config });
          try {
            await navigator.clipboard.writeText(url);
            const old = b.textContent;
            b.textContent = 'Copied';
            setTimeout(() => (b.textContent = old), 1400);
          } catch (e) {
            prompt('Copy this workout link', url);
          }
        }),
    );
    list.querySelectorAll('[data-delete]').forEach(
      (b) =>
        (b.onclick = () => {
          const p = presets.find((x) => x.id === b.dataset.delete);
          if (p && confirm('Delete "' + p.name + '"?')) {
            presets = presets.filter((x) => x.id !== p.id);
            savePresets();
            deletePresetFromCloud(p.id);
            renderPresets();
            render();
          }
        }),
    );
  }
  async function syncWakeLock() {
    if (!('wakeLock' in navigator)) return;
    if ((running || resumeTimer !== null) && document.visibilityState === 'visible') {
      if (wakeLock || wakeLockPending) return;
      wakeLockPending = true;
      try {
        const lock = await navigator.wakeLock.request('screen');
        if ((running || resumeTimer !== null) && document.visibilityState === 'visible') {
          wakeLock = lock;
          lock.addEventListener('release', () => {
            if (wakeLock === lock) wakeLock = null;
          });
        } else await lock.release();
      } catch (e) {
      } finally {
        wakeLockPending = false;
      }
    } else if (wakeLock) {
      const lock = wakeLock;
      wakeLock = null;
      try {
        await lock.release();
      } catch (e) {}
    }
  }
  function fmt(s) {
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function parseTime(raw) {
    const text = String(raw).trim();
    if (/^\d+:\d{1,2}$/.test(text)) {
      const [m, s] = text.split(':').map(Number);
      return m * 60 + s;
    }
    const n = Number(text);
    return Number.isFinite(n) ? n : null;
  }
  function totalFmt(s) {
    const h = Math.floor(s / 3600),
      m = Math.floor((s % 3600) / 60),
      sec = s % 60;
    return h
      ? h + ':' + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0')
      : m + ':' + String(sec).padStart(2, '0');
  }
  function isOn(id) {
    return $('#' + id).classList.contains('on');
  }
  function orient(text) {
    const lead = settings.stance === 'southpaw' ? 'Right' : 'Left',
      rear = settings.stance === 'southpaw' ? 'Left' : 'Right';
    return text.replace(/\bLead\b/g, lead).replace(/\bRear\b/g, rear);
  }
  function moveName(x) {
    let text;
    if (typeof x === 'number') text = names[x];
    else if (x.startsWith('body ')) text = names[+x.slice(-1)] + ' to body';
    else text = x.replace(/\b\w/g, (c) => c.toUpperCase());
    return text;
  }
  function phrase(x) {
    return orient(moveName(x));
  }
  function numbered(x) {
    if (typeof x === 'number') return String(x);
    if (x === 'jab feint') return '1 Feint';
    if (x.startsWith('body ')) return x.slice(-1) + ' Body';
    if (x.startsWith('head ')) return x.slice(-1) + ' Head';
    return phrase(x);
  }
  function spoken(c) {
    return c.map(settings.format === 'numbers' ? numbered : phrase).join(', ');
  }
  function displayKey(k) {
    return k === 'Space' ? 'Space' : k.replace('Arrow', '');
  }
  function keyOf(c) {
    return c.join('|');
  }
  function included() {
    if (settings.endlessMode) return new Set(endlessLevelProfile().includeTypes);
    return new Set($$('#include .active').map((b) => b.dataset.type));
  }
  function selectedLevel() {
    if (settings.endlessMode)
      return { basic: 1, intermediate: 2, advanced: 3 }[endlessLevelProfile().skill];
    return { basic: 1, intermediate: 2, advanced: 3 }[settings.skill];
  }
  function moveLimit() {
    return settings.endlessMode
      ? endlessLevelProfile().maxMoves
      : { low: 3, medium: 5, high: 9 }[settings.complexity];
  }
  function visibleCombos() {
    const inc = included(),
      level = selectedLevel(),
      max = moveLimit();
    return combos.filter(
      (c) =>
        c.level <= level &&
        c.m.length <= max &&
        (!c.endlessOnly || settings.endlessMode) &&
        c.types.every((t) => inc.has(t)),
    );
  }
  const defenseMove = (x) =>
      typeof x === 'string' && /(slip|roll|pull|block|parry|check|catch)/i.test(x),
    footworkMove = (x) =>
      typeof x === 'string' && /(step|pivot|circle|angle|shuffle|cut off)/i.test(x),
    bodyMove = (x) => typeof x === 'string' && x.startsWith('body '),
    punchMove = (x) =>
      typeof x === 'number' || bodyMove(x) || (typeof x === 'string' && x.startsWith('head '));
  function movementCompatible(c, movement) {
    if (!movement) return true;
    if (movement === 'circle' || movement === 'angle') return c.types.includes('footwork');
    if (movement === 'head') return c.types.includes('defense');
    if (movement === 'attack' || movement === 'feint') return c.types.includes('punch');
    return true;
  }
  function equipmentWeight(c) {
    if (settings.trainingMode === 'bag') {
      let weight = 1;
      if (c.types.includes('body')) weight += 2;
      if (c.m.some((x) => [2, 3, 4, 5, 6, 'body 2', 'body 3', 'body 4'].includes(x))) weight += 1.2;
      if (matchesFocus(c, 'inside')) weight += 0.8;
      if (c.types.includes('footwork')) weight *= 0.65;
      if (c.types.includes('defense')) weight *= 0.8;
      return Math.max(0.25, weight);
    }
    if (settings.trainingMode === 'shadow') {
      let weight = 1;
      if (c.types.includes('defense')) weight += 2;
      if (c.types.includes('footwork')) weight += 2;
      if (matchesFocus(c, 'enterexit') || matchesFocus(c, 'finishfootwork')) weight += 1;
      if (matchesFocus(c, 'inside')) weight *= 0.7;
      return Math.max(0.3, weight);
    }
    return 1;
  }
  function equipmentSubset(pool) {
    if (settings.endlessMode) return pool;
    if (settings.trainingMode === 'general' || pool.length < 2) return pool;
    const preferred = pool.filter((c) =>
        settings.trainingMode === 'bag'
          ? c.types.includes('body') ||
            matchesFocus(c, 'inside') ||
            (!c.types.includes('defense') && !c.types.includes('footwork'))
          : c.types.includes('defense') || c.types.includes('footwork'),
      ),
      other = pool.filter((c) => !preferred.includes(c));
    if (preferred.length < 2 || !other.length) return pool;
    return sessionRandom() < 0.75 ? preferred : other;
  }
  function endlessPick(pool) {
    const profile = endlessLevelProfile(),
      progress = Math.min(1, (profile.level - 1) / 10),
      easyChance = 0.7 - progress * 0.45,
      hardChance = 0.05 + progress * 0.4,
      easy = pool.filter((combo) => combo.m.length <= 2),
      hard = pool.filter((combo) => combo.m.length >= Math.max(3, profile.maxMoves - 1)),
      middle = pool.filter((combo) => !easy.includes(combo) && !hard.includes(combo)),
      roll = sessionRandom();
    let band = roll < easyChance ? easy : roll < easyChance + hardChance ? hard : middle;
    if (!band.length)
      band = middle.length ? middle : easy.length ? easy : hard.length ? hard : pool;
    return band[Math.floor(sessionRandom() * band.length)];
  }
  function weightedPick(pool) {
    if (settings.endlessMode) return endlessPick(pool);
    const weights = pool.map(equipmentWeight),
      total = weights.reduce((sum, value) => sum + value, 0);
    let roll = sessionRandom() * total;
    for (let i = 0; i < pool.length; i++) {
      roll -= weights[i];
      if (roll <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }
  // Combo filtering, weighting, and focus planning.
  function available() {
    let pool = visibleCombos().filter((c) => settings.endlessMode || locked.has(c.id));
    // Never bypass skill and complexity filters when the user has no compatible combos.
    const focuses = activeFocuses();
    if (focuses.length && !focuses.includes('freestyle')) {
      const focused = pool.filter((c) => focuses.some((f) => matchesFocus(c, f)));
      if (focused.length) pool = focused;
    }
    if (!settings.endlessMode && settings.progressiveCombos) {
      const max = moveLimit(),
        total = Math.max(1, val('rounds')),
        cap = Math.min(
          max,
          2 + Math.floor(((round - 1) * Math.max(0, max - 2)) / Math.max(1, total - 1)),
        ),
        floor = Math.max(1, cap - 1),
        progressive = pool.filter((c) => c.m.length >= floor && c.m.length <= cap);
      if (progressive.length) pool = progressive;
    }
    if (pendingMovement) {
      const compatible = pool.filter((c) => movementCompatible(c, pendingMovement));
      if (compatible.length) pool = compatible;
    }
    return pool;
  }
  function activeFocuses() {
    if (settings.endlessMode) return endlessRoundFocus ? [endlessRoundFocus] : [];
    if (settings.structured !== 'off' && phase === 'work')
      return blockPlan[round]?.[blockIndex] || [];
    return focusPlan[round] || [];
  }
  // A three-round lesson uses the regular filters, seeded shuffle and callout engine.
  // Keep the names + numbers display local to the lesson, including saved replays.
  const firstRounds = new Map([
    [
      'first-jab',
      {
        combos: ['jab', 'double-jab-only'],
        title: 'Jab variations',
        short: 'Jab',
        goal: 'Bring the jab back to guard',
      },
    ],
    [
      'first-cross',
      {
        combos: ['one-two', 'double-jab', 'jab-reset'],
        title: 'Straight punches',
        short: 'Cross',
        goal: 'Add the cross after your jab',
      },
    ],
    [
      'first-hook',
      {
        combos: ['hook-finish', 'one-two'],
        title: 'Hook focus',
        short: 'Hook',
        goal: 'Add a short lead hook',
      },
    ],
  ]);
  function lessonRound(number = round) {
    if (settings.endlessMode || settings.focusEnabled !== 'yes') return;
    return firstRounds.get(settings.roundFocusPlan?.[number - 1]?.[0]);
  }
  function matchesFocus(c, f) {
    if (firstRounds.has(f)) return firstRounds.get(f).combos.includes(c.id);
    const firstBody = c.m.findIndex(bodyMove),
      lastBody = c.m.findLastIndex
        ? c.m.findLastIndex(bodyMove)
        : c.m.map(bodyMove).lastIndexOf(true),
      firstDefense = c.m.findIndex(defenseMove),
      last = c.m[c.m.length - 1];
    if (f === 'endless-jabs')
      return c.m.some((x) => x === 1 || x === 'body 1' || x === 'jab feint');
    if (f === 'endless-crosses') return c.m.some((x) => x === 2 || x === 'body 2');
    if (f === 'endless-hooks') return c.m.some((x) => [3, 4, 'body 3', 'body 4'].includes(x));
    if (f === 'endless-repeat') return true;
    if (f === 'jabs') return c.m.filter((x) => x === 1 || x === 'body 1').length >= 2;
    if (f === 'straight')
      return c.m.some((x) => x === 1 || x === 2 || x === 'body 1' || x === 'body 2');
    if (f === 'hooks')
      return c.m.some((x) => x === 3 || x === 4 || x === 'body 3' || x === 'body 4');
    if (f === 'short' || f === 'speed') return c.m.length <= 3;
    if (f === 'mixed') return c.types.length > 1 || c.m.length >= 3;
    if (f === 'explosive' || f === 'punchout15' || f === 'punchout30')
      return c.m.length >= 2 && c.m.length <= 3 && c.types.includes('punch');
    if (f === 'high') return c.m.length >= 3;
    if (f === 'power')
      return c.m.some((x) => [2, 3, 4, 'body 3', 'body 4', 'rear kick'].includes(x));
    if (f === 'defense') return c.types.includes('defense');
    if (f === 'footwork' || f === 'movement') return c.types.includes('footwork');
    if (f === 'body') return firstBody >= 0;
    if (f === 'headbody') return firstBody > 0 && c.m.slice(0, firstBody).some(punchMove);
    if (f === 'bodyhead') return lastBody >= 0 && c.m.slice(lastBody + 1).some(punchMove);
    if (f === 'enterexit')
      return (
        c.m.some((x) => typeof x === 'string' && /step in/i.test(x)) &&
        c.m.some((x) => typeof x === 'string' && /(step out|pivot|angle)/i.test(x))
      );
    if (f === 'counterdefense')
      return firstDefense >= 0 && c.m.slice(firstDefense + 1).some(punchMove);
    if (f === 'finishdefense') return defenseMove(last);
    if (f === 'finishfootwork') return footworkMove(last);
    if (f === 'doublelead')
      return c.m.filter((x) => [1, 3, 5, 'body 1', 'body 3'].includes(x)).length >= 2;
    if (f === 'rearcounter')
      return (
        firstDefense >= 0 &&
        c.m.slice(firstDefense + 1).some((x) => [2, 4, 6, 'body 2', 'body 4'].includes(x))
      );
    if (f === 'backward')
      return (
        c.m.some((x) => typeof x === 'string' && /(step back|step out)/i.test(x)) &&
        c.types.includes('punch')
      );
    if (f === 'cutoff')
      return (
        c.m.some(
          (x) => typeof x === 'string' && /(pivot|circle|angle|step (left|right))/i.test(x),
        ) && c.types.includes('punch')
      );
    if (f === 'longrange')
      return c.m.some((x) => x === 1 || x === 2) && !c.m.some((x) => [3, 4, 5, 6].includes(x));
    if (f === 'uppercuts') return c.m.some((x) => x === 5 || x === 6);
    if (f === 'inside')
      return c.m.some((x) =>
        [
          3,
          4,
          5,
          6,
          'body 3',
          'body 4',
          'lead knee',
          'rear knee',
          'lead elbow',
          'rear elbow',
        ].includes(x),
      );
    if (f === 'kicks') return c.types.includes('kick');
    if (f === 'kickmix') return c.types.includes('kick') && c.types.includes('punch');
    if (f === 'knees') return c.types.includes('knee');
    if (f === 'kickflow') return c.types.includes('kick') && c.m.length >= 3;
    if (f === 'freestyle') return true;
    return false;
  }
  function focusName(f) {
    if (firstRounds.has(f)) return firstRounds.get(f).title;
    return (
      {
        'endless-jabs': 'Jab variations',
        'endless-crosses': 'Cross focus',
        'endless-hooks': 'Hook focus',
        'endless-repeat': 'Repeat combination',
        jabs: 'Focus jabs',
        straight: 'Straight punches',
        hooks: 'Hooks',
        short: 'Short combos',
        mixed: 'Mix up combos',
        explosive: 'Explosive bursts',
        punchout15: 'Punch-out · 15 sec',
        punchout30: 'Punch-out · 30 sec',
        high: 'High intensity',
        speed: 'Speed',
        power: 'Power',
        defense: 'Defense & counters',
        footwork: 'Footwork & angles',
        movement: 'Movement',
        body: 'Body work',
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
        uppercuts: 'Uppercuts',
        inside: 'Inside fighting',
        kicks: 'Kicks',
        kickmix: 'Punch-to-kick',
        knees: 'Knees and elbows',
        kickflow: 'Kickboxing flow',
        freestyle: 'Freestyle',
      }[f] || f
    );
  }
  function shortFocusName(f) {
    if (firstRounds.has(f)) return firstRounds.get(f).short;
    return (
      {
        'endless-jabs': 'Jabs',
        'endless-crosses': 'Crosses',
        'endless-hooks': 'Hooks',
        'endless-repeat': 'Repeat',
        jabs: 'Jabs',
        straight: 'Straights',
        hooks: 'Hooks',
        short: 'Short',
        mixed: 'Mix',
        explosive: 'Burst',
        punchout15: '15s PO',
        punchout30: '30s PO',
        high: 'High',
        speed: 'Speed',
        power: 'Power',
        defense: 'Defense',
        footwork: 'Angles',
        movement: 'Move',
        body: 'Body',
        headbody: 'Head/body',
        bodyhead: 'Body/head',
        enterexit: 'In/out',
        counterdefense: 'Counter',
        finishdefense: 'Def. finish',
        finishfootwork: 'Move finish',
        doublelead: 'Lead hand',
        rearcounter: 'Rear counter',
        backward: 'Back foot',
        cutoff: 'Cut ring',
        longrange: 'Long range',
        uppercuts: 'Uppers',
        inside: 'Inside',
        kicks: 'Kicks',
        kickmix: 'Kick mix',
        knees: 'Knees',
        kickflow: 'Kick flow',
        freestyle: 'Free',
      }[f] || f
    );
  }
  function notifyEndlessUpdate() {
    if (settings.endlessMode) window.dispatchEvent(new Event('cornerwork-endless-update'));
  }
  const effects = {
    fill: [
      'Round pip fill',
      'pips',
      'Fills the current round marker from left to right as you work.',
    ],
    headingFade: [
      'Round title fade',
      'heading',
      'The title fades in when you enter warmup, a round, or rest.',
    ],
    awards: [
      'Celebrations',
      'award',
      'A round-complete card appears and fills in your workout progress.',
    ],
    sheen: [
      'Button shine',
      'action',
      'A soft reflection sweeps over the main button at intervals while you train.',
    ],
    trace: [
      'Bar shimmer',
      'timer',
      'A reflection moves across the remaining time on the Big clock bar.',
    ],
    dust: ['Chalk dust', 'arena', 'Tiny chalk flecks drift through the arena while it is visible.'],
    flames: [
      'Bar flames',
      'timer',
      'A single flame consumes the Big clock bar like a fuse, leaving fading embers and a charred trail.',
    ],
    markerPop: [
      'Marker pulse',
      'pips',
      'The round marker gives a quick pulse when you finish a round.',
    ],
    pop: ['Callout pop', 'callout', 'Each new combo eases into view as it is called.'],
    particles: ['Sparks', 'arena', 'A few bright flecks rise and fade near the sides.'],
    streaks: [
      'Side streaks',
      'arena',
      'Thin diagonal reflections pass along the workout screen edges.',
    ],
    taps: [
      'Tap feedback',
      'action',
      'Workout buttons briefly compress and bounce back when pressed.',
    ],
  };

  function initEffectControls() {
    const pips = '<div class="demo-pips"><i></i><i></i><i></i><i></i></div>';
    const clock = '<strong class="demo-clock">0:32</strong>';
    const scenes = {
      pips,
      heading: '<strong class="demo-heading">Round 2 of 6</strong>',
      callout: '<strong class="demo-clock demo-callout">1 · 2 · 3</strong>',
      award: `<div class="demo-card demo-award">${uiIcon('check')}<strong>Round 2 complete</strong><div class="demo-bar"></div></div>`,
      action: `<span class="demo-action">${uiIcon('play')} Start workout</span>`,
      timer: `${clock}<div class="demo-bar"><div class="bar-shimmer"></div><div class="round-fire"></div><div class="burn-front"></div></div>`,
      arena: '<div class="ring-lights"></div>',
      timerToggle: `${clock}<div class="demo-bar"></div>${pips}`,
    };
    const demo = $('#effectDemo');
    const scene = demo.querySelector('.effect-demo-scene');
    let demoMarkup = '';
    const replay = () => {
      scene.innerHTML = demoMarkup;
      const key = demo.dataset.demo;
      if (key === 'particles' || key === 'dust') addArenaParticles(scene.firstElementChild);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (key === 'pop') animateCallout(scene.querySelector('.demo-callout'), 240);
      if (key === 'headingFade') animateRoundTitle(scene.querySelector('.demo-heading'), 240);
    };
    const showDemo = (key, label, description, markup) => {
      $('#effectDemoTitle').textContent = label;
      $('#effectDemoDescription').textContent = description;
      demo.dataset.demo = key;
      scene.setAttribute('aria-hidden', String(key !== 'extraRest'));
      demoMarkup = markup;
      demo.showModal();
      replay();
    };
    $('#closeEffectDemo').onclick = () => demo.close();
    $('#replayEffectDemo').onclick = replay;
    demo.addEventListener('click', (event) => {
      if (event.target === demo) demo.close();
    });
    demo.addEventListener('close', () => {
      if (!demo.open) scene.replaceChildren();
    });
    $('#previewTimerBar').innerHTML = uiIcon('play');
    $('#previewTimerBar').onclick = () =>
      showDemo(
        'timerToggle',
        'Timer progress bar',
        'In the Big clock layout, the bar under the time drains as you work. This switch only hides that bar. The round markers stay visible.',
        scenes.timerToggle,
      );
    $('#previewExtraRest').innerHTML = uiIcon('play');
    $('#previewExtraRest').onclick = () => {
      const extra = settings.extraRestSeconds;
      showDemo(
        'extraRest',
        'Extra rest button',
        'During a break, look above the round markers. Tap the button to add time to that break, even while paused.',
        `<strong class="demo-heading">Rest</strong><strong class="demo-clock" aria-live="polite">${fmt(10)}</strong><button type="button" class="demo-action" data-preview-seconds="10">+${extra}s rest</button>${pips}`,
      );
    };
    scene.addEventListener('click', (event) => {
      const button = event.target.closest('[data-preview-seconds]');
      if (!button) return;
      const seconds = Number(button.dataset.previewSeconds) + settings.extraRestSeconds;
      button.dataset.previewSeconds = seconds;
      scene.querySelector('.demo-clock').textContent = fmt(seconds);
    });
    const layers = $('#effectLayers');
    for (const [key, [label, example, description]] of Object.entries(effects)) {
      layers.insertAdjacentHTML(
        'beforeend',
        `<div><label for="fx-${key}">${label}</label><button type="button" class="effect-demo-button" data-preview-effect="${key}" aria-label="Preview ${label}">${uiIcon('play')}</button><button id="fx-${key}" type="button" class="switch" data-effect="${key}"><i></i></button></div>`,
      );
      layers.lastElementChild.querySelector('[data-preview-effect]').onclick = () =>
        showDemo(key, label, description, scenes[example]);
    }
    const dialog = $('#effectOptions');
    $('#openEffects').onclick = () => {
      dialog.showModal();
      dialog.querySelector('.feature-shell').scrollTop = 0;
    };
    $('#closeEffects').onclick = $('#effectsDone').onclick = () => dialog.close();
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }
  function syncEffectControls() {
    const enabled = !!settings.enhancedEffects;
    $('#effectEditor').hidden = !enabled;
    $('#effectsOff').hidden = enabled;
    for (const button of $$('#enhancedEffects, #effectsMaster, #effectLayers [data-effect]')) {
      const key = button.dataset.effect;
      const on = key
        ? (settings.effectLayers[key] ?? !['particles', 'streaks'].includes(key))
        : enabled;
      button.classList.toggle('on', on);
      button.setAttribute('aria-pressed', String(on));
      if (key) document.body.classList.toggle('fx-' + key, enabled && on);
    }
    syncPhaseProgress();
    syncEffectPlayback();
    const lights = $('.ring-lights');
    if (!settings.enhancedEffects || lights.childElementCount) return;
    addArenaParticles(lights);
  }
  // Reuse a fixed set of flecks. CSS handles motion without scheduling workout ticks.
  function addArenaParticles(lights) {
    for (let i = 0; i < 16; i++) {
      const spark = document.createElement('i');
      spark.style[i % 2 ? 'right' : 'left'] = `calc(var(--spark-spread) * ${((i % 12) + 1) / 12})`;
      spark.style.top = 15 + ((i * 37) % 83) + '%';
      spark.style.setProperty('--drift', (i % 2 ? -1 : 1) * (14 + ((i * 11) % 47)) + 'px');
      spark.style.setProperty('--flight', 3600 + ((i * 691) % 2400) + 'ms');
      spark.style.animationDelay = -((i * 1171) % 3500) + 'ms';
      lights.append(spark);
    }
    // Offset little groups of chalk flecks without using the workout's random sequence.
    const dust = document.createElement('div');
    dust.className = 'chalk-dust';
    dust.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 15; i++) {
      const mote = document.createElement('span');
      mote.style.left = ((i * 43 + 7) % 98) + '%';
      mote.style.top = ((i * 31 + 12) % 91) + '%';
      mote.style.setProperty('--drift', (i % 2 ? 1 : -1) * (12 + i) + 'px');
      mote.style.setProperty('--flight', 7 + (i % 6) + 's');
      mote.style.animationDelay = -((i * 1.77) % 7) + 's';
      dust.append(mote);
    }
    lights.append(dust);
  }
  function syncEffectPlayback() {
    const stage = $('#stage');
    const visible =
      settings.enhancedEffects &&
      !settings.highContrast &&
      !document.hidden &&
      !$('#settingsPage').classList.contains('open');
    const playback =
      !visible || phase === 'complete'
        ? ''
        : running
          ? 'live'
          : phase === 'ready'
            ? 'preview'
            : 'paused';
    if (stage.dataset.lighting !== playback) {
      stage.dataset.lighting = playback;
      if (playback !== 'live') stage.querySelector('.round-award')?.remove();
    }
  }
  function animateCallout(callout, delay = 0) {
    callout.animate?.(
      [
        { opacity: 0.5, transform: 'translateY(5px) scale(0.98)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 310, delay, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.25,1)' },
    );
  }
  function animateRoundTitle(title, delay = 0) {
    title.animate?.(
      [
        { opacity: 0.22, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'none' },
      ],
      {
        duration: 450,
        delay,
        fill: 'backwards',
        easing: 'ease-out',
      },
    );
  }
  function showRoundAward(host, number, count, total) {
    const award = document.createElement('div');
    award.className = 'round-award';
    award.setAttribute('aria-hidden', 'true');
    if (host.matches('.workout-display')) award.hidden = true;
    award.style.setProperty('--before', (count - 1) / total);
    award.style.setProperty('--after', count / total);
    award.innerHTML = `${uiIcon('check')}
      <div class="award-title">Round ${number} complete</div>
      <div class="award-count">${count} / ${total}</div><div class="award-rail"></div>`;
    const dismiss = (event) => {
      if (event.animationName === 'cw-award') award.remove();
    };
    award.addEventListener('animationend', dismiss);
    award.addEventListener('animationcancel', dismiss);
    host.querySelector('.round-award')?.remove();
    host.append(award);
  }
  function celebrateRound(number) {
    if (
      !settings.enhancedEffects ||
      settings.highContrast ||
      document.hidden ||
      $('#settingsPage').classList.contains('open') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const marker = $(`#timeline [data-round="${number}"] .round-pip.done`);
    if (settings.effectLayers.markerPop !== false) marker?.classList.add('just-earned');
    if (
      !settings.endlessMode &&
      settings.effectLayers.awards !== false &&
      phase === 'rest' &&
      time >= 4 &&
      !document.body.matches('.compact-workout, .landscape-workout')
    ) {
      showRoundAward($('.workout-display'), number, log.rounds, val('rounds'));
    }
  }
  // Animate the whole callout together so the text fitter still sees the same proportions.
  function emphasizeCallout() {
    if (
      !settings.enhancedEffects ||
      settings.highContrast ||
      !comboVisible ||
      $('#stage').dataset.lighting !== 'live' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    if (settings.effectLayers.pop !== false) animateCallout($('.combo-wrap'));
  }
  function callCombo(combo, options) {
    comboTotal++;
    moveTotal += combo.length;
    scoreTotal += combo.reduce((total, move) => total + endlessMovePoints(move), 0);
    $('#comboTotal').textContent = comboTotal;
    $('#moveTotal').textContent = moveTotal;
    notifyEndlessUpdate();
    emphasizeCallout();
    sayCombo(combo, options);
  }
  function endlessMovePoints(move) {
    const text = String(move).toLowerCase(),
      punchNumber =
        typeof move === 'number' ? move : Number(text.match(/(?:body |head )?([1-6])$/)?.[1] || 0);
    if (punchNumber) {
      const powerPunch = [3, 4, 5, 6].includes(punchNumber),
        bodyBonus = text.startsWith('body ') ? 1 : 0;
      return (powerPunch ? 2 : 1) + bodyBonus;
    }
    if (/(hook|uppercut|kick|knee|elbow)/.test(text)) return 2;
    return 1;
  }
  function pointsLabel(points) {
    return points + ' point' + (points === 1 ? '' : 's');
  }
  const standardCues = [
      'Hands back to guard',
      'Move after the combination',
      'Change levels',
      'Relax your shoulders',
      'Breathe with every punch',
      'Finish with an angle',
    ],
    bagCues = [
      'Turn the punch over',
      'Drive through the target',
      'Do not push the bag',
      'Reset after the power shot',
      'Keep the bag under control',
    ],
    shadowCues = [
      'Visualize your opponent',
      'Stay balanced while moving',
      'Finish at an angle',
      'Keep your feet under you',
      'Make the defense small',
    ],
    beginnerCues = [
      'Keep your chin tucked',
      'Return every punch to guard',
      'Stay balanced',
      'Exhale on each punch',
      'Keep your hands relaxed',
    ],
    movementCues = [
      ['Circle left', 'circle'],
      ['Circle right', 'circle'],
      ['Reset your stance', 'reset'],
      ['Move your head', 'head'],
      ['Step out', 'attack'],
      ['Change angle', 'angle'],
      ['Feint', 'feint'],
      ['Keep your guard up', 'guard'],
    ],
    recoveryCues = [
      'Breathe slowly',
      'Shake out your shoulders',
      'Reset your stance',
      'Stay loose',
      'Deep breath and recover',
      'Keep moving lightly',
    ],
    endlessCues = [
      'Keep the pace',
      'Stay sharp and keep going',
      'Strong work. Stay with it',
      'One combination at a time',
      'Breathe and keep moving',
      'Good rhythm. Do not fade',
      'Stay composed as the level builds',
    ],
    endlessRecoveryCues = [
      'Level cleared. Breathe and reset',
      'Good work. Recover for the next level',
      'Stay loose. The next level is coming',
      'Control your breathing and keep moving',
      'Reset your guard and get ready',
    ];
  // Spoken coaching, cadence, and workout audio.
  // Keep consecutive reminders distinct, including when the selected pool changes.
  function reminderFor(combo, fallback, budget, delivery) {
    const focus = activeFocuses();
    let cues = settings.advancedCoach === true ? coachCuePool(settings) : fallback;
    if (settings.advancedCoach !== true && !settings.endlessMode) {
      if (combo.some(defenseMove) || focus.includes('defense'))
        cues = [shadowCues[4], beginnerCues[0], standardCues[0]];
      else if (combo.some(footworkMove) || focus.includes('movement'))
        cues = [shadowCues[1], shadowCues[3], beginnerCues[2]];
      else if (focus.some((f) => ['speed', 'high', 'explosive'].includes(f)))
        cues = [standardCues[3], standardCues[4], beginnerCues[4]];
      else if (focus.includes('power') && settings.trainingMode === 'bag')
        cues = [bagCues[2], bagCues[3], beginnerCues[2]];
      else if (focus.some((f) => ['jabs', 'straight', 'first-jab', 'first-cross'].includes(f)))
        cues = [beginnerCues[1], beginnerCues[0], beginnerCues[3]];
      else if (focus.includes('hooks') || focus.includes('first-hook'))
        cues = [standardCues[0], beginnerCues[2], standardCues[3]];
    }
    const available = cues
      .filter((cue) => cue !== lastReminder)
      .map((text) => ({ text, duration: reminderDuration(text, delivery) }))
      .filter(({ duration }) => duration <= budget);
    return available.length ? available[Math.floor(sessionRandom() * available.length)] : null;
  }
  function deliverCombo(combo, options = {}) {
    combosSinceCue++;
    const frequency = Math.max(2, +settings.cueFrequency || 5),
      modeCues =
        settings.trainingMode === 'bag'
          ? bagCues
          : settings.trainingMode === 'shadow'
            ? shadowCues
            : standardCues,
      cuePool = settings.endlessMode
        ? endlessCues
        : settings.guidedBeginner
          ? beginnerCues
          : modeCues,
      probability =
        { off: 0, occasional: 0.2, balanced: 0.4, often: 0.65 }[settings.movementBetween] || 0,
      canSpeak = speechAvailable(),
      movement =
        canSpeak && sessionRandom() < probability
          ? movementCues[Math.floor(sessionRandom() * movementCues.length)]
          : null,
      cueDue =
        !movement &&
        settings.coachCues &&
        combosSinceCue >= frequency &&
        canSpeak &&
        time > 5 &&
        !punchOutActive,
      post = movement ? movement[0] : '';
    if (movement) pendingMovement = movement[1];
    callCombo(combo, {
      ...options,
      onend: () => {
        options.onend?.();
        const finish = () => {
          if (options.schedule !== false && running && phase === 'work')
            beginComboCadence(cueDue ? { combo, cuePool } : null);
        };
        // Movement directions intentionally use the movement callout. Coach
        // reminders are separate spoken feedback inside the normal combo gap.
        if (post && running && phase === 'work') {
          betweenCue = post;
          renderCombo();
          say(post, finish);
        } else finish();
      },
    });
  }
  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(sessionRandom() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  function buildFocusPlan() {
    focusPlan = {};
    blockPlan = {};
    blockIndex = 0;
    if (
      settings.endlessMode ||
      activeFocusedDrill() ||
      settings.focusEnabled !== 'yes' ||
      !settings.focuses.length
    )
      return;
    const eligible = visibleCombos().filter((c) => locked.has(c.id)),
      valid = settings.focuses.filter(
        (f) =>
          (f !== 'power' || settings.trainingMode !== 'shadow') &&
          (f === 'freestyle' || eligible.some((c) => matchesFocus(c, f))),
      );
    if (!valid.length) return;
    const total = Math.max(1, val('rounds'));
    if (Array.isArray(settings.roundFocusPlan) && settings.roundFocusPlan.length) {
      for (let r = 1; r <= total; r++) {
        const requested = Array.isArray(settings.roundFocusPlan[r - 1])
          ? settings.roundFocusPlan[r - 1]
          : [settings.roundFocusPlan[r - 1]];
        const planned = requested.filter((focus) => valid.includes(focus));
        if (planned.length) focusPlan[r] = planned;
      }
      return;
    }
    if (settings.technicalThemes && settings.structured === 'off') {
      const themes = shuffle([...valid]);
      for (let r = 1; r <= total; r++) focusPlan[r] = [themes[(r - 1) % themes.length]];
      return;
    }
    if (settings.structured !== 'off') {
      const size = +settings.structured,
        count = Math.max(1, Math.ceil(val('roundTime') / size)),
        slots = shuffle(Array.from({ length: total * count }, (_, i) => i));
      for (let r = 1; r <= total; r++) blockPlan[r] = Array.from({ length: count }, () => []);
      valid.forEach((f, i) => {
        const slot = slots[i % slots.length],
          r = Math.floor(slot / count) + 1,
          b = slot % count;
        blockPlan[r][b] = [f];
      });
      slots.slice(valid.length).forEach((slot) => {
        if (sessionRandom() < 0.35) {
          const r = Math.floor(slot / count) + 1,
            b = slot % count;
          blockPlan[r][b] = [valid[Math.floor(sessionRandom() * valid.length)]];
        }
      });
      for (let r = 1; r <= total; r++) {
        const used = [...new Set(blockPlan[r].flat())];
        if (used.length) focusPlan[r] = used;
      }
      return;
    }
    const slots = shuffle(Array.from({ length: total }, (_, i) => i + 1)),
      usable = total > 1 ? slots.slice(0, total - 1) : slots;
    valid.forEach((f, i) => {
      const slot = usable[i % usable.length];
      (focusPlan[slot] || (focusPlan[slot] = [])).push(f);
    });
  }
  function activeFocusedDrill() {
    if (settings.endlessMode) return null;
    const drill = settings.focusedDrill;
    return drill && Array.isArray(drill.assignments) && drill.assignments.length ? drill : null;
  }
  function focusedDelay() {
    const drill = activeFocusedDrill(),
      min = Math.max(20, +drill?.minInterval || 27),
      max = Math.max(min, +drill?.maxInterval || 35);
    return min + Math.floor(sessionRandom() * (max - min + 1));
  }
  function announceFocusedAssignment() {
    if (!focusedAssignment || !running || phase !== 'work') return;
    emphasizeCallout();
    comboTotal++;
    const assignmentMoves = Math.max(1, +focusedAssignment.moves || 1);
    moveTotal += assignmentMoves;
    scoreTotal += assignmentMoves;
    $('#comboTotal').textContent = comboTotal;
    $('#moveTotal').textContent = moveTotal;
    say(focusedAssignment.speech, () => {
      if (running && phase === 'work') beginComboCadence();
    });
  }
  function newFocusedAssignment(speak = true) {
    const drill = activeFocusedDrill();
    if (!drill) return;
    if (focusedAssignmentDrillId !== drill.id) {
      focusedAssignmentDeck = [];
      focusedAssignmentDrillId = drill.id;
    }
    if (!focusedAssignmentDeck.length) {
      focusedAssignmentDeck = shuffle(drill.assignments.map((assignment, index) => index));
      if (focusedAssignmentDeck.length > 1 && focusedAssignmentDeck[0] === focusedAssignmentIndex)
        [focusedAssignmentDeck[0], focusedAssignmentDeck[1]] = [
          focusedAssignmentDeck[1],
          focusedAssignmentDeck[0],
        ];
    }
    focusedAssignmentIndex = focusedAssignmentDeck.shift();
    focusedAssignment = drill.assignments[focusedAssignmentIndex];
    current = [];
    betweenCue = '';
    renderCombo();
    if (speak) announceFocusedAssignment();
  }
  function newCombo(speak = true) {
    $('#setupWarning').hidden = true;
    if (activeFocusedDrill()) {
      newFocusedAssignment(speak);
      return;
    }
    betweenCue = '';
    if (activeFocuses().includes('freestyle')) {
      current = ['freestyle'];
      repeatLeft = 0;
      renderCombo();
      if (speak && running && phase === 'work')
        deliverCombo(current, { schedule: !punchOutActive });
      return;
    }
    if (!available().length) {
      current = [];
      $('#combo').textContent = 'Select at least one combo';
      $('#comboNumbers').style.display = 'none';
      return;
    }
    if (repeatLeft > 0 && !pendingMovement) {
      repeatLeft--;
      renderCombo();
      if (speak && running && phase === 'work')
        deliverCombo(current, { schedule: !punchOutActive });
      return;
    } else if (pendingMovement) repeatLeft = 0;
    let pool = equipmentSubset(available()),
      pick;
    if (settings.endlessMode && endlessRoundFocus === 'endless-repeat' && endlessRepeatCombo) {
      pick = endlessRepeatCombo;
    } else {
      if ((settings.endlessMode || settings.unique === 'yes') && pool.length > 1) {
        const fresh = pool.filter((c) => !roundUsed.has(c.id));
        if (fresh.length) pool = fresh;
        else roundUsed.clear();
      }
      pick = weightedPick(pool);
      if (pool.length > 1 && keyOf(pick.m) === lastKey) {
        const others = pool.filter((c) => keyOf(c.m) !== lastKey);
        pick = weightedPick(others);
      }
      if (settings.endlessMode && endlessRoundFocus === 'endless-repeat') endlessRepeatCombo = pick;
    }
    current = pick.m;
    pendingMovement = '';
    lastKey = keyOf(current);
    roundUsed.add(pick.id);
    repeatLeft = settings.endlessMode
      ? 0
      : settings.repeats === 'more'
        ? 2
        : settings.repeats === 'some' && sessionRandom() < 0.2
          ? 1
          : 0;
    renderCombo();
    if (speak && running && phase === 'work') deliverCombo(current, { schedule: !punchOutActive });
  }
  function renderCombo() {
    $('#combo').classList.remove('lesson-call');
    // Configuration changes may prepare the next combo while the workout is idle.
    // Keep that internal state from leaking onto the ready screen before Start.
    if (phase === 'ready') {
      $('#combo').textContent = 'Workout ready';
      $('#comboNumbers').textContent = '';
      $('#comboNumbers').style.display = 'none';
      return;
    }
    if (!comboVisible) {
      $('#combo').textContent = '';
      $('#comboNumbers').textContent = '';
      $('#comboNumbers').style.display = 'none';
      return;
    }
    if (activeFocusedDrill() && focusedAssignment) {
      $('#combo').textContent = focusedAssignment.display;
      $('#comboNumbers').textContent =
        activeFocusedDrill().shortInstruction || 'Keep going until the next callout';
      $('#comboNumbers').style.display = 'block';
      return;
    }
    if (betweenCue) {
      $('#combo').textContent = betweenCue;
      $('#comboNumbers').style.display = 'none';
      return;
    }
    const lesson = lessonRound(),
      numbersFirst = !lesson && settings.format === 'numbers',
      primary = current.map(numbersFirst ? numbered : phrase),
      secondary = current.map(numbersFirst ? phrase : numbered);
    $('#combo').classList.toggle('lesson-call', !!lesson);
    $('#combo').textContent = primary.join(' · ');
    $('#comboNumbers').textContent = secondary.join(' · ');
    $('#comboNumbers').style.display = lesson || isOn('secondary') ? 'block' : 'none';
  }
  function plannedPace(focuses) {
    const fast = focuses.some((f) => ['high', 'speed', 'explosive'].includes(f));
    return focuses.includes('power')
      ? Math.max(3, Math.round(val('pace') * 1.35))
      : Math.max(2, Math.round(val('pace') * (fast ? 0.65 : 1)));
  }
  function sessionPace(focuses = activeFocuses()) {
    const planned = plannedPace(focuses);
    return settings.endlessMode
      ? planned
      : Math.max(2, Math.min(Math.max(60, planned), planned + paceOffset));
  }
  function nextRoundFocuses() {
    return blockPlan[round + 1]?.[0] ?? focusPlan[round + 1] ?? [];
  }
  function paceEditable(focuses) {
    return !settings.endlessMode && !activeFocusedDrill() && !focuses.includes('freestyle');
  }
  function renderBreakTools() {
    const tools = $('#breakTools');
    const nextFocus = nextRoundFocuses();
    const resting = phase === 'rest' && time > 0 && resumeTimer === null;
    const adjustable = resting && running && paceEditable(nextFocus);
    tools.hidden = !resting || (!adjustable && !settings.extraRest);
    if (tools.hidden) return;
    tools.classList.toggle('extra-only', !adjustable);
    $('#paceCaption').hidden = !adjustable;
    const extra = $('#extraRest');
    extra.hidden = !settings.extraRest;
    const shortcut = settings.shortcuts.extraRest;
    setHtmlIfChanged(
      extra,
      '+' +
        settings.extraRestSeconds +
        's rest' +
        (shortcut && settings.shortcutLabels
          ? '<span class="keycap" aria-hidden="true">' + safeText(displayKey(shortcut)) + '</span>'
          : ''),
    );
    extra.setAttribute('aria-label', 'Add ' + settings.extraRestSeconds + ' seconds to this rest');
    if (shortcut) extra.setAttribute('aria-keyshortcuts', shortcut);
    else extra.removeAttribute('aria-keyshortcuts');
    const pace = sessionPace(nextFocus);
    const caption =
      pace + pendingPace + 's' + (settings.adaptivePace ? '+' : '') + ' between combos';
    if ($('#paceCaption').textContent !== caption) $('#paceCaption').textContent = caption;
    for (const button of tools.querySelectorAll('[data-pace-change]')) {
      button.hidden = !adjustable;
      const change = +button.dataset.paceChange;
      button.setAttribute('aria-pressed', String(pendingPace === change));
      button.disabled = pace + change < 2 || pace + change > Math.max(60, plannedPace(nextFocus));
    }
  }
  $$('#breakTools [data-pace-change]').forEach((button) => {
    button.onclick = () => {
      if ($('#breakTools').hidden) return;
      pendingPace = +button.dataset.paceChange;
      renderBreakTools();
      saveInterruption();
    };
  });
  function extendRest() {
    if (!settings.extraRest || phase !== 'rest' || time <= 0 || resumeTimer !== null) return false;
    time += settings.extraRestSeconds;
    addedRest += settings.extraRestSeconds;
    render();
    return true;
  }
  $('#extraRest').onclick = $('#pausedExtra').onclick = extendRest;

  function pausedFocuses() {
    if (phase === 'rest') return nextRoundFocuses();
    return phase === 'warmup' ? (blockPlan[1]?.[0] ?? focusPlan[1] ?? []) : activeFocuses();
  }
  function renderPausedPanel(paused) {
    const panel = $('#pausedPanel');
    const show = paused && settings.pausedPanel;
    if (show && panel.hidden) $('#setup').scrollTop = 0;
    panel.hidden = !show;
    if (!show) return;
    const level = settings.endlessMode;
    const label = level ? 'Level ' : 'Round ';
    const next = phase === 'warmup' ? 1 : round + 1;
    const focus = pausedFocuses();
    const currentFocus =
      lessonRound()?.goal || activeFocusedDrill()?.name || focus.map(focusName).join(' + ');
    const nextFocus = next === 1 ? currentFocus : upcomingFocus();
    const header =
      phase === 'warmup'
        ? 'Warmup'
        : phase === 'rest'
          ? 'Rest after ' + label.toLowerCase() + round
          : label + round + (level ? '' : ' of ' + val('rounds'));
    $('#pausedRound').textContent = header + ' · ' + fmt(time);
    const upcoming =
      !level && next > val('rounds')
        ? 'Final round'
        : 'Next · ' +
          label +
          next +
          ' · ' +
          (nextFocus || fmt(level ? endlessLevelProfile(next).roundTime : val('roundTime')));
    $('#pausedFocus').hidden = phase !== 'work' || !currentFocus;
    $('#pausedFocus').textContent = currentFocus;
    $('#pausedNext').textContent = upcoming;
    const gap = sessionPace(focus) + (phase === 'rest' ? pendingPace : 0);
    $('#pausedPace').hidden = !paceEditable(focus) || (phase === 'work' && punchOutActive);
    $('#pausedGap').textContent = gap + 's between combos';
    $('#paceFaster').disabled = gap <= 2;
    $('#paceSlower').disabled = gap >= Math.max(60, plannedPace(focus));
    $('#pausedVoice').textContent = settings.voice ? 'Voice on' : 'Voice off';
    $('#pausedVoice').setAttribute('aria-pressed', String(settings.voice));
    $('#pausedExtra').hidden = phase !== 'rest' || !settings.extraRest;
    $('#pausedExtra').textContent = '+' + settings.extraRestSeconds + 's rest';
  }
  function changePausedGap(delta) {
    if (running || $('#pausedPace').hidden || $('#pausedPanel').hidden) return;
    const focus = pausedFocuses();
    paceOffset = sessionPace(focus) + pendingPace + delta - plannedPace(focus);
    pendingPace = 0;
    render();
  }
  $('#paceFaster').onclick = () => changePausedGap(-1);
  $('#paceSlower').onclick = () => changePausedGap(1);
  $('#pausedVoice').onclick = () => $('#voice').click();
  $('#pausedResume').onclick = () => {
    showWorkoutPanel(false);
    start();
  };
  function cadence() {
    const focuses = activeFocuses();
    if (focuses.includes('freestyle'))
      return settings.structured === 'off' ? 15 : +settings.structured;
    const base = sessionPace(focuses);
    if (!settings.adaptivePace || settings.endlessMode || punchOutActive) return base;
    return base + Math.min(2, Math.max(0, current.length - 2) * 0.5);
  }
  function readyRestLabel() {
    const first = restAfterRound(1);
    for (let r = 2; r < val('rounds'); r++) {
      if (restAfterRound(r) !== first) return 'Varies';
    }
    return val('rounds') > 1 && first ? fmt(first) : 'Off';
  }
  function nextPeriodLabel() {
    if (settings.endlessMode)
      return 'Next · Level ' + (round + 1) + ' · ' + fmt(endlessLevelProfile(round + 1).roundTime);
    return 'Next · Round ' + (round + 1) + ' · ' + fmt(val('roundTime'));
  }
  function upcomingFocus() {
    if (settings.endlessMode) return '';
    const drill = activeFocusedDrill();
    if (drill) return drill.name;
    const next = round + 1;
    if (lessonRound(next)) return lessonRound(next).goal;
    return nextRoundFocuses().map(focusName).join(' + ');
  }
  function workoutRemaining() {
    if (settings.endlessMode) return 0;
    const rounds = val('rounds'),
      roundTime = val('roundTime');
    if (phase === 'complete') return 0;
    if (phase === 'ready') return val('warmupTime') + rounds * roundTime + restTotal();
    if (phase === 'warmup') return time + rounds * roundTime + restTotal();
    if (phase === 'work') return time + (rounds - round) * roundTime + restTotal(round, rounds - 1);
    return time + (rounds - round) * roundTime + restTotal(round + 1, rounds - 1);
  }
  function speechAvailable() {
    return (
      isOn('voice') &&
      settings.volume > 0 &&
      (settings.voiceSource === 'bundled' || 'speechSynthesis' in window)
    );
  }
  function availableDeviceVoices() {
    if (!('speechSynthesis' in window)) return [];
    return speechSynthesis
      .getVoices()
      .filter((voice) => !voice.lang || /^en\b/i.test(voice.lang))
      .sort((a, b) => {
        const localDifference = Number(b.localService) - Number(a.localService);
        return localDifference || a.name.localeCompare(b.name);
      });
  }
  function speakDeviceUtterance(text, onend, rate = 0.95, pitch = 0.88) {
    if (!speechAvailable() || !('speechSynthesis' in window)) {
      onend?.();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text),
      selected = settings.deviceVoice
        ? availableDeviceVoices().find((voice) => voice.voiceURI === settings.deviceVoice)
        : null;
    if (selected) {
      utterance.voice = selected;
      utterance.lang = selected.lang;
    }
    utterance.rate = appleMobile ? Math.max(0.5, rate * 0.82) : rate;
    utterance.pitch = pitch;
    utterance.volume = settings.volume / 100;
    const finish = () => {
      if (!activeDeviceUtterances.delete(utterance)) return;
      onend?.();
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    activeDeviceUtterances.add(utterance);
    clearTimeout(deviceSpeechStartTimer);
    deviceSpeechStartTimer = setTimeout(
      () => {
        deviceSpeechStartTimer = null;
        if (!activeDeviceUtterances.has(utterance)) return;
        try {
          speechSynthesis.resume();
          speechSynthesis.speak(utterance);
        } catch (error) {
          finish();
        }
      },
      appleMobile ? 30 : 0,
    );
  }
  const bundledSpeech = createVoiceEngine({
    getContext: audioEngine,
    getVolume: () => settings.volume,
    getVoiceId: () => settings.bundledVoice,
    fallback: speakDeviceUtterance,
  });
  function cancelSpeech() {
    clearTimeout(coachReminderTimer);
    coachReminderTimer = null;
    coachReminderSpeaking = false;
    clearTimeout(drillIntroTimer);
    drillIntroTimer = null;
    drillIntroSpeaking = false;
    speechSequence++;
    speechTimers.forEach(clearTimeout);
    speechTimers = [];
    clearTimeout(deviceSpeechStartTimer);
    deviceSpeechStartTimer = null;
    activeDeviceUtterances.clear();
    bundledSpeech.cancel();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  function speakUtterance(text, onend, rate) {
    const sequence = speechSequence,
      finish = () => {
        if (sequence === speechSequence) onend?.();
      };
    if (!speechAvailable()) {
      finish();
      return;
    }
    if (settings.voiceSource === 'bundled') bundledSpeech.speak(text, { onend: finish, rate });
    else speakDeviceUtterance(text, finish, rate);
  }
  function say(text, onend, delivery) {
    cancelSpeech();
    if (delivery && settings.voiceSource !== 'bundled')
      speakDeviceUtterance(text, onend, delivery.rate, delivery.pitch);
    else speakUtterance(text, onend);
  }
  function comboSpeechSegments(combo) {
    if (lessonRound() || settings.format === 'names')
      return combo.map((move) => ({ kind: 'word', text: phrase(move) }));
    const segments = [];
    combo.forEach((move) => {
      if (move === 'jab feint') {
        segments.push({ kind: 'mixed', text: 'One feint', endsWith: 'word' });
        return;
      }
      const targeted =
        typeof move === 'string' && (move.startsWith('body ') || move.startsWith('head '));
      if (typeof move === 'number' || targeted) {
        const targetBreak = [' ', ', ', '; ', '... '][settings.targetGap] || ' ',
          text =
            typeof move === 'number'
              ? String(move)
              : move.slice(-1) + targetBreak + (move.startsWith('body ') ? 'body' : 'head'),
          last = segments[segments.length - 1];
        if (last && last.comboSequence) {
          last.text += ' ' + text;
          last.kind = last.kind === 'mixed' || targeted ? 'mixed' : 'number';
          last.endsWith = targeted ? 'word' : 'number';
        } else
          segments.push({
            kind: targeted ? 'mixed' : 'number',
            text,
            comboSequence: true,
            endsWith: targeted ? 'word' : 'number',
          });
      } else segments.push({ kind: 'word', text: phrase(move), endsWith: 'word' });
    });
    return segments;
  }
  function sayCombo(combo, { cancel = true, onend } = {}) {
    if (cancel) cancelSpeech();
    const sequence = speechSequence,
      numberRate = 1.485 + (settings.speechRate - 5) * 0.14,
      wordRate = 0.9 + (settings.wordSpeechRate - 1) * 0.1,
      segments = comboSpeechSegments(combo).map((segment) => ({
        ...segment,
        rate:
          segment.kind === 'number'
            ? numberRate
            : segment.kind === 'mixed'
              ? (numberRate + wordRate) / 2
              : wordRate,
      }));
    const speakNext = (index) => {
      if (sequence !== speechSequence) return;
      if (index >= segments.length) {
        if (onend) onend();
        return;
      }
      const segment = segments[index];
      speakUtterance(
        segment.text,
        () => {
          if (sequence !== speechSequence) return;
          const next = segments[index + 1],
            delay = next?.kind === 'word' && segment.endsWith === 'word' ? settings.wordMoveGap : 0;
          if (delay) speechTimers.push(setTimeout(() => speakNext(index + 1), delay));
          else speakNext(index + 1);
        },
        segment.rate,
      );
    };
    speakNext(0);
  }
  // The bundled voice knows the exact length of its recorded clips. For
  // device voices, leave a conservative allowance for different speaking rates.
  function reminderDuration(text, delivery) {
    const bundled = settings.voiceSource === 'bundled';
    const recorded = bundled ? bundledSpeech.duration(text) : null;
    if (recorded !== null) return recorded * 1000 + 200;
    const rate = (bundled ? 0.95 : delivery?.rate || 0.95) * (appleMobile ? 0.82 : 1);
    const words = text.trim().split(/\s+/).length;
    return (Math.max(words / 2.5, text.length / 15) / rate + 0.3) * 1000;
  }
  function beginComboCadence(reminder = null) {
    clearTimeout(comboTick);
    clearTimeout(coachReminderTimer);
    coachReminderTimer = null;
    const gap = (activeFocusedDrill() ? focusedDelay() : cadence()) * 1000;
    const deadline = performance.now() + gap;
    // The next combo is always due at the normal deadline, whether coaching
    // is enabled or not. A reminder can never extend this timer.
    comboTick = setTimeout(() => newCombo(true), gap);
    if (!reminder || punchOutActive || !speechAvailable() || !settings.coachCues) return;
    const delivery =
      settings.advancedCoach === true ? coachDelivery[coachIndex(settings.coachTone)] : undefined;
    const workWindow = Math.min(2300, Math.max(850, reminder.combo.length * 650));
    const buffer = 450;
    const availableGap = Math.min(gap, Math.max(0, (time - 1) * 1000));
    const cue = reminderFor(
      reminder.combo,
      reminder.cuePool,
      availableGap - workWindow - buffer,
      delivery,
    );
    if (!cue) return; // Leave the reminder due until a later suitable gap.
    coachReminderTimer = setTimeout(
      () => {
        coachReminderTimer = null;
        if (
          !running ||
          phase !== 'work' ||
          punchOutActive ||
          !settings.coachCues ||
          !speechAvailable() ||
          time <= 2 ||
          deadline - performance.now() < cue.duration ||
          (time - 0.5) * 1000 < cue.duration
        )
          return;
        lastReminder = cue.text;
        combosSinceCue = 0;
        // Do not change betweenCue, renderCombo, or the combination count.
        cancelSpeech();
        coachReminderSpeaking = true;
        const finish = () => {
          coachReminderSpeaking = false;
        };
        if (delivery && settings.voiceSource !== 'bundled')
          speakDeviceUtterance(cue.text, finish, delivery.rate, delivery.pitch);
        else speakUtterance(cue.text, finish);
      },
      availableGap - cue.duration - buffer,
    );
  }
  function resumeWorkoutAfterSpeechSettingChange() {
    if (running && phase === 'warmup') {
      scheduleWarmupIntro();
      return;
    }
    if (!running || phase !== 'work') return;
    if (roundAnnouncementActive) {
      announceRound();
      return;
    }
    if (punchOutActive) return;
    clearTimeout(comboTick);
    comboTick = setTimeout(() => {
      if (running && phase === 'work') newCombo(true);
    }, 250);
  }
  function maybeAdvanceBlock() {
    if (settings.structured === 'off' || phase !== 'work') return;
    const next = Math.min(
      (blockPlan[round]?.length || 1) - 1,
      Math.floor((val('roundTime') - time) / +settings.structured),
    );
    if (next === blockIndex) return;
    blockIndex = next;
    clearTimeout(comboTick);
    repeatLeft = 0;
    const label = activeFocuses().map(focusName).join(' and ') || 'Open boxing',
      resume = () => {
        if (running && phase === 'work') newCombo(true);
      };
    if (!speechAvailable()) resume();
    else say(label, resume);
    render();
  }
  function finishRoundAnnouncement() {
    if (!roundAnnouncementActive) return;
    roundAnnouncementActive = false;
    if (!running || phase !== 'work') return;
    startDing(() => {
      if (!running || phase !== 'work') return;
      comboVisible = true;
      renderCombo();
      startClock();
      if (activeFocusedDrill()) announceFocusedAssignment();
      else deliverCombo(current, { cancel: false });
    });
  }
  function drillIntroText() {
    const drill = activeFocusedDrill();
    return drill ? drill.name + '. ' + drill.instructions : '';
  }
  function drillIntroDuration(text) {
    // The drill instructions are recorded as one multi-sentence clip. Resolve
    // them separately from the drill name rather than falling back to device TTS.
    const drill = activeFocusedDrill();
    if (settings.voiceSource === 'bundled' && drill) {
      const title = bundledSpeech.duration(drill.name),
        instructions = bundledSpeech.duration(drill.instructions);
      if (title !== null && instructions !== null) return (title + instructions) * 1000 + 350;
    }
    // Device voices vary considerably, particularly on mobile. Budget for a
    // slower delivery than a typical combo readout rather than rushing the clock.
    const rate = 0.95 * (appleMobile ? 0.82 : 1);
    return (Math.max(text.trim().split(/\s+/).length / 1.35, text.length / 8) / rate + 0.8) * 1000;
  }
  function playDrillIntro() {
    const text = drillIntroText();
    if (!text || drillIntroDone || drillIntroSpeaking || !speechAvailable()) return;
    cancelSpeech();
    drillIntroSpeaking = true;
    const finish = () => {
      drillIntroSpeaking = false;
      drillIntroDone = true;
      // A slower device voice may carry into the transition. Finish it
      // before the opening bell, without spending any of the work clock.
      if (running && phase === 'work' && roundAnnouncementActive) announceRound();
    };
    if (settings.voiceSource === 'bundled') {
      const drill = activeFocusedDrill();
      speakUtterance(drill.name, () => speakUtterance(drill.instructions, finish));
    } else speakUtterance(text, finish);
  }
  function scheduleWarmupIntro() {
    clearTimeout(drillIntroTimer);
    drillIntroTimer = null;
    if (
      !running ||
      phase !== 'warmup' ||
      tick === null ||
      drillIntroDone ||
      drillIntroSpeaking ||
      !speechAvailable()
    )
      return;
    const text = drillIntroText();
    if (!text) return;
    const remaining = () => (time - 1) * 1000 + nextTickAt - performance.now();
    const budget = drillIntroDuration(text);
    const wait = remaining() - budget - 10000;
    // If it cannot fit with the quiet final ten seconds, announce before work.
    if (wait < 0) return;
    drillIntroTimer = setTimeout(() => {
      drillIntroTimer = null;
      if (running && phase === 'warmup' && remaining() >= budget) playDrillIntro();
    }, wait);
  }
  function announceWarmup() {
    say('Warmup. Get ready.', scheduleWarmupIntro);
    beep(650, 0.2);
  }
  function announceRound() {
    const drill = activeFocusedDrill(),
      focus = activeFocuses().map(focusName).join(' and '),
      message = settings.endlessMode
        ? 'Level ' + round + (focus ? '. ' + focus : '') + '.'
        : 'Round ' + round + (drill ? '' : focus ? '. ' + focus : '') + '.';
    roundAnnouncementActive = true;
    comboVisible = false;
    renderCombo();
    if (!speechAvailable()) {
      finishRoundAnnouncement();
      return;
    }
    if (drill && round === 1 && !drillIntroDone) {
      if (!drillIntroSpeaking) playDrillIntro();
      return;
    }
    say(message, finishRoundAnnouncement);
  }
  function activateRound(stayPaused = false) {
    if (phase === 'rest' && pendingPace) {
      const focuses = blockPlan[round]?.[0] ?? focusPlan[round] ?? [];
      paceOffset = sessionPace(focuses) + pendingPace - plannedPace(focuses);
      pendingPace = 0;
    }
    phase = 'work';
    time = val('roundTime');
    warningPlayed = false;
    blockIndex = 0;
    addedRest = 0;
    running = !stayPaused;
    comboVisible = false;
    betweenCue = '';
    pendingMovement = '';
    punchOutActive = false;
    punchOutUntil = -1;
    if (settings.endlessMode) {
      roundUsed.clear();
      planEndlessRoundFocus(round);
      notifyEndlessUpdate();
    }
    const planned = focusPlan[round] || [],
      requested = planned.includes('punchout30') ? 30 : planned.includes('punchout15') ? 15 : 0,
      duration = Math.min(requested, Math.max(5, val('roundTime') - 10));
    punchOutAt =
      requested && val('roundTime') > duration + 20
        ? Math.floor(val('roundTime') * (0.42 + sessionRandom() * 0.25))
        : -1;
    newCombo(false);
    if (running) announceRound();
  }
  function audioEngine() {
    try {
      // Coach callouts are brief prompts, not persistent media playback. Classifying
      // them as transient lets supporting platforms avoid treating the workout like
      // a music session while leaving unsupported browsers on their normal path.
      if (!audioSessionClassified) {
        audioSessionClassified = true;
        if ('audioSession' in navigator) {
          try {
            navigator.audioSession.type = 'transient';
          } catch (error) {
            console.debug('Transient audio sessions are unavailable.', error);
          }
        }
      }
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) return null;
      if (!audioContext || audioContext.state === 'closed') audioContext = new AudioEngine();
      if (audioContext.state !== 'running') audioContext.resume().catch(() => {});
      return audioContext;
    } catch (e) {
      return null;
    }
  }
  function unlockAudio() {
    if (settings.voiceSource === 'bundled') bundledSpeech.unlock();
    const a = audioEngine();
    if (!a) return;
    prepareClapper(a);
    try {
      const source = a.createBufferSource(),
        gain = a.createGain();
      source.buffer = a.createBuffer(1, 1, a.sampleRate);
      gain.gain.value = 0;
      source.connect(gain);
      gain.connect(a.destination);
      source.start();
    } catch (e) {}
  }
  function beep(freq = 720, dur = 0.11, level = 0.12) {
    if (settings.volume <= 0) return;
    try {
      const a = audioEngine();
      if (!a) return;
      const o = a.createOscillator(),
        g = a.createGain();
      o.connect(g);
      g.connect(effectDestination(a));
      o.frequency.value = freq;
      g.gain.setValueAtTime(level * (settings.volume / 100), a.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
      o.start();
      o.stop(a.currentTime + dur);
    } catch (e) {}
  }
  // All sound effects share a soft peak ceiling, including overlapping bell
  // strikes. Keep the device/bundled voice paths independent of this bus.
  let effectsContext = null,
    effectsInput = null;
  function effectDestination(context) {
    if (effectsContext === context && effectsInput) return effectsInput;
    const input = context.createGain(),
      limiter = context.createWaveShaper(),
      curve = new Float32Array(16385);
    // Reserve input range for hot transients, leaving ordinary levels linear.
    // The upper knee approaches 0.96 rather than hard-clipping at full scale.
    input.gain.value = 0.25;
    for (let i = 0; i < curve.length; i++) {
      const sample = ((2 * i) / (curve.length - 1) - 1) * 4,
        magnitude = Math.abs(sample);
      curve[i] =
        Math.sign(sample) *
        (magnitude <= 0.68 ? magnitude : 0.68 + 0.28 * Math.tanh((magnitude - 0.68) / 0.28));
    }
    limiter.curve = curve;
    input.connect(limiter);
    limiter.connect(context.destination);
    effectsContext = context;
    effectsInput = input;
    return input;
  }
  function soundOutput(context, master, relative, oldMaximum) {
    const value = Math.max(0, Math.min(250, Number(relative) || 0)),
      boost = Math.max(0, (value - 75) / 175),
      compressor = context.createDynamicsCompressor(),
      output = context.createGain();
    // At 75% keep the same gain and dynamics as the old 100%. Increase
    // density as well as gain at high settings so brief strikes stay audible.
    master.gain.value *= 1 + 2 * boost;
    compressor.threshold.value = -12 - 6 * boost;
    compressor.knee.value = 6;
    compressor.ratio.value = 12;
    compressor.attack.value = 0.001;
    compressor.release.value = 0.07;
    output.gain.value =
      (settings.volume / 100) * 0.96 * Math.pow(100 / oldMaximum, 1.25) * Math.pow(value / 75, 1.8);
    master.connect(compressor);
    compressor.connect(output);
    output.connect(effectDestination(context));
  }
  // Three equally spaced takes of a wooden slapstick. Decode once on the
  // unlocked audio context, without holding up the timer or the coach.
  let clapperSamples = null;
  let clapperLoading = null;
  function prepareClapper(context) {
    if (clapperLoading) return clapperLoading;
    clapperLoading = fetch(new URL('../sounds/clapper.wav', import.meta.url))
      .then((response) => {
        if (!response.ok) throw new Error('Clapper unavailable');
        return response.arrayBuffer();
      })
      .then((bytes) => context.decodeAudioData(bytes))
      .then((audio) => {
        const size = Math.floor(audio.length / 3),
          channel = audio.getChannelData(0);
        clapperSamples = [0, 1, 2].map((i) => {
          const hit = context.createBuffer(1, size, audio.sampleRate);
          const samples = channel.subarray(i * size, (i + 1) * size);
          if (!samples.some((sample) => Math.abs(sample) > 0.05))
            throw new Error('Empty clapper sample');
          hit.getChannelData(0).set(samples);
          return hit;
        });
      })
      .catch(() => {
        // Retry on the next unlock. A missed download must never mute a warning.
        clapperLoading = null;
      });
    return clapperLoading;
  }
  function fallbackKnock(context) {
    const buffer = context.createBuffer(
        1,
        Math.ceil(context.sampleRate * 0.11),
        context.sampleRate,
      ),
      data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / buffer.sampleRate;
      data[i] =
        (Math.random() * 2 - 1) * 0.65 * Math.exp(-145 * t) +
        (0.28 * Math.sin(2 * Math.PI * 840 * t) + 0.2 * Math.sin(2 * Math.PI * 1430 * t)) *
          Math.exp(-74 * t);
    }
    return buffer;
  }
  function playWarning() {
    if (settings.volume <= 0 || settings.warningVolume <= 0) return true;
    const a = audioEngine();
    if (!a) return false;
    try {
      const hits = clapperSamples || [fallbackKnock(a)],
        master = a.createGain(),
        style =
          settings.warningSound === 'sharp' ? 1.22 : settings.warningSound === 'deep' ? 0.76 : 1,
        rate = style * (Math.max(60, Math.min(160, Number(settings.warningPitch) || 100)) / 100),
        count = Math.max(1, Math.min(4, Math.round(Number(settings.warningHits) || 2))),
        spacing = Math.max(80, Math.min(500, Number(settings.warningSpacing) || 200)),
        start = a.currentTime + 0.015;
      master.gain.value = 2.5;
      soundOutput(a, master, settings.warningVolume, 250);
      for (let i = 0; i < count; i++) {
        const source = a.createBufferSource();
        source.buffer = hits[i % hits.length];
        source.playbackRate.value = rate;
        source.connect(master);
        source.start(start + (i * spacing) / 1000);
      }
      return true;
    } catch (error) {
      // If a browser cannot play the sample, use a short distinctive tone
      // instead of throwing out of the phase tick or losing the warning.
      console.warn('Clapper playback failed; using a tone.', error);
      beep(1050, 0.22, 0.5);
      return true;
    }
  }
  function maybePlayWarning() {
    const threshold = Number(settings.clapperTime) || 10;
    if (
      phase === 'work' &&
      running &&
      comboVisible &&
      !warningPlayed &&
      settings.clapperEnabled &&
      val('roundTime') >= threshold &&
      time > 0 &&
      time <= threshold
    ) {
      warningPlayed = settings.volume <= 0 || playWarning();
    }
  }
  function buzzer(relative = settings.warningVolume, duration = 0.7, pitch = 100) {
    if (settings.volume <= 0) return;
    try {
      const a = audioEngine();
      if (!a) return;
      const master = a.createGain(),
        now = a.currentTime;
      master.gain.value = 0.8;
      soundOutput(a, master, relative, 200);
      [185, 370, 555].forEach((freq, i) => {
        const o = a.createOscillator(),
          g = a.createGain();
        o.type = i ? 'square' : 'sawtooth';
        o.frequency.value = (freq * pitch) / 100;
        g.gain.value = 1 / (i + 1);
        o.connect(g);
        g.connect(master);
        o.start(now);
        o.stop(now + duration);
      });
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.exponentialRampToValueAtTime(0.001, now + duration);
    } catch (e) {}
  }
  function bellTone(
    style = 'boxing',
    relative = settings.roundEndVolume,
    pitch = settings.roundEndPitch,
    decay = settings.roundEndDecay,
  ) {
    if (settings.volume <= 0) return;
    try {
      const a = audioEngine();
      if (!a) return;
      const master = a.createGain(),
        now = a.currentTime,
        partials =
          style === 'classic'
            ? [
                [660, 1],
                [1320, 0.52],
                [1980, 0.28],
                [2700, 0.14],
              ]
            : [
                [505, 1],
                [815, 0.7],
                [1195, 0.46],
                [1665, 0.31],
                [2340, 0.2],
                [3170, 0.11],
              ],
        duration = decay / 1000;
      master.gain.value = 0.65;
      soundOutput(a, master, relative, 200);
      partials.forEach(([freq, level], i) => {
        const o = a.createOscillator(),
          g = a.createGain();
        o.type = i < 2 ? 'triangle' : 'sine';
        o.frequency.value = (freq * pitch) / 100;
        g.gain.setValueAtTime(level, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.2, duration - i * 0.06));
        o.connect(g);
        g.connect(master);
        o.start(now);
        o.stop(now + duration);
      });
      const length = Math.ceil(a.sampleRate * 0.025),
        buffer = a.createBuffer(1, length, a.sampleRate),
        data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const strike = a.createBufferSource(),
        sg = a.createGain();
      strike.buffer = buffer;
      sg.gain.setValueAtTime(0.7, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      strike.connect(sg);
      sg.connect(master);
      strike.start(now);
    } catch (e) {}
  }
  function playConfiguredHit(prefix) {
    const style = settings[prefix + 'Sound'],
      volume = settings[prefix + 'Volume'],
      pitch = settings[prefix + 'Pitch'],
      decay = settings[prefix + 'Decay'];
    if (style === 'buzzer') buzzer(volume, decay / 1000, pitch);
    else bellTone(style === 'classic' ? 'classic' : 'boxing', volume, pitch, decay);
  }
  function playConfiguredSequence(prefix, onend) {
    playConfiguredHit(prefix);
    const hits = settings[prefix + 'Hits'],
      spacing = settings[prefix + 'Spacing'],
      decay = settings[prefix + 'Decay'];
    for (let i = 1; i < hits; i++)
      soundTimers.push(setTimeout(() => playConfiguredHit(prefix), i * spacing));
    if (onend) soundTimers.push(setTimeout(onend, (hits - 1) * spacing + decay + 120));
  }
  function startDing(onend) {
    playConfiguredSequence('roundStart', onend);
  }
  function playRoundEndSequence(onend) {
    playConfiguredSequence('roundEnd', onend);
  }
  function roundEndBell(onend) {
    playRoundEndSequence(onend);
  }
  // Workout rendering and phase control.
  const renderedMarkup = new WeakMap();
  function setHtmlIfChanged(element, markup) {
    if (renderedMarkup.get(element) === markup) return;
    element.innerHTML = markup;
    renderedMarkup.set(element, markup);
  }
  function renderClock(clockText) {
    const timer = $('#timer'),
      characters = [...clockText],
      slots = [...timer.children],
      validSlots =
        slots.length === characters.length &&
        slots.every((slot, index) =>
          slot.classList.contains(characters[index] === ':' ? 'timer-colon' : 'timer-digit'),
        );
    if (!validSlots) {
      timer.innerHTML = characters
        .map(
          (character) =>
            '<span class="' +
            (character === ':' ? 'timer-colon' : 'timer-digit') +
            '">' +
            character +
            '</span>',
        )
        .join('');
    } else {
      slots.forEach((slot, index) => {
        if (slot.textContent !== characters[index]) slot.textContent = characters[index];
      });
    }
    const gloveControl = gloveModeActive() && !['ready', 'complete'].includes(phase);
    if (gloveControl) {
      timer.setAttribute('role', 'button');
      timer.tabIndex = 0;
      timer.setAttribute('aria-label', (running ? 'Pause' : 'Resume') + ' workout, ' + clockText);
    } else {
      timer.removeAttribute('role');
      timer.removeAttribute('tabindex');
      timer.setAttribute('aria-label', clockText);
    }
  }
  function render() {
    syncWakeLock();
    const previousPhase = document.body.dataset.phase;
    if (previousPhase !== phase) {
      if (previousPhase === 'rest') $('.workout-display .round-award')?.remove();
      captureRoundLayout(previousPhase);
      fitWorkoutToViewport();
    }
    document.body.dataset.phase = phase;
    document.body.classList.toggle('high-contrast', !!settings.highContrast);
    document.body.classList.toggle('enhanced-effects', !!settings.enhancedEffects);
    syncEffectPlayback();
    document.body.classList.toggle('hide-timer-bar', !settings.showTimerBar);
    document.body.classList.toggle('white-outline-text', !!settings.whiteOutlineText);
    document.body.classList.toggle('show-fullscreen-button', !!settings.showFullscreen);
    syncWorkoutLayout();
    const legacyBrand = settings.brandLayout === 'legacy';
    document.body.classList.toggle('legacy-brand', legacyBrand);
    document.body.classList.toggle('circular-header-icon', settings.headerIconShape === 'circle');
    document.body.classList.toggle('compact-round-labels', !!settings.compactRoundLabels);
    const selectedIconTheme =
        iconThemes.get(settings.appIconTheme) || createIconTheme(settings.appIconTheme),
      activeIconTheme = legacyBrand ? selectedIconTheme : createIconTheme('default'),
      usesDefaultIcon = activeIconTheme.id === 'default',
      brandIcon = $('#brandIcon'),
      brandIconSource = legacyBrand
        ? selectedIconTheme.root + '/icon.png'
        : 'assets/icons/Header-icon.webp',
      browserIconSource = usesDefaultIcon
        ? 'favicon-v2.png'
        : activeIconTheme.root + '/icon.png?v=2',
      appleTouchIconSource = usesDefaultIcon
        ? 'apple-touch-icon-v2.png'
        : activeIconTheme.root + '/apple-touch-icon.png?v=2';
    if (brandIcon.getAttribute('src') !== brandIconSource) brandIcon.src = brandIconSource;
    brandIcon.alt = legacyBrand ? '' : 'Cornerwork';
    $('#appIconSettingRow').hidden = !legacyBrand;
    if ($('#browserIcon').getAttribute('href') !== browserIconSource)
      $('#browserIcon').href = browserIconSource;
    if ($('#appleTouchIcon').getAttribute('href') !== appleTouchIconSource)
      $('#appleTouchIcon').href = appleTouchIconSource;
    if ($('#appManifest').getAttribute('href') !== activeIconTheme.manifest)
      $('#appManifest').href = activeIconTheme.manifest;
    document.documentElement.style.setProperty(
      '--button-text',
      'rgb(255 255 255 / ' +
        Math.min(100, Math.max(65, +settings.buttonTextBrightness || 98)) +
        '%)',
    );
    document.documentElement.style.setProperty(
      '--red',
      { red: '#ff3b30', orange: '#ff7a1a', blue: '#438cff', green: '#24b86a', purple: '#9b6cff' }[
        settings.accentColor
      ] || '#ff3b30',
    );
    const workoutLocked = !['ready', 'complete'].includes(phase);
    $('#setup').classList.toggle('workout-locked', workoutLocked);
    $$('#setup button:not(.close),#setup input,#setup select').forEach((el) => {
      if (!el.closest('#pausedPanel'))
        el.disabled = workoutLocked || !!el.closest('.config-locked');
    });
    const clockText = fmt(time);
    renderClock(clockText);
    const ready = phase === 'ready' && !settings.endlessMode;
    $('#firstStat').textContent = ready ? 'Warmup' : 'Combos';
    $('#secondStat').textContent = ready ? 'Rest' : 'Moves';
    $('#timeStat').textContent = ready ? 'Total' : 'Time left';
    $('#comboTotal').textContent = ready
      ? val('warmupTime')
        ? fmt(val('warmupTime'))
        : 'Off'
      : comboTotal;
    $('#moveTotal').textContent = ready ? readyRestLabel() : moveTotal;
    $('#remainingTime').textContent = settings.endlessMode ? '' : totalFmt(workoutRemaining());
    $('#workoutLeft').hidden = $('.time-divider').hidden =
      settings.endlessMode || !settings.showTimeLeft;
    const duration = phaseDuration();
    $('.dial').classList.toggle('long-clock', clockText.length > 4);
    $('#dialNote').textContent =
      phase === 'ready'
        ? 'Workout ready'
        : phase === 'complete'
          ? 'Finished'
          : !running
            ? 'Paused'
            : phase === 'warmup'
              ? lessonRound()
                ? time <= 30
                  ? 'Hands up · Chin tucked'
                  : time <= 60
                    ? 'Find your stance'
                    : 'Move lightly · Hands up'
                : 'Get ready'
              : phase === 'rest'
                ? nextPeriodLabel()
                : '';
    const lockNavigation = navigationLocked();
    $('#restart').disabled = lockNavigation || phase === 'ready';
    $('#skip').disabled = lockNavigation || phase === 'ready' || phase === 'complete';
    $('#audioCheck').hidden = phase !== 'ready';
    $('#readyGloves').hidden = $('#gloveModeRow').hidden = !touchGloves.matches;
    $('#readyGloves').setAttribute('aria-pressed', String(gloveModeActive()));
    renderReadyHint();
    const paused = workoutLocked && !running && time > 0 && resumeTimer === null;
    renderPausedPanel(paused);
    syncPanelForWorkout(!workoutLocked ? 'stopped' : paused ? 'paused' : 'running');
    const hideFinish = !paused || settings.endlessMode;
    if ($('#finishEarly').hidden !== hideFinish) {
      $('#finishEarly').hidden = hideFinish;
      fitWorkoutToViewport();
    }
    renderBreakTools();
    $('#summary').hidden =
      !$('#finishEarly').hidden || (!$('#breakTools').hidden && !upcomingFocus());
    const warmup = val('warmupTime'),
      work = val('rounds') * val('roundTime'),
      rest = restTotal(),
      variedRest =
        Array.isArray(settings.workout.restSchedule) && settings.workout.restSchedule.length;
    $('#totalTime').textContent = totalFmt(warmup + work + rest);
    $('#totalDetail').textContent =
      totalFmt(warmup) +
      ' warmup + ' +
      totalFmt(work) +
      ' work + ' +
      totalFmt(rest) +
      (variedRest ? ' varied rest' : ' rest');
    $('#stage').className =
      'stage ' +
      (phase === 'warmup'
        ? 'warming'
        : phase === 'rest'
          ? 'resting'
          : phase === 'complete'
            ? 'complete'
            : punchOutActive
              ? 'punchout'
              : '');
    $('#stage').classList.toggle(
      'final-seconds',
      phase === 'work' &&
        running &&
        comboVisible &&
        settings.clapperEnabled &&
        duration >= (Number(settings.clapperTime) || 10) &&
        time > 0 &&
        time <= (Number(settings.clapperTime) || 10),
    );
    const phaseTitle = $('#phase');
    const previousTitle = phaseTitle.textContent;
    phaseTitle.textContent = settings.endlessMode
      ? phase === 'warmup'
        ? 'Warmup'
        : phase === 'rest'
          ? 'Level ' + round + ' cleared'
          : phase === 'complete'
            ? 'Endless run complete'
            : phase === 'ready'
              ? 'Endless mode'
              : 'Level ' + round
      : phase === 'warmup'
        ? 'Warmup'
        : phase === 'rest'
          ? restAfterRound(round) > val('restTime')
            ? 'Long recovery'
            : 'Rest'
          : phase === 'complete'
            ? log.rounds === val('rounds')
              ? 'Workout complete'
              : 'Workout ended'
            : 'Round ' + round + ' of ' + val('rounds');
    if (
      (previousPhase !== phase || previousTitle !== phaseTitle.textContent) &&
      !['ready', 'complete'].includes(phase) &&
      settings.enhancedEffects &&
      settings.effectLayers.headingFade !== false &&
      !settings.highContrast &&
      !document.hidden &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      animateRoundTitle(phaseTitle);
    }
    const action = running
        ? 'Pause'
        : phase === 'complete'
          ? 'Start again'
          : phase === 'ready'
            ? 'Start workout'
            : 'Resume',
      showKeys = settings.shortcutLabels,
      sc = settings.shortcuts,
      canHoldRestart = !running && !['ready', 'complete'].includes(phase),
      holdAction = settings.endlessMode
        ? 'Hold to end run: ' + pointsLabel(scoreTotal)
        : 'Hold to restart',
      holdContent = settings.endlessMode
        ? 'Hold to end run: <strong>' + pointsLabel(scoreTotal) + '</strong>'
        : holdAction,
      meta =
        (showKeys ? '<span class="keycap">' + displayKey(sc.start) + '</span>' : '') +
        (canHoldRestart ? '<span class="hold-restart">' + holdContent + '</span>' : '');
    setHtmlIfChanged(
      $('#start'),
      '<span class="button-shine" aria-hidden="true"></span><span class="action-label">' +
        uiIcon(running ? 'pause' : 'play') +
        action +
        '</span>' +
        (meta ? '<span class="primary-meta">' + meta + '</span>' : ''),
    );
    $('#start').classList.toggle('restart-ready', canHoldRestart);
    $('#start').classList.toggle('is-pause', running);
    $('#start').classList.toggle('is-resume', canHoldRestart);
    $('#start').setAttribute(
      'aria-label',
      canHoldRestart ? 'Resume workout. ' + holdAction : action,
    );
    setHtmlIfChanged(
      $('#restart'),
      uiIcon('previous', 'control-icon') +
        (showKeys ? '<span class="keycap">' + displayKey(sc.restart) + '</span>' : ''),
    );
    setHtmlIfChanged(
      $('#skip'),
      (showKeys ? '<span class="keycap">' + displayKey(sc.next) + '</span>' : '') +
        uiIcon('next', 'control-icon'),
    );
    setHtmlIfChanged(
      $('.keys'),
      '<kbd>' +
        displayKey(sc.start) +
        '</kbd><span>Start or pause</span><kbd>' +
        displayKey(sc.next) +
        '</kbd><span>Next phase</span><kbd>' +
        displayKey(sc.restart) +
        '</kbd><span>Previous phase</span><kbd>' +
        displayKey(sc.mute) +
        '</kbd><span>Mute voice</span>' +
        (sc.extraRest
          ? '<kbd>' + safeText(displayKey(sc.extraRest)) + '</kbd><span>Extra rest</span>'
          : ''),
    );
    if (phase !== 'work') $('#combo').classList.remove('lesson-call');
    if (phase === 'ready') {
      $('#combo').textContent = 'Workout ready';
      $('#comboNumbers').style.display = 'none';
    } else if (phase === 'warmup') {
      $('#combo').textContent = 'Get ready';
      $('#comboNumbers').style.display = 'none';
    } else if (phase === 'rest' || phase === 'complete') {
      $('#combo').textContent = phase === 'rest' ? $('#dialNote').textContent : '';
      $('#comboNumbers').textContent = '';
      $('#comboNumbers').style.display = 'none';
    }
    const profile = endlessLevelProfile(),
      summary = settings.endlessMode
        ? [
            profile.skill,
            'Up to ' + profile.maxMoves + ' moves',
            fmt(profile.restTime) + ' next rest',
          ]
        : [
            settings.trainingMode === 'bag'
              ? 'Bag'
              : settings.trainingMode === 'shadow'
                ? 'Shadowboxing'
                : 'General',
            settings.skill,
            'Up to ' + moveLimit() + ' moves',
          ];
    if (!settings.endlessMode && settings.progressiveCombos)
      summary.push('Progressive combinations');
    if (phase === 'work') summary.push(...activeFocuses().map(focusName));
    if (settings.structured !== 'off' && Object.keys(blockPlan).length) {
      summary.push(settings.structured + ' sec blocks');
      if (phase === 'work') {
        const size = +settings.structured,
          totalBlocks = blockPlan[round]?.length || 1,
          elapsed = val('roundTime') - time,
          left = Math.max(0, Math.min(time, (blockIndex + 1) * size - elapsed));
        summary.push(
          'Block ' + (blockIndex + 1) + ' of ' + totalBlocks + ' · ' + fmt(left) + ' left',
        );
      }
    }
    const summaryIcons = settings.endlessMode
      ? ['skill', 'glove', 'watch']
      : [settings.trainingMode === 'bag' ? 'bag' : 'glove', 'skill', 'layers'];
    const focus =
      phase === 'rest'
        ? upcomingFocus()
        : phase === 'warmup' && lessonRound()
          ? 'First round · ' + lessonRound().goal
          : phase === 'work'
            ? lessonRound()?.goal
            : '';
    setHtmlIfChanged(
      $('#summary'),
      focus
        ? '<span class="summary-pill next-focus">' + uiIcon('target') + safeText(focus) + '</span>'
        : summary
            .map(
              (x, i) =>
                '<span class="summary-pill ' +
                (i > 2 ? 'focus-label' : '') +
                '">' +
                (summaryIcons[i] ? uiIcon(summaryIcons[i]) : '') +
                safeText(x) +
                '</span>',
            )
            .join(''),
    );
    const total = val('rounds'),
      planVisible = phase !== 'ready' && Object.keys(focusPlan).length > 0,
      warmupPip =
        val('warmupTime') > 0 && (phase === 'ready' || phase === 'warmup')
          ? '<span class="phase-pip warmup-pip ' +
            (phase === 'warmup' ? 'current' : '') +
            '" role="img" aria-label="Warmup"></span>'
          : '';
    timeline.style.gridTemplateColumns = settings.endlessMode ? 'repeat(5,minmax(0,1fr))' : '';
    setHtmlIfChanged(
      timeline,
      settings.endlessMode
        ? warmupPip +
            Array.from({ length: 5 }, (_, i) => Math.max(1, round - 2) + i)
              .map(
                (level) =>
                  `<span class="round-marker endless-level-marker" data-round="${level}"><span class="round-pip ` +
                  (level < round || (level === round && phase === 'rest')
                    ? 'done'
                    : level === round && phase === 'work'
                      ? 'current'
                      : '') +
                  '"><span class="round-focus-label">Lvl ' +
                  level +
                  '</span></span></span>',
              )
              .join('')
        : warmupPip +
            Array.from({ length: total }, (_, i) => {
              const r = i + 1,
                roundFocuses = planVisible && focusPlan[r] ? focusPlan[r] : [],
                focus = roundFocuses.map(focusName).join(' + '),
                shortFocus = roundFocuses.map(shortFocusName).join(' + '),
                done = phase !== 'ready' && log.hasRound(r),
                current = r === round && phase === 'work',
                resting = r === round && phase === 'rest' && r < total;
              return (
                `<span class="round-marker" data-round="${r}" aria-label="Round ` +
                r +
                (current ? ' in progress' : done ? ' complete' : '') +
                '"><span class="round-pip ' +
                (current ? 'current' : done ? 'done' : '') +
                '"><span class="round-focus-label" title="' +
                focus +
                '"><span class="round-focus-full">' +
                focus +
                '</span><span class="round-focus-short">' +
                shortFocus +
                '</span></span></span></span>' +
                (resting
                  ? '<span class="phase-pip rest-pip current" role="img" aria-label="Rest period"></span>'
                  : '')
              );
            }).join(''),
    );
    syncPhaseProgress(duration);
    if (workoutLocked) saveInterruption();
    else if (previousPhase !== phase) clearInterruption();
    if (phase === 'complete' && !completionReported) {
      completionReported = true;
      const detail = {
        date: Date.now(),
        startedAt: workoutStartedAt || Date.now(),
        ...log.result(settings.endlessMode ? null : val('rounds')),
        plannedDuration: settings.endlessMode
          ? log.duration
          : val('warmupTime') + val('rounds') * val('roundTime') + restTotal(),
        combos: comboTotal,
        moves: moveTotal,
        points: scoreTotal,
        focuses: [...new Set(Object.values(focusPlan).flat())].map(focusName),
        mode: settings.endlessMode ? 'Endless' : settings.trainingMode,
        skill: settings.endlessMode ? endlessLevelProfile().skill : settings.skill,
      };
      window.dispatchEvent(new CustomEvent('cornerwork-complete', { detail }));
    }
  }
  function phaseDuration() {
    if (phase === 'warmup') return val('warmupTime');
    if (phase === 'rest') return restAfterRound(round) + addedRest;
    return val('roundTime');
  }
  const timeline = $('#timeline');
  let phaseProgressFrame = 0;
  let phaseProgressDuration = 1000;
  let animateRoundFill = false;
  function paintPhaseProgress(dial, counting, updatePip) {
    const fraction = counting
      ? nextTickAt - performance.now()
      : ['warmup', 'work', 'rest'].includes(phase)
        ? pausedDelay
        : 1000;
    const progress = Math.max(
      0,
      Math.min(1, ((time - 1) * 1000 + fraction) / phaseProgressDuration),
    );
    dial.style.setProperty('--progress', progress);
    if (updatePip) timeline.style.setProperty('--earned', 1 - progress);
    return progress;
  }
  // Only the visible indicator is refreshed between ticks. The timer owns
  // the deadline, including the fractional second saved on pause.
  function syncPhaseProgress(seconds = phaseDuration()) {
    const dial = $('.dial');
    phaseProgressDuration = Math.max(1, seconds * 1000);
    const counting = running && tick !== null;
    const hasTrack =
      document.body.classList.contains('circle-workout') ||
      (settings.showTimerBar &&
        phase === 'work' &&
        !document.body.matches('.compact-workout, .landscape-workout'));
    const hasRoundFill = phase === 'work' && document.body.matches('.fx-fill:not(.high-contrast)');
    animateRoundFill = hasRoundFill && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progress = paintPhaseProgress(dial, counting, hasRoundFill);
    if (!counting || (!hasTrack && !animateRoundFill) || document.hidden || !progress) {
      cancelAnimationFrame(phaseProgressFrame);
      phaseProgressFrame = 0;
      return;
    }
    if (phaseProgressFrame) return;
    const draw = () => {
      phaseProgressFrame = paintPhaseProgress(dial, true, animateRoundFill)
        ? requestAnimationFrame(draw)
        : 0;
    };
    phaseProgressFrame = requestAnimationFrame(draw);
  }
  // Align each update to the phase clock. A late callback advances once, without
  // replaying missed prompts or counting through the next round's announcement.
  function startClock(delay = 1000) {
    clearTimeout(tick);
    nextTickAt = performance.now() + delay;
    const update = () => {
      const elapsed = 1 + Math.floor((performance.now() - nextTickAt) / 1000);
      if (elapsed > 0) {
        const currentTick = tick;
        nextTickAt += elapsed * 1000;
        step(elapsed);
        if (tick !== currentTick) return;
      }
      tick = setTimeout(update, Math.max(1, Math.ceil(nextTickAt - performance.now())));
    };
    tick = setTimeout(update, Math.ceil(delay));
    maybePlayWarning();
    syncPhaseProgress();
  }
  function clear() {
    cancelCountdown();
    clearTimeout(coachReminderTimer);
    coachReminderTimer = null;
    clearTimeout(drillIntroTimer);
    drillIntroTimer = null;
    if (coachReminderSpeaking) cancelSpeech();
    clearTimeout(tick);
    pausedDelay = 1000;
    clearInterval(comboTick);
    tick = comboTick = null;
    clearSoundTimers();
  }
  function clearSoundTimers() {
    soundTimers.forEach(clearTimeout);
    soundTimers = [];
  }
  // Checkpoints belong to one tab so another open workout cannot replace them.
  // Never accrue training time while the page is closed or during a count-in.
  const interruptionKey = 'cornerwork-interrupted-v1';
  function clearInterruption() {
    try {
      sessionStorage.removeItem(interruptionKey);
    } catch {}
  }
  function saveInterruption() {
    if (!settings.recoverSession || phase === 'ready' || phase === 'complete' || time <= 0) return;
    const delay =
      running && tick !== null ? Math.max(0, nextTickAt - performance.now()) : pausedDelay;
    try {
      sessionStorage.setItem(
        interruptionKey,
        JSON.stringify({
          config: trainingConfig(),
          endless: settings.endlessMode,
          difficulty: settings.endlessDifficulty,
          warmup: settings.endlessWarmup,
          phase,
          round,
          time,
          delay,
          addedRest,
          workoutStartedAt,
          log: log.snapshot(),
          current,
          comboVisible,
          drillIntroDone,
          warningPlayed,
          focusedAssignment,
          focusedAssignmentIndex,
          focusedAssignmentDeck,
          focusedAssignmentDrillId,
          betweenCue,
          pendingMovement,
          lastKey,
          used: [...roundUsed],
          repeatLeft,
          comboTotal,
          moveTotal,
          scoreTotal,
          focusPlan,
          blockPlan,
          blockIndex,
          combosSinceCue,
          punchOutActive,
          punchOutAt,
          punchOutUntil,
          paceOffset,
          pendingPace,
          lastReminder,
          endlessLevelsCompleted,
          endlessRoundFocus,
          endlessLastFocusRound,
          endlessPreviousFocus,
          endlessRepeatCombo,
          sessionRandomState,
        }),
      );
    } catch {
      clearInterruption();
    }
  }
  function restoreInterruption(saved) {
    clear();
    cancelSpeech();
    settings.endlessMode = !!saved.endless;
    if (saved.endless) {
      settings.endlessDifficulty = saved.difficulty;
      settings.endlessWarmup = saved.warmup;
    }
    applyWorkout(saved.config);
    syncConfigurationControls();
    ({
      phase,
      round,
      time,
      addedRest,
      workoutStartedAt,
      current,
      comboVisible,
      focusedAssignment,
      focusedAssignmentIndex,
      focusedAssignmentDeck,
      focusedAssignmentDrillId,
      betweenCue,
      pendingMovement,
      lastKey,
      repeatLeft,
      comboTotal,
      moveTotal,
      scoreTotal,
      focusPlan,
      blockPlan,
      blockIndex,
      combosSinceCue,
      punchOutActive,
      punchOutAt,
      punchOutUntil,
      paceOffset,
      pendingPace,
      lastReminder,
      endlessLevelsCompleted,
      endlessRoundFocus,
      endlessLastFocusRound,
      endlessPreviousFocus,
      endlessRepeatCombo,
      sessionRandomState,
    } = saved);
    drillIntroDone = saved.drillIntroDone ?? (round > 1 || (phase === 'work' && comboVisible));
    warningPlayed = !!saved.warningPlayed;
    // Older checkpoints may have stored coach text in the movement slot.
    if (!pendingMovement) betweenCue = '';
    roundUsed = new Set(saved.used);
    log = createTrainingLog(saved.log);
    running = roundAnnouncementActive = completionReported = false;
    pausedDelay = Math.max(0, Math.min(1000, saved.delay));
    if (phase === 'work') renderCombo();
    window.dispatchEvent(new CustomEvent('cornerwork-config-applied'));
    fitWorkoutToViewport();
    start();
  }
  function offerRecovery() {
    let saved;
    try {
      saved = JSON.parse(sessionStorage.getItem(interruptionKey));
    } catch {
      clearInterruption();
    }
    if (!saved) return;
    if (
      !settings.recoverSession ||
      !['warmup', 'work', 'rest'].includes(saved.phase) ||
      !(saved.time > 0) ||
      !(saved.round >= 1) ||
      !saved.config?.workout ||
      !Array.isArray(saved.log?.completed) ||
      !Array.isArray(saved.current) ||
      !Array.isArray(saved.used)
    ) {
      clearInterruption();
      return;
    }
    const dialog = $('#recoveryDialog');
    const label =
      saved.phase === 'warmup'
        ? 'Warmup'
        : (saved.phase === 'rest' ? 'Rest after ' : '') +
          (saved.endless ? 'Level ' : 'Round ') +
          saved.round;
    $('#recoveryDetail').textContent =
      label +
      ' · ' +
      fmt(saved.time) +
      ' left · ' +
      saved.comboTotal +
      (saved.comboTotal === 1 ? ' combo' : ' combos');
    $('#discardRecovery').onclick = () => {
      clearInterruption();
      dialog.close();
    };
    $('#resumeRecovery').onclick = () => {
      dialog.close();
      restoreInterruption(saved);
    };
    dialog.showModal();
  }
  window.addEventListener('pagehide', saveInterruption);
  function navigationLocked() {
    return settings.endlessMode || resumeTimer !== null || (gloveModeActive() && running);
  }
  function cancelCountdown() {
    if (resumeTimer === null) return;
    clearTimeout(resumeTimer);
    resumeTimer = null;
    $('#resumeCue').hidden = true;
    $('.workout').inert = false;
  }
  function countIn() {
    const deadline = performance.now() + settings.resumeCountdownSeconds * 1000;
    const cue = $('#resumeCue');
    if ($('#setup').classList.contains('drawer')) showWorkoutPanel(false);
    cue.hidden = false;
    $('.workout').inert = true;
    cue.focus({ preventScroll: true });
    function tickCountdown() {
      const remaining = deadline - performance.now();
      const seconds = Math.ceil(remaining / 1000);
      if (seconds <= 0) {
        cancelCountdown();
        start(true);
        return;
      }
      $('#resumeCount').textContent = seconds;
      beep(520, 0.09, 0.06);
      resumeTimer = setTimeout(tickCountdown, Math.ceil(remaining - (seconds - 1) * 1000));
    }
    tickCountdown();
    render();
  }
  $('#resumeCue').onclick = () => {
    cancelCountdown();
    render();
    $('#start').focus({ preventScroll: true });
  };
  function start(afterCountdown = false) {
    if (resumeTimer !== null) {
      $('#resumeCue').click();
      return;
    }
    stopAudioCheck();
    unlockAudio();
    if (phase === 'ready' && !activeFocusedDrill() && !available().length) {
      $('#setupWarning').hidden = false;
      return;
    }
    if (
      !running &&
      phase !== 'ready' &&
      phase !== 'complete' &&
      time > 0 &&
      settings.resumeCountdown &&
      afterCountdown !== true
    ) {
      countIn();
      return;
    }
    if (phase === 'complete') {
      round = 1;
      phase = 'ready';
      time = val('roundTime');
      newCombo(false);
    }
    let startingWarmup = false;
    if (phase === 'ready') {
      drillIntroDone = false;
      warningPlayed = false;
      addedRest = 0;
      comboTotal = 0;
      moveTotal = 0;
      scoreTotal = 0;
      endlessLevelsCompleted = 0;
      notifyEndlessUpdate();
      completionReported = false;
      workoutStartedAt = Date.now();
      log = createTrainingLog();
      paceOffset = pendingPace = 0;
      lastReminder = '';
      combosSinceCue = 0;
      lastKey = '';
      focusedAssignment = null;
      focusedAssignmentIndex = -1;
      focusedAssignmentDeck = [];
      focusedAssignmentDrillId = '';
      betweenCue = '';
      pendingMovement = '';
      resetSessionRandom();
      resetEndlessFocuses();
      buildFocusPlan();
      roundUsed.clear();
      repeatLeft = 0;
      if (val('warmupTime') > 0) {
        phase = 'warmup';
        time = val('warmupTime');
        startingWarmup = true;
      } else {
        comboVisible = false;
        phase = 'work';
        planEndlessRoundFocus(round);
        newCombo(false);
        time = val('roundTime');
        beep(850, 0.25);
      }
    }
    const delay =
      running && tick !== null ? Math.max(0, nextTickAt - performance.now()) : pausedDelay;
    running = !running;
    clear();
    if (running) {
      if (phase === 'work') {
        if (comboVisible) {
          startClock(delay);
          if (punchOutActive) comboTick = setInterval(() => newCombo(true), 2000);
          else beginComboCadence();
        } else if (!roundAnnouncementActive) announceRound();
      } else {
        startClock(delay);
        if (startingWarmup) announceWarmup();
        else if (phase === 'warmup') scheduleWarmupIntro();
      }
    } else {
      pausedDelay = delay;
      cancelSpeech();
      roundAnnouncementActive = false;
    }
    render();
  }
  function step(elapsed) {
    const previous = time;
    time = Math.max(0, time - elapsed);
    const beforeRounds = log.rounds;
    log.advance(phase, round, previous, time);
    const earned = log.rounds > beforeRounds ? round : 0;
    const crossed = (threshold) => previous > threshold && time <= threshold;
    if (phase === 'rest' && time > 0 && time <= 5 && settings.restCountdown)
      beep(time === 1 ? 740 : 560, 0.12, 0.065);
    const burstDuration = focusPlan[round]?.includes('punchout30') ? 30 : 15;
    if (phase === 'work' && crossed(punchOutAt) && time > Math.max(1, punchOutAt - burstDuration)) {
      punchOutActive = true;
      punchOutUntil = Math.max(1, punchOutAt - burstDuration);
      clearInterval(comboTick);
      const beginBurst = () => {
        if (running && phase === 'work') {
          newCombo(true);
          comboTick = setInterval(() => newCombo(true), 2000);
        }
      };
      if (speechAvailable()) say('Punch out', beginBurst);
      else beginBurst();
    }
    if (phase === 'work' && punchOutActive && time > 0 && crossed(punchOutUntil)) {
      punchOutActive = false;
      clearInterval(comboTick);
      const endBurst = () => {
        if (running && phase === 'work') beginComboCadence();
      };
      if (speechAvailable()) say('Back to boxing', endBurst);
      else endBurst();
    }
    maybePlayWarning();
    if (phase === 'warmup' && lessonRound() && settings.coachCues && time > 10) {
      // Use the same warmup prompts in both voice modes. Never replay missed cues.
      if (crossed(30)) say('Keep your guard up');
      else if (crossed(60)) say('Reset your stance');
      else if (crossed(90)) say('Keep moving lightly');
    }
    if (time <= 0) {
      clear();
      running = false;
      if (phase === 'warmup') activateRound();
      else if (phase === 'work') {
        comboVisible = false;
        betweenCue = '';
        pendingMovement = '';
        punchOutActive = false;
        const nextRest = restAfterRound(round),
          restCall = nextRest > val('restTime') ? 'Long recovery' : 'Rest';
        if (!settings.endlessMode && round >= val('rounds')) {
          phase = 'complete';
          time = 0;
          roundEndBell(
            log.rounds === val('rounds') ? () => say('Workout complete. Great work.') : undefined,
          );
        } else if (nextRest > 0) {
          if (settings.endlessMode) endlessLevelsCompleted = round;
          beginRest(nextRest);
          roundEndBell(() =>
            say(restCall, () => {
              if (settings.recoveryInstructions && running && phase === 'rest')
                say(
                  (settings.endlessMode ? endlessRecoveryCues : recoveryCues)[
                    Math.floor(
                      sessionRandom() *
                        (settings.endlessMode ? endlessRecoveryCues.length : recoveryCues.length),
                    )
                  ],
                );
            }),
          );
        } else {
          roundEndBell(() => {
            round++;
            activateRound();
            render();
          });
        }
      } else {
        round++;
        activateRound();
      }
    } else maybeAdvanceBlock();
    render();
    // Only a timed, newly credited round can celebrate. Navigation never goes through here.
    if (earned && phase !== 'complete') celebrateRound(earned);
  }
  function beginRest(seconds, stayPaused = false) {
    phase = 'rest';
    time = seconds;
    addedRest = 0;
    running = !stayPaused;
    comboVisible = false;
    if (running) {
      if (seconds <= 5 && settings.restCountdown) beep(560, 0.12, 0.065);
      startClock();
    }
  }
  function restart() {
    if (navigationLocked()) return;
    const stayPaused = settings.keepPaused && !running && phase !== 'complete';
    pendingPace = 0;
    if (phase === 'ready') return;
    clear();
    cancelSpeech();
    roundAnnouncementActive = false;
    comboVisible = true;
    repeatLeft = 0;
    if (phase === 'warmup') {
      running = false;
      phase = 'ready';
      round = 1;
      time = val('roundTime');
      newCombo(false);
    } else if (phase === 'work' && round === 1 && val('warmupTime') > 0) {
      running = !stayPaused;
      phase = 'warmup';
      time = val('warmupTime');
      drillIntroDone = false;
      warningPlayed = false;
      comboVisible = false;
      if (running) {
        startClock();
        announceWarmup();
      }
    } else if (phase === 'work' && round === 1) {
      running = false;
      phase = 'ready';
      time = val('roundTime');
      newCombo(false);
    } else if (phase === 'work') {
      round--;
      if (!restAfterRound(round)) activateRound(stayPaused);
      else beginRest(restAfterRound(round), stayPaused);
    } else if (phase === 'rest') {
      activateRound(stayPaused);
    } else if (phase === 'complete') {
      round = settings.endlessMode ? 1 : val('rounds');
      activateRound();
    }
    render();
  }
  function resetWorkout() {
    stopAudioCheck();
    clear();
    cancelSpeech();
    running = false;
    phase = 'ready';
    round = 1;
    time = val('roundTime');
    repeatLeft = 0;
    comboTotal = 0;
    moveTotal = 0;
    scoreTotal = 0;
    roundUsed.clear();
    focusPlan = {};
    blockPlan = {};
    blockIndex = 0;
    focusedAssignmentDeck = [];
    focusedAssignment = null;
    focusedAssignmentIndex = -1;
    focusedAssignmentDrillId = '';
    lastKey = '';
    betweenCue = '';
    pendingMovement = '';
    comboVisible = true;
    roundAnnouncementActive = false;
    drillIntroDone = false;
    warningPlayed = false;
    punchOutActive = false;
    workoutStartedAt = 0;
    log = createTrainingLog();
    paceOffset = pendingPace = 0;
    lastReminder = '';
    completionReported = false;
    endlessLevelsCompleted = 0;
    resetEndlessFocuses();
    notifyEndlessUpdate();
    newCombo(false);
    render();
  }
  function endEndlessWorkout() {
    if (!settings.endlessMode || ['ready', 'complete'].includes(phase)) return;
    clear();
    cancelSpeech();
    running = false;
    phase = 'complete';
    time = 0;
    comboVisible = false;
    roundAnnouncementActive = false;
    betweenCue = '';
    pendingMovement = '';
    render();
    roundEndBell(() => say('Endless run complete. ' + pointsLabel(scoreTotal) + '.'));
  }
  function cancelPrimaryHold() {
    clearTimeout(primaryHoldTimer);
    primaryHoldTimer = null;
    primaryTouchTap = false;
    $('#start').classList.remove('holding');
  }
  function startPrimaryHold(event) {
    if (!event.isPrimary || event.button !== 0) return;
    primaryHoldTriggered = false;
    if (
      running ||
      resumeTimer !== null ||
      ['ready', 'complete'].includes(phase) ||
      primaryHoldTimer
    )
      return;
    $('#start').classList.add('holding');
    primaryHoldTimer = setTimeout(() => {
      primaryHoldTimer = null;
      primaryHoldTriggered = true;
      $('#start').classList.remove('holding');
      if (settings.endlessMode) endEndlessWorkout();
      else resetWorkout();
    }, 1200);
  }
  function nextAction() {
    if (navigationLocked()) return;
    const stayPaused = settings.keepPaused && !running;
    if (phase === 'ready' || phase === 'complete') return;
    clear();
    cancelSpeech();
    roundAnnouncementActive = false;
    comboVisible = false;
    repeatLeft = 0;
    if (phase === 'warmup') {
      round = 1;
      activateRound(stayPaused);
    } else if (phase === 'rest') {
      round++;
      activateRound(stayPaused);
    } else if (
      phase === 'work' &&
      (settings.endlessMode || round < val('rounds')) &&
      restAfterRound(round) > 0
    ) {
      beginRest(restAfterRound(round), stayPaused);
    } else if (phase === 'work' && (settings.endlessMode || round < val('rounds'))) {
      round++;
      activateRound(stayPaused);
    } else {
      running = false;
      phase = 'complete';
      time = 0;
      // Skipping the last round ends the session without a victory announcement.
    }
    render();
  }
  try {
    const saved = JSON.parse(localStorage.getItem('cornerwork-settings'));
    if (saved) {
      settings = {
        ...settings,
        ...saved,
        shortcuts: { ...settings.shortcuts, ...(saved.shortcuts || {}) },
        workout: { ...settings.workout, ...(saved.workout || {}) },
      };
      applyEffectVolumes(saved);
      if (!saved.effectVolumeCurveV2) saveSettings();
      if ('mobileViewLocked' in settings || 'mobileLockedLayout' in settings) {
        delete settings.mobileViewLocked;
        delete settings.mobileLockedLayout;
        saveSettings();
      }
      if (!saved.brandLayoutHeaderV3) {
        settings.brandLayout = 'default';
        settings.brandLayoutHeaderV3 = true;
        delete settings.brandLayoutDefaultV2;
        saveSettings();
      }
      if ('mobileClockLift' in settings || 'mobileClockPositionV2' in settings) {
        delete settings.mobileClockLift;
        delete settings.mobileClockPositionV2;
        saveSettings();
      }
      if (!saved.speechGapControlsV2) {
        settings.numberWordGap = 0;
        settings.wordMoveGap = 90;
        delete settings.wordGap;
        settings.speechGapControlsV2 = true;
        saveSettings();
      }
      if (!saved.wordSpeechRateScaleV2) {
        const oldRate = 0.96 + ((Number(saved.wordSpeechRate) || 5) - 5) * 0.085;
        settings.wordSpeechRate = Math.min(10, Math.max(1, Math.round(1 + (oldRate - 0.9) / 0.1)));
        settings.wordSpeechRateScaleV2 = true;
        saveSettings();
      }
      if (!saved.voiceSourceDeviceDefaultV1) {
        settings.voiceSource = 'device';
        settings.voiceSourceDeviceDefaultV1 = true;
        saveSettings();
      }
      if (!saved.roundStartDefaultV2) {
        if (saved.roundStartDecay === 700) settings.roundStartDecay = 1000;
        settings.roundStartDefaultV2 = true;
        saveSettings();
      }
      if (saved.comboCatalogVersion !== 3) {
        if (Array.isArray(settings.allowedCombos))
          settings.allowedCombos = [
            ...new Set([...settings.allowedCombos, ...bodyComboIds, ...catalogAdditions]),
          ];
        settings.comboCatalogVersion = 3;
        saveSettings();
      }
      if ('versusMode' in settings) {
        delete settings.versusMode;
        saveSettings();
      }
    }
  } catch (e) {}
  const savedLayers = settings.effectLayers;
  settings.effectLayers = Object.fromEntries(
    Object.keys(effects)
      .filter((key) => typeof savedLayers?.[key] === 'boolean')
      .map((key) => [key, savedLayers[key]]),
  );
  const retiredEffectSettings = ['effectStyle', 'effectMotion', 'fireHeight'];
  if (
    retiredEffectSettings.some((key) => key in settings) ||
    Object.keys(savedLayers || {}).length !== Object.keys(settings.effectLayers).length
  ) {
    retiredEffectSettings.forEach((key) => delete settings[key]);
    saveSettings();
  }
  initEffectControls();
  syncEffectControls();
  const clampedNumberWordGap = Math.min(100, Math.max(0, +settings.numberWordGap || 0)),
    clampedWordMoveGap = Math.min(300, Math.max(0, +settings.wordMoveGap || 0));
  if (
    clampedNumberWordGap !== settings.numberWordGap ||
    clampedWordMoveGap !== settings.wordMoveGap
  ) {
    settings.numberWordGap = clampedNumberWordGap;
    settings.wordMoveGap = clampedWordMoveGap;
    saveSettings();
  }
  if ('showStatus' in settings) {
    delete settings.showStatus;
    saveSettings();
  }
  if ('leftControls' in settings) {
    delete settings.leftControls;
    saveSettings();
  }
  if ('colorBlind' in settings) {
    delete settings.colorBlind;
    saveSettings();
  }
  if ('headerIconStyle' in settings) {
    delete settings.headerIconStyle;
    saveSettings();
  }
  if (!isIconThemeId(settings.appIconTheme)) {
    settings.appIconTheme = 'default';
    saveSettings();
  }
  if (settings.headerIconShape === 'rounded') {
    settings.headerIconShape = 'square';
    saveSettings();
  }
  if (!['square', 'circle'].includes(settings.headerIconShape)) {
    settings.headerIconShape = 'square';
    saveSettings();
  }
  if (settings.brandLayout === 'compact' || settings.brandLayout === 'large') {
    settings.brandLayout = 'legacy';
    saveSettings();
  }
  if (!['default', 'legacy'].includes(settings.brandLayout)) {
    settings.brandLayout = 'default';
    saveSettings();
  }
  if (!['wood', 'sharp', 'deep'].includes(settings.warningSound)) {
    settings.warningSound = 'wood';
    settings.warningHits = 2;
    saveSettings();
  }
  const sharedMatch = location.hash.match(/^#workout=([A-Za-z0-9_-]+)$/);
  if (sharedMatch) {
    const shared = readShare(sharedMatch[1]);
    if (shared?.config) {
      sessionStorage.setItem('cornerwork-pending-shared', JSON.stringify(shared));
      history.replaceState(null, '', location.pathname + location.search);
    }
  }
  if (settings.punchOuts) {
    settings.focuses = [
      ...new Set([
        ...(settings.focuses || []),
        Number(settings.punchOutDuration) >= 30 ? 'punchout30' : 'punchout15',
      ]),
    ];
    settings.focusEnabled = 'yes';
  }
  if ('punchOuts' in settings || 'punchOutDuration' in settings) {
    delete settings.punchOuts;
    delete settings.punchOutDuration;
    saveSettings();
  }
  if (Array.isArray(settings.allowedCombos))
    locked = new Set(settings.allowedCombos.filter((id) => combos.some((c) => c.id === id)));
  // Settings controls and interface event wiring.
  const displayGroup = $$('.settings-group').find(
    (group) => group.querySelector('h2')?.textContent === 'Display',
  );
  if (displayGroup) {
    displayGroup
      .querySelector('.settings-tip')
      ?.insertAdjacentHTML(
        'beforeend',
        '<span><strong>Clock font:</strong> Uses a bundled timer font so the clock and colon look the same on every device.</span><span><strong>Workout panel shortcuts:</strong> Shows or hides the full keyboard shortcut reference at the bottom of the workout panel.</span>',
      );
    displayGroup.insertAdjacentHTML(
      'beforeend',
      '<div class="setting-row"><span>Show shortcuts in workout panel</span><button class="switch" id="sidebarShortcutToggle" aria-label="Show keyboard shortcuts in workout panel" aria-pressed="false"><i></i></button></div>',
    );
  }
  $$('#include .check').forEach((b) =>
    b.classList.toggle('active', settings.includeTypes.includes(b.dataset.type)),
  );
  Object.entries(settings.workout).forEach(([id, value]) => {
    const el = $('#' + id);
    if (!el) return;
    if (el.classList.contains('time-input')) {
      el.dataset.seconds = value;
      el.value = fmt(value);
    } else el.value = value;
  });
  time = val('roundTime');
  [
    ['shortcutLabels', settings.shortcutLabels],
    ['sidebarShortcutToggle', settings.sidebarShortcuts],
    ['showFullscreen', settings.showFullscreen],
    ['enhancedEffects', settings.enhancedEffects],
    ['autoLayout', settings.autoLayout],
    ['panelAutoClose', settings.panelAutoClose],
    ['gloveMode', settings.gloveMode],
    ['compactRoundLabels', settings.compactRoundLabels],
    ['voice', settings.voice],
    ['clapperEnabled', settings.clapperEnabled],
    ['showTimerBar', settings.showTimerBar],
    ['showTimeLeft', settings.showTimeLeft],
    ['secondary', settings.secondary],
  ].forEach(([id, on]) => {
    $('#' + id).classList.toggle('on', !!on);
    $('#' + id).setAttribute('aria-pressed', String(!!on));
  });
  $('#sidebarShortcuts').classList.toggle('hidden', !settings.sidebarShortcuts);
  function syncIconPicker() {
    $$('.icon-picker-option').forEach((option) => {
      const selected = option.dataset.iconTheme === settings.appIconTheme;
      option.classList.toggle('active', selected);
      option.setAttribute('aria-checked', String(selected));
    });
  }
  async function initializeIconPicker() {
    const themes = await loadIconThemes(settings.appIconTheme);
    iconThemes = new Map(themes.map((theme) => [theme.id, theme]));
    renderIconThemeOptions($('#iconPickerGrid'), themes);
    if (!iconThemes.has(settings.appIconTheme)) {
      settings.appIconTheme = 'default';
      saveSettings();
      render();
    }
    syncIconPicker();
  }
  let iconPickerPromise;
  $('#openIconPicker').onclick = async () => {
    iconPickerPromise ||= initializeIconPicker();
    await iconPickerPromise;
    syncIconPicker();
    const modal = $('#iconPickerModal');
    modal.tabIndex = -1;
    if (!modal.open) {
      modal.showModal();
      modal.focus({ preventScroll: true });
    }
  };
  $('#iconPickerGrid').onclick = (event) => {
    const option = event.target.closest('.icon-picker-option');
    if (!option) return;
    settings.appIconTheme = option.dataset.iconTheme;
    syncIconPicker();
    saveSettings();
    render();
  };
  // Follow the screen until a size is explicitly chosen on this device.
  const smallScreen = matchMedia('(max-width: 820px), (pointer: coarse) and (max-width: 1100px)');
  smallScreen.addEventListener('change', applyDisplaySizes);
  function applyDisplaySizes() {
    if (!clockFonts[settings.clockFont]) settings.clockFont = displayDefaults.clockFont;
    document.documentElement.style.setProperty('--clock-font', clockFonts[settings.clockFont]);
    document.documentElement.style.setProperty(
      '--mobile-clock-width-limit',
      mobileClockWidthLimits[settings.clockFont] + 'vw',
    );
    document.documentElement.style.setProperty(
      '--landscape-clock-width-limit',
      mobileClockWidthLimits[settings.clockFont] / 2 + 'cqi',
    );
    // Cap the large clock against the workout column, including on a narrow desktop.
    document.documentElement.style.setProperty(
      '--clock-width-limit',
      mobileClockWidthLimits[settings.clockFont] + 'cqw',
    );
    document.documentElement.style.setProperty('--clock-scale', settings.clockSize / 100);
    document.documentElement.style.setProperty('--callout-scale', settings.calloutSize / 100);
    $('#clockFont').value = settings.clockFont;
    $('#clockFont')._syncCustomSelect?.();
    $('#clockSize').value = settings.clockSize;
    $('#clockSizeValue').textContent = settings.clockSize + '%';
    $('#calloutSize').value = settings.calloutSize;
    $('#calloutSizeValue').textContent = settings.calloutSize + '%';
    const statsSize = $('#statsSize');
    statsSize.value = settings.statsSize ?? (smallScreen.matches ? 85 : 100);
    document.documentElement.style.setProperty('--stats-scale', statsSize.valueAsNumber / 100);
    $('#statsSizeValue').textContent = statsSize.value + '%';
    statsSize.setAttribute('aria-valuetext', statsSize.value + '%');
    fitWorkoutToViewport();
  }
  function syncWorkoutLayout() {
    const viewport = $('.workout');
    const mobile = window.matchMedia('(pointer: coarse) and (max-width: 1100px)').matches;
    const portraitLayout = settings.displayMode === 'circle' ? 'circle' : 'standard';
    const layout = mobile
      ? window.matchMedia('(orientation: landscape)').matches
        ? 'landscape'
        : portraitLayout
      : settings.autoLayout
        ? viewport && viewport.clientWidth >= 760 && viewport.clientHeight >= 480
          ? 'landscape'
          : 'standard'
        : settings.displayMode;
    document.body.classList.toggle('mobile-workout', mobile);
    document.body.classList.toggle('circle-workout', layout === 'circle');
    document.body.classList.toggle('compact-workout', layout === 'compact');
    document.body.classList.toggle('landscape-workout', layout === 'landscape');
    document.body.classList.toggle(
      'landscape-reverse',
      layout === 'landscape' && !mobile && settings.landscapeSide === 'clock-right',
    );
    $('#landscapeSideRow').hidden = layout !== 'landscape';
    const group = $('.segmented[data-setting="displayMode"]');
    group.classList.toggle('auto-layout-selected', !!settings.autoLayout && !mobile);
    group.querySelectorAll('button').forEach((button) => {
      button.disabled = !!settings.autoLayout && !mobile;
      const selected = button.dataset.value === (mobile ? portraitLayout : layout);
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    return layout;
  }
  let workoutFitFrame = 0;
  let calloutFitFrame = 0;
  let lastFittedCenterSize = null;
  let roundPositions = [];
  let roundAnimations = [];
  function captureRoundLayout(previousPhase) {
    roundPositions = [];
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !Element.prototype.animate ||
      document.hidden ||
      (phase !== 'work' && previousPhase !== 'work') ||
      phase === 'complete' ||
      document.body.matches('.compact-workout, .landscape-workout')
    )
      return;
    // Read the current positions even if a quick skip interrupted the last move.
    const parts = [$('#phase'), $('#timer'), $('.workout-stats')];
    if (document.body.classList.contains('circle-workout')) parts.push($('.dial'));
    roundPositions = parts.map((element) => ({ element, from: element.getBoundingClientRect() }));
  }
  function animateRoundLayout(scale) {
    if (!roundPositions.length) return;
    const centerY = (rect) => rect.top + rect.height / 2;
    const parts = roundPositions.map((part) => ({
      ...part,
      to: part.element.getBoundingClientRect(),
    }));
    roundPositions = [];
    const ring = parts.find(({ element }) => element.matches('.dial'));
    for (const { element, from, to } of parts) {
      if (!from.height || !to.height) continue;
      let y = centerY(from);
      let zoom = element.matches('.workout-stats') ? 1 : from.height / to.height;
      // The ring moves and scales its children too. Only animate their shift
      // inside the ring when the next-round note appears or disappears.
      if (ring && element.parentElement === ring.element) {
        const ratio = ring.to.height / ring.from.height;
        y = centerY(ring.to) + (y - centerY(ring.from)) * ratio;
        zoom *= ratio;
      }
      const dy = (y - centerY(to)) / scale;
      if (Math.abs(dy) < 1 && Math.abs(zoom - 1) < 0.01) continue;
      roundAnimations.push(
        element.animate(
          [{ transform: `translateY(${dy}px) scale(${zoom})` }, { transform: 'none' }],
          { duration: 380, easing: 'cubic-bezier(0.22, 0.75, 0.25, 1)' },
        ),
      );
    }
  }
  function fitCalloutToSpace() {
    const wrap = $('.combo-wrap'),
      primary = $('#combo'),
      secondary = $('#comboNumbers');
    if (!wrap || !primary || !secondary) return;
    wrap.style.removeProperty('--callout-fit');
    if (!wrap.clientWidth || !wrap.clientHeight) return;
    const textFits = (element, area) => {
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden' || !element.textContent.trim())
        return true;
      const box = element.getBoundingClientRect(),
        range = document.createRange();
      range.selectNodeContents(element);
      const text = range.getBoundingClientRect();
      // A line box can be shorter than its ink (notably y, g, p and j).
      // Check both layout overflow and the full font metrics of the text.
      return (
        Math.min(box.top, text.top) >= area.top + 3 &&
        Math.max(box.bottom, text.bottom) <= area.bottom - 3 &&
        text.left >= area.left + 2 &&
        text.right <= area.right - 2 &&
        element.scrollWidth <= element.clientWidth + 1 &&
        element.scrollHeight <= element.clientHeight + 1
      );
    };
    const fits = () => {
      const area = wrap.getBoundingClientRect();
      return textFits(primary, area) && textFits(secondary, area);
    };
    if (fits()) return;
    let low = 0.01,
      high = 1;
    // The slider is the preferred maximum. Shrink both text lines together
    // only when their complete bounds would leave the dedicated callout area.
    for (let attempt = 0; attempt < 12; attempt++) {
      const middle = (low + high) / 2;
      wrap.style.setProperty('--callout-fit', middle.toFixed(4));
      if (fits()) low = middle;
      else high = middle;
    }
    wrap.style.setProperty('--callout-fit', low.toFixed(4));
  }
  function scheduleCalloutFit() {
    cancelAnimationFrame(calloutFitFrame);
    calloutFitFrame = requestAnimationFrame(fitCalloutToSpace);
  }
  function fitWorkoutToViewport() {
    cancelAnimationFrame(workoutFitFrame);
    workoutFitFrame = requestAnimationFrame(() => {
      const viewport = $('.workout'),
        content = $('.center');
      if (!viewport || !content) return;
      // Measure the destination without any previous round's transforms.
      for (const animation of roundAnimations) animation.cancel();
      roundAnimations = [];
      syncWorkoutLayout();
      syncPhaseProgress();
      content.style.setProperty('--workout-fit', '1');
      content.style.setProperty('--workout-fit-inverse', '1');
      content.style.setProperty('--workout-shift-x', '0px');
      content.style.setProperty('--workout-shift-y', '0px');
      const timer = content.querySelector('.timer');
      timer?.style.removeProperty('--clock-fit-cap');
      fitCalloutToSpace();
      const style = getComputedStyle(viewport),
        viewportRect = viewport.getBoundingClientRect(),
        inset = 4,
        visibleLeft = viewportRect.left + parseFloat(style.paddingLeft) + inset,
        visibleRight = viewportRect.right - parseFloat(style.paddingRight) - inset,
        visibleTop = viewportRect.top + parseFloat(style.paddingTop) + inset,
        visibleBottom = viewportRect.bottom - parseFloat(style.paddingBottom) - inset,
        availableWidth = Math.max(1, visibleRight - visibleLeft),
        availableHeight = Math.max(1, visibleBottom - visibleTop),
        mobileLayout = window.matchMedia(
          '(max-width: 820px), (pointer: coarse) and (orientation: landscape) and (max-height: 500px)',
        ).matches;
      const measureContent = () => {
        const rect = content.getBoundingClientRect();
        let left = rect.left,
          right = rect.right,
          top = rect.top,
          bottom = rect.bottom;
        content.querySelectorAll('*').forEach((element) => {
          if (!element.getClientRects().length) return;
          if (element.closest('#combo, #comboNumbers')) return;
          const childRect = element.getBoundingClientRect(),
            isTimerGlyph = element !== timer && timer?.contains(element);
          // Equal-width clock slots may extend beyond the visible numbers on phones.
          if (!mobileLayout || !timer?.contains(element)) {
            left = Math.min(left, childRect.left);
            right = Math.max(right, childRect.right);
          }
          // Lifted glyphs do not change the timer's layout box or fitting bounds.
          if (!isTimerGlyph) {
            top = Math.min(top, childRect.top);
            bottom = Math.max(bottom, childRect.bottom);
          }
        });
        return { rect, left, right, top, bottom, width: right - left, height: bottom - top };
      };
      let bounds = measureContent();
      let fitBounds = bounds;
      if (timer) {
        // The full-height Standard center and its safety inset can exceed the
        // nominal available box even with a tiny clock. Keep that baseline fit,
        // but never let an enlarged clock make the rest of the UI fit smaller.
        const requestedSize = parseFloat(getComputedStyle(timer).fontSize),
          minimumSize = Math.min(requestedSize, 48);
        timer.style.setProperty('--clock-fit-cap', minimumSize + 'px');
        const minimumBounds = measureContent(),
          widthLimit = Math.max(availableWidth, minimumBounds.width),
          heightLimit = Math.max(availableHeight, minimumBounds.height),
          fitsClock = (candidate) =>
            candidate.width <= widthLimit + 0.5 && candidate.height <= heightLimit + 0.5;
        fitBounds = minimumBounds;
        if (!fitsClock(bounds)) {
          let low = minimumSize,
            // A fixed upper bound gives every slider value above the fit limit
            // the same result, rather than a slightly different approximation.
            high = Math.max(400, requestedSize);
          for (let attempt = 0; attempt < 12; attempt++) {
            const middle = (low + high) / 2;
            timer.style.setProperty('--clock-fit-cap', middle + 'px');
            if (fitsClock(measureContent())) low = middle;
            else high = middle;
          }
          timer.style.setProperty('--clock-fit-cap', Math.floor(low * 2) / 2 + 'px');
        } else timer.style.removeProperty('--clock-fit-cap');
        bounds = measureContent();
      }
      // Capping the clock changes the reserved callout height. Fit against the
      // settled geometry, not the space available with its requested font size.
      fitCalloutToSpace();
      const { rect: contentRect } = bounds;
      // Only the clock is allowed to grow. Fit the rest of the workout from
      // its small-clock baseline, not the enlarged timer's final bounds. Keep
      // the centering anchored to that baseline too, so the controls do not
      // translate when the clock reaches its cap.
      const scale = Math.max(
          0.1,
          Math.min(
            1,
            availableWidth / Math.max(1, fitBounds.width),
            availableHeight / Math.max(1, fitBounds.height),
          ),
        ),
        transformOriginX = contentRect.left + contentRect.width / 2,
        transformOriginY = contentRect.top + contentRect.height / 2,
        baselineOriginX = fitBounds.rect.left + fitBounds.rect.width / 2,
        baselineOriginY = fitBounds.rect.top + fitBounds.rect.height / 2,
        scaledCenterX =
          transformOriginX + ((fitBounds.left + fitBounds.right) / 2 - baselineOriginX) * scale,
        scaledCenterY =
          transformOriginY + ((fitBounds.top + fitBounds.bottom) / 2 - baselineOriginY) * scale,
        shiftX = (visibleLeft + visibleRight) / 2 - scaledCenterX,
        shiftY = (visibleTop + visibleBottom) / 2 - scaledCenterY;
      content.style.setProperty('--workout-fit', String(scale));
      content.style.setProperty('--workout-fit-inverse', String(1 / scale));
      content.style.setProperty('--workout-shift-x', shiftX.toFixed(2) + 'px');
      content.style.setProperty('--workout-shift-y', shiftY.toFixed(2) + 'px');
      // The clock cap can resize .center. Remember the settled layout so its
      // ResizeObserver notification does not start another fit cycle.
      lastFittedCenterSize = { width: content.offsetWidth, height: content.offsetHeight };
      // Only use spare space below the stats, after sizing the clock and the footer.
      const award = content.querySelector('.round-award');
      if (award) {
        const stats = $('.workout-stats');
        const gap = award.parentElement.clientHeight - stats.offsetTop - stats.offsetHeight;
        if (gap < 46 || document.body.matches('.compact-workout, .landscape-workout'))
          award.remove();
        else {
          award.classList.toggle('snug', gap < 54);
          award.hidden = false;
          award.style.bottom = Math.min(30, Math.floor((gap - award.offsetHeight) / 2)) + 'px';
        }
      }
      animateRoundLayout(scale);
    });
  }
  function syncSoundControls(prefix) {
    const decayKey = prefix + 'Decay';
    [prefix + 'Sound', prefix + 'Volume', prefix + 'Hits', prefix + 'Spacing', prefix + 'Pitch']
      .concat(decayKey in settings ? [decayKey] : [])
      .forEach((id) => {
        const el = $('#' + id);
        if (el) {
          el.value = settings[id];
          el._syncCustomSelect?.();
        }
      });
    $('#' + prefix + 'VolumeValue').textContent = settings[prefix + 'Volume'] + '%';
    $('#' + prefix + 'HitsValue').textContent = settings[prefix + 'Hits'];
    $('#' + prefix + 'SpacingValue').textContent = settings[prefix + 'Spacing'] + ' ms';
    $('#' + prefix + 'PitchValue').textContent = settings[prefix + 'Pitch'] + '%';
    if (decayKey in settings)
      $('#' + prefix + 'DecayValue').textContent = (settings[decayKey] / 1000).toFixed(1) + ' sec';
  }
  function refreshDeviceVoiceOptions() {
    const select = $('#deviceVoice');
    if (!select) return;
    const voices = availableDeviceVoices(),
      defaultOption = new Option('Device default', '');
    select.replaceChildren(defaultOption);
    voices.forEach((voice) => {
      const suffix = voice.lang ? ` (${voice.lang})` : '';
      select.add(new Option(voice.name + suffix, voice.voiceURI));
    });
    select.value = voices.some((voice) => voice.voiceURI === settings.deviceVoice)
      ? settings.deviceVoice
      : '';
    select._syncCustomSelect?.();
  }
  function syncVoiceControls() {
    settings.voiceSource = settings.voiceSource === 'device' ? 'device' : 'bundled';
    settings.bundledVoice = settings.bundledVoice === 'michael' ? 'michael' : 'bella';
    $('#voiceSource').value = settings.voiceSource;
    $('#bundledVoice').value = settings.bundledVoice;
    const bundledRow = $('#bundledVoiceRow'),
      deviceRow = $('#deviceVoiceRow');
    bundledRow.classList.remove('hidden');
    deviceRow.classList.remove('hidden');
    bundledRow.hidden = settings.voiceSource === 'device';
    deviceRow.hidden = settings.voiceSource !== 'device';
    $('#voiceSource')._syncCustomSelect?.();
    $('#bundledVoice')._syncCustomSelect?.();
    refreshDeviceVoiceOptions();
    if (settings.voiceSource !== 'device') bundledSpeech.prepare(settings.bundledVoice);
  }
  const targetGapLabels = ['Tight', 'Light', 'Clear', 'Extra'];
  syncVoiceControls();
  if ('speechSynthesis' in window) {
    speechSynthesis.addEventListener?.('voiceschanged', refreshDeviceVoiceOptions);
    setTimeout(refreshDeviceVoiceOptions, 0);
  }
  $('#speechRate').value = settings.speechRate;
  $('#speechRateValue').textContent = settings.speechRate;
  $('#wordSpeechRate').value = settings.wordSpeechRate;
  $('#wordSpeechRateValue').textContent = settings.wordSpeechRate;
  $('#targetGap').value = settings.targetGap;
  $('#targetGapValue').textContent = targetGapLabels[settings.targetGap] || 'Tight';
  $('#wordMoveGap').value = settings.wordMoveGap;
  $('#wordMoveGapValue').textContent = settings.wordMoveGap + ' ms';
  $('#volume').value = settings.volume;
  $('#volumeValue').textContent = settings.volume + '%';
  renderVolumeIcon();
  applyDisplaySizes();
  syncSoundControls('warning');
  syncSoundControls('roundStart');
  syncSoundControls('roundEnd');
  $('#warningOptions').classList.toggle('hidden', !settings.clapperEnabled);
  $('#focusChoices').classList.toggle('show', settings.focusEnabled === 'yes');
  $('#structuredOptions').classList.toggle('show', settings.focusEnabled === 'yes');
  $$('#focusChoices .check').forEach((b) =>
    b.classList.toggle('active', settings.focuses.includes(b.dataset.focus)),
  );
  $$('.segmented').forEach((group) => {
    const selected = group.querySelector('[data-value="' + settings[group.dataset.setting] + '"]');
    if (selected) {
      group.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
      selected.classList.add('active');
    }
    group.querySelectorAll('button').forEach(
      (b) =>
        (b.onclick = () => {
          const workoutControl = !!group.closest('#setup');
          if (workoutControl && !['ready', 'complete'].includes(phase)) return;
          group.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          settings[group.dataset.setting] = b.dataset.value;
          if (group.dataset.setting === 'focusEnabled') {
            const show = b.dataset.value === 'yes';
            $('#focusChoices').classList.toggle('show', show);
            $('#structuredOptions').classList.toggle('show', show);
          }
          if (workoutControl) {
            focusPlan = {};
            blockPlan = {};
            repeatLeft = 0;
            newCombo(false);
          }
          try {
            localStorage.setItem('cornerwork-settings', JSON.stringify(settings));
          } catch (e) {}
          renderComboList();
          renderCombo();
          render();
          if (['displayMode', 'landscapeSide', 'brandLayout'].includes(group.dataset.setting))
            fitWorkoutToViewport();
        }),
    );
  });
  syncWorkoutLayout();
  $$('#include .check').forEach(
    (b) =>
      (b.onclick = () => {
        if (b.classList.contains('active') && $$('#include .active').length === 1) return;
        b.classList.toggle('active');
        settings.includeTypes = $$('#include .active').map((x) => x.dataset.type);
        saveSettings();
        focusPlan = {};
        blockPlan = {};
        repeatLeft = 0;
        newCombo(false);
        renderComboList();
        render();
      }),
  );
  $$('#focusChoices .check').forEach(
    (b) =>
      (b.onclick = () => {
        b.classList.toggle('active');
        settings.focuses = $$('#focusChoices .active').map((x) => x.dataset.focus);
        if (!settings.focuses.length) {
          b.classList.add('active');
          settings.focuses = [b.dataset.focus];
        }
        try {
          localStorage.setItem('cornerwork-settings', JSON.stringify(settings));
        } catch (e) {}
        focusPlan = {};
        blockPlan = {};
        render();
      }),
  );
  $('#rounds').onchange = () => {
    const el = $('#rounds');
    el.value = Math.min(
      +el.max,
      Math.max(+el.min, Math.round(+el.value || settings.workout.rounds)),
    );
    settings.workout.rounds = +el.value;
    saveSettings();
    focusPlan = {};
    blockPlan = {};
    render();
  };
  ['warmupTime', 'roundTime', 'restTime', 'pace'].forEach((id) => {
    const el = $('#' + id);
    el.onfocus = () => el.select();
    el.onchange = () => {
      const parsed = parseTime(el.value),
        seconds = Math.min(
          +el.dataset.max,
          Math.max(+el.dataset.min, parsed === null ? +el.dataset.seconds : parsed),
        );
      el.dataset.seconds = seconds;
      el.value = fmt(seconds);
      settings.workout[id] = seconds;
      if (id === 'restTime') delete settings.workout.restSchedule;
      saveSettings();
      focusPlan = {};
      blockPlan = {};
      if (id === 'roundTime' && !running && phase === 'ready') time = seconds;
      if (id === 'pace' && running && phase === 'work') beginComboCadence();
      render();
    };
  });
  $$('.step-btn').forEach(
    (b) =>
      (b.onclick = () => {
        const el = $('#' + b.dataset.for);
        if (el.classList.contains('time-input')) {
          const dir = b.dataset.dir === 'up' ? 1 : -1,
            seconds = Math.min(
              +el.dataset.max,
              Math.max(+el.dataset.min, val(el.id) + dir * +el.dataset.step),
            );
          el.dataset.seconds = seconds;
          el.value = fmt(seconds);
          el.dispatchEvent(new Event('change'));
        } else {
          b.dataset.dir === 'up' ? el.stepUp() : el.stepDown();
          el.dispatchEvent(new Event('change'));
        }
      }),
  );
  $$('#trainingAids [data-aid]').forEach((button) => {
    const key = button.dataset.aid;
    const select = $('#' + key + 'Seconds');
    settings[key] = settings[key] !== false;
    button.classList.toggle('on', settings[key]);
    button.setAttribute('aria-pressed', String(settings[key]));
    if (!select) return;
    select.value = String(settings[select.id]);
    if (!select.value) select.value = key === 'extraRest' ? '15' : '3';
    settings[select.id] = Number(select.value);
    select.parentElement.hidden = !settings[key];
    select.onchange = () => {
      settings[select.id] = Number(select.value);
      saveSettings();
      render();
    };
  });
  $$('.switch').forEach(
    (b) =>
      (b.onclick = () => {
        b.classList.toggle('on');
        const on = b.classList.contains('on');
        b.setAttribute('aria-pressed', on);
        if (b.dataset.aid) {
          settings[b.dataset.aid] = on;
          const duration = b.closest('.setting-row').querySelector('.aid-duration');
          if (duration) duration.hidden = !on;
          if (!on && b.dataset.aid === 'recoverSession') clearInterruption();
          if (!on && b.dataset.aid === 'resumeCountdown') cancelCountdown();
        }
        if (b.id === 'secondary') {
          settings.secondary = on;
          renderCombo();
          renderComboList();
        }
        if (b.id === 'voice') {
          settings.voice = on;
          if (!on) {
            cancelSpeech();
            if (roundAnnouncementActive) finishRoundAnnouncement();
            else resumeWorkoutAfterSpeechSettingChange();
          } else if (phase === 'warmup') scheduleWarmupIntro();
        }
        if (b.id === 'clapperEnabled') {
          settings.clapperEnabled = on;
          $('#warningOptions').classList.toggle('hidden', !on);
        }
        if (b.id === 'gloveMode') settings.gloveMode = on;
        if (b.id === 'showTimerBar') settings.showTimerBar = on;
        if (b.id === 'showTimeLeft') settings.showTimeLeft = on;
        if (b.id === 'shortcutLabels') settings.shortcutLabels = on;
        if (b.id === 'showFullscreen') settings.showFullscreen = on;
        if (b.dataset.effect) {
          settings.effectLayers[b.dataset.effect] = on;
          syncEffectControls();
          saveSettings();
          return;
        }
        if (b.id === 'enhancedEffects' || b.id === 'effectsMaster') {
          settings.enhancedEffects = on;
          syncEffectControls();
        }
        if (b.id === 'autoLayout') settings.autoLayout = on;
        if (b.id === 'panelAutoClose') {
          settings.panelAutoClose = on;
          $('#panelReopenOptions').hidden = !on;
        }
        if (b.id === 'compactRoundLabels') settings.compactRoundLabels = on;
        if (b.id === 'sidebarShortcutToggle') {
          settings.sidebarShortcuts = on;
          $('#sidebarShortcuts').classList.toggle('hidden', !on);
        }
        render();
        saveSettings();
        if (b.id === 'autoLayout') fitWorkoutToViewport();
      }),
  );
  $('#speechRate').oninput = () => {
    settings.speechRate = +$('#speechRate').value;
    $('#speechRateValue').textContent = settings.speechRate;
    saveSettings();
  };
  $('#voiceSource').onchange = () => {
    cancelSpeech();
    settings.voiceSource = $('#voiceSource').value === 'device' ? 'device' : 'bundled';
    syncVoiceControls();
    saveSettings();
    resumeWorkoutAfterSpeechSettingChange();
  };
  $('#bundledVoice').onchange = () => {
    cancelSpeech();
    settings.bundledVoice = $('#bundledVoice').value === 'michael' ? 'michael' : 'bella';
    bundledSpeech.prepare(settings.bundledVoice);
    saveSettings();
    resumeWorkoutAfterSpeechSettingChange();
  };
  $('#deviceVoice').onchange = () => {
    cancelSpeech();
    settings.deviceVoice = $('#deviceVoice').value;
    saveSettings();
    resumeWorkoutAfterSpeechSettingChange();
  };
  $('#wordSpeechRate').oninput = () => {
    settings.wordSpeechRate = +$('#wordSpeechRate').value;
    $('#wordSpeechRateValue').textContent = settings.wordSpeechRate;
    saveSettings();
  };
  $('#targetGap').oninput = () => {
    settings.targetGap = +$('#targetGap').value;
    $('#targetGapValue').textContent = targetGapLabels[settings.targetGap];
    saveSettings();
  };
  $('#wordMoveGap').oninput = () => {
    settings.wordMoveGap = +$('#wordMoveGap').value;
    $('#wordMoveGapValue').textContent = settings.wordMoveGap + ' ms';
    saveSettings();
  };
  $('#testComboSpeed').onclick = () => {
    if (settings.voiceSource === 'bundled') bundledSpeech.unlock();
    sayCombo([1, 2, 'body 3', 'slip outside', 'step in', 'pivot', 'step out']);
  };
  ['clockSize', 'calloutSize', 'statsSize'].forEach((id) => {
    $('#' + id).oninput = () => {
      settings[id] = +$('#' + id).value;
      applyDisplaySizes();
      saveSettings();
    };
  });
  $('#clockFont').onchange = () => {
    settings.clockFont = $('#clockFont').value;
    applyDisplaySizes();
    saveSettings();
  };
  ['warning', 'roundStart', 'roundEnd'].forEach((prefix) => {
    $('#' + prefix + 'Sound').onchange = () => {
      settings[prefix + 'Sound'] = $('#' + prefix + 'Sound').value;
      saveSettings();
    };
    ['Volume', 'Hits', 'Spacing', 'Pitch']
      .concat(prefix === 'warning' ? [] : ['Decay'])
      .forEach((part) => {
        const id = prefix + part;
        $('#' + id).oninput = () => {
          settings[id] = +$('#' + id).value;
          syncSoundControls(prefix);
          saveSettings();
        };
      });
  });
  function toggleFine(buttonId, panelId) {
    const b = $('#' + buttonId),
      p = $('#' + panelId);
    b.onclick = () => {
      const open = p.classList.toggle('open');
      b.classList.toggle('active', open);
      b.setAttribute('aria-expanded', String(open));
    };
  }
  toggleFine('warningGear', 'warningFine');
  toggleFine('roundStartGear', 'roundStartFine');
  toggleFine('roundEndGear', 'roundEndFine');
  function resetSound(prefix, defaults) {
    Object.assign(settings, defaults);
    syncSoundControls(prefix);
    saveSettings();
  }
  $('#resetWarningSound').onclick = () => resetSound('warning', soundDefaults.warning);
  $('#resetRoundStartSound').onclick = () => resetSound('roundStart', soundDefaults.start);
  $('#resetRoundEndSound').onclick = () => resetSound('roundEnd', soundDefaults.end);
  function renderReadyHint() {
    const hint = $('.mobile-audio-note');
    const message =
      phase === 'ready'
        ? $('#audioCheck').classList.contains('playing')
          ? 'No sound? Check volume and Silent Mode.'
          : gloveModeActive()
            ? 'Gloves on · Tap the clock to pause or resume'
            : ''
        : gloveModeActive() && phase !== 'complete'
          ? running
            ? 'Tap the clock to pause'
            : 'Tap the clock to resume'
          : '';
    if (hint.textContent !== message) hint.textContent = message;
  }
  $('#readyGloves').onclick = () => {
    if (touchGloves.matches) $('#gloveMode').click();
  };
  touchGloves.addEventListener('change', () => {
    render();
    fitWorkoutToViewport();
  });
  function showAudioState(playing) {
    $('#audioCheck').classList.toggle('playing', playing);
    $('#audioCheck span').textContent = playing ? 'Stop test' : 'Test audio';
    renderReadyHint();
  }
  function stopAudioCheck() {
    if (!$('#audioCheck').classList.contains('playing')) return;
    showAudioState(false);
    clearSoundTimers();
    cancelSpeech();
  }
  $('#audioCheck').onclick = () => {
    if (phase !== 'ready' || !settings.volume) return;
    if ($('#audioCheck').classList.contains('playing')) return stopAudioCheck();
    unlockAudio();
    showAudioState(true);
    // Preview the actual settings without advancing the combo queue or totals.
    startDing(() =>
      sayCombo([1, 2, 3], {
        onend: () => {
          if (settings.clapperEnabled) playWarning();
          stopAudioCheck();
        },
      }),
    );
  };
  $('#testWarning').onclick = async () => {
    const context = audioEngine();
    if (!context || settings.volume <= 0) return;
    // Only a first preview may wait briefly. Timed warnings always fire immediately.
    if (!clapperSamples)
      await Promise.race([
        prepareClapper(context),
        new Promise((resolve) => setTimeout(resolve, 450)),
      ]);
    playWarning();
  };
  $('#testRoundStart').onclick = () => startDing();
  $('#testRoundEnd').onclick = () => playRoundEndSequence();
  $('#volume').oninput = () => {
    settings.volume = +$('#volume').value;
    $('#volumeValue').textContent = settings.volume + '%';
    renderVolumeIcon();
    saveSettings();
  };
  $('#volumeToggle').onclick = (e) => {
    e.stopPropagation();
    const open = $('#volumeControl').classList.toggle('open');
    $('#volumeToggle').setAttribute('aria-expanded', String(open));
    $('#volumeToggle').setAttribute(
      'aria-label',
      open ? 'Close volume control' : 'Open volume control',
    );
    if (!open) {
      stopAudioCheck();
      $('#volumeToggle').blur();
    }
  };
  $('#volumeControl').onclick = (e) => e.stopPropagation();
  const primaryControl = $('#start');
  primaryControl.onclick = (e) => {
    // Ignore the release click no matter how long the button was held.
    if (primaryHoldTriggered && e.detail) {
      primaryHoldTriggered = false;
      e.preventDefault();
      return;
    }
    start();
  };
  primaryControl.onpointerdown = startPrimaryHold;
  // Cancel the native long press only on the paused control. This also cancels
  // the browser's synthetic click, so handle a short tap on release ourselves.
  primaryControl.addEventListener(
    'touchstart',
    (event) => {
      if (!primaryHoldTimer || !event.cancelable || event.touches.length !== 1) return;
      event.preventDefault();
      primaryTouchTap = true;
    },
    { passive: false },
  );
  primaryControl.onpointerup = (event) => {
    if (!event.isPrimary) return;
    const resume = primaryTouchTap && primaryHoldTimer;
    cancelPrimaryHold();
    if (resume && primaryControl.contains(document.elementFromPoint(event.clientX, event.clientY)))
      primaryControl.click();
  };
  primaryControl.onpointercancel = cancelPrimaryHold;
  primaryControl.onpointerleave = (e) => {
    if (e.pointerType === 'mouse') cancelPrimaryHold();
  };
  primaryControl.oncontextmenu = (event) => event.preventDefault();
  const gloveClock = $('#timer');
  gloveClock.onclick = () => {
    if (
      gloveClock.getAttribute('role') !== 'button' ||
      $('#settingsPage').classList.contains('open') ||
      $('#setup').classList.contains('drawer') ||
      $('#volumeControl').classList.contains('open')
    )
      return;
    start();
  };
  gloveClock.onkeydown = (event) => {
    if (
      gloveClock.getAttribute('role') !== 'button' ||
      (event.key !== 'Enter' && event.key !== ' ')
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) gloveClock.click();
  };
  $('#restart').onclick = restart;
  $('#skip').onclick = nextAction;
  function searchKey(text) {
    return String(text)
      .toLowerCase()
      .replace(/[\s,·.-]+/g, '');
  }
  function matchesComboSearch(c, query) {
    if (!query) return true;
    const numbers = c.m.map(numbered).join(' '),
      words = c.m.map(phrase).join(' ');
    return [
      numbers,
      words,
      c.m.map(moveName).join(' '),
      words.replace(/\b(Left|Right) /g, ''),
      c.m.join(' '),
      c.n,
    ].some((text) => searchKey(text).includes(query));
  }
  function comboQuery() {
    return searchKey($('#comboSearch').value);
  }
  function editComboButton(c) {
    return `<button type="button" data-edit-custom="${safeText(c.id)}" aria-label="Edit ${safeText(c.n)}">Edit</button>`;
  }
  function comboRow(c) {
    const nums = c.m.map(numbered).join('-'),
      words = c.m.map(phrase).join(' · '),
      primary = settings.format === 'numbers' ? nums : words,
      secondary = settings.format === 'numbers' ? words : nums,
      both = isOn('secondary'),
      label = safeText(primary) + (both ? '<small>' + safeText(secondary) + '</small>' : ''),
      input = `<input type="checkbox" data-combo="${safeText(c.id)}" ${locked.has(c.id) ? 'checked' : ''}>`;
    if (c.custom)
      return `<div class="combo-choice custom-combo-choice">
      <label title="${safeText(secondary)}">${input}<span><strong>${safeText(c.n)}</strong><small>${label}</small></span></label>
      ${editComboButton(c)}</div>`;
    const width = both || primary.length > 16 ? 'long' : primary.length > 8 ? 'medium' : 'short';
    return `<label class="combo-choice ${width}" title="${safeText(secondary)}">${input}<span>${label}</span></label>`;
  }
  function updateComboCount(shown) {
    const count = shown.filter((c) => locked.has(c.id)).length;
    $('#comboCount').textContent = count + ' / ' + shown.length + ' selected';
  }
  function renderComboList() {
    const shown = visibleCombos(),
      list = $('#comboList');
    updateComboCount(shown);
    if (!list.classList.contains('open')) return;
    const query = comboQuery(),
      matches = shown.filter((c) => matchesComboSearch(c, query)),
      groups = {
        custom: 'Custom',
        punch: 'Punches',
        body: 'Body shots',
        defense: 'Defense',
        footwork: 'Footwork',
        kick: 'Kicks',
        knee: 'Knees & elbows',
      },
      rows = new Map();
    for (const c of matches) {
      const group = c.custom
        ? 'custom'
        : ['knee', 'kick', 'footwork', 'defense', 'body', 'punch'].find((type) =>
            c.types.includes(type),
          ) || 'punch';
      if (!rows.has(group)) rows.set(group, []);
      rows.get(group).push(comboRow(c));
    }
    // Keep custom drills editable even when their length, skill or moves rule them out.
    const inactive = customCombos.filter((c) => !shown.includes(c) && matchesComboSearch(c, query));
    const editOthers = inactive.length
      ? `<details class="other-combos"><summary>Outside this setup · ${inactive.length} custom</summary>
      ${inactive
        .map(
          (
            c,
          ) => `<div class="combo-choice custom-combo-choice"><span><strong>${safeText(c.n)}</strong>
      <small>${safeText(c.m.map(numbered).join('-'))} · ${['Basic', 'Intermediate', 'Advanced'][c.level - 1]}</small></span>${editComboButton(c)}</div>`,
        )
        .join('')}</details>`
      : '';
    const choices =
      Object.entries(groups)
        .map(([key, name]) => {
          if (!rows.has(key)) return '';
          const header =
            rows.size > 1 || key === 'custom'
              ? '<div class="combo-group-title">' + name + '<i></i></div>'
              : '';
          return header + rows.get(key).join('');
        })
        .join('') ||
      '<span class="mini-note">' +
        (shown.length
          ? 'No matches. Try a number or move name.'
          : 'No combos match this setup. Try adding another technique.') +
        '</span>';
    list.innerHTML = editOthers + choices;
    $('#selectAllCombos').textContent = query ? 'Select ' + matches.length : 'Select all';
    $('#clearAllCombos').textContent = query ? 'Clear ' + matches.length : 'Clear all';
    const hint = $('#comboHint');
    hint.hidden = false;
    hint.textContent = query
      ? 'Select and clear apply only to these results.'
      : settings.skill === 'advanced' && settings.complexity === 'high' && included().size === 6
        ? 'All techniques and skill levels are shown.'
        : 'Up to ' + moveLimit() + ' moves · Adjust skill, techniques or complexity.';
  }
  function saveComboChoices() {
    settings.allowedCombos = combos.every((c) => locked.has(c.id)) ? null : [...locked];
    saveSettings();
    repeatLeft = 0;
    focusPlan = {};
    blockPlan = {};
    newCombo(false);
    render();
    updateComboCount(visibleCombos());
  }
  $('#comboList').onchange = (e) => {
    const input = e.target.closest('input[data-combo]');
    if (!input) return;
    if (input.checked) locked.add(input.dataset.combo);
    else locked.delete(input.dataset.combo);
    saveComboChoices();
  };
  $('#comboList').onclick = (e) => {
    const edit = e.target.closest('[data-edit-custom]');
    if (edit)
      window.dispatchEvent(
        new CustomEvent('cornerwork-edit-combo', { detail: { id: edit.dataset.editCustom } }),
      );
  };
  $('#comboSearch').oninput = () => {
    renderComboList();
    $('#comboList').scrollTop = 0;
  };
  function refreshShortcutInputs() {
    $$('.shortcut-input').forEach(
      (i) => (i.value = displayKey(settings.shortcuts[i.dataset.action])),
    );
  }
  function syncConfigurationControls() {
    $$('#include .check').forEach((button) =>
      button.classList.toggle('active', settings.includeTypes.includes(button.dataset.type)),
    );
    $$('.segmented[data-setting]').forEach((group) => {
      group
        .querySelectorAll('[data-value]')
        .forEach((button) =>
          button.classList.toggle(
            'active',
            String(button.dataset.value) === String(settings[group.dataset.setting]),
          ),
        );
    });
    $$('#focusChoices .check').forEach((button) =>
      button.classList.toggle('active', settings.focuses.includes(button.dataset.focus)),
    );
    Object.entries(settings.workout).forEach(([id, value]) => {
      const input = $('#' + id);
      if (!input) return;
      if (input.classList.contains('time-input')) {
        input.dataset.seconds = value;
        input.value = fmt(value);
      } else input.value = value;
    });
    locked = Array.isArray(settings.allowedCombos)
      ? new Set(settings.allowedCombos.filter((id) => combos.some((combo) => combo.id === id)))
      : new Set(combos.map((combo) => combo.id));
    [
      ['shortcutLabels', settings.shortcutLabels],
      ['sidebarShortcutToggle', settings.sidebarShortcuts],
      ['showFullscreen', settings.showFullscreen],
      ['enhancedEffects', settings.enhancedEffects],
      ['autoLayout', settings.autoLayout],
      ['gloveMode', settings.gloveMode],
      ['compactRoundLabels', settings.compactRoundLabels],
      ['voice', settings.voice],
      ['clapperEnabled', settings.clapperEnabled],
      ['showTimerBar', settings.showTimerBar],
      ['showTimeLeft', settings.showTimeLeft],
      ['secondary', settings.secondary],
    ].forEach(([id, on]) => {
      const button = $('#' + id);
      if (!button) return;
      button.classList.toggle('on', Boolean(on));
      button.setAttribute('aria-pressed', String(Boolean(on)));
    });
    $('#sidebarShortcuts').classList.toggle('hidden', !settings.sidebarShortcuts);
    $('#focusChoices').classList.toggle('show', settings.focusEnabled === 'yes');
    $('#structuredOptions').classList.toggle('show', settings.focusEnabled === 'yes');
    $('#warningOptions').classList.toggle('hidden', !settings.clapperEnabled);
    $('#speechRate').value = settings.speechRate;
    $('#speechRateValue').textContent = settings.speechRate;
    $('#wordSpeechRate').value = settings.wordSpeechRate;
    $('#wordSpeechRateValue').textContent = settings.wordSpeechRate;
    $('#targetGap').value = settings.targetGap;
    $('#targetGapValue').textContent = targetGapLabels[settings.targetGap] || 'Tight';
    $('#wordMoveGap').value = settings.wordMoveGap;
    $('#wordMoveGapValue').textContent = settings.wordMoveGap + ' ms';
    $('#volume').value = settings.volume;
    $('#volumeValue').textContent = settings.volume + '%';
    renderVolumeIcon();
    applyDisplaySizes();
    syncSoundControls('warning');
    syncSoundControls('roundStart');
    syncSoundControls('roundEnd');
    refreshShortcutInputs();
    renderComboList();
  }
  function normalizedKey(e) {
    if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'].includes(e.key)) return null;
    if (e.key === ' ') return 'Space';
    return e.key.length === 1 ? e.key.toUpperCase() : e.key;
  }
  $$('.shortcut-input').forEach((i) =>
    i.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      const action = i.dataset.action;
      const key = normalizedKey(e);
      if (!key) return;
      e.preventDefault();
      const notice = $('#shortcutNotice');
      const shortcut = action === 'extraRest' && ['Backspace', 'Delete'].includes(key) ? '' : key;
      const old = settings.shortcuts[action];
      const taken =
        shortcut &&
        Object.keys(settings.shortcuts).find(
          (a) => a !== action && settings.shortcuts[a] === shortcut,
        );
      notice.hidden = true;
      if (taken && !old) {
        notice.textContent = displayKey(key) + ' is already assigned. Choose another key.';
        notice.hidden = false;
        return;
      }
      if (taken) settings.shortcuts[taken] = old;
      settings.shortcuts[action] = shortcut;
      saveSettings();
      refreshShortcutInputs();
      render();
    }),
  );
  $('#customize').onclick = () => {
    const list = $('#comboList'),
      open = list.classList.toggle('open');
    $('#comboBulk').classList.toggle('open', open);
    $('#customize').textContent = open ? 'Done' : 'Customize';
    $('#customize').setAttribute('aria-expanded', String(open));
    $('#comboHint').hidden = !open;
    $('#comboSearch').value = '';
    if (open) {
      renderComboList();
      list.scrollTop = 0;
      list.closest('section').scrollIntoView({ block: 'nearest' });
    } else list.replaceChildren();
  };
  function selectMatchingCombos(checked) {
    const query = comboQuery();
    for (const c of visibleCombos()) {
      if (!matchesComboSearch(c, query)) continue;
      if (checked) locked.add(c.id);
      else locked.delete(c.id);
    }
    $$('#comboList input').forEach((input) => (input.checked = checked));
    saveComboChoices();
  }
  $('#selectAllCombos').onclick = () => selectMatchingCombos(true);
  $('#clearAllCombos').onclick = () => selectMatchingCombos(false);
  function openPresetModal(id) {
    showWorkoutPanel(false);
    showPreferences(false);
    const modal = $('#' + id);
    modal.tabIndex = -1;
    if (!modal.open) {
      modal.showModal();
      modal.focus({ preventScroll: true });
    }
  }
  $('#openSavePreset').onclick = () => {
    openPresetModal('savePresetModal');
    setTimeout(() => $('#presetName').focus(), 0);
  };
  $('#openLoadPreset').onclick = () => {
    renderPresets();
    openPresetModal('loadPresetModal');
  };
  $$('[data-close-modal]').forEach(
    (button) => (button.onclick = () => $('#' + button.dataset.closeModal).close()),
  );
  $$('.preset-modal').forEach(
    (modal) =>
      (modal.onclick = (e) => {
        if (e.target === modal) modal.close();
      }),
  );
  $('#savePreset').onclick = () => {
    const input = $('#presetName'),
      name = input.value.trim() || 'My workout',
      note = $('#presetNote')?.value.trim() || '',
      preset = {
        id: Date.now().toString(36),
        name: name.slice(0, 36),
        note: note.slice(0, 160),
        favorite: false,
        config: workoutSnapshot(),
        updatedAt: Date.now(),
      };
    presets.unshift(preset);
    savePresets();
    savePresetToCloud(preset);
    input.value = '';
    if ($('#presetNote')) $('#presetNote').value = '';
    renderPresets();
    $('#savePresetModal').close();
    render();
  };
  $('#presetName').onkeydown = (e) => {
    if (e.key === 'Enter') {
      $('#savePreset').click();
      e.preventDefault();
    }
  };
  function setupDesktopPanel() {
    const root = document.documentElement,
      app = $('.app'),
      panel = $('#setup'),
      toggle = $('#panelToggle'),
      startup = $('#panelStartup'),
      drawerMode = matchMedia(
        '(max-width: 820px), (pointer: coarse) and (orientation: landscape) and (max-height: 500px) and (max-width: 1100px)',
      );
    let open = !root.classList.contains('panel-closed');
    let lastState = 'stopped';
    let drag = null;
    let suppressClick = false;

    function syncPanel() {
      if (!drawerMode.matches && panel.classList.contains('drawer')) showWorkoutPanel(false);
      panel.inert = !drawerMode.matches && !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.title = open ? 'Hide workout panel' : 'Show workout panel';
      toggle.setAttribute('aria-label', toggle.title);
    }
    function setOpen(next) {
      open = next;
      root.classList.toggle('panel-closed', !open);
      syncPanel();
    }
    function rememberPanelPosition(next) {
      setOpen(next);
      settings.panelOpen = open;
      saveSettings();
    }
    $('#panelReopenOptions').hidden = !settings.panelAutoClose;
    $$('#panelReopenOptions input').forEach((input) => {
      input.checked = settings[input.id];
      input.onchange = () => {
        settings[input.id] = input.checked;
        saveSettings();
      };
    });
    startup.value = settings.panelStartup;
    startup.onchange = () => {
      // This is a launch preference. Leave the current workout view in place.
      settings.panelStartup = startup.value;
      settings.panelOpen = open;
      saveSettings();
    };
    toggle.onclick = (event) => {
      // After a mouse click or drag, Space should still start or pause the timer.
      if (event.detail) toggle.blur();
      if (suppressClick && event.detail) return;
      rememberPanelPosition(!open);
    };
    toggle.onpointerdown = (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      suppressClick = false;
      drag = {
        id: event.pointerId,
        start: event.clientX,
        width: panel.getBoundingClientRect().right,
        max: panel.offsetWidth,
      };
      toggle.setPointerCapture(event.pointerId);
    };
    toggle.onpointermove = (event) => {
      if (drag?.id !== event.pointerId) return;
      const delta = event.clientX - drag.start;
      if (!suppressClick && Math.abs(delta) < 5) return;
      suppressClick = true;
      const width = Math.max(0, Math.min(drag.max, drag.width + delta));
      app.classList.add('panel-dragging');
      app.style.setProperty('--drag-width', width + 'px');
    };
    function finishDrag(event) {
      if (!drag || (event.pointerId != null && event.pointerId !== drag.id)) return;
      if (suppressClick && event.type === 'pointerup') {
        const delta = event.clientX - drag.start;
        rememberPanelPosition(Math.abs(delta) >= 40 ? delta > 0 : open);
      }
      drag = null;
      app.classList.remove('panel-dragging');
      app.style.removeProperty('--drag-width');
    }
    toggle.onpointerup = toggle.onpointercancel = toggle.onlostpointercapture = finishDrag;
    drawerMode.addEventListener('change', (event) => {
      finishDrag(event);
      syncPanel();
      if (!drawerMode.matches) render();
      fitWorkoutToViewport();
    });
    document.addEventListener('fullscreenchange', finishDrag);
    syncPanel();

    // Only react to workout transitions. Timer ticks must respect a manual
    // override, and automatic movements must leave the launch preference alone.
    return (state) => {
      if (drawerMode.matches || state === lastState) return;
      lastState = state;
      if (!settings.panelAutoClose) return;
      if (state === 'running') setOpen(false);
      else if (state === 'paused' ? settings.panelOpenOnPause : settings.panelOpenOnStop)
        setOpen(true);
    };
  }
  const syncPanelForWorkout = setupDesktopPanel();
  function showWorkoutPanel(show) {
    const s = $('#setup'),
      button = $('#openSettings'),
      oldClose = s.querySelector('.close');
    if (oldClose) oldClose.remove();
    s.classList.toggle('drawer', show);
    button.classList.toggle('active', show);
    button.querySelector('span').textContent = show ? 'Done' : 'Workout';
    button.setAttribute('aria-expanded', String(show));
    if (show) {
      showPreferences(false);
      s.scrollTop = 0;
    }
  }
  $('#openSettings').onclick = () => showWorkoutPanel(!$('#setup').classList.contains('drawer'));
  function showPreferences(show) {
    if (show) showWorkoutPanel(false);
    $('#settingsPage').classList.toggle('open', show);
    syncEffectPlayback();
    $('#settingsPage').setAttribute('aria-hidden', String(!show));
    $('#preferences').classList.toggle('active', show);
    $('#preferences').setAttribute('aria-expanded', String(show));
  }
  $('#preferences').onclick = () => showPreferences(!$('#settingsPage').classList.contains('open'));
  $('#closePreferences').onclick = () => showPreferences(false);
  $('#resetAll').onclick = () => $('#resetConfirm').classList.add('show');
  $('#cancelReset').onclick = () => $('#resetConfirm').classList.remove('show');
  $('#confirmReset').onclick = () => {
    localStorage.removeItem('cornerwork-settings');
    location.reload();
  };
  $('#googleSignOut').onclick = async () => {
    try {
      if (window.google?.accounts?.id) google.accounts.id.disableAutoSelect();
      await signOut(auth);
    } catch (e) {
      cloudStatus('Could not sign out', 'Please try again', true);
    }
  };
  $$('.help').forEach(
    (b) =>
      (b.onclick = (e) => {
        e.stopPropagation();
        $$('.help')
          .filter((x) => x !== b)
          .forEach((x) => x.classList.remove('open'));
        b.classList.toggle('open');
      }),
  );
  document.addEventListener('click', (e) => {
    stopAudioCheck();
    if (!e.target.closest('.help')) $$('.help').forEach((x) => x.classList.remove('open'));
    if ($('#volumeControl').classList.contains('open')) {
      $('#volumeControl').classList.remove('open');
      $('#volumeToggle').setAttribute('aria-expanded', 'false');
      $('#volumeToggle').setAttribute('aria-label', 'Open volume control');
      $('#volumeToggle').blur();
    }
    if (
      $('#settingsPage').classList.contains('open') &&
      !$('#settingsPage').contains(e.target) &&
      !$('#preferences').contains(e.target) &&
      !e.target.closest(
        '.preset-modal, #backgroundDialog, #effectOptions, #effectDemo, #techniqueDialog',
      )
    )
      showPreferences(false);
  });
  document.addEventListener('visibilitychange', () => {
    syncEffectPlayback();
    syncPhaseProgress();
    if (document.hidden) {
      if (resumeTimer !== null) {
        cancelCountdown();
        render();
      }
      saveInterruption();
    }
    syncWakeLock();
    if (running && !document.hidden && audioContext?.state !== 'running') unlockAudio();
  });
  document.addEventListener('keydown', (e) => {
    if ($$('dialog').some((modal) => modal.open)) return;
    if ($('#settingsPage').classList.contains('open')) {
      if (e.key === 'Escape') showPreferences(false);
      return;
    }
    if (resumeTimer !== null && e.key === 'Escape') {
      $('#resumeCue').click();
      return;
    }
    if ($('#setup').classList.contains('drawer') && e.key === 'Escape') {
      showWorkoutPanel(false);
      $('#openSettings').focus();
      return;
    }
    if (
      e.repeat ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      (e.key === ' ' &&
        document.activeElement.matches(
          '#panelToggle, #volumeToggle, #audioCheck, .ready-tool, #breakTools button, #pausedPanel button, #finishEarly',
        )) ||
      ['SELECT', 'INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)
    )
      return;
    const key = normalizedKey(e);
    if (key === settings.shortcuts.start) {
      e.preventDefault();
      start();
    } else if (key === settings.shortcuts.next) nextAction();
    else if (key === settings.shortcuts.restart) restart();
    else if (key === settings.shortcuts.mute) $('#voice').click();
    else if (key && key === settings.shortcuts.extraRest && extendRest()) e.preventDefault();
  });
  // Public API consumed by enhancements.js.
  window.CornerworkApp = {
    get settings() {
      return settings;
    },
    get phase() {
      return phase;
    },
    get workoutState() {
      return {
        running,
        countingIn: resumeTimer !== null,
        phase,
        round,
        rounds: val('rounds'),
        seconds: time,
        clock: fmt(time),
        comboVisible,
        comboCount: comboTotal,
        moveCount: moveTotal,
        score: scoreTotal,
        activeSeconds: log.duration,
        workSeconds: log.workSeconds,
        completedRounds: log.rounds,
        basePace: sessionPace(),
        levelsCompleted: endlessLevelsCompleted,
      };
    },
    get endlessProfile() {
      return { ...endlessLevelProfile() };
    },
    setEndlessMode(enabled) {
      const next = !!enabled;
      if (next === settings.endlessMode || !['ready', 'complete'].includes(phase)) return;
      settings.endlessMode = next;
      saveSettings();
      resetWorkout();
      window.dispatchEvent(
        new CustomEvent('cornerwork-endless-mode', { detail: { enabled: settings.endlessMode } }),
      );
      requestAnimationFrame(() => {
        fitWorkoutToViewport();
        requestAnimationFrame(fitWorkoutToViewport);
      });
    },
    setEndlessWarmup(seconds) {
      settings.endlessWarmup = Math.min(300, Math.max(0, Math.round(Number(seconds) || 0)));
      saveSettings();
      if (settings.endlessMode && phase === 'ready') resetWorkout();
    },
    setEndlessDifficulty(mode) {
      const next = mode === 'advanced' ? 'advanced' : 'basic';
      if (next === settings.endlessDifficulty || !['ready', 'complete'].includes(phase)) return;
      settings.endlessDifficulty = next;
      saveSettings();
      if (settings.endlessMode) resetWorkout();
    },
    endEndlessWorkout,
    previewCoaching(onend) {
      if (phase !== 'ready' || !speechAvailable()) return false;
      unlockAudio();
      const cue = coachCuePool(settings)[0];
      say(cue, onend, coachDelivery[coachIndex(settings.coachTone)]);
      return true;
    },
    stopCoachingPreview() {
      if (phase === 'ready') cancelSpeech();
    },
    fitQuickTiming,
    finishWorkout() {
      if (settings.endlessMode || running || ['ready', 'complete'].includes(phase)) return;
      clear();
      cancelSpeech();
      roundAnnouncementActive = false;
      comboVisible = false;
      phase = 'complete';
      time = 0;
      render();
    },
    get presets() {
      return presets.map((p) => ({ ...p }));
    },
    get customCombos() {
      return customCombos.map((combo) => ({ ...combo, m: [...combo.m], types: [...combo.types] }));
    },
    get studioPrograms() {
      return readStudioStateLocal().programs.map((program) => ({ ...program }));
    },
    get workoutHistory() {
      return readHistoryStateLocal().entries.map((entry) => ({ ...entry }));
    },
    snapshot: workoutSnapshot,
    trainingConfig,
    loadEditableWorkout,
    applyConfig(config, options = {}) {
      if (!applyWorkout(config)) return false;
      if (options.reload !== false) {
        location.reload();
        return true;
      }
      syncConfigurationControls();
      resetWorkout();
      requestAnimationFrame(fitWorkoutToViewport);
      window.dispatchEvent(new CustomEvent('cornerwork-config-applied'));
      return true;
    },
    startWorkout: start,
    resetWorkout,
    upsertPreset(preset) {
      const clean = { ...preset, id: preset.id || Date.now().toString(36), updatedAt: Date.now() };
      const index = presets.findIndex((p) => p.id === clean.id);
      if (index >= 0) presets[index] = clean;
      else presets.unshift(clean);
      sortPresets();
      savePresets();
      savePresetToCloud(clean);
      renderPresets();
      return clean;
    },
    syncProgramProgress(progress) {
      const normalized = saveProgramProgressLocal(progress);
      saveProgramProgressToCloud(normalized);
      return normalized;
    },
    syncUserDataSection(section, value) {
      return updateUserDataSection(section, value);
    },
    addWorkoutHistory(entry) {
      const now = Date.now(),
        local = readHistoryStateLocal(),
        clean = {
          ...JSON.parse(JSON.stringify(entry || {})),
          id:
            globalThis.crypto?.randomUUID?.() ||
            'history-' + now.toString(36) + '-' + Math.random().toString(36).slice(2, 8),
          date: Math.max(Number(entry?.date) || now, local.clearedAt + 1),
        },
        saved = saveHistoryStateLocal({
          ...local,
          entries: [clean, ...local.entries],
        });
      saveHistoryToCloud(saved, true);
      return clean;
    },
    clearWorkoutHistory() {
      const saved = saveHistoryStateLocal({ entries: [], clearedAt: Date.now() });
      saveHistoryToCloud(saved, true);
    },
    upsertStudioProgram(program) {
      const now = Date.now(),
        local = readStudioStateLocal(),
        existing = local.programs.find((item) => item.id === program.id),
        clean = {
          ...program,
          id: program.id || 'studio-' + now.toString(36),
          createdAt: existing?.createdAt || program.createdAt || now,
          updatedAt: now,
        };
      local.deletions[clean.id] = 0;
      local.programs = existing
        ? local.programs.map((item) => (item.id === clean.id ? clean : item))
        : [clean, ...local.programs];
      const saved = saveStudioStateLocal(local);
      saveStudioProgramsToCloud(saved, true);
      return clean;
    },
    removeStudioProgram(id) {
      const local = readStudioStateLocal(),
        timestamp = Date.now();
      local.programs = local.programs.filter((program) => program.id !== id);
      local.deletions[id] = timestamp;
      const saved = saveStudioStateLocal(local);
      saveStudioProgramsToCloud(saved, true);
    },
    addCustomCombo(combo) {
      const clean = {
        id: 'custom-' + Date.now().toString(36),
        n: String(combo.n || 'Custom combo').slice(0, 60),
        m: combo.m.slice(0, 12),
        types: [...new Set(combo.types)],
        level: Math.min(3, Math.max(1, +combo.level || 1)),
        custom: true,
      };
      customCombos.push(clean);
      localStorage.setItem('cornerwork-custom-combos', JSON.stringify(customCombos));
      updateUserDataSection('customCombos', customCombos, false);
      if (Array.isArray(settings.allowedCombos) && !settings.allowedCombos.includes(clean.id)) {
        settings.allowedCombos.push(clean.id);
        saveSettings();
      }
      location.reload();
    },
    updateCustomCombo(id, combo) {
      const index = customCombos.findIndex((c) => c.id === id);
      if (index < 0) return;
      customCombos[index] = {
        ...customCombos[index],
        n: String(combo.n || 'Custom combo').slice(0, 60),
        m: combo.m.slice(0, 12),
        types: [...new Set(combo.types)],
        level: Math.min(3, Math.max(1, +combo.level || 1)),
        custom: true,
      };
      localStorage.setItem('cornerwork-custom-combos', JSON.stringify(customCombos));
      updateUserDataSection('customCombos', customCombos, false);
      location.reload();
    },
    removeCustomCombo(id) {
      customCombos = customCombos.filter((c) => c.id !== id);
      localStorage.setItem('cornerwork-custom-combos', JSON.stringify(customCombos));
      updateUserDataSection('customCombos', customCombos, false);
      locked.delete(id);
      if (Array.isArray(settings.allowedCombos)) {
        settings.allowedCombos = settings.allowedCombos.filter((comboId) => comboId !== id);
        saveSettings();
      }
      location.reload();
    },
    exportData() {
      return {
        version: 2,
        settings,
        workouts: presets,
        customCombos,
        history: readHistoryStateLocal().entries,
        programProgress: readProgramProgressLocal(),
        studioPrograms: readStudioStateLocal().programs,
        programVariations: JSON.parse(
          localStorage.getItem('cornerwork-program-variations') || '{}',
        ),
      };
    },
    importData(data) {
      if (data.settings) localStorage.setItem('cornerwork-settings', JSON.stringify(data.settings));
      if (Array.isArray(data.workouts))
        localStorage.setItem('cornerwork-presets', JSON.stringify(data.workouts));
      if (Array.isArray(data.customCombos))
        localStorage.setItem('cornerwork-custom-combos', JSON.stringify(data.customCombos));
      if (Array.isArray(data.history))
        saveHistoryStateLocal(
          mergeHistoryState(readHistoryStateLocal(), { entries: data.history, clearedAt: 0 }),
        );
      if (data.programProgress)
        saveProgramProgressLocal(
          mergeProgramProgress(readProgramProgressLocal(), data.programProgress),
        );
      if (Array.isArray(data.studioPrograms))
        saveStudioStateLocal(
          mergeStudioState(readStudioStateLocal(), { programs: data.studioPrograms }),
        );
      if (data.programVariations && typeof data.programVariations === 'object')
        localStorage.setItem(
          'cornerwork-program-variations',
          JSON.stringify(data.programVariations),
        );
      const importedUserData = readUserDataLocal(),
        importedAt = Date.now();
      importedUserData.updatedAt = {
        customCombos: importedAt,
        programVariations: importedAt,
        customWorkout: importedUserData.customWorkout ? importedAt : 0,
      };
      saveUserDataLocal(importedUserData);
      saveUserDataToCloud(importedUserData, true);
      location.reload();
    },
  };
  const fitObserver =
    'ResizeObserver' in window
      ? new ResizeObserver((entries) => {
          const content = $('.center');
          const viewportChanged = entries.some((entry) => entry.target === $('.workout'));
          const calloutChanged = entries.some((entry) => entry.target === $('.combo-wrap'));
          const contentChanged =
            !lastFittedCenterSize ||
            content.offsetWidth !== lastFittedCenterSize.width ||
            content.offsetHeight !== lastFittedCenterSize.height;
          if (viewportChanged || contentChanged) fitWorkoutToViewport();
          else if (calloutChanged) scheduleCalloutFit();
        })
      : null;
  if (fitObserver) {
    fitObserver.observe($('.workout'));
    fitObserver.observe($('.center'));
    fitObserver.observe($('.combo-wrap'));
  }
  const calloutObserver = new MutationObserver(scheduleCalloutFit);
  calloutObserver.observe($('#combo'), { childList: true, characterData: true, subtree: true });
  calloutObserver.observe($('#comboNumbers'), {
    childList: true,
    characterData: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style'],
  });
  window.addEventListener('resize', fitWorkoutToViewport);
  window.addEventListener('orientationchange', fitWorkoutToViewport);
  window.visualViewport?.addEventListener('resize', fitWorkoutToViewport);
  document.fonts?.ready.then(fitWorkoutToViewport);
  refreshShortcutInputs();
  renderPresets();
  renderComboList();
  newCombo(false);
  render();
  fitWorkoutToViewport();
  initCloud();
  window.dispatchEvent(new Event('cornerwork-ready'));
  offerRecovery();
})();
