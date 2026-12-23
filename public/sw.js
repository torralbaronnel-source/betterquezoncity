/*
 * Better Quezon City service worker: offline-first for the app shell and the
 * data snapshots residents need on a weak connection (barangays, health
 * centers, guides, hotlines).
 *
 * Strategy:
 *  - navigations  : network first, fall back to the cached app shell
 *  - /assets/*    : cache first (content-hashed, immutable)
 *  - /qc-data/*   : stale-while-revalidate (fresh copy in the background)
 *  - /qc-media/*, /fonts/* : cache first with a network top-up
 *  - everything else (same origin): network, cached copy when offline
 *
 * Bump CACHE_VERSION on every behavior change: activate() deletes old caches.
 */
const CACHE_VERSION = 'bqc-v3';
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const DATA_CACHE = `${CACHE_VERSION}-data`;
const MEDIA_CACHE = `${CACHE_VERSION}-media`;

const SHELL_URLS = ['/', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_URLS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(CACHE_VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((res) => {
      if (res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => null);
  return cached || (await network) || Response.error();
}

/*
 * Never cache an HTML document under a sub-resource URL. Static hosts answer
 * unknown paths (e.g. a hashed chunk from an older deploy) with the SPA
 * fallback index.html and HTTP 200; caching that would hand the module loader
 * HTML instead of JavaScript and break lazy routes with a confusing error.
 * A rejected fetch fails loudly instead, so the app's preload-error reload
 * can pick up the new shell.
 */
function cacheable(res) {
  if (!res.ok) return false;
  const type = res.headers.get('content-type') || '';
  return !type.includes('text/html');
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (cacheable(res)) cache.put(request, res.clone());
  return res;
}

async function networkFirstShell(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    // no-store: bypass the browser HTTP cache too, so a stale cached
    // index.html (pointing at removed asset hashes) can never come back.
    const res = await fetch(request, { cache: 'no-store' });
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    return (await cache.match(request)) || (await cache.match('/')) || Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstShell(request));
  } else if (url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request, SHELL_CACHE));
  } else if (url.pathname.startsWith('/qc-data/')) {
    event.respondWith(staleWhileRevalidate(request, DATA_CACHE));
  } else if (url.pathname.startsWith('/qc-media/') || url.pathname.startsWith('/fonts/')) {
    event.respondWith(cacheFirst(request, MEDIA_CACHE).catch(() => staleWhileRevalidate(request, MEDIA_CACHE)));
  } else {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then((res) => {
        if (res.ok) caches.open(SHELL_CACHE).then((c) => c.put(request, res.clone()));
        return res;
      })),
    );
  }
});
