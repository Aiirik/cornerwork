// Generate previews and independently decoded mobile motion sheets from
// the original technique renderer. Requires Playwright/Chrome.
// Run: CHROME_BIN=/path/to/chrome node .github/scripts/generate-technique-artwork.mjs
// TECHNIQUE_REPACK=1 migrates the already-rendered legacy atlases without
// changing the poses. Future artwork updates should run the normal command.
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const assets = new URL('../../dist/assets/', import.meta.url);
const artwork = await readFile(new URL('js/enhancements.js', assets), 'utf8');
const start = artwork.indexOf('  const techniqueColors =');
const end = artwork.indexOf('  const techniqueAtlas =', start);
if (start < 0 || end < 0) throw new Error('Could not locate technique renderer');
const browser = await chromium.launch({
  ...(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' }),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage();
  await page.setContent('<!doctype html><html><body></body></html>');
  await page.addScriptTag({
    content: await readFile(new URL('js/technique-athlete.js', assets), 'utf8'),
  });
  await page.addScriptTag({ content: '(() => {' + artwork.slice(start, end) + '})();' });
  await mkdir(new URL('technique-motion/', assets), { recursive: true });
  const save = async (name, data) => {
    const bytes = Buffer.from(data.split(',')[1], 'base64');
    await writeFile(new URL(name, assets), bytes);
    console.log(name + ': ' + Math.round(bytes.length / 1024) + ' KB');
  };
  const moves = await page.evaluate(() => window.CornerworkTechniqueArtwork.moves);
  if (!process.env.TECHNIQUE_REPACK) {
    const preview = await page.evaluate(() => {
      const { draw, moves } = window.CornerworkTechniqueArtwork;
      const atlas = document.createElement('canvas');
      atlas.width = 1920;
      atlas.height = 384 * Math.ceil(moves.length / 4);
      const frame = document.createElement('canvas');
      frame.width = 480;
      frame.height = 384;
      const ctx = atlas.getContext('2d');
      moves.forEach((move, i) => {
        draw(frame, move, 'orthodox', ['step-in', 'step-out', 'pivot'].includes(move) ? 2 : 1);
        ctx.drawImage(frame, (i % 4) * 480, Math.floor(i / 4) * 384);
      });
      return atlas.toDataURL('image/webp', 0.9);
    });
    await save('technique-atlas-v3.webp', preview);
  }
  for (let group = 0; group < Math.ceil(moves.length / 6); group++) {
    const legacyName =
      group === 0 ? 'technique-demo-1-v2.webp' : 'technique-demo-' + (group + 1) + '.webp';
    const legacy = process.env.TECHNIQUE_REPACK
      ? 'data:image/webp;base64,' + (await readFile(new URL(legacyName, assets))).toString('base64')
      : null;
    const data = await page.evaluate(
      async ({ group, legacy }) => {
        const { draw, moves, demoImageUrl } = window.CornerworkTechniqueArtwork;
        const subset = moves.slice(group * 6, group * 6 + 6);
        const source = new Image();
        if (legacy) {
          source.src = legacy;
          await source.decode();
        }
        const atlas = document.createElement('canvas');
        atlas.width = 320 * 5;
        atlas.height = 256 * 5;
        const frame = document.createElement('canvas');
        frame.width = 320;
        frame.height = 256;
        const ctx = atlas.getContext('2d');
        return subset.map((move, m) => {
          ctx.clearRect(0, 0, atlas.width, atlas.height);
          for (let j = 0; j <= 20; j++) {
            const x = (j % 5) * 320,
              y = Math.floor(j / 5) * 256;
            if (legacy) {
              const i = m * 21 + j;
              ctx.drawImage(
                source,
                (i % 10) * 320,
                Math.floor(i / 10) * 256,
                320,
                256,
                x,
                y,
                320,
                256,
              );
            } else {
              draw(frame, move, 'orthodox', j / 10);
              ctx.drawImage(frame, x, y);
            }
          }
          return {
            name: demoImageUrl(move).replace('assets/', ''),
            data: atlas.toDataURL('image/webp', 0.94),
          };
        });
      },
      { group, legacy },
    );
    for (const item of data) await save(item.name, item.data);
  }
} finally {
  await browser.close();
}
