// Generate the catalogue thumbnail and lightweight animation atlases from
// the original renderer. Requires Playwright/Chrome, as used by app tests.
// Run: CHROME_BIN=/path/to/chrome node .github/scripts/generate-technique-artwork.mjs
import { chromium } from 'playwright';
import { readFile, writeFile } from 'node:fs/promises';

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
  const save = async (name, data) => {
    const bytes = Buffer.from(data.split(',')[1], 'base64');
    await writeFile(new URL(name, assets), bytes);
    console.log(name + ': ' + Math.round(bytes.length / 1024) + ' KB');
  };
  const moves = await page.evaluate(() => window.CornerworkTechniqueArtwork.moves);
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
  const selectedGroups = process.env.TECHNIQUE_GROUPS?.split(',').map(Number);
  for (let group = 0; group < Math.ceil(moves.length / 6); group++) {
    if (selectedGroups && !selectedGroups.includes(group + 1)) continue;
    const data = await page.evaluate((group) => {
      const { draw, moves } = window.CornerworkTechniqueArtwork;
      const subset = moves.slice(group * 6, group * 6 + 6);
      const atlas = document.createElement('canvas');
      atlas.width = 320 * 10;
      atlas.height = 256 * Math.ceil((subset.length * 21) / 10);
      const frame = document.createElement('canvas');
      frame.width = 320;
      frame.height = 256;
      const ctx = atlas.getContext('2d');
      subset.forEach((move, m) => {
        for (let j = 0; j <= 20; j++) {
          draw(frame, move, 'orthodox', j / 10);
          const i = m * 21 + j;
          ctx.drawImage(frame, (i % 10) * 320, Math.floor(i / 10) * 256);
        }
      });
      return atlas.toDataURL('image/webp', 0.85);
    }, group);
    await save(
      group === 0 ? 'technique-demo-1-v2.webp' : 'technique-demo-' + (group + 1) + '.webp',
      data,
    );
  }
} finally {
  await browser.close();
}
