const CACHE = 'cornerwork-v336';
const CORE = [
  './',
  './index.html',
  './assets/css/app.css',
  './assets/css/training.css',
  './assets/css/effects.css',
  './assets/embers.svg',
  './assets/flames.svg',
  './assets/fuse-flame.svg',
  './assets/fuse-wake.svg',
  './assets/fuse-flame-flow-v2.webp',
  './assets/fuse-smoke-flow.webp',
  './assets/gym.webp',
  './assets/sounds/clapper.wav',
  './assets/backgrounds/arena.webp',
  './assets/backgrounds/dojo.webp',
  './assets/backgrounds/neon.webp',
  './assets/backgrounds/sunset.webp',
  './assets/js/combo-library.js',
  './assets/fonts/barlow-ui.woff2',
  './assets/css/features.css',
  './assets/icons/ui-icons.svg',
  './assets/icons/Header-icon.webp',
  './favicon.ico',
  './favicon-v2.png',
  './apple-touch-icon-v2.png',
  './assets/js/app.js',
  './assets/js/coach-options.js',
  './assets/js/training-session.js',
  './assets/js/bootstrap.js',
  './assets/js/enhancements.js',
  './assets/js/technique-athlete.js',
  './assets/technique-atlas-v4.webp',
  './assets/technique-targets/hanging-v1.webp',
  './assets/technique-targets/floor-v1.webp',
  './assets/technique-targets/bob-v1.webp',
  './assets/technique-targets/bob-front-v1.webp',
  './assets/technique-motion/body-cross-v2.webp',
  './assets/technique-motion/body-jab-v2.webp',
  './assets/technique-motion/body-lead-hook-v2.webp',
  './assets/technique-motion/body-rear-hook-v2.webp',
  './assets/technique-motion/cross-v2.webp',
  './assets/technique-motion/feint-v2.webp',
  './assets/technique-motion/jab-v2.webp',
  './assets/technique-motion/lead-elbow-v2.webp',
  './assets/technique-motion/lead-hook-v2.webp',
  './assets/technique-motion/lead-kick-v2.webp',
  './assets/technique-motion/lead-knee-v2.webp',
  './assets/technique-motion/lead-uppercut-v2.webp',
  './assets/technique-motion/pivot-v2.webp',
  './assets/technique-motion/pull-v2.webp',
  './assets/technique-motion/rear-elbow-v2.webp',
  './assets/technique-motion/rear-hook-v2.webp',
  './assets/technique-motion/rear-kick-v2.webp',
  './assets/technique-motion/rear-knee-v2.webp',
  './assets/technique-motion/rear-uppercut-v2.webp',
  './assets/technique-motion/roll-v2.webp',
  './assets/technique-motion/slip-v2.webp',
  './assets/technique-motion/stance-v2.webp',
  './assets/technique-motion/step-in-v2.webp',
  './assets/technique-motion/step-out-v2.webp',
  './assets/js/endless.js',
  './assets/js/icon-themes.js',
  './assets/js/voice-engine.js',
  './assets/voices/manifest.json',
  './assets/voices/bella.opus',
  './assets/voices/michael.opus',
  './assets/icons/catalog.json',
  './assets/fonts/league-spartan-clock.woff',
  './assets/fonts/barlow-condensed-clock.woff',
  './assets/fonts/allerta-stencil-clock.ttf',
  './assets/fonts/keania-one-clock.ttf',
  './assets/fonts/montserrat-clock.woff',
  './manifest.webmanifest',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
];
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(CACHE)
      .then(async (cache) => {
        await cache.addAll(CORE);
      })
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => /^cornerwork-v\d+$/.test(key) && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then((clients) =>
        clients.forEach((client) =>
          client.postMessage({ type: 'CORNERWORK_UPDATE', version: CACHE }),
        ),
      ),
  ),
);
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url),
    sameOrigin = url.origin === location.origin,
    networkFirst =
      sameOrigin &&
      (event.request.mode === 'navigate' ||
        event.request.destination === 'script' ||
        event.request.destination === 'style' ||
        url.pathname.endsWith('/assets/icons/catalog.json'));
  // Keep Google identity and account traffic out of the offline cache.
  if (!sameOrigin && !['www.gstatic.com', 'cdn.jsdelivr.net'].includes(url.hostname)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = () =>
        cache.match(event.request, {
          // The installer preloads static paths before the versioned requests run.
          ignoreSearch: sameOrigin && event.request.mode !== 'navigate',
        });
      if (!networkFirst) {
        const hit = await cached();
        if (hit) return hit;
      }
      try {
        const response = await fetch(event.request);
        if (response.ok || response.type === 'opaque') {
          const copy = response.clone();
          event.waitUntil(cache.put(event.request, copy).catch(() => {}));
        }
        return response;
      } catch (error) {
        const hit = await cached();
        if (hit) return hit;
        if (event.request.mode === 'navigate') {
          return (await cache.match('./index.html')) || Response.error();
        }
        throw error;
      }
    })(),
  );
});
