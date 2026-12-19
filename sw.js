const V="biblioteca-v2";
const ARQ=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","html5-qrcode.min.js","three.min.js","OrbitControls.js","qrcode.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return; // APIs e capas: direto da rede
  const pagina=e.request.mode==="navigate"||u.pathname.endsWith("/")||u.pathname.endsWith("index.html");
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    if(pagina){ // página: tenta a rede primeiro (pega atualizações), cai no cache se offline
      try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}catch(x){return hit||Response.error()}
    }
    const rede=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
    return hit||rede;
  }));
});
