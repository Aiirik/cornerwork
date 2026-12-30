// Generate the original transparent flame and smoke atlases used by the fuse.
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
    const createAtlas = (width, height, paint, frameCount = frames) => {
      const canvas = document.createElement('canvas');
      canvas.width = width * density;
      canvas.height = height * density * frameCount;
      const ctx = canvas.getContext('2d');
      ctx.scale(density, density);
      for (let i = 0; i < frameCount; i++) {
        ctx.save();
        ctx.translate(0, height * i);
        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.clip();
        paint(ctx, i / frameCount, height);
        ctx.restore();
      }
      return canvas.toDataURL('image/webp', 0.92).split(',')[1];
    };

    const smooth = (lo, hi, value) => {
      const t = clamp((value - lo) / (hi - lo));
      return t * t * (3 - 2 * t);
    };
    // A near-vertical, buoyant flame has a sustained root and a dimmer,
    // diffuse tip. The trailing heat is irregular, not a row of identical
    // curling ribbons. Layer translucent volumes rather than traced outlines.
    const tongues = [
      { x: 16, h: 20, w: 3.5, lean: -1.8, cycles: 2, seed: 2.1, heat: 0.75 },
      { x: 22, h: 34, w: 4.7, lean: 3.4, cycles: 1, seed: 0.9, heat: 1 },
      { x: 29, h: 27, w: 3.9, lean: 4.2, cycles: 2, seed: 4.8, heat: 0.93 },
      { x: 36, h: 18, w: 3.7, lean: 3.1, cycles: 3, seed: 5.2, heat: 0.73 },
      { x: 47, h: 15, w: 2.9, lean: 4.1, cycles: 2, seed: 1.7, heat: 0.57 },
      { x: 55, h: 8, w: 2.5, lean: 2.1, cycles: 3, seed: 3.5, heat: 0.47 },
      { x: 65, h: 10, w: 1.9, lean: 2.8, cycles: 2, seed: 6.4, heat: 0.39 },
      { x: 77, h: 5.7, w: 1.4, lean: 1.5, cycles: 3, seed: 8.6, heat: 0.28 },
    ];

    const flame = createAtlas(
      100,
      38,
      (ctx, t) => {
        // A small radiating volume sampled at each pixel. The changing
        // temperature and opacity flow upward; the flame's roots do not sway
        // sideways. Broad low frequencies preserve the silhouette while tips
        // break up independently in softer, irregular pulses.
        const frame = ctx.createImageData(100 * density, 38 * density);
        const phase = t * tau;
        const shapes = tongues.map((tongue) => {
          const { cycles, seed, h, heat } = tongue;
          const breath = Math.sin(phase * cycles + seed);
          const secondary = Math.sin(phase * (cycles + 1) + seed * 2.8);
          return {
            ...tongue,
            height: h * (0.87 + 0.15 * breath + 0.09 * secondary),
            strength:
              heat > 0.7
                ? 0.86 + 0.12 * breath + 0.07 * secondary
                : 0.58 + 0.28 * breath + 0.13 * secondary,
          };
        });
        for (let py = 0; py < frame.height; py++) {
          const y = 37.5 - (py + 0.5) / density;
          const active = [];
          for (const shape of shapes) {
            const u = Math.max(0, y) / shape.height;
            if (u >= 1 || y < -0.5) continue;
            const { seed, cycles, lean, w, strength, heat, x } = shape;
            // Small disturbances rise through the flame, becoming looser at the
            // tip. Lower flame stays almost still, avoiding a flag-like motion.
            const rising = Math.sin(phase * cycles - u * 7.5 + seed);
            const flutter = Math.sin(phase * (cycles + 1) - u * 11 + seed * 3);
            const turbulence = (rising * 1.65 + flutter * 0.65) * u ** 1.5;
            const center = x + lean * u ** 1.45 + turbulence;
            const width =
              w *
              (0.79 + 0.43 * Math.sin(u * Math.PI)) *
              (1 - u) ** 0.69 *
              (1 + 0.2 * rising * u + 0.08 * flutter * u);
            const tail = 1 - smooth(0.48, 1, u);
            const pulse = 1 - 0.21 * smooth(0.26, 0.95, u) * (0.5 + 0.5 * flutter);
            const opacity = strength * tail * pulse * (0.74 + 0.26 * Math.sin(u * Math.PI));
            const temperature = heat * (1.02 - 0.62 * smooth(0.28, 0.96, u));
            active.push({ center, width: Math.max(width, 0.15), opacity, temperature, u });
          }
          for (let px = 0; px < frame.width; px++) {
            const x = (px + 0.5) / density;
            let volume = 0,
              hot = 0,
              haze = 0;
            for (const shape of active) {
              const d = Math.abs(x - shape.center) / shape.width;
              if (d > 4.8) continue;
              const body = Math.exp(-(d ** 3.4)) * shape.opacity;
              volume += body;
              hot += body * shape.temperature * Math.exp(-d * d * 0.3);
              haze += Math.exp(-d * d * 0.48) * shape.opacity * 0.1;
            }
            // Soft emissive outer gas with no opaque outlines or hard tip.
            const intensity = clamp(hot * 1.3);
            const alpha = clamp(1 - Math.exp(-volume * 2.6 - haze * 0.55));
            const color = clamp(intensity ** 0.64);
            const offset = (py * frame.width + px) * 4;
            frame.data[offset] = 255;
            frame.data[offset + 1] = 49 + 199 * color;
            frame.data[offset + 2] = 5 + 185 * color ** 3.2;
            frame.data[offset + 3] = Math.round(255 * alpha);
          }
        }
        // putImageData ignores the current canvas transform; use a tiny surface
        // and drawImage so each frame stays within its atlas cell.
        const surface = document.createElement('canvas');
        surface.width = frame.width;
        surface.height = frame.height;
        surface.getContext('2d').putImageData(frame, 0, 0);
        ctx.drawImage(surface, 0, 0, 100, 38);
        // The molten root softens the join with the CSS progress bar.
        ctx.save();
        ctx.translate(21, 37);
        ctx.scale(18, 2.1);
        const core = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        core.addColorStop(0, '#fffbd9');
        core.addColorStop(0.35, '#ffd765cc');
        core.addColorStop(0.7, '#ff8d2866');
        core.addColorStop(1, '#ff6b0c00');
        ctx.fillStyle = core;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      },
      96,
    );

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
    const path = new URL(
      `../../dist/assets/fuse-${name}-flow${name === 'flame' ? '-v2' : ''}.webp`,
      import.meta.url,
    );
    const buffer = Buffer.from(data, 'base64');
    await writeFile(path, buffer);
    console.log(
      name,
      buffer.length,
      name === 'flame' ? 'bytes; 96 unique frames' : 'bytes; 64 unique frames',
    );
  }
} finally {
  await browser.close();
}
