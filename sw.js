// stand UPP comedy: guarda la app en el aparato para que funcione sin conexión
const CACHE='standupp-v11-12';
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='standupp-compartido').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // archivo de revisión compartido desde otra app (WhatsApp, correo…)
  if(e.request.method==='POST'&&u.origin===location.origin&&u.searchParams.has('compartido')){
    e.respondWith((async()=>{try{const fd=await e.request.formData();const f=fd.get('archivo');const txt=f&&f.text?await f.text():(fd.get('text')||'');
      const c=await caches.open('standupp-compartido');await c.put('./__compartido',new Response(txt));}catch(x){}
      return Response.redirect('./?compartido=1',303)})());return}
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // Google y fuentes: siempre por red
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
