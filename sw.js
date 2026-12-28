// Opens from the phone first, then quietly checks for a newer page.
const C="tap-1";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add("./")))});
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin)return;
  if(r.mode==="navigate"&&(u.pathname.endsWith("/")||u.pathname.endsWith(".html")))e.respondWith((async()=>{const c=await caches.open(C),key=u.pathname,old=await c.match(key);
    const fresh=fetch(key,{cache:"no-cache"}).then(async n=>{if(!n.ok)return n;const t=await n.clone().text(),was=old&&await old.clone().text();await c.put(key,n.clone());
      if(old&&was!==t)for(const w of await clients.matchAll())if(new URL(w.url).pathname===key)w.postMessage("new");return n});
    if(old){e.waitUntil(fresh.catch(()=>{}));return old.clone()}return fresh})());
  else if((u.pathname.includes("/img/")||/\/(js)?qr\.js$/.test(u.pathname)))e.respondWith(caches.open(C).then(async c=>await c.match(r)||fetch(r).then(n=>{if(n.ok)c.put(r,n.clone());return n})))});
