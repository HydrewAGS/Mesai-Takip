const CACHE = 'mesai-v31';

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([
    './', './index.html',
    './img/empty-state.svg',
    './img/izin-empty.svg',
    './img/clock-accent.svg',
    './img/achievement.svg',
    './img/agenda-empty.svg',
    './img/analiz-empty.svg'
  ])));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => clients.claim())
  );
});

self.addEventListener('fetch', e => {
  // Ağ öncelikli: bağlantı varsa her zaman en güncel dosyayı çek ve cache'i tazele.
  // Offline ise en son başarıyla indirilen sürümü göster.
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const resClone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, resClone));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./')))
  );
});
