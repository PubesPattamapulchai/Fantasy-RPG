const PREFIX = 'emberfall-blackstar-2d-v15';
const CACHE = `${PREFIX}-9-pixel-art`;
const CORE = [
  './',
  './index.html',
  './styles.css',
  './veilforged.css',
  './nightfall.css',
  './reforged.css',
  './modern2d.css',
  './cinematic2d-v13.css',
  './cinematic2d-v14.css',
  './expedition.css',
  './locale-th.js',
  './locale-combat.js',
  './locale-frontier.js',
  './locale-expansion.js',
  './i18n.js',
  './renderer2d-v14.js',
  './combat-fx2d.js',
  './actionrpg2d.js',
  './reforged-ui.js',
  './campaign-expansion.js',
  './game.js',
  './mobile.js',
  './manifest.webmanifest',
  './assets/promo.png',
  './assets/emberfall-valley-pixel.webp',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX + '-') && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

const coreUrls = new Set(CORE.map(path => new URL(path, self.registration.scope).href));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  if (!coreUrls.has(url.href)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(url.href);
    return cached || fetch(event.request);
  }));
});
