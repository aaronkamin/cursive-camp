// The production build replaces both placeholders with the exact app shell.
const CACHE_PREFIX = 'cursive-camp-';
const CACHE_NAME = CACHE_PREFIX + '__BUILD_VERSION__';
const SHELL_PATHS = '__APP_SHELL__';
const SHELL_URLS = SHELL_PATHS.map((path) => new URL(path, self.registration.scope).href);
const SHELL_INDEX = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL_URLS.map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(caches.open(CACHE_NAME).then(async (cache) =>
      (await cache.match(SHELL_INDEX)) ?? fetch(request),
    ));
  } else if (SHELL_URLS.includes(request.url)) {
    event.respondWith(caches.open(CACHE_NAME).then(async (cache) =>
      (await cache.match(request)) ?? fetch(request),
    ));
  }
});
