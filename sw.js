const CACHE='sudarshan-v42';
const SHELL=['./','./index.html','./admin.html','./calculator.html','./manifest.json','./admin-manifest.json','./calculator-manifest.json','./icons/icon.svg','./icons/calculator-icon.svg','./data.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return;
  if(/\.(mp4|webm|mov)$/i.test(url.pathname))return; // video: network/streaming, cache nahi (range requests)
  // data.json: network first so new designs show, cache fallback offline
  if(url.pathname.endsWith('data.json')){
    e.respondWith(fetch(req).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c));return r}).catch(()=>caches.match(req)));
    return;
  }
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c));return r}).catch(()=>caches.match(req).then(m=>m||caches.match('./index.html'))));
    return;
  }
  if(/\.part\d+\.txt$/.test(url.pathname)){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r})));
    return;
  }
  // images (.txt base64) + shell: stale-while-revalidate
  e.respondWith(caches.match(req).then(hit=>{
    const net=fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
