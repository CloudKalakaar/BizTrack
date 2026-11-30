/**
 * Service Worker for BizTrack PWA
 * Offline-first static asset caching & live GitHub Pages update sync
 */

const CACHE_NAME = 'biztrack-v1.2.1';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/icons/icon.svg',
  './assets/icons/logo.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './config/licenses.js',
  './css/theme.css',
  './css/components.css',
  './css/layout.css',
  './css/animations.css',
  './js/app.js',
  './js/i18n.js',
  './js/db.js',
  './js/auth.js',
  './js/drive-sync.js',
  './js/components.js',
  './js/pages/activation.js',
  './js/pages/setup-wizard.js',
  './js/pages/dashboard.js',
  './js/pages/inventory.js',
  './js/pages/new-sale.js',
  './js/pages/invoices.js',
  './js/pages/settings.js',
  './js/pages/admin/admin-dashboard.js',
  './js/pages/admin/admin-licenses.js',
  './js/pages/admin/admin-shops.js'
];

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            return caches.delete(name);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // For external Google APIs (GIS, fonts), use Network First with fallback
  if (url.origin !== location.origin) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first for local static assets
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return networkResponse;
      });
    }).catch(() => {
      // Fallback to index.html for navigation requests
      if (event.request.mode === 'navigate') {
        return caches.match('./index.html');
      }
    })
  );
});
