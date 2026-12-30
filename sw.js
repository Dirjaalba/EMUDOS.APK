const NAMA = 'pemutar-dos-v2';
const EMU = 'https://v8.js-dos.com/latest/';
const AWAL = ['./', 'index.html', 'manifest.json', 'ikon.svg', 'ikon.png',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  EMU + 'js-dos.js', EMU + 'js-dos.css',
  EMU + 'emulators/emulators.js', EMU + 'emulators/wdosbox.js', EMU + 'emulators/wdosbox.wasm'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAMA)
    .then(c => Promise.allSettled(AWAL.map(u => c.add(u))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('pemutar-dos-') && n !== NAMA).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));

// pakai simpanan dulu, kalau belum ada ambil dari internet lalu simpan
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith('http')) return;
  e.respondWith(caches.open(NAMA).then(async c => {
    // file website sendiri: ambil yang terbaru, simpanan hanya saat offline
    if (new URL(req.url).origin === location.origin) {
      try {
        const baru = await fetch(req);
        if (baru.ok) c.put(req, baru.clone());
        return baru;
      } catch (err) { return (await c.match(req)) || Response.error(); }
    }
    const ada = await c.match(req);
    if (ada) return ada;
    const res = await fetch(req);
    if (res.ok || res.type === 'opaque') c.put(req, res.clone()).catch(() => {});
    return res;
  }));
});
