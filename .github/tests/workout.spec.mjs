import { expect, test } from '@playwright/test';

const state = (page) => page.evaluate(() => window.CornerworkApp.workoutState);
const configure = (page, workout) =>
  page.evaluate(
    (workout) => window.CornerworkApp.applyConfig({ workout }, { reload: false }),
    workout,
  );

test.beforeEach(async ({ page, baseURL }) => {
  // Run with an isolated local profile, without contacting Google or Firebase.
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort(),
  );
  await page.clock.install({ time: new Date('2026-01-01T12:00:00Z') });
  await page.goto('/');
  await expect(page.locator('#endlessMode')).toBeAttached();
  // Keep the real bells and warnings, but avoid relying on installed speech voices.
  await page.keyboard.press('m');
  expect(await page.evaluate(() => window.CornerworkApp.settings.voice)).toBe(false);
  await page.clock.pauseAt(new Date('2026-01-01T12:01:00Z'));
});

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([]);
});

test('two rounds play rest cues and save the completed workout once', async ({ page }) => {
  await configure(page, { rounds: 2, warmupTime: 5, roundTime: 10, restTime: 8 });
  const warmupPip = page.locator('#timeline .warmup-pip');
  await expect(warmupPip).toBeVisible();
  await page.evaluate(() => {
    window.cues = [];
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      const { phase, seconds } = window.CornerworkApp.workoutState;
      if (phase === 'rest' && [560, 740].includes(this.frequency.value)) {
        window.cues.push(seconds);
      }
      return start.apply(this, args);
    };
  });
  await page.locator('#start').click();
  expect(await state(page)).toMatchObject({ phase: 'warmup', running: true });
  await expect(warmupPip).toHaveClass(/current/);
  await page.clock.fastForward(5000);
  await expect(warmupPip).toHaveCount(0);
  for (const round of [1, 2]) {
    expect(await state(page)).toMatchObject({ round, phase: 'work', comboVisible: false });
    await page.clock.fastForward(1500); // Opening bell finishes before the timer starts.
    expect(await state(page)).toMatchObject({ comboVisible: true, seconds: 10 });
    await page.clock.fastForward(10000);
    if (round === 1) {
      expect(await state(page)).toMatchObject({ phase: 'rest', seconds: 8 });
      for (let second = 0; second < 8; second++) await page.clock.fastForward(1000);
    }
  }
  expect(await state(page)).toMatchObject({ phase: 'complete', completedRounds: 2 });
  expect(await page.evaluate(() => window.cues)).toEqual([5, 4, 3, 2, 1]);
  await page.reload();
  await expect(page.locator('#endlessMode')).toBeAttached();
  expect(await page.evaluate(() => window.CornerworkApp.workoutHistory)).toEqual([
    expect.objectContaining({ rounds: 2, duration: 33, workSeconds: 20, partial: false }),
  ]);
});

async function setupDrillBriefing(page, warmupTime, briefingMs = 20000) {
  await page.evaluate(
    ({ warmupTime, briefingMs }) => {
      const api = window.CornerworkApp;
      api.applyConfig(
        {
          workout: { rounds: 2, warmupTime, roundTime: 60, restTime: 10 },
          focusedDrill: {
            id: 'jab-variations',
            name: 'Jab variations',
            instructions:
              'Repeat each assignment at a controlled pace until the next callout. Return the lead hand to guard and keep moving between repetitions.',
            shortInstruction: 'Repeat until the next callout',
            minInterval: 27,
            maxInterval: 35,
            assignments: [{ display: '1 Head', speech: 'One to the head', moves: 1 }],
          },
          voiceSource: 'device',
        },
        { reload: false },
      );
      api.settings.voiceSource = 'device';
      api.settings.resumeCountdown = false;
      window.briefingSpeech = [];
      let pending;
      speechSynthesis.cancel = () => clearTimeout(pending);
      speechSynthesis.speak = (utterance) => {
        const entry = {
          text: utterance.text,
          at: performance.now(),
          ...api.workoutState,
        };
        window.briefingSpeech.push(entry);
        pending = setTimeout(
          () => {
            entry.endedAt = performance.now();
            entry.endedSeconds = api.workoutState.seconds;
            entry.endedPhase = api.workoutState.phase;
            utterance.onend?.();
          },
          utterance.text.startsWith('Jab variations.') ? briefingMs : 250,
        );
      };
      api.resetWorkout();
    },
    { warmupTime, briefingMs },
  );
  await page.keyboard.press('m');
}

test('focused drill briefing finishes in warmup with ten seconds to spare', async ({ page }) => {
  await setupDrillBriefing(page, 60);
  await page.locator('#start').click();
  await page.clock.runFor(51000);
  const speech = await page.evaluate(() => window.briefingSpeech);
  const briefing = speech.find(({ text }) => text.startsWith('Jab variations.'));
  expect(briefing).toMatchObject({ phase: 'warmup', endedPhase: 'warmup' });
  expect(briefing.endedSeconds).toBeGreaterThanOrEqual(10);
  expect(briefing.endedSeconds).toBeLessThanOrEqual(12);
  await page.clock.runFor(11000);
  expect(await state(page)).toMatchObject({ phase: 'work', comboVisible: true, comboCount: 1 });
  const after = await page.evaluate(() => window.briefingSpeech);
  expect(after.filter(({ text }) => text.startsWith('Jab variations.'))).toHaveLength(1);
  expect(after.find(({ text }) => text === 'Round 1.')).toMatchObject({
    phase: 'work',
    seconds: 60,
  });
  expect(after.find(({ text }) => text === 'One to the head')).toMatchObject({
    phase: 'work',
    seconds: 60,
  });
});

test('bundled drill instructions play as complete recorded clips, not device speech', async ({
  page,
}) => {
  const phrases = [
    ['warmup get ready', 0.5],
    ['jab variations', 1],
    [
      'repeat each assignment at a controlled pace until the next callout return the lead hand to guard and keep moving between repetitions',
      19,
    ],
    ['round 1', 0.5],
    ['one to the head', 0.5],
  ];
  let offset = 0;
  const lines = phrases.map(([key], index) => ({ id: 'clip' + index, key })),
    clips = Object.fromEntries(
      phrases.map(([, duration], index) => {
        const clip = { start: offset, duration };
        offset += duration;
        return ['clip' + index, clip];
      }),
    );
  await page.route('**/assets/voices/manifest.json', (route) =>
    route.fulfill({
      json: {
        generationSpeed: 1.2,
        lines,
        voices: [{ id: 'bella', file: 'briefing-test.opus', clips }],
      },
    }),
  );
  await page.route('**/assets/voices/briefing-test.opus', (route) =>
    route.fulfill({ body: Buffer.alloc(8) }),
  );
  await page.addInitScript(() => {
    // Use a silent stand-in voice pack with the recorded clip offsets and
    // simulated onended events. Browser audio clocks are not fake-clock aware.
    window.recordedBriefing = [];
    const decode = AudioContext.prototype.decodeAudioData,
      start = AudioBufferSourceNode.prototype.start;
    AudioContext.prototype.decodeAudioData = function (data, ...args) {
      if (data.byteLength === 8) {
        window.briefingPackLoaded = true;
        return Promise.resolve(this.createBuffer(1, 24 * 24000, 24000));
      }
      return decode.call(this, data, ...args);
    };
    AudioBufferSourceNode.prototype.start = function (when, offset, duration) {
      if (duration !== undefined && this.buffer?.duration === 24) {
        window.recordedBriefing.push({
          offset,
          duration,
          ...window.CornerworkApp.workoutState,
          at: performance.now(),
        });
        setTimeout(() => this.onended?.(), duration * 1000 + 15);
        return;
      }
      return start.apply(this, arguments);
    };
  });
  await page.reload();
  await expect(page.locator('#endlessMode')).toBeAttached();
  await setupDrillBriefing(page, 60);
  await page.evaluate(() => {
    // A real voice-source change also runs the bundled pack preparation.
    const select = document.querySelector('#voiceSource');
    select.value = 'bundled';
    select.dispatchEvent(new Event('change'));
  });
  await expect.poll(() => page.evaluate(() => window.briefingPackLoaded)).toBe(true);
  await page.locator('#start').click();
  await page.clock.runFor(51000);
  const recorded = await page.evaluate(() => window.recordedBriefing);
  expect(recorded.find(({ duration }) => duration === 1)).toMatchObject({ phase: 'warmup' });
  expect(recorded.find(({ duration }) => duration === 19)).toMatchObject({
    phase: 'warmup',
    seconds: 30,
  });
  expect(await page.evaluate(() => window.briefingSpeech)).toEqual([]);
  await page.clock.runFor(11000);
  expect(await state(page)).toMatchObject({ phase: 'work', comboCount: 1 });
  expect(
    (await page.evaluate(() => window.recordedBriefing)).filter(({ duration }) => duration === 19),
  ).toHaveLength(1);
});

for (const warmupTime of [0, 15]) {
  test(
    'focused briefing holds the work timer with ' + warmupTime + ' seconds of warmup',
    async ({ page }) => {
      await setupDrillBriefing(page, warmupTime);
      await page.locator('#start').click();
      if (warmupTime) await page.clock.fastForward(warmupTime * 1000);
      await page.clock.runFor(19000);
      expect(await state(page)).toMatchObject({
        phase: 'work',
        seconds: 60,
        workSeconds: 0,
        comboVisible: false,
      });
      let entries = await page.evaluate(() => window.briefingSpeech);
      expect(entries.find(({ text }) => text.startsWith('Jab variations.'))).toMatchObject({
        phase: 'work',
        seconds: 60,
      });
      expect(entries.some(({ text }) => text === 'Round 1.')).toBe(false);
      await page.clock.runFor(3000);
      expect(await state(page)).toMatchObject({ phase: 'work', comboVisible: true, comboCount: 1 });
      entries = await page.evaluate(() => window.briefingSpeech);
      expect(entries.filter(({ text }) => text.startsWith('Jab variations.'))).toHaveLength(1);
    },
  );
}

test('a paused warmup briefing is rescheduled and a slow one cannot consume work time', async ({
  page,
}) => {
  await setupDrillBriefing(page, 60, 35000);
  await page.locator('#start').click();
  await page.clock.runFor(10000);
  await page.locator('#start').click();
  await page.clock.fastForward(40000);
  expect(await state(page)).toMatchObject({ phase: 'warmup', seconds: 50, running: false });
  expect(
    (await page.evaluate(() => window.briefingSpeech)).filter(({ text }) =>
      text.startsWith('Jab variations.'),
    ),
  ).toHaveLength(0);
  await page.locator('#start').click();
  await page.clock.runFor(51000);
  expect(await state(page)).toMatchObject({
    phase: 'work',
    seconds: 60,
    workSeconds: 0,
    comboVisible: false,
  });
  await page.clock.runFor(8000);
  expect(await state(page)).toMatchObject({ phase: 'work', comboVisible: true, comboCount: 1 });
  const entries = await page.evaluate(() => window.briefingSpeech);
  expect(entries.filter(({ text }) => text.startsWith('Jab variations.'))).toHaveLength(1);
});

async function recordWarningHits(page) {
  await page.evaluate(() => {
    window.warningHits = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer?.duration > 0.09 && this.buffer.duration < 0.4) {
        const { phase, seconds, round } = window.CornerworkApp.workoutState;
        window.warningHits.push({ phase, seconds, round, when: args[0] });
      }
      return start.apply(this, args);
    };
  });
}

