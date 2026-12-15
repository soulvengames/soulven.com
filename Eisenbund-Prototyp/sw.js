/* Eisenbund-Prototyp – Offline-Speicher für die installierte App.
   Bei jeder neuen Spielversion die Zeile VERSION anpassen, dann holt die App die neue Fassung. */
const VERSION = 'eisenbund-0.12.0';
const SHELL = ['index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url), same = url.origin === location.origin;
  const page = req.mode === 'navigate' || (same && url.pathname.endsWith('index.html'));
  if (page) {
    /* Die Seite selbst: erst das Netz, damit Updates ankommen; ohne Netz die gespeicherte Fassung */
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put('index.html', cp)); }
      return r;
    }).catch(() => caches.match('index.html')));
    return;
  }
  /* Alles andere (Symbole, Schriften): erst der Speicher, sonst das Netz und danach merken */
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
    return r;
  })));
});
