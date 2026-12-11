/* Meowtopia — service worker: caches every game file so the installed app works offline.
 * IMPORTANT: bump CACHE_VERSION whenever a game file changes, so players get the update. */
var CACHE_VERSION = 'meowtopia-v1.3.0';

var FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'js/pixelfont.js',
  'js/sprite.js',
  'js/scenes.js',
  'js/audio.js',
  'js/cat.js',
  'js/storage.js',
  'js/pwa.js',
  'js/notify.js',
  'js/ui.js',
  'js/game.js',
  'assets/icons/icon-32.png',
  'assets/icons/icon-180.png',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/icon-maskable-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(function (cache) { return cache.addAll(FILES); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf('meowtopia-') === 0 && k !== CACHE_VERSION) return caches.delete(k);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Tapping a notification brings the game to the front (or opens it).
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) return list[i].focus();
      }
      return self.clients.openWindow ? self.clients.openWindow('./index.html') : null;
    })
  );
});

// Cache first (the game is fully static); fall back to the network, then to the cached page.
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') return caches.match('index.html');
        return Response.error();
      });
    })
  );
});