test('the configured 10-second clapper plays once each round across pause and late ticks', async ({
  page,
}) => {
  await configure(page, { warmupTime: 0, roundTime: 30, restTime: 10, rounds: 2 });
  await page.evaluate(() => {
    const { settings } = window.CornerworkApp;
    Object.assign(settings, {
      clapperEnabled: true,
      clapperTime: '10',
      warningHits: 2,
      warningSpacing: 200,
      resumeCountdown: false,
    });
  });
  await recordWarningHits(page);
  await page.locator('#start').click();
  await page.clock.fastForward(1500);
  await page.clock.fastForward(19000);
  expect(await page.evaluate(() => window.warningHits)).toHaveLength(0);
  await page.clock.fastForward(1000);
  expect(await state(page)).toMatchObject({ seconds: 10 });
  let hits = await page.evaluate(() => window.warningHits);
  expect(hits).toHaveLength(2);
  expect(hits[0]).toMatchObject({ phase: 'work', seconds: 10, round: 1 });
  expect(hits[1].when - hits[0].when).toBeCloseTo(0.2, 3);
  await page.locator('#start').click();
  await page.clock.fastForward(10000);
  await page.locator('#start').click();
  await page.clock.fastForward(10000);
  expect(await state(page)).toMatchObject({ phase: 'rest' });
  expect(await page.evaluate(() => window.warningHits)).toHaveLength(2);
  await page.clock.fastForward(10000);
  await page.clock.fastForward(1500);
  // A delayed background tick crosses the warning boundary rather than landing on it.
  await page.clock.fastForward(23000);
  hits = await page.evaluate(() => window.warningHits);
  expect(hits).toHaveLength(4);
  expect(hits[2]).toMatchObject({ phase: 'work', seconds: 7, round: 2 });
});

test('a round as short as its warning threshold plays the warning even if the sample is unavailable', async ({
  page,
}) => {
  await page.route('**/assets/sounds/clapper.wav', (route) => route.abort());
  await configure(page, { warmupTime: 0, roundTime: 10, rounds: 1 });
  await page.evaluate(() => {
    Object.assign(window.CornerworkApp.settings, {
      clapperEnabled: true,
      clapperTime: '10',
      warningHits: 2,
    });
  });
  await recordWarningHits(page);
  await page.locator('#start').click();
  await page.clock.fastForward(1500);
  expect(await state(page)).toMatchObject({ phase: 'work', seconds: 10 });
  expect(await page.evaluate(() => window.warningHits)).toHaveLength(2);
  await page.clock.fastForward(5000);
  expect(await page.evaluate(() => window.warningHits)).toHaveLength(2);
});

test('all effect sliders default to 75% and older saved volumes migrate only once', async ({
  page,
}) => {
  const read = () =>
    page.evaluate(() => {
      const api = window.CornerworkApp;
      return ['warning', 'roundStart', 'roundEnd'].map((prefix) => {
        const key = prefix + 'Volume',
          input = document.querySelector('#' + key);
        return [api.settings[key], input.value, input.min, input.max, input.step];
      });
    });
  expect(await read()).toEqual(Array.from({ length: 3 }, () => [75, '75', '0', '250', '5']));
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('cornerwork-settings'));
    delete saved.effectVolumeCurveV2;
    Object.assign(saved, { warningVolume: 220, roundStartVolume: 100, roundEndVolume: 100 });
    localStorage.setItem('cornerwork-settings', JSON.stringify(saved));
  });
  await page.reload();
  await expect(page.locator('#endlessMode')).toBeAttached();
  expect((await read()).map(([value]) => value)).toEqual([220, 75, 75]);
  await page.evaluate(() => {
    const api = window.CornerworkApp;
    api.applyConfig(
      { warningVolume: 150, roundStartVolume: 100, roundEndVolume: 200 },
      { reload: false },
    );
  });
  expect((await read()).map(([value]) => value)).toEqual([75, 75, 200]);
  await page.evaluate(() => {
    const api = window.CornerworkApp;
    api.applyConfig(
      { ...api.snapshot(), warningVolume: 150, roundStartVolume: 100, roundEndVolume: 0 },
      { reload: false },
    );
  });
  await page.reload();
  await expect(page.locator('#endlessMode')).toBeAttached();
  expect((await read()).map(([value]) => value)).toEqual([150, 100, 0]);
  await page.evaluate(() => {
    for (const prefix of ['Warning', 'RoundStart', 'RoundEnd'])
      document.querySelector('#reset' + prefix + 'Sound').click();
  });
  expect((await read()).map(([value]) => value)).toEqual([75, 75, 75]);
});

test('actual rendered effect audio has a calibrated baseline, stronger boosts and a soft peak ceiling', async ({
  page,
}) => {
  // Render the app's real sound previews into offline audio buffers, rather
  // than assuming a higher intermediate GainNode makes the sound louder.
  const measurements = await page.evaluate(async () => {
    const api = window.CornerworkApp;
    let context;
    window.AudioContext = function () {
      context = new OfflineAudioContext(1, 44100 * 2, 44100);
      context.resume = () => Promise.resolve();
      return context;
    };
    api.settings.volume = 100;
    api.settings.warningHits = 2;
    api.settings.warningPitch = 75;
    api.settings.warningSpacing = 200;
    api.settings.roundStartHits = api.settings.roundEndHits = 1;
    const results = {};
    for (const [prefix, style] of [
      ['warning', 'wood'],
      ['roundStart', 'classic'],
      ['roundEnd', 'boxing'],
      ['roundEnd', 'buzzer'],
    ]) {
      api.settings[prefix + 'Sound'] = style;
      const button = document.querySelector('#test' + prefix[0].toUpperCase() + prefix.slice(1));
      results[style] = [];
      for (const volume of [75, 100, 220, 250, 0]) {
        api.settings[prefix + 'Volume'] = volume;
        await button.onclick();
        const audio = await context.startRendering();
        const samples = audio.getChannelData(0);
        let squares = 0,
          peak = 0;
        for (const sample of samples) {
          squares += sample * sample;
          peak = Math.max(peak, Math.abs(sample));
        }
        results[style].push({ rms: Math.sqrt(squares / samples.length), peak });
      }
    }
    return results;
  });
  const previous100 = { wood: 0.0237, classic: 0.0381, boxing: 0.0401, buzzer: 0.0495 };
  const previousMaximum = { wood: 0.0636, classic: 0.0906, boxing: 0.0954, buzzer: 0.1178 };
  for (const [style, [baseline, normal, high, max, muted]] of Object.entries(measurements)) {
    expect(baseline.rms, style).toBeGreaterThan(previous100[style] * 0.8);
    expect(baseline.rms, style).toBeLessThan(previous100[style] * 1.2);
    expect(high.rms / normal.rms, style).toBeGreaterThan(3.5);
    expect(high.rms / previousMaximum[style], style).toBeGreaterThan(2);
    expect(max.rms, style).toBeGreaterThan(high.rms);
    expect(max.peak, style).toBeLessThanOrEqual(0.961);
    expect(muted.rms, style).toBe(0);
  }
});

async function testCalloutBounds(page, layout) {
  await page.evaluate((layout) => {
    const api = window.CornerworkApp;
    api.settings.displayMode = layout;
    api.settings.autoLayout = false;
    window.dispatchEvent(new Event('resize'));
  }, layout);
  await page.clock.runFor(400);
  for (const [primary, secondary] of [
    ['4 Body · 3', ''],
    [
      'Jab feint · Lead uppercut · Slip outside · Body cross · Pivot right',
      '1 Feint · 5 · Slip · Body 2 · Pivot',
    ],
  ]) {
    await page.evaluate(
      ({ primary, secondary }) => {
        document.querySelector('#combo').textContent = primary;
        const detail = document.querySelector('#comboNumbers');
        detail.textContent = secondary;
        detail.style.display = secondary ? 'block' : 'none';
      },
      { primary, secondary },
    );
    await page.clock.runFor(400);
    const bounds = await page.evaluate(() => {
      const wrap = document.querySelector('.combo-wrap'),
        area = wrap.getBoundingClientRect();
      const textBounds = [...wrap.querySelectorAll('#combo, #comboNumbers')]
        .filter((el) => getComputedStyle(el).display !== 'none' && el.textContent.trim())
        .map((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const text = range.getBoundingClientRect();
          return {
            left: text.left - area.left,
            right: area.right - text.right,
            top: text.top - area.top,
            bottom: area.bottom - text.bottom,
            overflowHeight: el.scrollHeight - el.clientHeight,
            overflowWidth: el.scrollWidth - el.clientWidth,
          };
        });
      return { height: area.height, textBounds };
    });
    expect(bounds.height, layout).toBeGreaterThan(20);
    for (const text of bounds.textBounds) {
      for (const side of ['left', 'right', 'top', 'bottom'])
        expect(text[side], layout + ': ' + primary + ' ' + side).toBeGreaterThanOrEqual(0);
      expect(text.overflowHeight, layout).toBeLessThanOrEqual(1);
      expect(text.overflowWidth, layout).toBeLessThanOrEqual(1);
    }
  }
}

async function startLargeCalloutWorkout(page) {
  await page.evaluate(() => {
    window.CornerworkApp.applyConfig(
      {
        workout: { warmupTime: 0, roundTime: 90, rounds: 6 },
        autoLayout: false,
        clockSize: 200,
        calloutSize: 200,
        displayMode: 'standard',
      },
      { reload: false },
    );
  });
  await page.locator('#start').click();
  await page.clock.fastForward(1500);
  await page.clock.runFor(400);
  expect(await state(page)).toMatchObject({ phase: 'work', comboVisible: true });
}

test('large callouts keep all glyphs in their reserved space in every desktop layout', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1070, height: 880 });
  await startLargeCalloutWorkout(page);
  for (const layout of ['standard', 'circle', 'compact', 'landscape'])
    await testCalloutBounds(page, layout);
});

test('saving a preset preserves its timing across reload and later edits', async ({ page }) => {
  const original = { rounds: 4, warmupTime: 15, roundTime: 75, restTime: 25, pace: 5 };
  await configure(page, original);
  await page.locator('#openSavePreset').click();
  await page.locator('#presetName').fill('Bag rounds');
  await page.locator('#savePreset').click();
  await configure(page, { rounds: 2, roundTime: 120 });
  await page.reload();
  await page.locator('#openLoadPreset').click();
  await expect(page.locator('#presetList')).toContainText('Bag rounds');
  await Promise.all([
    page.waitForEvent('domcontentloaded'),
    page.locator('#presetList [data-load]').click(),
  ]);
  await expect(page.locator('#endlessMode')).toBeAttached();
  expect(await page.evaluate(() => window.CornerworkApp.settings.workout)).toMatchObject(original);
});

