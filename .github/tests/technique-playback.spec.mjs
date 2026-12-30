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

async function rememberPixels(canvas) {
  await canvas.evaluate((node) => {
    const copy = document.createElement('canvas');
    copy.width = 320;
    copy.height = 256;
    const context = copy.getContext('2d', { willReadFrequently: true });
    context.drawImage(node, 0, 0, copy.width, copy.height);
    window.techniquePixelSample = {
      copy,
      context,
      pixels: context.getImageData(0, 0, 320, 256).data,
    };
  });
}

async function changedPixels(canvas) {
  return canvas.evaluate((node) => {
    const { copy, context, pixels } = window.techniquePixelSample;
    context.drawImage(node, 0, 0, copy.width, copy.height);
    const current = context.getImageData(0, 0, 320, 256).data;
    let changed = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (
        Math.abs(pixels[i] - current[i]) +
          Math.abs(pixels[i + 1] - current[i + 1]) +
          Math.abs(pixels[i + 2] - current[i + 2]) >
        45
      )
        changed++;
    }
    return changed;
  });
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
    test('fighting stance and jab visibly animate in real time, return to guard and replay', async ({
      page,
      baseURL,
    }) => {
      test.setTimeout(60000);
      const catalogue = await openCatalogue(page, baseURL);
      const canvas = catalogue.locator('#techniqueCanvas');
      const play = catalogue.getByRole('button', { name: 'Play demo', exact: true });
      const stop = catalogue.getByRole('button', { name: 'Stop demo', exact: true });
      const stage = catalogue.locator('#techniqueStageLabel');
      const click = (locator) => (mode === 'touch phone' ? locator.tap() : locator.click());
      for (const move of ['stance', 'jab']) {
        await click(catalogue.locator('[data-technique="' + move + '"]'));
        await click(play);
        await expect(stop).toBeVisible();
        await expect(canvas).toHaveAttribute('data-renderer', 'demo-frames');
        await expect(stage).toHaveText('Step 1 of 3');
        await rememberPixels(canvas);
        await expect(stage).toHaveText('Step 2 of 3');
        await expect.poll(() => changedPixels(canvas), { timeout: 2500 }).toBeGreaterThan(500);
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
    for (let group = 0; group < 4; group++) {
      const sheet = new Image();
      sheet.src =
        group === 0
          ? 'assets/technique-demo-1-v2.webp'
          : 'assets/technique-demo-' + (group + 1) + '.webp?v=1';
      await sheet.decode();
      const frame = (i) => {
        ctx.drawImage(sheet, (i % 10) * 320, Math.floor(i / 10) * 256, 320, 256, 0, 0, 320, 256);
        return ctx.getImageData(0, 0, 320, 256).data;
      };
      for (let move = 0; move < 6; move++) {
        const first = frame(move * 21);
        const impact = frame(move * 21 + 10);
        let changed = 0;
        for (let i = 0; i < first.length; i += 4) {
          if (
            Math.abs(first[i] - impact[i]) +
              Math.abs(first[i + 1] - impact[i + 1]) +
              Math.abs(first[i + 2] - impact[i + 2]) >
            45
          )
            changed++;
        }
        result.push({ move: moves[group * 6 + move], changed });
      }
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
