const CACHE="yokdil-v48";
const FILES=["./","./index.html","./konu.html","./data.js","./program.js","./notes.js","./dict.js","./notvocab.js","./ezber.js","./sabit.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
/* Sayfa ve kod dosyaları: internet varsa önce en yenisi (4 sn bekler), yoksa kayıtlı kopya.
   Resimler: önce kayıtlı kopya. */
function fromNet(req){
  return new Promise((res,rej)=>{
    const t=setTimeout(()=>rej(new Error("timeout")),4000);
    fetch(req,{cache:"no-store"}).then(r=>{clearTimeout(t);
      if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));res(r);}else rej(new Error("bad"));
    },err=>{clearTimeout(t);rej(err);});
  });
}
self.addEventListener("fetch",e=>{
  const req=e.request;const url=new URL(req.url);
  if(req.method!=="GET"||url.origin!==location.origin)return;
  const fresh=req.mode==="navigate"||/\.(html|js|webmanifest)$/.test(url.pathname)||url.pathname.endsWith("/");
  if(fresh){
    e.respondWith(fromNet(req).catch(()=>caches.match(req,{ignoreSearch:true}).then(h=>h||caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return r;})));
});
