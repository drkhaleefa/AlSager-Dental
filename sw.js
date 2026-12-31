// تطبيق استئذانات الصقر — يحفظ واجهة التطبيق علشان تفتح بسرعة، والبيانات دايماً من الخادم
const CACHE = 'saqer-v45';
const SHELL = ['./', 'index.html', 'med/index.html', 'manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
// تنبيهات الجوال (مريض جديد في عيادة الفحص)
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (x) { m = { body: e.data ? e.data.text() : '' }; }
  const opts = { body: m.body || 'عندك تنبيه جديد', tag: m.tag || 'saqer', renotify: true, icon: './icon-192.png', dir: 'rtl', lang: 'ar', data: { url: m.url || './' } };
  e.waitUntil(self.registration.showNotification(m.title || 'استئذانات الصقر', opts)
    .then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
    .then(cs => cs.forEach(c => c.postMessage({ type: 'push', tag: m.tag }))));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) { c.postMessage({ type: 'open', url }); return c.focus(); }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