test('the ready screen only offers the full audio test in the header volume panel', async ({
  page,
}) => {
  await configure(page, { warmupTime: 0, roundTime: 60, rounds: 2 });
  await expect(page.locator('#readyAudio')).toHaveCount(0);
  await expect(page.locator('.controls button:visible')).toHaveCount(1);
  const centered = await page.locator('.controls').evaluate((controls) => {
    const row = controls.getBoundingClientRect(),
      start = controls.querySelector('#start').getBoundingClientRect();
    return Math.abs(row.left + row.width / 2 - (start.left + start.width / 2));
  });
  expect(centered).toBeLessThan(1);
  const before = await state(page);
  await page.locator('#volumeToggle').click();
  const audio = page.locator('#audioCheck');
  await expect(audio).toBeVisible();
  await audio.press('Space');
  await expect(audio).toHaveText('Stop test');
  await audio.click();
  await expect(audio).toHaveText('Test audio');
  expect(await state(page)).toEqual(before);
  await audio.click();
  await page.clock.fastForward(1500);
  await expect(audio).toHaveText('Test audio');
  expect(await state(page)).toEqual(before);
  await page.locator('#volumeToggle').click();
  await page.locator('#start').click();
  await page.clock.fastForward(1500);
  expect(await state(page)).toMatchObject({ phase: 'work', comboVisible: true, comboCount: 1 });
  await expect(page.locator('#restart')).toBeVisible();
  await expect(page.locator('#skip')).toBeVisible();
  await expect(audio).toBeHidden();
});

test('desktop hides clock tap and ignores a stored touch preference', async ({ page }) => {
  await configure(page, { warmupTime: 0, rounds: 3, restTime: 25 });
  await page.evaluate(() => {
    window.CornerworkApp.settings.gloveMode = true;
    window.CornerworkApp.resetWorkout();
  });
  await expect(page.locator('#readyGloves')).toHaveCount(0);
  await expect(page.locator('#gloveModeRow')).toBeHidden();
  await page.setViewportSize({ width: 700, height: 900 });
  await expect(page.locator('#readyGloves')).toHaveCount(0);
  await page.locator('#start').click();
  await page.clock.fastForward(1500);
  await expect(page.locator('#timer')).not.toHaveAttribute('role', 'button');
  await expect(page.locator('#skip')).toBeEnabled();
  await page.keyboard.press('n');
  expect(await state(page)).toMatchObject({ phase: 'rest', running: true });
  expect(await page.evaluate(() => window.CornerworkApp.settings.gloveMode)).toBe(true);
});

async function setupReminderWorkout(page, pace, advancedCoach = false) {
  await page.evaluate(
    ({ pace, advancedCoach }) => {
      const api = window.CornerworkApp;
      api.applyConfig(
        {
          workout: { warmupTime: 0, roundTime: 60, pace, rounds: 1 },
          allowedCombos: ['jab'],
          includeTypes: ['punch'],
          format: 'numbers',
          trainingMode: 'bag',
          focusEnabled: 'no',
          movementBetween: 'off',
          adaptivePace: false,
          coachCues: true,
          cueFrequency: 2,
        },
        { reload: false },
      );
      api.settings.voiceSource = 'device';
      api.settings.advancedCoach = advancedCoach;
      api.settings.coachLevel = 2;
      api.settings.coachTone = 0;
      window.reminderSpeech = [];
      speechSynthesis.speak = (utterance) => {
        const record = {
          text: utterance.text,
          at: performance.now(),
          count: api.workoutState.comboCount,
          combo: document.querySelector('#combo').textContent,
          secondary: document.querySelector('#comboNumbers').textContent,
          secondaryDisplay: document.querySelector('#comboNumbers').style.display,
        };
        window.reminderSpeech.push(record);
        setTimeout(() => utterance.onend?.(), 250);
      };
      api.resetWorkout();
    },
    { pace, advancedCoach },
  );
  await page.keyboard.press('m');
}

test('coach reminders play in the gap without replacing combos or delaying the next call', async ({
  page,
}) => {
  await setupReminderWorkout(page, 6);
  await page.locator('#start').click();
  await page.clock.runFor(27000);
  const speech = await page.evaluate(() => window.reminderSpeech);
  const combos = speech.filter(({ text }) => text === '1');
  const reminders = speech.filter(({ text, count }) => count > 0 && text !== '1');
  expect(combos.length).toBeGreaterThanOrEqual(4);
  expect(reminders.length).toBeGreaterThanOrEqual(1);
  for (const reminder of reminders) {
    const previous = combos.find(({ count }) => count === reminder.count);
    const next = combos.find(({ count }) => count === reminder.count + 1);
    expect(previous).toBeDefined();
    expect(reminder.at - previous.at).toBeGreaterThan(1000);
    expect(reminder.combo).toBe(previous.combo);
    expect(reminder.secondary).toBe(previous.secondary);
    expect(reminder.secondaryDisplay).toBe(previous.secondaryDisplay);
    if (next) expect(next.at - reminder.at).toBeGreaterThan(450);
  }
  // The 6s cadence starts at the end of each mocked 250ms combo announcement.
  for (let i = 1; i < combos.length; i++)
    expect(combos[i].at - combos[i - 1].at).toBeCloseTo(6251, -1);
});

test('reminders defer in short gaps and do not leak through a pause', async ({ page }) => {
  await setupReminderWorkout(page, 2, true);
  await page.locator('#start').click();
  await page.clock.runFor(15000);
  const speech = await page.evaluate(() => window.reminderSpeech);
  expect(speech.filter(({ text }) => text === '1').length).toBeGreaterThan(4);
  expect(speech.filter(({ text, count }) => count > 0 && text !== '1')).toEqual([]);
  await page.evaluate(() => {
    window.CornerworkApp.resetWorkout();
    window.reminderSpeech.length = 0;
  });
  await setupReminderWorkout(page, 6);
  // setup toggles voice; ensure it is enabled for this second run.
  if (!(await page.evaluate(() => window.CornerworkApp.settings.voice)))
    await page.keyboard.press('m');
  await page.locator('#start').click();
  await page.clock.runFor(2000);
  // Wait for the second combo, then pause before any reminder is due.
  await page.clock.runFor(6200);
  expect((await state(page)).comboCount).toBe(2);
  await page.locator('#start').click();
  await page.clock.runFor(8000);
  expect((await state(page)).running).toBe(false);
  expect(
    await page.evaluate(() =>
      window.reminderSpeech.filter(({ text, count }) => count > 0 && text !== '1'),
    ),
  ).toEqual([]);
});

test('the extra-rest shortcut is optional and works with the paired rest controls', async ({
  page,
}) => {
  await page.locator('#preferences').click();
  await page.locator('.keyboard-settings-group .settings-title').click();
  const shortcut = page.getByRole('textbox', { name: 'Shortcut for extra rest' });
  await expect(shortcut).toHaveValue('');
  await shortcut.press('n');
  await expect(page.locator('#shortcutNotice')).toContainText('already assigned');
  await expect(page.getByRole('textbox', { name: 'Shortcut for next phase' })).toHaveValue('N');
  await shortcut.press('e');
  await expect(shortcut).toHaveValue('E');
  await shortcut.press('Backspace');
  await expect(shortcut).toHaveValue('');
  await shortcut.press('e');
  await page.reload();
  await expect(page.locator('#endlessMode')).toBeAttached();
  await configure(page, { warmupTime: 0, roundTime: 20, restTime: 12, rounds: 2 });
  await page.evaluate(() => {
    const { settings } = window.CornerworkApp;
    settings.focusEnabled = 'yes';
    settings.roundFocusPlan = [['jabs'], ['jabs']];
    window.CornerworkApp.resetWorkout();
  });
  await page.locator('#start').click();
  await page.clock.fastForward(1500);
  await page.keyboard.press('e');
  expect(await state(page)).toMatchObject({ phase: 'work', seconds: 20 });
  await page.locator('#skip').click();
  await page.keyboard.press('e');
  expect(await state(page)).toMatchObject({ phase: 'rest', seconds: 27, running: true });
  await page.locator('#start').click();
  await page.keyboard.press('e');
  expect(await state(page)).toMatchObject({ phase: 'rest', seconds: 42, running: false });

  const extra = page.locator('#extraRest');
  await expect(extra).toHaveAttribute('aria-keyshortcuts', 'E');
  await expect(extra.locator('.keycap')).toHaveText('E');
  const addButton = await extra.boundingBox();
  const finishButton = await page.locator('#finishEarly').boundingBox();
  expect(addButton.x + addButton.width).toBeLessThan(finishButton.x);
  expect(addButton.y).toBeCloseTo(finishButton.y, 0);
  const restPip = await page.locator('.rest-pip').boundingBox();
  const roundPip = await page.locator('.round-pip').first().boundingBox();
  expect(restPip.height).toBeGreaterThan(8);
  expect(restPip.height).toBeCloseTo(roundPip.height, 0);
  expect(restPip.width).toBeLessThan(roundPip.width);

  await page.locator('#extraRestToggle').evaluate((button) => button.click());
  await page.keyboard.press('e');
  await expect(extra).toBeHidden();
  expect(await state(page)).toMatchObject({ seconds: 42, running: false });
});

test('arena effects keep cycling on the ready screen and during a round', async ({ page }) => {
  await configure(page, { warmupTime: 0, roundTime: 30, restTime: 8, pace: 3, rounds: 2 });
  await page.evaluate(() => {
    const { settings } = window.CornerworkApp;
    settings.autoLayout = false;
    settings.displayMode = 'standard';
    document.querySelector('#enhancedEffects').click();
    for (const key of ['particles', 'streaks']) document.querySelector(`#fx-${key}`).click();
  });
  const readLoops = () =>
    page.evaluate(() => {
      const inspect = (selector, pseudo) => {
        const styles = getComputedStyle(document.querySelector(selector), pseudo);
        return [styles.animationName, styles.animationIterationCount];
      };
      return [
        inspect('.ring-lights i'),
        inspect('.chalk-dust span'),
        inspect('.ring-lights', '::before'),
        inspect('#start .button-shine'),
        inspect('.round-track .bar-shimmer', '::after'),
      ];
    });
  const arenaAnimations = [
    ['cw-rise', 'infinite'],
    ['cw-dust', 'infinite'],
    ['cw-side-light', 'infinite'],
  ];
  expect((await readLoops()).slice(0, 3)).toEqual(arenaAnimations);
  await page.clock.fastForward(40000);
  expect((await readLoops()).slice(0, 3)).toEqual(arenaAnimations);
  await page.locator('#start').click();
  await page.clock.fastForward(1500);
  expect(await state(page)).toMatchObject({ phase: 'work', comboCount: 1 });
  expect(await readLoops()).toEqual([
    ...arenaAnimations,
    ['cw-button-light', 'infinite'],
    ['cw-reflection', 'infinite'],
  ]);
  await page.clock.runFor(3100);
  expect((await state(page)).comboCount).toBeGreaterThan(1);

  const width = await page.locator('.round-track').evaluate((element) => {
    const fill = element.querySelector('.bar-shimmer');
    return fill.getBoundingClientRect().width / element.getBoundingClientRect().width;
  });
  expect(width).toBeLessThan(0.97);
  expect(width).toBeGreaterThan(0.8);
  await page.locator('#start').click();
  const paused = await readLoops();
  expect(paused.slice(0, 3).map(([name]) => name)).toEqual(['none', 'none', 'none']);
  expect(paused[3]).toEqual(['cw-button-light', '1']);
});

