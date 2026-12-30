import { expect, test } from '@playwright/test';

// Deliberately use the real browser clock. A step-label change alone is not
// evidence of animation: a static pose can advance through all three labels.
async function openCatalogue(page, baseURL) {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort(),
  );
  await page.goto('/');
  await page.locator('#preferences').click();
  await page.getByRole('button', { name: 'Open Technique Catalogue' }).click();
  return page.locator('#techniqueDialog');
}

// Compare actual browser-composited screenshots, not a canvas's backing
// store or step label. A frozen visible layer with changing pixels behind it
// must fail this regression.
async function screenshotMotion(page, before, after) {
  return page.evaluate(
    async ([before, after]) => {
      const c = document.createElement('canvas');
      c.width = 320;
      c.height = 256;
      const context = c.getContext('2d', { willReadFrequently: true });
      const pixels = async (data) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + data;
        await image.decode();
        context.drawImage(image, 0, 0, 320, 256);
        return context.getImageData(0, 0, 320, 256).data;
      };
      const a = await pixels(before),
        b = await pixels(after);
      let changed = 0;
      for (let i = 0; i < a.length; i += 4)
        if (
          Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) >
          45
        )
          changed++;
      return changed;
    },
    [before.toString('base64'), after.toString('base64')],
  );
}

for (const mode of ['desktop', 'touch phone']) {
  test.describe(mode, () => {
    test.use(
      mode === 'desktop'
        ? { viewport: { width: 1280, height: 800 } }
        : {
            viewport: { width: 393, height: 852 },
            isMobile: true,
            hasTouch: true,
            reducedMotion: 'reduce',
          },
    );
    test('fighting stance, jab, hook and uppercut visibly animate in real time, return to guard and replay', async ({
      page,
      baseURL,
    }) => {
      test.setTimeout(90000);
      const catalogue = await openCatalogue(page, baseURL);
      const canvas = catalogue.locator('#techniqueCanvas');
      const sprite = catalogue.locator('#techniqueSprite');
      const visual = mode === 'desktop' ? canvas : sprite;
      const play = catalogue.getByRole('button', { name: 'Play demo', exact: true });
      const stop = catalogue.getByRole('button', { name: 'Stop demo', exact: true });
      const stage = catalogue.locator('#techniqueStageLabel');
      const click = (locator) => (mode === 'touch phone' ? locator.tap() : locator.click());
      for (const move of ['stance', 'jab', 'lead-hook', 'rear-uppercut']) {
        await click(catalogue.locator('[data-technique="' + move + '"]'));
        await click(play);
        await expect(stop).toBeVisible();
        await expect(visual).toBeVisible();
        if (mode === 'desktop') {
          await expect(canvas).toHaveAttribute('data-renderer', /webgl|canvas/);
          await expect(sprite).toBeHidden();
        } else {
          await expect(sprite).toHaveAttribute('data-renderer', 'native-image');
          await expect(canvas).toBeHidden();
        }
        // Capture setup, then real displayed movement while the lesson plays.
        await expect(stage).toHaveText('Step 1 of 3');
        const before = await visual.screenshot();
        await expect(stage).toHaveText('Step 2 of 3');
        await expect
          .poll(async () => screenshotMotion(page, before, await visual.screenshot()), {
            timeout: 2500,
          })
          .toBeGreaterThan(500);
        await expect(stage).toHaveText('Step 3 of 3');
        await expect(play).toBeVisible();
        await click(play);
        await expect(stop).toBeVisible();
        await expect(stage).toHaveText('Step 1 of 3');
        await click(stop);
        await expect(play).toBeVisible();
        await click(catalogue.getByRole('button', { name: 'Back to catalogue' }));
        await expect(catalogue.locator('#techniqueBrowse')).toBeVisible();
      }
      expect(await page.pageErrors()).toEqual([]);
    });
  });
}

test('all 24 published motion atlases have visibly different setup and movement frames', async ({
  page,
  baseURL,
}) => {
  await openCatalogue(page, baseURL);
  const result = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 256;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const moves = window.CornerworkTechniqueArtwork.moves;
    const result = [];
    for (const move of moves) {
      const sheet = new Image();
      sheet.src = window.CornerworkTechniqueArtwork.demoImageUrl(move);
      await sheet.decode();
      const frame = (i) => {
        ctx.drawImage(sheet, (i % 5) * 320, Math.floor(i / 5) * 256, 320, 256, 0, 0, 320, 256);
        return ctx.getImageData(0, 0, 320, 256).data;
      };
      const first = frame(0),
        impact = frame(10);
      let changed = 0;
      for (let i = 0; i < first.length; i += 4)
        if (
          Math.abs(first[i] - impact[i]) +
            Math.abs(first[i + 1] - impact[i + 1]) +
            Math.abs(first[i + 2] - impact[i + 2]) >
          45
        )
          changed++;
      result.push({ move, changed });
    }
    return result;
  });
  expect(result).toHaveLength(24);
  for (const entry of result) expect(entry.changed, entry.move).toBeGreaterThan(500);
});

