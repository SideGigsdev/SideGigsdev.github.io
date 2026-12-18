/* Offline support: the page is encrypted, so caching it reveals nothing.
   The page itself is network-first (so updates arrive), everything else cache-first. */
const V='daily-29c8d73aaf';
const FILES=['./','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('daily-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL('./',location).pathname))return;
 if(e.request.mode==='navigate'){
  e.respondWith((async()=>{
   const c=await caches.open(V);
   try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),4000);const r=await fetch(e.request,{signal:ctl.signal,cache:'no-cache'});clearTimeout(t);if(r.ok)c.put('./',r.clone());return r}
   catch(x){return (await c.match('./'))||Response.error()}
  })());return;
 }
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