test('the burn front stays within the desktop bar at both ends without shimmer', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    const settings = window.CornerworkApp.settings;
    localStorage.setItem(
      'cornerwork-settings',
      JSON.stringify({
        ...settings,
        enhancedEffects: true,
        autoLayout: false,
        displayMode: 'standard',
        effectLayers: { flames: true, trace: false },
        showTimerBar: true,
      }),
    );
  });
  await page.reload();
  await expect(page.locator('#endlessMode')).toBeAttached();
  await configure(page, { warmupTime: 0, roundTime: 20, restTime: 10, rounds: 2 });
  await page.locator('#start').click();
  await page.clock.fastForward(1500);
  await page.clock.fastForward(5000);
  const fire = page.locator('.dial .round-fire');
  const front = page.locator('.dial .burn-front');
  await expect(page.locator('.dial .bar-shimmer')).toBeHidden();
  await expect(fire).toBeVisible();
  const samples = await front.evaluate((element) => {
    const dial = element.closest('.dial');
    const track = element.parentElement;
    const fire = element.previousElementSibling;
    const previous = dial.style.getPropertyValue('--progress');
    const results = [1, 0.99, 0.5, 0.01, 0].map((progress) => {
      dial.style.setProperty('--progress', progress);
      const bar = track.getBoundingClientRect();
      const head = element.getBoundingClientRect();
      const spent = fire.getBoundingClientRect();
      const remaining = bar.left + bar.width * progress;
      return {
        progress,
        ignition: Number(getComputedStyle(element).opacity),
        motion: getComputedStyle(element, '::before').animationName,
        seam: Math.abs(spent.left - remaining),
        containsSeam: head.left <= remaining + 1 && head.right >= remaining - 1,
        inside: head.left >= bar.left - 1 && head.right <= bar.right + 1,
      };
    });
    dial.style.setProperty('--progress', previous);
    return results;
  });
  expect(samples[0].ignition).toBe(0);
  expect(samples[2].ignition).toBe(1);
  for (const sample of samples) {
    expect(sample.motion).toBe('none');
    expect(sample.seam).toBeLessThan(1);
    expect(sample.containsSeam).toBe(true);
    expect(sample.inside).toBe(true);
  }
  await page.locator('#skip').click();
  await expect(front).toBeHidden();
});

