// Hanzi: guarda la app para usarla sin internet y trae siempre la última versión cuando hay conexión.
const C='hanzi-45cb0adf',EXTRA=['manifest.webmanifest','icon-192.png','icon-512.png','trazos.json'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(['./',...EXTRA].map(async u=>{try{const r=await fetch(u,{cache:'no-cache'});if(r.ok)await c.put(u,r)}catch(x){}}))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hanzi-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const wait=ms=>new Promise((_,no)=>setTimeout(()=>no(new Error('lento')),ms));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),base=new URL('./',self.registration.scope);if(q.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;const name=u.pathname.slice(base.pathname.length);
 if(name===''||name==='index.html'){e.respondWith((async()=>{const c=await caches.open(C),old=await c.match('./');const net=fetch(base.href,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);e.waitUntil(c.put('./',r.clone()));return r});
   if(!old)return net;try{return await Promise.race([net,wait(6000)])}catch(x){net.catch(()=>{});return old}})());return}
 if(EXTRA.includes(name))e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(name);const net=()=>fetch(name,{cache:'no-cache'}).then(r=>{if(r.ok)e.waitUntil(c.put(name,r.clone()));return r});if(old){e.waitUntil(net().catch(()=>{}));return old}return net()})())});
