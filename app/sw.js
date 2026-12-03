/* COVO Pro — service worker : chargement instantané des modules, page toujours à jour */
const VER = '26aa8cfa31', CACHE = 'covo-app-' + VER, ASSETS = ["./", "js/01-jamais-ferme-reutilise-pour-.5bcfe04592.js", "js/02-ouverture-sans-page-compacte.e8ee5fa7dc.js", "js/03-covo-sync-noyau-partage-par-.ee4a2998a7.js", "js/04-securite-sanitisation-html.edcb54b8e6.js", "js/05-compte-staff-firebase-site-c.d250feb6a9.js", "js/06-admin-backup-settings.70b5133a37.js", "js/07-forward-declarations-accessi.2305705842.js", "js/08-module-retours-echeances-int.c58aee4771.js", "js/09-module-historique-du-stock-s.dbd5cef552.js", "js/10-admin-panel-pro-js-enhanceme.2b806519da.js", "js/11-quick-actions-hub-logic.06c037ec6e.js", "js/12-user-list-redesign-barcode-p.54743b7b56.js", "js/13-association-admin-caissier-c.e008c9d4c5.js", "js/14-basculement-intelligent-admi.bb6e2f9c04.js", "js/15-supprimer-l-ancienne-zone-si.8f5bd310ec.js", "js/16-toggle-code-barres-qr-code-p.dbaf5d7ef0.js", "js/17-apercu-mot-de-passe-dev-moda.aa272ae7b8.js", "js/18-gate-deleteuser-bloquer-supp.1993ec29fd.js", "js/19-loyalty-engine-covo-pro-scri.4d16cf8d3c.js", "js/20-numero-effectif-d-un-client-.01cb80e2b7.js", "js/21-points-non-credites-a-l-acha.eb029df444.js", "js/22-normalisation-du-numero-pour.a13603102e.js", "js/23-achat-annule-on-ne-valide-ri.06771c53bb.js", "js/24-stock-suffisant-on-reserve-e.b7ff6313c6.js", "js/25-reserve-aux-admins-master-pa.6795f802ae.js", "js/26-trouve-le-jour-passe-10-j-ay.cb88ade657.js", "js/27-rapatrier-le-titre-historiqu.344bc866e3.js", "js/28-covo-pro-onglet-statistiques.d121bdeafb.js", "js/29-covo-pro-gestion-echeances-a.5fd3a6daa6.js", "js/30-covo-pro-lecture-vocale-des-.f0a051468e.js", "js/31-reglages-administration-comp.cc46aec2ea.js", "js/32-compte-qui-porte-ce-badge-fo.66adc2bbc7.js", "css/01-messages-jour.aabc2534d3.css", "css/02-echelle-globale-agit-sur-tou.4f185c4179.css", "css/03-ripple-element-added-by-js.7894fa025d.css", "css/04-responsive.2f33ff79fc.css", "css/05-avatar.ec5d988f99.css", "css/06-dark-mode.5515e45912.css", "css/07-dark-mode.fb390130f5.css", "css/08-carte-caissier-associe.c4494f31c7.css", "css/09-module.6dd30633a5.css", "css/10-cart-widget.695df23fff.css", "css/11-indicateurs-4-cartes-sur-une.20da6f5bc9.css", "img/07c4d26764.png", "img/794e9ed5fe.png", "img/b3be3329bb.png", "img/d184b3acc3.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('covo-app-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  const scope = new URL('./', self.registration.scope).pathname, p = u.pathname;
  if (!p.startsWith(scope)) return;
  const rel = p.slice(scope.length);
  if (/^(js|css|img)\//.test(rel)) {            // fichier à empreinte : jamais modifié → cache d'abord
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
    return;
  }
  if (r.mode === 'navigate' || rel === '' || rel === 'index.html') {   // la page : réseau d'abord (mises à jour), cache si hors ligne
    // réseau d'abord, mais si le réseau est lent (> 2,5 s) la page en cache s'affiche tout de suite ; la version fraîche est rangée pour la prochaine ouverture
    const net = fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./', cp)); } return res; });
    e.respondWith(new Promise(resolve => {
      let done = false; const fin = x => { if (!done && x) { done = true; resolve(x); } };
      const t = setTimeout(() => caches.match('./').then(fin), 2500);
      net.then(res => { clearTimeout(t); fin(res); }).catch(() => { clearTimeout(t); caches.match('./').then(hit => fin(hit || Response.error())); });
    }));
    e.waitUntil(net.then(() => {}, () => {}));
  }
});
