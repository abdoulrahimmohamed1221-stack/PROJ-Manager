/* PROJ-Manager : fonctionnement hors connexion. La page est d'abord demandée au réseau (pour recevoir les mises à jour), puis lue dans le cache si le réseau manque. */
const CACHE='proj-manager-v11';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin!==location.origin){ /* Seuls les polices et le SDK Firebase sont mis en cache ; la base en ligne (googleapis) n'est jamais interceptée */
    if(!(/fonts\.(googleapis|gstatic)\.com/.test(u.host)||(u.host==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))))return;
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>m)));return}
  if(u.pathname.startsWith('/__/'))return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
