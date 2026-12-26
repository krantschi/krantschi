/* Centrala 5.12 */
const CACHE = "centrala-v22";
const SHELL=["index.html","habit-tracker.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 // Jede Datei einzeln: fehlt eine (z. B. habit-tracker.html nicht im Repo), darf das die Installation nicht verhindern
 await Promise.all(SHELL.map(async file=>{
  try{ const req=new Request(new URL(file,self.registration.scope),{cache:"reload"}); const r=await fetch(req); if(r.ok) await cache.put(req,r); }catch{}
 }));
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith("centrala-v")&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=="GET"||!u.href.startsWith(self.registration.scope))return;
 if(req.mode==="navigate"||/\/(?:index\.html|habit-tracker\.html)?$/.test(u.pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{
    const live=await fetch(req,{cache:"no-store"});
    if(live.ok&&live.headers.get("content-type")?.includes("text/html")){
     try{await cache.put("index.html",live.clone())}catch{}
    }
    return live
   }catch{return (await cache.match("index.html"))||Response.error()}
  })());
  return
 }
 event.respondWith(caches.open(CACHE).then(async c=>(await c.match(req))||fetch(req)));
});