test('stance raises both gloves, flexes knees, and ends in the same guard as other moves', async ({
  page,
  baseURL,
}) => {
  await openCatalogue(page, baseURL);
  const poses = await page.evaluate(() => {
    const rig = window.CornerworkTechniqueAthlete;
    return {
      setup: rig.pose('stance', 0),
      action: rig.pose('stance', 1),
      ready: rig.pose('stance', 2),
      guard: rig.pose('jab', 0),
    };
  });
  for (const side of ['L', 'R']) {
    expect(poses.action.joints[side].wrist[1] - poses.setup.joints[side].wrist[1]).toBeGreaterThan(
      0.12,
    );
    for (const [key, value] of Object.entries(poses.ready.joints[side])) {
      const expected = poses.guard.joints[side][key];
      if (Array.isArray(value))
        value.forEach((component, i) => expect(component).toBeCloseTo(expected[i], 10));
      else expect(value).toBeCloseTo(expected, 10);
    }
  }
  expect(poses.setup.pelvis[1] - poses.action.pelvis[1]).toBeGreaterThan(0.04);
  expect(poses.ready.head).toEqual(poses.guard.head);
});

test('hooks and uppercuts have distinct loaded, driven and recovered 3D poses', async ({
  page,
  baseURL,
}) => {
  await openCatalogue(page, baseURL);
  const moves = await page.evaluate(() => {
    const rig = window.CornerworkTechniqueAthlete;
    return [
      'lead-hook',
      'rear-hook',
      'body-lead-hook',
      'body-rear-hook',
      'lead-uppercut',
      'rear-uppercut',
    ].map((move) => {
      const side = /rear/.test(move) ? 'R' : 'L';
      const other = side === 'L' ? 'R' : 'L';
      const load = rig.pose(move, /uppercut/.test(move) ? 0.34 : 0.26);
      const start = rig.pose(move, 0),
        hit = rig.pose(move, 1),
        finish = rig.pose(move, 2);
      const j = hit.joints[side];
      const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
      const fist = (p) => p.joints[side].wrist.map((v, i) => v + p.joints[side].long[i] * 0.105);
      const angle = Math.acos(
        j.long.reduce((sum, v, i) => sum + (v * (j.elbow[i] - j.shoulder[i])) / 0.292, 0),
      );
      return {
        move,
        lateral: (fist(load)[2] - fist(hit)[2]) * j.s,
        rise: fist(hit)[1] - fist(load)[1],
        dip: start.pelvis[1] - load.pelvis[1],
        palm: j.palm[0],
        thumb: j.thumb[1],
        forearm: j.long[1],
        elbowAngle: angle,
        elbowHeight: Math.abs(j.elbow[1] - j.shoulder[1]),
        guard: dist(hit.joints[other].wrist, hit.head),
        rotation: dist(load.hipAxes.front, hit.hipAxes.front),
        recovery: dist(finish.joints[side].wrist, start.joints[side].wrist),
      };
    });
  });
  for (const move of moves) {
    expect(move.rotation, move.move).toBeGreaterThan(0.38);
    expect(move.guard, move.move).toBeLessThan(0.32);
    expect(move.recovery, move.move).toBeLessThan(0.000001);
    if (move.move.includes('hook')) {
      expect(move.lateral, move.move).toBeGreaterThan(0.32);
      expect(move.thumb, move.move).toBeGreaterThan(0.85);
      expect(move.elbowAngle, move.move).toBeGreaterThan(1.05);
      expect(move.elbowHeight, move.move).toBeLessThan(0.16);
    } else {
      expect(move.dip, move.move).toBeGreaterThan(0.065);
      expect(move.rise, move.move).toBeGreaterThan(0.24);
      expect(move.forearm, move.move).toBeGreaterThan(0.85);
      expect(move.palm, move.move).toBeLessThan(-0.8);
    }
  }
});
