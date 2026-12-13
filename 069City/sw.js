/* 069 City – Service Worker
   Macht das Spiel als App installierbar und nach dem ersten Laden offline spielbar.
   Seitenaufrufe mit Internet laufen bewusst am Service Worker vorbei, damit ein
   Passwortschutz des Ordners (Abfrage des Browsers) unverändert funktioniert.
   Es werden keine Daten an Dritte gesendet. */
const C='069city-1',BASE=new URL('./',self.location.href).pathname,DOC='index.html';
const SMALL=['manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
const isDoc=u=>u.pathname===BASE||u.pathname===BASE+DOC;
const put=(c,k,u,o)=>fetch(u,o).then(r=>r&&r.ok&&r.type==='basic'?c.put(k,r):null).catch(()=>null);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SMALL.map(u=>put(c,u,u,{credentials:'same-origin'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.indexOf('069city-')===0&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
/* Die geladene Seite meldet sich; ihre Fassung wandert in den Offline-Speicher. */
self.addEventListener('message',e=>{const d=e.data||{};if(d.t!=='fresh'||typeof d.u!=='string')return;let u;try{u=new URL(d.u,self.location.href);}catch(x){return;}
  if(u.origin!==self.location.origin||!isDoc(u))return;
  e.waitUntil(caches.open(C).then(c=>put(c,DOC,u.pathname,{credentials:'same-origin',cache:'force-cache'})));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin!==self.location.origin||u.pathname.indexOf(BASE)!==0)return;
  if(r.mode==='navigate'){if(self.navigator.onLine!==false||!isDoc(u))return;
    e.respondWith(caches.open(C).then(c=>c.match(DOC)).then(h=>h||fetch(r)));return;}
  const k=u.pathname.slice(BASE.length);if(SMALL.indexOf(k)<0)return;
  e.respondWith(fetch(r).then(n=>{if(n&&n.ok&&n.type==='basic'){const cp=n.clone();caches.open(C).then(c=>c.put(k,cp));}return n;})
    .catch(()=>caches.open(C).then(c=>c.match(k)).then(h=>h||Response.error())));});
