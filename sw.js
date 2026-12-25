// always the newest version when online, the saved one when not
const BOX="zebra-16",ALL=["./","index.html","strips.html","spells.html","waves.html","zine.html","words.html","chladni.html","plate.js","frames.html","wall.html","swell.html","3d/swell.mesh","app.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(BOX).then(c=>c.addAll(ALL)))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(BOX).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