test.describe('phone controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('large callouts fit on phones, including rotated layouts', async ({ page }) => {
    await startLargeCalloutWorkout(page);
    await testCalloutBounds(page, 'standard');
    await testCalloutBounds(page, 'circle');
    await page.setViewportSize({ width: 844, height: 390 });
    await testCalloutBounds(page, 'landscape');
  });

  test('a touch-phone drill briefs during warmup and plays the final warning', async ({ page }) => {
    await setupDrillBriefing(page, 60);
    await recordWarningHits(page);
    await page.locator('#start').tap();
    await page.clock.runFor(51000);
    const briefing = (await page.evaluate(() => window.briefingSpeech)).find(({ text }) =>
      text.startsWith('Jab variations.'),
    );
    expect(briefing.endedPhase).toBe('warmup');
    expect(briefing.endedSeconds).toBeGreaterThanOrEqual(10);
    await page.clock.runFor(11000);
    expect(await state(page)).toMatchObject({ phase: 'work', comboVisible: true });
    await page.clock.fastForward(50000);
    const hits = await page.evaluate(() => window.warningHits);
    expect(hits).toHaveLength(2);
    expect(hits[0]).toMatchObject({ phase: 'work', seconds: 10, round: 1 });
  });

  test('clock tap is settings-only, preserves pause and resume, and does not lock navigation', async ({
    page,
  }) => {
    await configure(page, { warmupTime: 0, rounds: 3, restTime: 25 });
    await expect(page.locator('#readyGloves')).toHaveCount(0);
    await expect(page.locator('#readyAudio')).toHaveCount(0);
    await expect(page.locator('.controls button:visible')).toHaveCount(1);
    await page.locator('#volumeToggle').tap();
    await expect(page.locator('#audioCheck')).toBeVisible();
    await page.locator('#volumeToggle').tap();
    await openDisplay(page);
    const toggle = page.getByRole('button', { name: 'Tap clock to pause or resume', exact: true });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.tap();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#closePreferences').tap();
    await page.reload();
    await openDisplay(page);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#closePreferences').tap();
    await expect(page.locator('#timer')).not.toHaveAttribute('role', 'button');
    await page.locator('#start').tap();
    await page.clock.fastForward(1500);
    await expect(page.locator('#skip')).toBeEnabled();
    await expect(page.locator('#restart')).toBeEnabled();
    await page.keyboard.press('n');
    expect(await state(page)).toMatchObject({ phase: 'rest', running: true, round: 1 });
    await page.keyboard.press('r');
    await page.clock.fastForward(1500);
    expect(await state(page)).toMatchObject({ phase: 'work', running: true, round: 1 });
    await expect(page.locator('#timer')).toHaveAttribute('role', 'button');
    await page.locator('#timer').tap();
    expect(await state(page)).toMatchObject({ phase: 'work', running: false });
    await page.locator('#timer').tap();
    expect(await state(page)).toMatchObject({ countingIn: true });
    await page.clock.fastForward(3000);
    expect(await state(page)).toMatchObject({ phase: 'work', running: true });
    await page.locator('#timer').tap();
    await page.locator('#skip').tap();
    expect(await state(page)).toMatchObject({ phase: 'rest', running: false });
    await page.locator('#restart').tap();
    expect(await state(page)).toMatchObject({ phase: 'work', running: false, round: 1 });
    await page.keyboard.press('n');
    await page.locator('#extraRest').tap();
    expect(await state(page)).toMatchObject({ seconds: 40, running: false });
    await page.reload();
    await page.locator('#resumeRecovery').click();
    expect(await state(page)).toMatchObject({ countingIn: true, seconds: 40 });
    await page.clock.fastForward(3000);
    expect(await state(page)).toMatchObject({ phase: 'rest', seconds: 40, running: true });
    await openDisplay(page);
    await toggle.tap();
    await page.locator('#closePreferences').tap();
    await expect(page.locator('#timer')).not.toHaveAttribute('role', 'button');
    await page.locator('#timer').tap();
    expect(await state(page)).toMatchObject({ phase: 'rest', running: true });
  });

  const openDisplay = async (page) => {
    await page.locator('#preferences').tap();
    if (!(await page.locator('#enhancedEffects').isVisible())) {
      await page
        .locator('.settings-title')
        .filter({ has: page.getByRole('button', { name: 'Open Display', exact: true }) })
        .tap();
    }
  };

  test('the final-seconds frame leaves the round colors in place until rest', async ({ page }) => {
    await configure(page, { warmupTime: 0, roundTime: 20, restTime: 8, rounds: 2 });
    await page.evaluate(() => {
      const { settings } = window.CornerworkApp;
      settings.accentColor = 'blue';
      settings.clapperEnabled = true;
      settings.clapperTime = 5;
      document.querySelector('#enhancedEffects').click();
    });
    await page.locator('#start').tap();
    await page.clock.fastForward(1500);
    const colors = () =>
      page.evaluate(() => ({
        heading: getComputedStyle(document.querySelector('#phase')).color,
        bar: getComputedStyle(document.querySelector('.round-track'), '::before').backgroundColor,
        pip: getComputedStyle(document.querySelector('.round-pip.current'), '::after')
          .borderTopColor,
      }));
    const stage = page.locator('#stage');
    await expect(stage).not.toHaveClass(/final-seconds/);
    const working = await colors();
    expect(working).toEqual({
      heading: 'rgb(67, 140, 255)',
      bar: 'rgb(67, 140, 255)',
      pip: 'rgb(67, 140, 255)',
    });
    await page.clock.fastForward(15000);
    await expect(stage).toHaveClass(/final-seconds/);
    expect(await colors()).toEqual(working);
    expect(await stage.evaluate((el) => getComputedStyle(el, '::after').boxShadow)).toContain(
      'rgb(255, 179, 64)',
    );
    await page.clock.fastForward(5000);
    expect(await state(page)).toMatchObject({ phase: 'rest' });
    await expect(stage).not.toHaveClass(/final-seconds/);
    await expect(page.locator('#phase')).toHaveText('Rest');
    await expect(page.locator('#phase')).toHaveCSS('color', 'rgb(255, 212, 90)');
    await expect(page.locator('#timer')).toHaveCSS('color', 'rgb(255, 212, 90)');
  });

  test('extra rest is available above the round markers while running and paused', async ({
    page,
  }) => {
    await configure(page, { warmupTime: 0, rounds: 2, restTime: 12 });
    await page.locator('#preferences').tap();
    await expect(page.locator('#extraRestToggle')).toBeHidden();
    await page.locator('#trainingAids .settings-title').tap();
    await page.locator('#pausedPanelToggle').tap();
    await page.locator('#previewExtraRest').tap();
    const preview = page.getByRole('dialog', { name: 'Extra rest button' });
    await preview.getByRole('button', { name: '+15s rest' }).tap();
    await expect(preview.locator('.demo-clock')).toHaveText('0:25');
    await preview.getByRole('button', { name: 'Close preview' }).tap();
    await page.locator('#closePreferences').tap();
    const extra = page.getByRole('button', { name: 'Add 15 seconds to this rest' });
    await page.locator('#start').tap();
    await page.clock.fastForward(1500);
    await expect(extra).toBeHidden();
    await page.locator('#skip').tap();
    expect(await state(page)).toMatchObject({ phase: 'rest', running: true, seconds: 12 });
    await extra.tap();
    expect(await state(page)).toMatchObject({ phase: 'rest', running: true, seconds: 27 });
    await page.locator('#start').tap();
    await expect(page.locator('#pausedPanel')).toBeHidden();
    await extra.tap();
    expect(await state(page)).toMatchObject({ phase: 'rest', running: false, seconds: 42 });
    await page.locator('#skip').tap();
    await expect(extra).toBeHidden();
    expect(await page.evaluate(() => window.CornerworkApp.settings.workout.restTime)).toBe(12);
  });

  test('every enhanced effect has a preview that leaves settings unchanged', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openDisplay(page);
    await page.locator('#enhancedEffects').tap();
    await page.locator('#openEffects').tap();
    const sparks = page.getByRole('button', { name: 'Preview Sparks', exact: true });
    await expect(page.locator('#fx-particles')).toHaveAttribute('aria-pressed', 'false');
    await sparks.tap();
    const demo = page.locator('#effectDemo');
    await expect(demo).toHaveAccessibleName('Sparks');
    await expect(demo.locator('.ring-lights i').first()).toHaveCSS('animation-name', 'none');
    await page.keyboard.press('Escape');
    await expect(demo).toBeHidden();
    await expect(page.locator('#effectOptions')).toBeVisible();
    const missing = await page.evaluate(() => {
      const layers = document.querySelector('#effectLayers');
      const preview = document.querySelector('#effectDemo');
      return [...layers.querySelectorAll('[data-effect]')].flatMap(({ dataset: { effect } }) => {
        const button = layers.querySelector(`[data-preview-effect="${effect}"]`);
        button?.click();
        const works =
          preview.open &&
          preview.dataset.demo === effect &&
          preview.querySelector('.effect-demo-scene').childElementCount > 0 &&
          preview.querySelector('#effectDemoDescription').textContent.length > 0;
        preview.close();
        return works ? [] : [effect];
      });
    });
    expect(missing).toEqual([]);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const playing = await demo.evaluate((dialog) => {
      const keys = ['particles', 'dust', 'streaks', 'trace', 'sheen', 'flames'];
      return keys.filter((key) => {
        document.querySelector(`[data-preview-effect="${key}"]`).click();
        const running = dialog.getAnimations({ subtree: true }).some((animation) => {
          const timing = animation.effect.getComputedTiming();
          return timing.duration > 0 && timing.iterations > 1;
        });
        dialog.close();
        return running;
      });
    });
    expect(playing).toEqual(['particles', 'dust', 'streaks', 'trace', 'sheen', 'flames']);
    await expect(page.locator('#fx-particles')).toHaveAttribute('aria-pressed', 'false');
    expect(await state(page)).toMatchObject({ phase: 'ready', running: false });
  });

  test('advanced coach confirms Hardline and uses the selected level during a round', async ({
    page,
  }) => {
    await configure(page, { warmupTime: 0, roundTime: 65, pace: 8, rounds: 2 });
    await page.keyboard.press('m');
    await page.evaluate(() => {
      window.coachSpeech = [];
      speechSynthesis.speak = (utterance) => {
        window.coachSpeech.push(utterance.text);
        setTimeout(() => utterance.onend?.(), 40);
      };
    });
    if (!(await page.locator('#editCoaching').isVisible()))
      await page.locator('#openSettings').tap();
    await page.locator('#editCoaching').tap();
    await expect(page.locator('#advancedCoachControls')).toBeHidden();
    await page.locator('#advancedCoach').tap();
    await page.locator('[data-coaching-setting=coachCues]').tap();
    await page.locator('#coachLevel').press('End');
    await page.locator('#coachTone').press('End');
    await expect(page.getByRole('dialog', { name: 'Hardline coaching' })).toBeVisible();
    await page.locator('#cancelHardline').tap();
    await expect(page.locator('#coachTone')).toHaveValue('0');
    await page.locator('#coachTone').press('End');
    await page.locator('#confirmHardline').tap();
    await expect(page.locator('#coachTone')).toHaveAttribute('aria-valuetext', 'Hardline');
    await page.locator('#previewCoach').tap();
    await page.clock.runFor(200);
    expect(await page.evaluate(() => window.coachSpeech)).toContain(
      'Change the damn rhythm! Make the setup count!',
    );
    await page.locator('#coachingDialog .feature-close').tap();
    const preferences = await page.evaluate(() => ({
      saved: JSON.parse(localStorage.getItem('cornerwork-settings')),
      workout: window.CornerworkApp.snapshot(),
    }));
    expect(preferences.saved).toMatchObject({ advancedCoach: true, coachLevel: 2, coachTone: 2 });
    expect(preferences.workout).not.toHaveProperty('coachTone');
    if (await page.locator('#setup.drawer').isVisible()) await page.locator('#openSettings').tap();
    await page.evaluate(() => (window.coachSpeech.length = 0));
    await page.locator('#start').tap();
    await page.clock.runFor(50000);
    const spoken = await page.evaluate(() => window.coachSpeech.join(' '));
    expect(spoken).toMatch(/damn rhythm|damn punch|ass off the line/);
  });

  test('round rewards follow timed credit and a full workout earns the glove', async ({ page }) => {
    await configure(page, { warmupTime: 0, roundTime: 10, restTime: 8, rounds: 2 });
    await openDisplay(page);
    await page.locator('#enhancedEffects').tap();
    await page.locator('#openEffects').tap();
    await page.getByRole('button', { name: 'Preview Celebrations', exact: true }).tap();
    await expect(page.locator('#effectDemo .demo-award')).toContainText('Round 2 complete');
    await page.locator('#closeEffectDemo').tap();
    expect(await state(page)).toMatchObject({ phase: 'ready', completedRounds: 0 });
    await page.locator('#effectsDone').tap();
    await page.locator('#closePreferences').tap();
    const award = page.locator('#stage .round-award');
    const dust = page.locator('#stage .chalk-dust');
    const finishRound = async () => {
      await page.clock.fastForward(1500);
      await page.clock.fastForward(10000);
      await page.clock.fastForward(80);
    };
    await page.locator('#start').tap();
    await expect(dust).toBeVisible();
    await page.clock.fastForward(1500);
    await page.clock.fastForward(5000);
    const fill = await page
      .locator('#timeline .round-pip.current')
      .evaluate((pip) => Number(getComputedStyle(pip).getPropertyValue('--earned')));
    expect(fill).toBeGreaterThan(0.49);
    expect(fill).toBeLessThan(0.57);
    await page.locator('#start').tap();
    await expect(dust).toBeHidden();
    await page.locator('#start').tap();
    await page.clock.fastForward(3000);
    await page.clock.fastForward(5000);
    await page.clock.fastForward(80);
    await expect(award.locator('.award-count')).toHaveText('1 / 2');
    await expect(award).toBeVisible();
    await page.locator('#restart').tap();
    await expect(page.locator('#timeline [data-round="1"] .round-pip')).toHaveClass(/current/);
    await finishRound();
    expect(await state(page)).toMatchObject({ phase: 'rest', completedRounds: 1 });
    await expect(award).toHaveCount(0);
    await page.locator('#skip').tap();
    await finishRound();
    await expect(page.locator('#completionDialog .finish-medal')).toBeVisible();
    await expect(page.locator('.finish-rounds > span')).toHaveCount(2);
    expect(await state(page)).toMatchObject({
      phase: 'complete',
      completedRounds: 2,
      workSeconds: 30,
    });
  });

  test('skips and partial workouts never award a round or medal', async ({ page }) => {
    await configure(page, { warmupTime: 0, roundTime: 10, restTime: 8, rounds: 2 });
    await openDisplay(page);
    await page.locator('#enhancedEffects').tap();
    await page.locator('#closePreferences').tap();
    await page.locator('#start').tap();
    await page.clock.fastForward(1500);
    await page.clock.fastForward(3000);
    await page.locator('#skip').tap();
    expect(await state(page)).toMatchObject({ phase: 'rest', completedRounds: 0 });
    await expect(page.locator('#stage .round-award, #timeline .just-earned')).toHaveCount(0);
    await page.locator('#start').tap();
    await page.locator('#finishEarly').tap();
    await page.locator('#confirmFinish').tap();
    await expect(page.locator('#completionDialog')).toBeVisible();
    await expect(page.locator('.finish-medal')).toBeHidden();
    expect(await state(page)).toMatchObject({ phase: 'complete', workSeconds: 3 });
  });

  test('the normal countdown drains between clock ticks and holds its position on pause', async ({
    page,
  }) => {
    const dial = page.locator('.dial');
    const progress = () =>
      dial.evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--progress')));
    await configure(page, { warmupTime: 0, roundTime: 20, restTime: 8, rounds: 2 });
    await page.locator('#start').tap();
    await page.clock.fastForward(1500);
    await expect(page.locator('.round-track')).toBeVisible();
    await page.clock.runFor(300);
    const first = await progress();
    expect(first).toBeLessThan(0.99);
    await page.clock.runFor(240);
    expect(await progress()).toBeLessThan(first - 0.009);
    expect(await progress()).toBeGreaterThan(0.95);
    expect((await state(page)).seconds).toBe(20);

    await page.locator('#start').tap();
    const paused = await progress();
    await page.clock.runFor(230);
    expect(await progress()).toBe(paused);
    await page.locator('#start').tap();
    await expect(page.locator('#resumeCue')).toBeVisible();
    expect(await progress()).toBe(paused);
    await page.clock.fastForward(3000);
    await page.clock.runFor(160);
    expect(await progress()).toBeLessThan(paused - 0.006);

    await page.locator('#skip').tap();
    await expect(page.locator('.round-track')).toBeHidden();
    await page.locator('#skip').tap();
    await expect(page.locator('.round-track')).toBeVisible();
    expect(await progress()).toBeGreaterThan(0.98);
  });

  test('Display hides the timer bar and its effects independently of the round pips', async ({
    page,
  }) => {
    const toggle = page.getByRole('button', { name: 'Show timer progress bar' });
    const track = page.locator('.round-track');
    const fire = page.locator('.dial .round-fire');
    const shimmer = page.locator('.dial .bar-shimmer');
    const pip = page.locator('#timeline .round-pip.current');
    await configure(page, { warmupTime: 0, roundTime: 20, restTime: 8, rounds: 2 });
    await openDisplay(page);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#enhancedEffects').tap();
    await page.locator('#closePreferences').tap();
    await page.locator('#start').tap();
    await page.clock.fastForward(1500);
    await page.clock.fastForward(5000);
    for (const indicator of [track, fire, shimmer]) await expect(indicator).toBeVisible();

    await openDisplay(page);
    await toggle.tap();
    await page.locator('#closePreferences').tap();
    for (const indicator of [track, fire, shimmer]) await expect(indicator).toBeHidden();
    const elapsed = () =>
      pip.evaluate((element) => Number(getComputedStyle(element).getPropertyValue('--earned')));
    const before = await elapsed();
    await page.clock.fastForward(3000);
    expect(await elapsed()).toBeGreaterThan(before);
    expect((await state(page)).running).toBe(true);

    await page.evaluate(() => window.CornerworkApp.resetWorkout());
    await page.reload();
    await openDisplay(page);
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => window.CornerworkApp.snapshot())).not.toHaveProperty(
      'showTimerBar',
    );
    await toggle.tap();
    await page.locator('#closePreferences').tap();
    await page.locator('#start').tap();
    await page.clock.fastForward(1500);
    await expect(track).toBeVisible();
  });

  test('the themed pip fills the whole marker with labeled rounds and can be disabled', async ({
    page,
  }) => {
    await configure(page, { warmupTime: 0, roundTime: 20, restTime: 8, rounds: 2 });
    await page.evaluate(() => {
      const { settings } = window.CornerworkApp;
      settings.accentColor = 'blue';
      settings.focusEnabled = 'yes';
      settings.roundFocusPlan = [['jabs'], ['jabs']];
      window.CornerworkApp.resetWorkout();
    });
    await openDisplay(page);
    await page.locator('#enhancedEffects').tap();
    await page.locator('#openEffects').tap();
    const fillToggle = page.getByRole('button', { name: 'Round pip fill', exact: true });
    const pulseToggle = page.getByRole('button', { name: 'Marker pulse', exact: true });
    await expect(fillToggle).toHaveAttribute('aria-pressed', 'true');
    await pulseToggle.tap();
    await page.locator('#effectsDone').tap();
    await page.locator('#closePreferences').tap();
    await page.locator('#start').tap();
    await page.clock.fastForward(1500);
    await page.clock.fastForward(8000);
    await page.locator('#start').tap();

    const pip = page.locator('#timeline .round-pip.current');
    await expect(pip.locator('.round-focus-label')).toContainText('Jabs');
    const readPip = () =>
      pip.evaluate((element) => {
        const fill = getComputedStyle(element, '::before');
        const outline = getComputedStyle(element, '::after');
        return {
          background: fill.backgroundImage,
          height: parseFloat(fill.height),
          pipHeight: element.clientHeight,
          origin: fill.transformOrigin,
          fraction: fill.transform === 'none' ? null : new DOMMatrixReadOnly(fill.transform).a,
          outline: outline.content === 'none' ? null : outline.borderTopColor,
        };
      });
    await expect(page.locator('#phase')).toHaveCSS('color', 'rgb(67, 140, 255)');
    const fill = await readPip();
    expect(fill.outline).toBe('rgb(67, 140, 255)');
    expect(fill.background).toContain('linear-gradient');
    expect(fill.height).toBe(fill.pipHeight);
    expect(fill.origin).toMatch(/^0px /);
    expect(fill.fraction).toBeGreaterThan(0.35);
    expect(fill.fraction).toBeLessThan(0.46);
    await page.clock.fastForward(4000);
    expect((await readPip()).fraction).toBe(fill.fraction);
    await openDisplay(page);
    await page.locator('#openEffects').tap();
    await fillToggle.tap();
    expect(await readPip()).toMatchObject({ fraction: null, outline: null });
    await expect(pulseToggle).toHaveAttribute('aria-pressed', 'false');
    const saved = await page.evaluate(
      () => JSON.parse(localStorage.getItem('cornerwork-settings')).effectLayers,
    );
    expect(saved).toMatchObject({ fill: false, markerPop: false });
  });

  test('Big clock burns like a fuse with a cooling trail and follows pause and rest', async ({
    page,
  }) => {
    const fire = page.locator('.dial .round-fire');
    const shimmer = page.locator('.dial .bar-shimmer');
    const front = page.locator('.dial .burn-front');
    await configure(page, { warmupTime: 0, roundTime: 20, restTime: 10, rounds: 2 });
    await openDisplay(page);
    await page.locator('#openEffects').tap();
    await page.locator('#effectsMaster').tap();
    await page.getByRole('button', { name: 'Preview Bar flames', exact: true }).tap();
    await expect(page.locator('#effectDemo .round-fire')).toBeVisible();
    const preview = await page.locator('#effectDemo .demo-bar').evaluate((bar) => {
      const animation = bar.getAnimations().find((a) => a.animationName === 'cw-burn-demo');
      animation.pause();
      const measure = (at) => {
        animation.currentTime = at;
        return {
          remaining: parseFloat(getComputedStyle(bar).getPropertyValue('--progress')),
          front: bar.querySelector('.burn-front').getBoundingClientRect().left,
          spent: bar.querySelector('.round-fire').getBoundingClientRect().width,
        };
      };
      const flows = bar
        .getAnimations({ subtree: true })
        .filter((a) => a.animationName === 'cw-fuse-frames');
      const frameAt = (at) => {
        flows.forEach((a) => {
          a.pause();
          a.currentTime = at;
        });
        return [
          getComputedStyle(bar.querySelector('.burn-front'), '::before').backgroundPositionY,
          getComputedStyle(bar.querySelector('.round-fire'), '::before').backgroundPositionY,
        ];
      };
      return {
        early: measure(600),
        late: measure(3600),
        first: frameAt(0),
        later: frameAt(650),
        flows: flows.length,
      };
    });
    expect(preview.flows).toBe(2);
    expect(preview.first[0]).not.toBe(preview.later[0]);
    expect(preview.first[1]).not.toBe(preview.later[1]);
    expect(preview.late.remaining).toBeLessThan(preview.early.remaining);
    expect(preview.late.front).toBeLessThan(preview.early.front);
    expect(preview.late.spent).toBeGreaterThan(preview.early.spent);
    await page.locator('#replayEffectDemo').tap();
    await expect(page.locator('#effectDemo .burn-front')).toBeVisible();
    await page.locator('#closeEffectDemo').tap();
    await page.locator('#effectsDone').tap();
    await page.locator('#closePreferences').tap();
    await expect(fire).toBeHidden();
    await expect(front).toBeHidden();
    await page.locator('#start').tap();
    await page.clock.fastForward(1500);
    await page.clock.fastForward(5000);
    const coverage = () =>
      fire.evaluate((el) => {
        const fire = el.getBoundingClientRect();
        const track = el.parentElement.getBoundingClientRect();
        const fill = el.previousElementSibling.getBoundingClientRect();
        const front = el.nextElementSibling.getBoundingClientRect();
        return {
          spent: fire.width / track.width,
          height: el.offsetHeight,
          seam: fire.left - fill.right,
          end: track.right - fire.right,
          overlap: fill.right - front.left,
          tail: front.right - fire.left,
          frontHeight: front.height,
          frontWithinTrack: front.left >= track.left - 1 && front.right <= track.right + 1,
          frontPosition: front.left,
          wakeWidth: parseFloat(getComputedStyle(el, '::before').width),
          wakeImage: getComputedStyle(el, '::before').backgroundImage,
          wakeRepeat: getComputedStyle(el, '::before').backgroundRepeat,
          headImage: getComputedStyle(el.nextElementSibling, '::before').backgroundImage,
          headRepeat: getComputedStyle(el.nextElementSibling, '::before').backgroundRepeat,
          headDuration: getComputedStyle(el.nextElementSibling, '::before').animationDuration,
          headTiming: getComputedStyle(el.nextElementSibling, '::before').animationTimingFunction,
          headSize: getComputedStyle(el.nextElementSibling, '::before').backgroundSize,
          coalsPosition: getComputedStyle(el, '::after').backgroundPosition,
          coalsAnimation: getComputedStyle(el, '::after').animationName,
          coalsTransform: getComputedStyle(el, '::after').transform,
          moltenGradient: getComputedStyle(el.parentElement, '::before').backgroundImage,
          glowMask: getComputedStyle(el.parentElement, '::after').maskImage,
        };
      });
    await expect(fire).toBeVisible();
    await expect(shimmer).toBeVisible();
    const early = await coverage();
    expect(early.spent).toBeLessThan(0.31);
    expect(Math.abs(early.seam)).toBeLessThan(1);
    expect(Math.abs(early.end)).toBeLessThan(1);
    expect(early.overlap).toBeGreaterThan(4);
    expect(early.tail).toBeGreaterThan(4);
    expect(early.frontHeight).toBeGreaterThan(early.height);
    expect(early.frontWithinTrack).toBe(true);
    await page.clock.fastForward(10000);
    const late = await coverage();
    expect(late.spent).toBeGreaterThan(0.69);
    expect(Math.abs(late.seam)).toBeLessThan(1);
    expect(Math.abs(late.end)).toBeLessThan(1);
    expect(late.height).toBe(early.height);
    // The flame stays localized. Only the dark spent track grows across the bar,
    // while smoke and glowing embers fade within a limited, non-repeating wake.
    expect(late.wakeWidth).toBeLessThanOrEqual(204);
    expect(late.wakeWidth).toBeLessThan(
      late.spent * (await fire.evaluate((el) => el.parentElement.clientWidth)),
    );
    expect(late.wakeImage).toContain('fuse-smoke-flow.webp');
    expect(late.wakeRepeat).toBe('no-repeat');
    expect(late.headImage).toContain('fuse-flame-flow-v2.webp');
    expect(late.headRepeat).toBe('no-repeat');
    expect(late.headDuration).toBe('3.8s');
    expect(late.headTiming).toContain('steps(96, jump-none)');
    expect(late.headSize).toBe('100px 9600%');
    const atlas = await page.evaluate(async () => {
      const image = new Image();
      image.src = 'assets/fuse-flame-flow-v2.webp';
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    });
    expect(atlas).toEqual([200, 38 * 2 * 96]);
    expect(late.coalsPosition).toBe(early.coalsPosition);
    expect(late.coalsPosition).toContain('100%');
    expect(late.coalsAnimation).toBe('none');
    expect(late.coalsTransform).toBe('none');
    expect(late.moltenGradient).toContain('95px');
    expect(late.glowMask).toContain('linear-gradient');
    expect(late.frontPosition).toBeLessThan(early.frontPosition);
    expect(late.overlap).toBeGreaterThan(4);
    expect(late.tail).toBeGreaterThan(65);
    expect(late.frontWithinTrack).toBe(true);
    const playState = () =>
      fire.evaluate((el) => getComputedStyle(el, '::before').animationPlayState);
    const frontPlayState = () =>
      front.evaluate((el) => getComputedStyle(el, '::before').animationPlayState);
    expect(await playState()).toBe('running');
    expect(await frontPlayState()).toBe('running');
    await page.locator('#start').tap();
    expect(await playState()).toBe('paused');
    expect(await frontPlayState()).toBe('paused');
    const frozen = await coverage();
    await page.clock.fastForward(3000);
    expect((await coverage()).frontPosition).toBeCloseTo(frozen.frontPosition, 0);
    await expect(shimmer).toBeHidden();
    await page.locator('#skip').tap();
    expect((await state(page)).phase).toBe('rest');
    await expect(fire).toBeHidden();
    await expect(front).toBeHidden();
  });

  test('enhanced effects migrate old preferences and honor reduced motion', async ({ page }) => {
    await page.evaluate(() => {
      const settings = window.CornerworkApp.settings;
      localStorage.setItem(
        'cornerwork-settings',
        JSON.stringify({
          ...settings,
          enhancedEffects: true,
          effectStyle: 'gold',
          effectMotion: 'still',
          fireHeight: 140,
          effectLayers: { particles: true, sheen: false, pulse: true, edges: true },
        }),
      );
    });
    await page.reload();
    await expect(page.locator('#endlessMode')).toBeAttached();
    const toggle = page.locator('#enhancedEffects');
    const lights = page.locator('#stage .ring-lights');
    const options = page.locator('#effectOptions');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(lights.locator('i')).toHaveCount(16);
    await expect(lights.locator('i').first()).toHaveCSS('animation-name', 'cw-rise');

    const preferences = await page.evaluate(() => ({
      saved: JSON.parse(localStorage.getItem('cornerwork-settings')),
      snapshot: window.CornerworkApp.snapshot(),
    }));
    expect(preferences.saved.effectLayers).toEqual({ particles: true, sheen: false });
    for (const key of ['effectStyle', 'effectMotion', 'fireHeight']) {
      expect(preferences.saved).not.toHaveProperty(key);
    }
    expect(preferences.snapshot).not.toHaveProperty('effectLayers');

    await openDisplay(page);
    await page.locator('#openEffects').tap();
    const fields = await options.locator('#effectLayers label').allTextContents();
    expect(fields).toEqual([
      'Round pip fill',
      'Round title fade',
      'Celebrations',
      'Button shine',
      'Bar shimmer',
      'Chalk dust',
      'Bar flames',
      'Marker pulse',
      'Callout pop',
      'Sparks',
      'Side streaks',
      'Tap feedback',
    ]);
    await expect(options.locator('.segmented, input[type="range"]')).toHaveCount(0);
    await expect(options.locator('#fx-sheen')).toHaveAttribute('aria-pressed', 'false');
    await page.locator('#effectsDone').tap();
    await page.locator('#closePreferences').tap();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(lights.locator('i').first()).toHaveCSS('animation-name', 'none');
    await expect(lights.locator('.chalk-dust')).toBeHidden();
    await openDisplay(page);
    await toggle.tap();
    await expect(lights).toBeHidden();
  });

  test('tap to pause, change phase and cancel a resume countdown', async ({ page }) => {
    await page.locator('#start').tap();
    await page.locator('#start').tap();
    await page.locator('#skip').tap();
    expect(await state(page)).toMatchObject({ phase: 'work', running: false });
    await page.locator('#start').tap();
    await page.locator('#resumeCue').tap();
    await page.clock.fastForward(4000);
    expect(await state(page)).toMatchObject({ phase: 'work', running: false, countingIn: false });
    await page.locator('#restart').tap();
    expect(await state(page)).toMatchObject({ phase: 'warmup', running: false });
  });
});

