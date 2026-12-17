const CACHE = 'mesai-v39';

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
  // Google Drive yedeği ve Google girişi istekleri (ve tüm POST/PATCH yüklemeleri) doğrudan ağa gider,
  // önbelleğe yazılmaz. Fontlar ve Excel kütüphanesi eskisi gibi çevrimdışı için önbelleğe alınır.
  if (e.request.method !== 'GET') return;
  const host = new URL(e.request.url).hostname;
  if (host === 'www.googleapis.com' || host === 'accounts.google.com' || host === 'oauth2.googleapis.com' || host === 'content.googleapis.com') return;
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
