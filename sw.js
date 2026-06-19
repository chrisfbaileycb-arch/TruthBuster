/* Truthbuster service worker — offline shell + last-audited-data caching.
 * Network-first for navigations/API (fresh findings win), cache-first for
 * static assets, with a cached fallback so a weak signal still feels fast. */
const CACHE = 'truthbuster-v1';
const APP_SHELL = ['/dashboard', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(APP_SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isNavigation = request.mode === 'navigate';
  const isApi = url.pathname.startsWith('/api/');

  if (isNavigation || isApi) {
    // Network-first: serve fresh data, fall back to cache when offline.
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (isNavigation) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(request).then((r) => r || caches.match('/dashboard'))),
    );
    return;
  }

  // Cache-first for static assets.
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request)),
  );
});

/* Push notifications for anomaly alerts (Pro). */
self.addEventListener('push', (event) => {
  let payload = { title: 'Truthbuster', body: 'A new anomaly was found.' };
  try {
    if (event.data) payload = { ...payload, ...event.data.json() };
  } catch {
    /* keep defaults */
  }
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      data: { url: payload.url || '/dashboard' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data?.url || '/dashboard'));
});
