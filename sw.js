// Offline-Speicher der Web-App „Capyland“ (früher „Sir Capy“; der Name der Speicher bleibt sir-capy-…, damit alte aufgeräumt werden). Die Version setzt build.mjs bei jedem Bauen neu.
// Das Spiel kommt immer zuerst frisch aus dem Netz (höchstens 3 Sekunden warten), sonst aus dem Speicher.
// Die Spielstände liegen nicht hier, sondern im localStorage und bleiben bei jedem Update erhalten.
const V = 'sir-capy-98dbde651924';
const FILES = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sir-capy-') && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
function fresh(req) {
  return new Promise((ok, no) => {
    const t = setTimeout(no, 3000);
    fetch(req, { cache: 'no-store' }).then(r => { clearTimeout(t); r.ok ? ok(r) : no(); }, () => { clearTimeout(t); no(); });
  });
}
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fresh(r).then(res => { const c = res.clone(); caches.open(V).then(k => k.put('./', c)); return res; },
      () => caches.match('./').then(m => m || fetch(r))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r)));
});
