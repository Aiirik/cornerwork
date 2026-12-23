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
  await page.clock.fastForward(5000);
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

test('Glove mode blocks shortcuts during work and navigation stays paused', async ({ page }) => {
  await configure(page, { warmupTime: 0, rounds: 3, restTime: 25 });
  await page.locator('#readyGloves').click();
  await page.locator('#start').click();
  await page.clock.fastForward(1500);
  await expect(page.locator('#skip')).toBeDisabled();
  await page.keyboard.press('n');
  expect(await state(page)).toMatchObject({ phase: 'work', running: true, round: 1 });
  await page.keyboard.press('r');
  expect(await state(page)).toMatchObject({ phase: 'work', running: true, round: 1 });
  await page.locator('#start').click();
  await page.locator('#skip').click();
  expect(await state(page)).toMatchObject({ phase: 'rest', running: false });
  await page.locator('#restart').click();
  expect(await state(page)).toMatchObject({ phase: 'work', running: false, round: 1 });
  await page.keyboard.press('n');
  await page.locator('#pausedExtra').click();
  expect(await state(page)).toMatchObject({ seconds: 40, running: false });
  await page.reload();
  await page.locator('#resumeRecovery').click();
  expect(await state(page)).toMatchObject({ countingIn: true, seconds: 40 });
  await page.clock.fastForward(3000);
  expect(await state(page)).toMatchObject({ phase: 'rest', seconds: 40, running: true });
});

test('desktop effects repeat in a round and each combo lights the stats', async ({ page }) => {
  await configure(page, { warmupTime: 0, roundTime: 30, restTime: 8, pace: 3, rounds: 2 });
  await page.evaluate(() => {
    const { settings } = window.CornerworkApp;
    settings.autoLayout = false;
    settings.displayMode = 'standard';
    document.querySelector('#enhancedEffects').click();
    for (const key of ['particles', 'streaks']) document.querySelector(`#fx-${key}`).click();
  });
  await page.locator('#start').click();
  await page.clock.fastForward(1500);
  expect(await state(page)).toMatchObject({ phase: 'work', comboCount: 1 });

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
        inspect('#start', '::after'),
        inspect('#start .button-shine'),
        inspect('.round-track .bar-shimmer', '::after'),
      ];
    });
  expect(await readLoops()).toEqual([
    ['cw-rise', 'infinite'],
    ['cw-dust', 'infinite'],
    ['cw-side-light', 'infinite'],
    ['cw-edge-light', 'infinite'],
    ['cw-button-light', 'infinite'],
    ['cw-reflection', 'infinite'],
  ]);
  const flash = page.locator('.workout-stats .combo-flash');
  const flashPeak = () =>
    flash.evaluate((element) => {
      const [animation] = element.getAnimations();
      if (!animation) return 0;
      animation.pause();
      animation.currentTime = 125;
      return Number(getComputedStyle(element).opacity);
    });
  expect(await flashPeak()).toBeGreaterThan(0.85);
  await page.clock.runFor(3100);
  expect((await state(page)).comboCount).toBeGreaterThan(1);
  expect(await flashPeak()).toBeGreaterThan(0.85);

  const width = await page.locator('.round-track').evaluate((element) => {
    const fill = element.querySelector('.bar-shimmer');
    return fill.getBoundingClientRect().width / element.getBoundingClientRect().width;
  });
  expect(width).toBeLessThan(0.97);
  expect(width).toBeGreaterThan(0.8);
  await page.locator('#start').click();
  const paused = await readLoops();
  expect(paused.slice(0, 3).map(([name]) => name)).toEqual(['none', 'none', 'none']);
  expect(paused[4]).toEqual(['cw-button-light', '1']);
  await expect(flash).toHaveCSS('visibility', 'hidden');
});

