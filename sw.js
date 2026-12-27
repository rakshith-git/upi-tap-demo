// Opens from the phone first, then quietly checks for a newer page.
const C="tap-1";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add("./")))});
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin)return;
  if(r.mode==="navigate"&&(u.pathname.endsWith("/")||u.pathname.endsWith("/index.html")))e.respondWith((async()=>{const c=await caches.open(C),old=await c.match("./");
    const fresh=fetch("./",{cache:"no-cache"}).then(async n=>{if(!n.ok)return n;const t=await n.clone().text(),was=old&&await old.clone().text();await c.put("./",n.clone());
      if(old&&was!==t)for(const w of await clients.matchAll())w.postMessage("new");return n});
    if(old){e.waitUntil(fresh.catch(()=>{}));return old.clone()}return fresh})());
  else if(u.pathname.includes("/img/"))e.respondWith(caches.open(C).then(async c=>await c.match(r)||fetch(r).then(n=>{if(n.ok)c.put(r,n.clone());return n})))});