test('Endless leaves idle UI alone and updates settings, score and level on change', async ({
  page,
}) => {
  await page.evaluate(() => {
    window.edits = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) window.edits.push(record.target.id);
    });
    for (const id of ['endlessScore', 'endlessNextRules', 'endlessEditCoaching']) {
      observer.observe(document.getElementById(id), {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }
  });
  const expectIdle = async () => {
    await page.evaluate(() => {
      window.edits.length = 0;
    });
    await page.clock.runFor(1000);
    expect(await page.evaluate(() => window.edits)).toEqual([]);
  };
  await expectIdle();
  await page.locator('#endlessMode').click();
  await expectIdle();
  await page.locator('.endless-progression-toggle [data-value=advanced]').click();
  await expect(page.locator('.endless-progression-toggle [data-value=advanced]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.locator('#endlessEditCoaching').click();
  await page.locator('[data-coaching-setting=coachCues]').click();
  await page.locator('#coachingDialog .feature-close').click();
  await expect(page.locator('#endlessEditCoaching')).toContainText('On');
  await page.locator('#endlessWarmup').fill('0');
  await page.locator('#endlessWarmup').press('Enter');
  await expect(page.locator('#endlessWarmup')).toHaveValue('0:00');
  await page.locator('#start').click();
  await page.clock.fastForward(1500);
  const score = (await state(page)).score;
  expect(score).toBeGreaterThan(0);
  await expect(page.locator('#endlessScore')).toHaveText(String(score));
  await page.clock.fastForward(60000);
  expect(await state(page)).toMatchObject({ phase: 'rest', levelsCompleted: 1 });
  await page.clock.fastForward(20000);
  await expect(page.locator('#endlessNextRules')).toContainText('Level 2');
  await page.locator('#start').click();
  await expectIdle();
  await page.evaluate(() => window.CornerworkApp.endEndlessWorkout());
  await page.locator('#completionDialog .feature-close').click();
  await expect(page.locator('#endlessScore')).toHaveText('0');
  await expect(page.locator('#endlessNextRules')).toContainText('Level 1');
  await page.locator('#customWorkout').click();
  await expect(page.locator('#endlessScore')).toBeHidden();
  await expectIdle();
});

test('technique catalogue filters moves and previews lessons without changing stance', async ({
  page,
}) => {
  const initial = await page.evaluate(() => window.CornerworkApp.settings.stance);
  await page.locator('#preferences').click();
  await page.getByRole('button', { name: 'Open Technique Catalogue' }).click();
  const catalogue = page.locator('#techniqueDialog');
  await expect(catalogue).toBeVisible();
  await expect(catalogue.locator('.technique-card')).toHaveCount(24);
  await catalogue.getByRole('button', { name: 'Body shots', exact: true }).click();
  await expect(catalogue.locator('.technique-card')).toHaveCount(4);
  await catalogue.locator('#techniqueSearch').fill('rear');
  await expect(catalogue.locator('.technique-card')).toHaveCount(2);
  await catalogue.locator('[data-technique="body-cross"]').click();
  await expect(catalogue.locator('#techniqueTitle')).toHaveText('Body cross');
  await expect(catalogue.locator('#techniqueCanvas')).toBeVisible();
  const image = () =>
    catalogue.locator('#techniqueCanvas').evaluate((canvas) => canvas.toDataURL());
  const before = await image();
  await catalogue.locator('[data-technique-step="1"]').click();
  await expect(catalogue.locator('#techniqueStageLabel')).toHaveText('Step 2 of 3');
  expect(await image()).not.toBe(before);
  await catalogue.locator('[data-technique-step="2"]').click();
  await expect(catalogue.locator('#techniqueStageLabel')).toHaveText('Step 3 of 3');
  await expect(catalogue.locator('#techniqueCanvas')).toBeInViewport();
  const action = await image();
  await catalogue.getByRole('button', { name: 'Southpaw', exact: true }).click();
  expect(await image()).not.toBe(action);
  expect(await page.evaluate(() => window.CornerworkApp.settings.stance)).toBe(initial);
  await catalogue.getByRole('button', { name: 'Play demo' }).click();
  await expect(catalogue.getByRole('button', { name: 'Stop demo' })).toBeVisible();
  await expect(catalogue.locator('#techniqueCanvas')).toHaveAttribute(
    'data-renderer',
    /webgl|canvas/,
  );
  await page.clock.runFor(4600);
  await expect(catalogue.locator('#techniqueStageLabel')).toHaveText('Step 3 of 3');
  await catalogue.getByRole('button', { name: 'Back to catalogue' }).click();
  await expect(catalogue.locator('.technique-card')).toHaveCount(2);
  await expect(catalogue.locator('#techniqueSearch')).toHaveValue('rear');
  await catalogue.locator('#techniqueSearch').fill('not-a-move');
  await expect(catalogue.locator('#techniqueEmpty')).toBeVisible();
  await catalogue.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(catalogue).not.toBeVisible();
  await expect(page.locator('#settingsPage')).toHaveClass(/open/);
});

test('technique catalogue fits a narrow viewport and supports explicit demos with reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#preferences').click();
  await page.getByRole('button', { name: 'Open Technique Catalogue' }).click();
  const catalogue = page.locator('#techniqueDialog');
  await catalogue.getByRole('button', { name: 'Footwork', exact: true }).click();
  await catalogue.locator('[data-technique="pivot"]').click();
  await expect(catalogue.locator('#techniqueTitle')).toHaveText('Pivot');
  await catalogue.locator('[data-technique-step="1"]').click();
  await expect(catalogue.locator('#techniqueStageLabel')).toHaveText('Step 2 of 3');
  await catalogue.locator('[data-technique-step="2"]').click();
  await expect(catalogue.locator('#techniqueStageLabel')).toHaveText('Step 3 of 3');
  await expect(catalogue.locator('#techniqueSprite')).toBeInViewport();
  expect(
    await catalogue
      .locator('.feature-shell')
      .evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
  ).toBe(true);
});

