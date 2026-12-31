// Only handle Home resources. Other JFT applications manage their own caches.
const cacheName='jft-home-v3';
const base=new URL(self.registration.scope);
const shell=['./','./index.html','./home.webmanifest','./home/nav.js','./home/nav.css','./home/home.js?v=3','./home/home.css?v=3','./home/history.js'];
const paths=new Set(shell.map(p=>new URL(p,base).pathname));
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell.map(path=>new Request(path,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jft-home-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==base.origin||!paths.has(url.pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const response=await fetch(event.request,{cache:"no-cache"});
      if(response.ok)await cache.put(event.request,response.clone());
      return response;
    }catch{ return await cache.match(event.request,{ignoreSearch:false})||Response.error(); }
  })());
});
