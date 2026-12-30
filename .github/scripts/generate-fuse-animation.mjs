// Generate the two self-contained, transparent animation atlases used by the fuse.
// Nothing is rendered or simulated by JS at workout time. Each frame is original
// procedural artwork and the CSS player can pause without losing its position.
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';

const browser = await chromium.launch(
  process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' },
);
try {
  const page = await browser.newPage();
  const atlases = await page.evaluate(() => {
    const frames = 64;
    const density = 2;
    const tau = Math.PI * 2;
    const fract = (n) => n - Math.floor(n);
    const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
    const mix = (a, b, t) => a + (b - a) * t;
    const createAtlas = (width, height, paint) => {
      const canvas = document.createElement('canvas');
      canvas.width = width * density;
      canvas.height = height * density * frames;
      const ctx = canvas.getContext('2d');
      ctx.scale(density, density);
      for (let i = 0; i < frames; i++) {
        ctx.save();
        ctx.translate(0, height * i);
        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.clip();
        paint(ctx, i / frames, height);
        ctx.restore();
      }
      return canvas.toDataURL('image/webp', 0.92).split(',')[1];
    };

    function smoothPolygon(ctx, points) {
      ctx.beginPath();
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.moveTo(...mid(points.at(-1), points[0]));
      points.forEach((point, i) => {
        ctx.quadraticCurveTo(...point, ...mid(point, points[(i + 1) % points.length]));
      });
      ctx.closePath();
    }

    // Each tongue is born separately, extends upward, thins, and then dies.
    // The curved shape is driven by waves travelling from root to tip, not
    // by rotating or skewing a single silhouette.
    const tongues = [
      { x: 18, h: 27, w: 4.1, lean: 7, cycles: 3, phase: 0.18, seed: 2.1 },
      { x: 23, h: 35, w: 4.8, lean: 12, cycles: 2, phase: 0.48, seed: 0.9 },
      { x: 29, h: 29, w: 4.0, lean: 10, cycles: 3, phase: 0.76, seed: 4.8 },
      { x: 36, h: 25, w: 3.3, lean: 8, cycles: 4, phase: 0.33, seed: 5.2 },
      { x: 43, h: 18, w: 3.4, lean: 9, cycles: 3, phase: 0.6, seed: 1.7 },
      { x: 52, h: 13, w: 2.5, lean: 7, cycles: 4, phase: 0.1, seed: 3.5 },
      { x: 60, h: 10, w: 2.1, lean: 6, cycles: 3, phase: 0.85, seed: 6.4 },
      { x: 68, h: 7.2, w: 1.7, lean: 4, cycles: 4, phase: 0.42, seed: 7.3 },
      { x: 76, h: 5.2, w: 1.1, lean: 3, cycles: 3, phase: 0.17, seed: 8.6 },
    ];

    function ribbon(ctx, tongue, time, height, widthScale, rise, offset = 0) {
      const { x, w, lean, cycles, seed } = tongue;
      const y = 37.4;
      const h = height * rise;
      const left = [];
      const right = [];
      for (let j = 0; j <= 16; j++) {
        const u = j / 16;
        const wave =
          Math.sin(tau * time * cycles - 8 * u + seed) * (1.1 + 2.4 * u) +
          Math.sin(tau * time * (cycles + 1) - 14 * u + seed * 2) * 0.95;
        const center = x + lean * u ** 1.45 + wave * u + offset * u;
        const flutter = 0.88 + 0.18 * Math.sin(tau * time * cycles - 9 * u + seed);
        const radius = w * widthScale * (1 - u) ** 0.85 * flutter;
        left.push([center - radius, y - h * u]);
        right.push([center + radius, y - h * u]);
      }
      smoothPolygon(ctx, [...left, ...right.reverse()]);
    }

    function hotGradient(ctx, h, stops) {
      const gradient = ctx.createLinearGradient(0, 37.4, 0, 37.4 - h);
      stops.forEach(([where, color]) => gradient.addColorStop(where, color));
      return gradient;
    }

    const flame = createAtlas(100, 38, (ctx, t) => {
      // Paint the trailing, cooler tongues before the white-hot head.
      for (const tongue of [...tongues].reverse()) {
        const life = fract(t * tongue.cycles + tongue.phase);
        const energy = Math.sin(Math.PI * life) ** 0.78;
        const height = tongue.h * mix(0.2, 1, energy);
        const heat = clamp(1 - (tongue.x - 20) / 75, 0.24);
        const fade = energy ** 0.65 * mix(0.5, 1, heat);
        if (fade < 0.02) continue;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.shadowColor = 'rgba(255,87,6,.57)';
        ctx.shadowBlur = 4.2 * density;
        ribbon(ctx, tongue, t, height, 1.38, 1);
        ctx.fillStyle = hotGradient(ctx, height, [
          [0, '#fff1a4'],
          [0.18, '#ff9d28'],
          [0.51, '#ff5f0eb5'],
          [0.79, '#d93a1175'],
          [1, '#a3291200'],
        ]);
        ctx.fill();
        ctx.shadowBlur = 0;
        ribbon(ctx, tongue, t, height, 0.72, 0.93, -0.4);
        ctx.fillStyle = hotGradient(ctx, height * 0.93, [
          [0, '#fff8c7'],
          [0.23, '#ffd150'],
          [0.48, '#ff9a1ee6'],
          [0.76, '#ff641c5e'],
          [1, '#fd561500'],
        ]);
        ctx.fill();
        ribbon(ctx, tongue, t, height, 0.28, 0.67, -0.7);
        ctx.fillStyle = hotGradient(ctx, height * 0.67, [
          [0, '#ffffe9'],
          [0.32, '#fff0a3'],
          [0.69, '#ffd0449a'],
          [1, '#ff922500'],
        ]);
        ctx.fill();
        ctx.restore();
      }
      // The base glows continuously and mixes the individual burning roots.
      ctx.save();
      ctx.translate(21, 37);
      ctx.scale(18, 2.3);
      const core = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      core.addColorStop(0, '#fffbd9');
      core.addColorStop(0.35, '#ffd765cc');
      core.addColorStop(0.7, '#ff8d2866');
      core.addColorStop(1, '#ff6b0c00');
      ctx.fillStyle = core;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    });

    const smoke = createAtlas(204, 29, (ctx, t, height) => {
      // Rising puffs continuously advect toward the spent part of the fuse,
      // expanding and fading as they rise. Staggered emissions avoid a rewind.
      for (let plume = 0; plume < 7; plume++) {
        const source = 8 + plume * 18.5;
        const strength = Math.exp(-plume * 0.32);
        for (let particle = 0; particle < 4; particle++) {
          const life = fract(t * (plume % 2 ? 2 : 1) + particle * 0.25 + plume * 0.137);
          const fade = Math.sin(Math.PI * life) ** 0.8 * (1 - life) ** 1.35;
          const drift = 19 * life + Math.sin(9 * life + plume) * 3 * life;
          const vertical = 26 * life * (1 - plume * 0.055);
          const x = source + drift;
          const y = height - 2 - vertical;
          const rx = 3 + life * 9;
          const ry = 1.5 + life * 5;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(-0.6 - Math.sin(life * 5 + plume) * 0.22);
          ctx.scale(rx, ry);
          const puff = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          puff.addColorStop(0, `rgba(155,143,132,${0.68 * fade * strength})`);
          puff.addColorStop(0.35, `rgba(133,124,116,${0.49 * fade * strength})`);
          puff.addColorStop(0.72, `rgba(117,112,108,${0.2 * fade * strength})`);
          puff.addColorStop(1, 'rgba(100,96,94,0)');
          ctx.fillStyle = puff;
          ctx.fillRect(-1, -1, 2, 2);
          ctx.restore();
        }
      }
    });
    return { flame, smoke };
  });
  for (const [name, data] of Object.entries(atlases)) {
    const path = new URL(`../../dist/assets/fuse-${name}-flow.webp`, import.meta.url);
    const buffer = Buffer.from(data, 'base64');
    await writeFile(path, buffer);
    console.log(name, buffer.length, 'bytes; 64 unique frames');
  }
} finally {
  await browser.close();
}