test('punch lessons show distinct grip close-ups and preserve demonstration state', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.locator('#preferences').click();
  await page.getByRole('button', { name: 'Open Technique Catalogue' }).click();
  const catalogue = page.locator('#techniqueDialog');
  const canvas = catalogue.locator('#techniqueCanvas');
  const image = () => canvas.evaluate((node) => node.toDataURL());
  const zoom = catalogue.locator('#techniqueGripToggle');
  await catalogue.locator('[data-technique="lead-hook"]').click();
  await expect(catalogue.locator('#techniqueGripTitle')).toHaveText('Thumb up · Palm toward you');
  const sprite = catalogue.locator('#techniqueSprite');
  await expect(sprite).toHaveAttribute('data-renderer', 'native-image');
  const canvasTop = await sprite.evaluate((node) => node.getBoundingClientRect().top);
  const gripBottom = await zoom.evaluate((node) => node.getBoundingClientRect().bottom);
  expect(gripBottom).toBeLessThanOrEqual(canvasTop);
  await expect(catalogue.locator('#techniqueGripNote')).toContainText('palm-down hook');
  await catalogue.locator('[data-technique-step="1"]').click();
  await expect(sprite).toHaveAttribute('data-frame', '10');
  await zoom.click();
  await expect(zoom).toHaveAttribute('aria-pressed', 'true');
  await expect(canvas).toHaveAttribute('aria-label', /Thumb up · Palm toward you/);
  await expect(canvas).toBeVisible();
  await expect(sprite).toBeHidden();
  const hook = await image();
  await catalogue.getByRole('button', { name: 'Southpaw', exact: true }).click();
  expect(await image()).not.toBe(hook);
  await zoom.click();
  await expect(zoom).toHaveAttribute('aria-pressed', 'false');
  await expect(catalogue.locator('#techniqueStageLabel')).toHaveText('Step 2 of 3');
  await zoom.click();
  await catalogue.locator('[data-technique-step="2"]').click();
  await expect(zoom).toHaveAttribute('aria-pressed', 'false');
  await expect(catalogue.locator('#techniqueStageLabel')).toHaveText('Step 3 of 3');
  await catalogue.getByRole('button', { name: 'Back to catalogue' }).click();
  await catalogue.locator('[data-technique="jab"]').click();
  await expect(catalogue.locator('#techniqueGripTitle')).toHaveText('Palm down · Knuckles forward');
  await zoom.click();
  expect(await image()).not.toBe(hook);
  await catalogue.getByRole('button', { name: 'Back to catalogue' }).click();
  await catalogue.locator('[data-technique="lead-uppercut"]').click();
  await expect(catalogue.locator('#techniqueGripTitle')).toHaveText('Palm toward you');
  await catalogue.getByRole('button', { name: 'Back to catalogue' }).click();
  await catalogue.locator('[data-technique="pivot"]').click();
  await expect(zoom).toBeHidden();
  await expect(catalogue.locator('#techniqueGripInfo')).toBeHidden();
});

test('straight-punch and uppercut close-ups place the thumb on the anatomical side in each stance', async ({
  page,
}) => {
  await page.locator('#preferences').click();
  await page.getByRole('button', { name: 'Open Technique Catalogue' }).click();
  const catalogue = page.locator('#techniqueDialog');
  // Count glove-colored pixels in symmetric edge strips outside the main
  // knuckle pad: only the attached thumb should extend this far.
  const thumbPixels = (rear) =>
    catalogue.locator('#techniqueCanvas').evaluate((canvas, rear) => {
      const ctx = canvas.getContext('2d');
      const count = (x1, x2) => {
        const x = Math.round((x1 * canvas.width) / 320);
        const y = Math.round((92 * canvas.height) / 256);
        const width = Math.round(((x2 - x1) * canvas.width) / 320);
        const height = Math.round((40 * canvas.height) / 256);
        const pixels = ctx.getImageData(x, y, width, height).data;
        let n = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          const [r, g, b] = pixels.subarray(i, i + 3);
          if (rear ? b > r + 20 && b > g + 7 : r > g + 20 && r > b + 20) n++;
        }
        return n;
      };
      return { left: count(105, 114), right: count(206, 215) };
    }, rear);

  for (const [id, rear, orthodoxThumb] of [
    ['jab', false, 'right'],
    ['cross', true, 'left'],
    ['body-jab', false, 'right'],
    ['body-cross', true, 'left'],
    ['lead-uppercut', false, 'left'],
    ['rear-uppercut', true, 'right'],
  ]) {
    await catalogue.locator(`[data-technique="${id}"]`).click();
    await catalogue.getByRole('button', { name: 'Orthodox', exact: true }).click();
    await catalogue.locator('#techniqueGripToggle').click();
    const opposite = orthodoxThumb === 'left' ? 'right' : 'left';
    const orthodox = await thumbPixels(rear);
    expect(orthodox[orthodoxThumb], id).toBeGreaterThan(orthodox[opposite] + 50);
    await catalogue.getByRole('button', { name: 'Southpaw', exact: true }).click();
    const southpaw = await thumbPixels(rear);
    expect(southpaw[opposite], id).toBeGreaterThan(southpaw[orthodoxThumb] + 50);
    await catalogue.getByRole('button', { name: 'Back to catalogue' }).click();
  }
});

