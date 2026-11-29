/* COVO — service worker de l'appli « historique » : ouverture instantanée, même sur réseau lent ou hors ligne.
   • la page : réseau d'abord ; si le réseau met plus de 2,5 s, la copie en cache s'affiche et la version fraîche est rangée pour la prochaine fois
   • rien d'autre n'est mis en cache : ni Google Drive, ni Firebase, ni données (elles restent dans le navigateur, côté appli) */
const VER = '360770acd7', CACHE = 'covo-sat-historique-' + VER;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.add(new Request('./', { cache: 'reload' }))).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('covo-sat-historique-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  const scope = new URL('./', self.registration.scope).pathname, p = u.pathname;
  if (!p.startsWith(scope)) return;
  const rel = p.slice(scope.length);
  if (!(r.mode === 'navigate' || rel === '' || rel === 'index.html')) return;
  const net = fetch(r).then(res => { if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./', cp)); } return res; });
  e.respondWith(new Promise(resolve => {
    let done = false; const fin = x => { if (!done && x) { done = true; resolve(x); } };
    const t = setTimeout(() => caches.match('./').then(fin), 2500);
    net.then(res => { clearTimeout(t); fin(res); }).catch(() => { clearTimeout(t); caches.match('./').then(hit => fin(hit || Response.error())); });
  }));
  e.waitUntil(net.then(() => {}, () => {}));
});
