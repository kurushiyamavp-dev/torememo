// 圏外でも開けるようにする。保存済みの画面をすぐ出し、裏で新しい版を取得（次回起動で反映）
const C = 'kintore-v7';
const FILES = ['./', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-32.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('kintore-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const key = r.mode === 'navigate' ? './' : r.url;
  const net = fetch(key, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await (await caches.open(C)).put(key, res.clone());
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.open(C).then(c => c.match(key)).then(hit => hit || net));
});