test.describe('phone controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  const openDisplay = async (page) => {
    await page.locator('#preferences').tap();
    if (!(await page.locator('#enhancedEffects').isVisible())) {
      await page
        .locator('.settings-title')
        .filter({ has: page.getByRole('button', { name: 'Open Display', exact: true }) })
        .tap();
    }
  };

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
      const keys = ['particles', 'dust', 'streaks', 'edges', 'trace', 'sheen', 'flames', 'pulse'];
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
    expect(playing).toEqual([
      'particles',
      'dust',
      'streaks',
      'edges',
      'trace',
      'sheen',
      'flames',
      'pulse',
    ]);
    await expect(page.locator('#fx-particles')).toHaveAttribute('aria-pressed', 'false');
    expect(await state(page)).toMatchObject({ phase: 'ready', running: false });
  });

  test('advanced coach confirms Hardline and uses the selected level during a round', async ({
    page,
  }) => {
    await configure(page, { warmupTime: 0, roundTime: 45, pace: 3, rounds: 2 });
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
    await page.clock.runFor(22000);
    const spoken = await page.evaluate(() => window.coachSpeech.join(' '));
    expect(spoken).toMatch(/damn rhythm|damn punch|ass off the line/);
  });

  test('round rewards follow timed credit and a full workout earns the glove', async ({ page }) => {
    await configure(page, { warmupTime: 0, roundTime: 10, restTime: 8, rounds: 2 });
    await openDisplay(page);
    await page.locator('#enhancedEffects').tap();
    await page.locator('#openEffects').tap();
    await page.locator('#previewAward').tap();
    await expect(page.locator('.effect-preview .award-count')).toHaveText('2 / 6');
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

  test('Default uses white effects and preserves the selected app accent', async ({ page }) => {
    await page.evaluate(() => {
      window.CornerworkApp.settings.accentColor = 'blue';
      window.CornerworkApp.resetWorkout();
    });
    const colors = () =>
      page.evaluate(() => {
        const shortcuts = {
          '#phase': 'color',
          '#start': 'background-color',
          '#readyGloves': 'border-color',
          '.summary-pill .ui-icon': 'color',
          '.timeline .round-marker .round-pip': 'background-color',
          '.workout-stats': 'background-color',
        };
        return Object.entries(shortcuts).map(([selector, property]) =>
          getComputedStyle(document.querySelector(selector)).getPropertyValue(property),
        );
      });
    const initial = await colors();
    expect(initial[0]).toBe('rgb(67, 140, 255)');
    await openDisplay(page);
    await page.locator('#enhancedEffects').tap();
    await page.locator('#closePreferences').tap();
    expect(await colors()).toEqual(initial);
    await expect(page.locator('#stage')).toHaveCSS('--effect-color', '#f4f6f8');
  });

  test('round pip fills left to right in every effects style and can be disabled separately', async ({
    page,
  }) => {
    await configure(page, { warmupTime: 0, roundTime: 20, restTime: 8, rounds: 2 });
    await openDisplay(page);
    await page.locator('#enhancedEffects').tap();
    await page.locator('#openEffects').tap();
    const animations = page.getByRole('region', { name: 'Animations' });
    const fillToggle = animations.getByRole('button', { name: 'Round pip fill', exact: true });
    const pulseToggle = animations.getByRole('button', { name: 'Marker pulse', exact: true });
    await expect(fillToggle).toHaveAttribute('aria-pressed', 'true');
    await pulseToggle.tap();
    await page.locator('#effectsDone').tap();
    await page.locator('#closePreferences').tap();
    await page.locator('#start').tap();
    await page.clock.fastForward(1500);
    await page.clock.fastForward(8000);
    await page.locator('#start').tap();

    const pip = page.locator('#timeline .round-pip.current');
    const readPip = () =>
      pip.evaluate((element) => {
        const styles = getComputedStyle(element);
        const fill = getComputedStyle(element, '::before');
        return {
          track: styles.backgroundImage,
          fill: fill.backgroundImage,
          origin: fill.transformOrigin,
          fraction: fill.transform === 'none' ? null : new DOMMatrixReadOnly(fill.transform).a,
          animation: styles.animationName,
        };
      });
    for (const style of ['Default', 'Theme', 'Gold', 'Diamond']) {
      await openDisplay(page);
      await page.locator('#openEffects').tap();
      await page
        .getByRole('group', { name: 'Effect style' })
        .getByRole('button', { name: style, exact: true })
        .tap();
      const pipStyle = await readPip();
      expect(pipStyle.track).toMatch(/rgb\(73, 74, 76\).*rgb\(39, 40, 43\)/);
      expect(pipStyle.fill).not.toBe('none');
      expect(pipStyle.origin).toMatch(/^0px /);
      expect(pipStyle.fraction).toBeGreaterThan(0.35);
      expect(pipStyle.fraction).toBeLessThan(0.46);
      expect(pipStyle.animation).toBe('none');
      if (style === 'Diamond') {
        await fillToggle.tap();
        expect((await readPip()).fraction).toBeNull();
        await expect(pulseToggle).toHaveAttribute('aria-pressed', 'false');
      }
      await page.locator('#effectsDone').tap();
      await page.locator('#closePreferences').tap();
    }
    const saved = await page.evaluate(
      () => JSON.parse(localStorage.getItem('cornerwork-settings')).effectLayers,
    );
    expect(saved).toMatchObject({ fill: false, markerPop: false });
  });

  test('Big clock flames build across the elapsed bar and follow pause and rest', async ({
    page,
  }) => {
    const fire = page.locator('.dial .round-fire');
    const shimmer = page.locator('.dial .bar-shimmer');
    await configure(page, { warmupTime: 0, roundTime: 20, restTime: 10, rounds: 2 });
    await openDisplay(page);
    await page.locator('#openEffects').tap();
    await page.locator('#effectsMaster').tap();
    const reflection = page.getByRole('button', { name: 'Bar shimmer', exact: true });
    await reflection.tap();
    await expect(page.locator('.preview-track .bar-shimmer')).toBeHidden();
    await reflection.tap();
    await expect(page.locator('.preview-track .bar-shimmer')).toBeVisible();
    await page.locator('#fx-flames').tap();
    await expect(page.locator('.preview-track .round-fire')).toBeHidden();
    await page.locator('#fx-flames').tap();
    await page.locator('#fireHeight').press('ArrowLeft');
    await expect(page.locator('#fireValue')).toHaveText('90%');
    await page.locator('#effectsDone').tap();
    await page.locator('#closePreferences').tap();
    await expect(fire).toBeHidden();
    await page.locator('#start').tap();
    await page.clock.fastForward(1500);
    await page.clock.fastForward(5000);
    const elapsedEdge = () =>
      fire.evaluate((el) => parseFloat(getComputedStyle(el).clipPath.split(' ')[3]));
    const remaining = () =>
      shimmer.evaluate((el) => (100 * el.offsetWidth) / el.parentElement.offsetWidth);
    await expect(fire).toBeVisible();
    await expect(shimmer).toBeVisible();
    expect(await elapsedEdge()).toBeGreaterThan(69);
    expect(await remaining()).toBeGreaterThan(69);
    const height = await fire.evaluate((el) => el.offsetHeight);
    await page.clock.fastForward(10000);
    expect(await elapsedEdge()).toBeLessThan(31);
    expect(await remaining()).toBeLessThan(31);
    expect(await fire.evaluate((el) => el.offsetHeight)).toBeGreaterThan(height);
    const playState = () =>
      fire.evaluate((el) => getComputedStyle(el, '::before').animationPlayState);
    expect(await playState()).toBe('running');
    await page.locator('#start').tap();
    expect(await playState()).toBe('paused');
    await expect(shimmer).toBeHidden();
    await page.locator('#skip').tap();
    expect((await state(page)).phase).toBe('rest');
    await expect(fire).toBeHidden();
  });

  test('Enhanced effects stay on this device and respect reduced motion', async ({ page }) => {
    const toggle = page.locator('#enhancedEffects');
    const lights = page.locator('.ring-lights');
    const options = page.locator('#effectOptions');
    const gear = page.locator('#openEffects');
    const choice = (name) => options.getByRole('button', { name, exact: true });
    const particles = () =>
      lights.evaluate(
        (el) =>
          el.getAnimations({ subtree: true }).filter((a) => a.animationName === 'cw-rise').length,
      );
    await expect(lights).toBeHidden();
    await openDisplay(page);
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(options).toBeHidden();
    await toggle.tap();
    await expect(lights).toBeVisible();
    await gear.tap();
    await expect(choice('Default')).toHaveAttribute('aria-pressed', 'true');
    await expect(choice('Subtle')).toHaveAttribute('aria-pressed', 'true');
    await choice('Diamond').tap();
    await choice('Expressive').tap();
    await choice('Sparks').tap();
    await choice('Side streaks').tap();
    const snapshot = await page.evaluate(() => window.CornerworkApp.snapshot());
    for (const key of [
      'enhancedEffects',
      'effectStyle',
      'effectMotion',
      'effectLayers',
      'fireHeight',
    ])
      expect(snapshot).not.toHaveProperty(key);
    await page.reload();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(lights).toBeVisible();
    await expect(page.locator('body')).toHaveAttribute('data-effect-style', 'diamond');
    await expect(page.locator('body')).toHaveAttribute('data-effect-motion', 'expressive');
    for (const selector of ['.workout-stats', '#start']) {
      expect(
        await page.locator(selector).evaluate((el) => getComputedStyle(el, '::after').offsetPath),
      ).toBe('none');
    }
    await page.locator('#start').tap();
    const expressive = await particles();
    expect(expressive).toBeGreaterThan(0);
    const particleDuration = () =>
      lights.evaluate(
        (el) =>
          el
            .getAnimations({ subtree: true })
            .find((a) => a.animationName === 'cw-rise')
            ?.effect.getTiming().duration,
      );
    const expressiveDuration = await particleDuration();
    await page.locator('#start').tap();
    expect(await particles()).toBe(0);
    await openDisplay(page);
    await gear.tap();
    await expect(choice('Side streaks')).toHaveAttribute('aria-pressed', 'true');
    await choice('Gold').tap();
    await choice('Still').tap();
    await expect(options.locator('.bar-shimmer')).toBeHidden();
    await expect(options.locator('#previewAward')).toBeHidden();
    await choice('Done').tap();
    await page.locator('#closePreferences').tap();
    await page.locator('#start').tap();
    await page.clock.fastForward(3000);
    expect((await state(page)).running).toBe(true);
    expect(await particles()).toBe(0);
    await openDisplay(page);
    await gear.tap();
    await choice('Subtle').tap();
    await choice('Done').tap();
    await page.locator('#closePreferences').tap();
    const subtle = await particles();
    expect(subtle).toBeGreaterThan(0);
    expect(subtle).toBeLessThan(expressive);
    expect(await particleDuration()).toBe(expressiveDuration);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await particles()).toBe(0);
    await expect(lights.locator('.chalk-dust')).toBeHidden();
    await expect(lights).toBeVisible();
    await openDisplay(page);
    await gear.tap();
    await expect(options.getByRole('group', { name: 'Motion' })).toBeHidden();
    await expect(options.locator('#previewAward')).toBeHidden();
    await expect(options.locator('.bar-shimmer')).toBeHidden();
    await choice('Reset effects').tap();
    await expect(choice('Side streaks')).toHaveAttribute('aria-pressed', 'false');
    await page.locator('#closeEffects').tap();
    await toggle.tap();
    await expect(options).toBeHidden();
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
