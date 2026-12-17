// MY LITTLE THINGS — 오프라인 캐시 (기록 데이터는 localStorage에 있어 업데이트해도 유지됨)
const CACHE = 'mlt-v4';
const FILES = ['./', './index.html', './manifest.json',
  './assets/pouch.png', './assets/pouch-base.png', './assets/zipper-pull.png', './assets/mp3.png', './assets/earphones.png', './assets/remote.png',
  './assets/icon-192.png', './assets/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// 네트워크 우선, 실패하면 캐시
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      if (r.ok && new URL(e.request.url).origin === location.origin) caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
