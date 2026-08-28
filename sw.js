// IronLog — service worker
// При каждом деплое менять CACHE и v= в index.html.

const CACHE = 'ironlog-20260828';

const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/core.js',
  './js/const.js',
  './js/utils.js',
  './js/db.js',
  './js/ai.js',
  './js/muscles.js',
  './js/analysis/core.js',
  './js/analysis/muscle.js',
  './js/analysis/balance.js',
  './js/analysis/feedback.js',
  './js/analysis/sharecards.js',
  './js/analysis/daterange.js',
  './js/analysis/dataio.js',
  './js/analysis/trend.js',
  './js/analysis/insights.js',
  './js/ui.js',
  './js/bodymap.js',
  './js/exicon.js',
  './js/widgets.js',
  './js/share.js',
  './js/pages/onboarding.js',
  './js/pages/home.js',
  './js/pages/workout.js',
  './js/pages/programs.js',
  './js/pages/history.js',
  './js/pages/progress.js',
  './js/pages/achievements.js',
  './js/pages/calculator.js',
  './js/pages/coach.js',
  './js/pages/settings.js',
  './js/pages/account.js',
  './js/pages/share.js',
  './js/app.js',
  './js/boot.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      // addAll падает целиком, если хоть один файл не отдался — кладём по одному
      .then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null))))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Не трогаем чужие домены: React с unpkg, запросы к API.
  if (url.origin !== location.origin) return;
  if (e.request.method !== 'GET') return;

  // HTML — network-first, чтобы не залипала старая оболочка.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return r;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Остальное — cache-first с фоновым обновлением.
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const net = fetch(e.request)
        .then((r) => {
          if (r && r.status === 200) {
            const copy = r.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return r;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
