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
    test('original 2D boxer reaches the complete illustrated action and recovers', async ({
      page,
      baseURL,
    }) => {
      test.setTimeout(60000);
      const catalogue = await openCatalogue(page, baseURL);
      const visual = catalogue.locator('#techniqueCanvas');
      const play = catalogue.getByRole('button', { name: 'Play demo', exact: true });
      const stop = catalogue.getByRole('button', { name: 'Stop demo', exact: true });
      const stage = catalogue.locator('#techniqueStageLabel');
      const click = (locator) => (mode === 'touch phone' ? locator.tap() : locator.click());
      // The rollback must reach the original action pose, not just twitch or
      // update the step label. Compare real screenshots from each full demo
      // to the same move's manually selected complete action (including arrow).
      for (const move of ['jab', 'cross', 'lead-hook', 'body-jab']) {
        await click(catalogue.locator('[data-technique="' + move + '"]'));
        await expect(visual).toBeVisible();
        const before = await visual.screenshot();
        await click(catalogue.locator('[data-technique-step="1"]'));
        const action = await visual.screenshot();
        expect(await screenshotMotion(page, before, action), move).toBeGreaterThan(500);
        await click(catalogue.locator('[data-technique-step="2"]'));
        const recovery = await visual.screenshot();
        await click(play);
        await expect(stop).toBeVisible();
        await expect(stage).toHaveText('Step 1 of 3');
        await expect(stage).toHaveText('Step 2 of 3');
        await expect
          .poll(async () => screenshotMotion(page, action, await visual.screenshot()), {
            timeout: 2200,
            intervals: [60, 80, 100],
          })
          .toBeLessThan(100);
        await expect(stage).toHaveText('Step 3 of 3');
        await expect(play).toBeVisible();
        expect(
          await screenshotMotion(page, recovery, await visual.screenshot()),
          move,
        ).toBeLessThan(100);
        await click(catalogue.getByRole('button', { name: 'Back to catalogue' }));
        await expect(catalogue.locator('#techniqueBrowse')).toBeVisible();
      }
      await click(catalogue.getByRole('button', { name: 'Close', exact: true }));
      await expect(page.locator('#settingsPage')).toHaveClass(/open/);
      expect(await page.pageErrors()).toEqual([]);
    });
  });
}