test('3D technique rig keeps joints connected and anatomically handed through every move', async ({
  page,
}) => {
  const result = await page.evaluate(() => {
    const rig = window.CornerworkTechniqueAthlete;
    const moves = [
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
      'lead-kick',
      'rear-kick',
      'lead-knee',
      'rear-knee',
      'lead-elbow',
      'rear-elbow',
    ];
    const issues = [];
    const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
    const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
    for (const move of moves) {
      for (let frame = 0; frame <= 8; frame++) {
        const p = rig.pose(move, frame / 4);
        for (const j of Object.values(p.joints)) {
          const lengths = [
            [j.shoulder, j.elbow, 0.292],
            [j.elbow, j.wrist, 0.264],
            [j.hip, j.knee, 0.416],
            [j.knee, j.ankle, 0.414],
          ];
          if (lengths.some(([a, b, length]) => Math.abs(distance(a, b) - length) > 0.00001))
            issues.push(move + ': bone length');
          for (const axis of [j.long, j.palm, j.thumb])
            if (Math.abs(Math.hypot(...axis) - 1) > 0.00001) issues.push(move + ': frame length');
          if (Math.abs(dot(j.thumb, j.long)) > 0.00001 || Math.abs(dot(j.thumb, j.palm)) > 0.00001)
            issues.push(move + ': hand frame');
        }
      }
      const p = rig.pose(move, 1);
      const s = /rear|cross/.test(move) ? 'R' : 'L';
      const j = p.joints[s];
      if (/jab|cross/.test(move) && j.thumb[2] * j.s > -0.85)
        issues.push(move + ': thumb not medial');
      if (/hook/.test(move) && j.thumb[1] < 0.85) issues.push(move + ': thumb not up');
      if (/uppercut/.test(move) && j.palm[0] > -0.8) issues.push(move + ': palm not facing boxer');
    }
    const guard = rig.pose('stance', 2);
    if (guard.joints.R.elbow[2] >= 0 || guard.joints.R.wrist[2] >= 0)
      issues.push('rear guard depth');
    if (!(guard.joints.L.shoulder[0] > guard.joints.R.shoulder[0])) issues.push('bladed shoulders');
    if (!(guard.joints.L.thumb[0] < -0.8 && guard.joints.R.thumb[0] < -0.8))
      issues.push('guard thumb position');
    return issues;
  });
  expect(result).toEqual([]);
  await page.locator('#preferences').click();
  await page.getByRole('button', { name: 'Open Technique Catalogue' }).click();
  const catalogue = page.locator('#techniqueDialog');
  await catalogue.locator('[data-technique="stance"]').click();
  await expect(catalogue.locator('#techniqueCanvas')).toHaveAttribute(
    'data-renderer',
    /webgl|canvas/,
  );
});

test.describe('touch technique catalogue', () => {
  test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });
  test('phone demo plays visible frames with reduced motion and Back returns to catalogue and settings', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('#preferences').tap();
    await page.getByRole('button', { name: 'Open Technique Catalogue' }).tap();
    const catalogue = page.locator('#techniqueDialog');
    const canvas = catalogue.locator('#techniqueCanvas');
    const sprite = catalogue.locator('#techniqueSprite');
    const header = catalogue.locator('[data-feature-close]');
    // Even the initial phone lesson and its playback must not invoke the
    // live athlete renderer; all full-movement frames are normal DOM images.
    await page.evaluate(() => {
      window.CornerworkTechniqueAthlete.draw = () => {
        throw new Error('Playback called the live renderer');
      };
    });
    await catalogue.locator('[data-technique="body-jab"]').tap();
    await expect(header).toHaveAccessibleName('Back to catalogue');
    await expect(sprite).toHaveAttribute('data-renderer', 'native-image');
    const play = catalogue.getByRole('button', { name: 'Play demo' });
    await play.tap();
    await expect(catalogue.getByRole('button', { name: 'Stop demo' })).toBeVisible();
    await expect(canvas).toBeHidden();
    await expect(sprite).toBeVisible();
    await expect(sprite).toHaveAttribute('data-frame', '0');
    await page.clock.runFor(1800);
    await expect(catalogue.locator('#techniqueStageLabel')).toHaveText('Step 2 of 3');
    await expect(sprite).toHaveAttribute('data-frame', '10');
    await page.clock.runFor(2800);
    await expect(play).toBeVisible();
    await expect(catalogue.locator('#techniqueStageLabel')).toHaveText('Step 3 of 3');
    await header.tap();
    await expect(catalogue.locator('#techniqueBrowse')).toBeVisible();
    await expect(header).toHaveAccessibleName('Close');
    await header.tap();
    await expect(catalogue).not.toBeVisible();
    await expect(page.locator('#settingsPage')).toHaveClass(/open/);
  });
});

test('body punches target torso height rather than head height and reset to guard', async ({
  page,
}) => {
  const data = await page.evaluate(() => {
    const rig = window.CornerworkTechniqueAthlete;
    return ['jab', 'cross', 'lead-hook', 'rear-hook'].map((move) => {
      const side = /rear|cross/.test(move) ? 'R' : 'L';
      const y = (p) => p.joints[side].wrist[1] + p.joints[side].long[1] * 0.105;
      const regular = rig.pose(move, 1);
      const body = rig.pose('body-' + move, 1);
      const initial = rig.pose('body-' + move, 0);
      const recovery = rig.pose('body-' + move, 2);
      return {
        move,
        regular: y(regular),
        body: y(body),
        pelvisDrop: initial.pelvis[1] - body.pelvis[1],
        recover: JSON.stringify(initial.joints) === JSON.stringify(recovery.joints),
      };
    });
  });
  for (const shot of data) {
    expect(shot.regular - shot.body, shot.move).toBeGreaterThan(0.3);
    expect(shot.body, shot.move).toBeGreaterThan(0.95);
    expect(shot.body, shot.move).toBeLessThan(1.18);
    expect(shot.pelvisDrop, shot.move).toBeGreaterThan(0.18);
    expect(shot.recover, shot.move).toBe(true);
  }
});

test('lesson targets are independent of movement, mirror with stance, and persist across lessons', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 850 });
  await page.locator('#preferences').click();
  await page.getByRole('button', { name: 'Open Technique Catalogue' }).click();
  const catalogue = page.locator('#techniqueDialog');
  const target = catalogue.locator('#techniqueTargetLayer');
  const image = catalogue.locator('#techniqueTargetImage');
  const canvas = catalogue.locator('#techniqueCanvas');
  await catalogue.locator('[data-technique="jab"]').click();
  await expect(target).toBeHidden();
  await expect(catalogue.getByRole('button', { name: 'None', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const box = await catalogue.locator('.technique-player').boundingBox();
  const first = await catalogue.locator('[data-technique-step="0"]').boundingBox();
  expect(Math.abs(box.y - first.y)).toBeLessThanOrEqual(1);
  const guard = await canvas.evaluate((node) => node.toDataURL());
  for (const [name, type] of [
    ['Hanging bag', 'hanging'],
    ['Century XXL Pro floor bag', 'floor'],
    ['BOB dummy', 'bob'],
  ]) {
    await catalogue.getByRole('button', { name, exact: true }).click();
    await expect(target).toBeVisible();
    await expect(target).toHaveAttribute('data-target', type);
    await image.evaluate((node) => node.decode());
    expect(await canvas.evaluate((node) => node.toDataURL())).toBe(guard);
    await expect(canvas).toHaveAccessibleName(/Training target:/);
  }
  const position = await target.evaluate((node) => node.style.getPropertyValue('--target-left'));
  await catalogue.getByRole('button', { name: 'Southpaw', exact: true }).click();
  await expect(target).toHaveClass(/is-mirrored/);
  await catalogue.getByRole('button', { name: 'Orthodox', exact: true }).click();
  await catalogue.getByRole('button', { name: 'Jump to Movement' }).click();
  await expect(catalogue.locator('#techniqueStageLabel')).toHaveText('Step 2 of 3');
  await expect(catalogue.locator('[data-technique-seek="1"]')).toHaveAttribute(
    'aria-current',
    'step',
  );
  await catalogue.locator('#techniqueGripToggle').click();
  await expect(target).toBeHidden();
  await catalogue.locator('#techniqueGripToggle').click();
  await expect(target).toBeVisible();
  await catalogue.getByRole('button', { name: 'Back to catalogue' }).click();
  await catalogue.locator('[data-technique="body-jab"]').click();
  await expect(target).toHaveAttribute('data-target', 'bob');
  expect(await target.evaluate((node) => node.style.getPropertyValue('--target-left'))).toBe(
    position,
  );
  await catalogue.getByRole('button', { name: 'Back to catalogue' }).click();
  await catalogue.locator('[data-technique="lead-hook"]').click();
  await expect(target).toHaveClass(/is-translucent/);
  await expect(image).toHaveAttribute('src', /bob-front-v1/);
  await catalogue.getByRole('button', { name: 'Back to catalogue' }).click();
  await catalogue.locator('[data-technique="pivot"]').click();
  await expect(target).toHaveAttribute('data-view', 'overhead');
  await expect(target.locator('.technique-target-footprint')).toBeVisible();
  await catalogue.getByRole('button', { name: 'None', exact: true }).click();
  await expect(target).toBeHidden();
});

test.describe('touch targets and transport', () => {
  test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });
  test('target selection and direct steps work on the native mobile animation', async ({
    page,
  }) => {
    await page.locator('#preferences').tap();
    await page.getByRole('button', { name: 'Open Technique Catalogue' }).tap();
    const catalogue = page.locator('#techniqueDialog');
    const sprite = catalogue.locator('#techniqueSprite');
    const target = catalogue.locator('#techniqueTargetLayer');
    await catalogue.locator('[data-technique="jab"]').tap();
    await expect(sprite).toHaveAttribute('data-frame', '0');
    await catalogue.getByRole('button', { name: 'Hanging bag' }).tap();
    await expect(target).toBeVisible();
    const box = await sprite.boundingBox();
    const layer = await target.boundingBox();
    expect(Math.abs(box.width / box.height - 1.25)).toBeLessThan(0.01);
    expect(Math.abs(box.width - layer.width)).toBeLessThan(1);
    expect(Math.abs(box.height - layer.height)).toBeLessThan(1);
    await catalogue.getByRole('button', { name: 'Play demo' }).tap();
    await page.clock.runFor(1800);
    await expect(sprite).toHaveAttribute('data-frame', '10');
    await catalogue.getByRole('button', { name: 'Century XXL Pro floor bag' }).tap();
    await expect(target).toHaveAttribute('data-target', 'floor');
    await expect(catalogue.getByRole('button', { name: 'Stop demo' })).toBeVisible();
    await page.clock.runFor(2800);
    await expect(sprite).toHaveAttribute('data-frame', '20');
    await expect(catalogue.getByRole('button', { name: 'Play demo' })).toBeVisible();
    await catalogue.getByRole('button', { name: 'Jump to Movement' }).tap();
    await expect(sprite).toHaveAttribute('data-frame', '10');
    await expect(catalogue.locator('#techniqueStageLabel')).toHaveText('Step 2 of 3');
    expect(
      await catalogue.locator('.feature-shell').evaluate((n) => n.scrollWidth <= n.clientWidth + 1),
    ).toBe(true);
  });
});
