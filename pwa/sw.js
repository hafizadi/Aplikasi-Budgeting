/* Service worker Budgetin: menyimpan kerangka aplikasi agar terbuka tanpa internet.
   Data keuangan tidak disimpan di sini. Permintaan ke Apps Script selalu langsung ke jaringan. */
const CACHE = 'budgetin-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('budgetin-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function simpan(req, res) {
  if (res && (res.ok || res.type === 'opaque')) {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(req, copy));
  }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (FONT_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => simpan(req, res))));
    return;
  }
  if (url.origin !== self.location.origin) return;
  /* Jaringan dulu supaya pembaruan cepat sampai; cache dipakai saat offline. */
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => simpan(req, res)).catch(() =>
    caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
