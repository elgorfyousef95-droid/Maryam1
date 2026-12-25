const CACHE_NAME='maryam-shell-v1';
const CORE=['/','/install.html','/manifest.webmanifest','/icons/maryam-192.svg','/icons/maryam-512.svg'];
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await Promise.all(CORE.map(url=>cache.add(url).catch(()=>null)));})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('maryam-shell-')&&k!==CACHE_NAME).map(k=>caches.delete(k)));await self.clients.claim()})())});
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{try{const fresh=await fetch(req);const cache=await caches.open(CACHE_NAME);cache.put(req,fresh.clone()).catch(()=>{});if(url.pathname==='/'||url.pathname==='/index.html')cache.put('/',fresh.clone()).catch(()=>{});return fresh}catch{const cache=await caches.open(CACHE_NAME);return await cache.match(req)||await cache.match('/')||Response.error()}})());return;
 }
 if(['script','style','font','image','worker'].includes(req.destination)||url.pathname.endsWith('.webmanifest')){
  event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME),cached=await cache.match(req);const network=fetch(req).then(res=>{if(res&&res.ok)cache.put(req,res.clone()).catch(()=>{});return res}).catch(()=>cached);return cached||network})())
 }
});