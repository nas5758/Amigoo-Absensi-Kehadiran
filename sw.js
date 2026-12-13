/* Service worker: agar aplikasi tetap terbuka saat internet mati (Chrome dibuka ulang). Data absensi TIDAK disimpan di sini. */
const V = 'amgm-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname.indexOf('script.google') >= 0 || u.hostname.indexOf('googleusercontent') >= 0) return;
  const same = u.origin === self.location.origin;
  const lib = /cdnjs|jsdelivr|unpkg/.test(u.hostname);
  if (!same && !lib) return;
  e.respondWith((async () => {
    const c = await caches.open(V);
    try {
      const res = await fetch(r);
      if (res && (res.ok || res.type === 'opaque')) c.put(r.mode === 'navigate' ? u.origin + u.pathname : r, res.clone());
      return res;
    } catch (err) {
      const hit = await c.match(r.mode === 'navigate' ? u.origin + u.pathname : r, { ignoreSearch: false });
      if (hit) return hit;
      throw err;
    }
  })());
});
