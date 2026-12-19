/* زيارات لما: network-first, falls back to cache when offline. Only handles this app's own files. */
const C='lv-v5';
const CORE=['./','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lv-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),base=new URL(self.registration.scope).pathname;
  if(u.origin!==location.origin||!u.pathname.startsWith(base))return;
  e.respondWith(fetch(r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')?new Request(r,{cache:'no-cache'}):r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./'):undefined)).then(m=>m||Response.error())));
});
