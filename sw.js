// Keeps the whole game on the phone. Every file has a fingerprint: a new version fetches only the files that changed.
const FILES={"art.json": "f1463b9dd3ee", "boss.json": "47283bf7973d", "dinos.json": "70e45b629c9e", "game.mp3": "2bda9e8bd405", "hard.mp3": "3159fa59c593", "icon-192.png": "db6156eb0f7e", "icon-512.png": "9e2f949b70c3", "icon.png": "545a3550f7ad", "lenka.json": "a0fcfca7fa50", "manifest.webmanifest": "e87296d61e8b", "menu.mp3": "2c42a39d43de", "nb_besni_rog.json": "7bc368708170", "nb_bodljan.json": "9ee4141f8184", "nb_brzonja.json": "92422f08bb7d", "nb_celjust_iz_dubine.json": "f66cf33d7ed8", "nb_dugovrati.json": "d859cdfefc59", "nb_kopac.json": "c6e00a47fa87", "nb_kralj_jaja.json": "254edcb41013", "nb_ledeni_zmaj.json": "6c181ec3410d", "nb_otrovic.json": "3272ca93c207", "nb_vulkan.json": "9e415bee8c06", "scene.json": "ff47ad684625", "sfx.json": "1981d5340310", "toys.json": "c40c60aedc44", "./": "a1f061b9737d"}, CACHE='dino-vule';
const at=n=>new URL(n,self.registration.scope).href, key=n=>at(n)+'?v='+FILES[n];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  for(const n in FILES){                                           // one after another: a phone with a slow line can go on where it stopped
    if(await c.match(key(n)))continue;
    const r=await fetch(at(n),{cache:'no-cache'});if(!r.ok)throw new Error(n+' '+r.status);await c.put(key(n),r);
  }
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE),ok=new Set(Object.keys(FILES).map(key));
  for(const q of await c.keys())if(!ok.has(q.url))await c.delete(q);
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='go')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;const u=new URL(e.request.url),base=new URL(self.registration.scope);
  if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
  let n=u.pathname.slice(base.pathname.length);if(n===''||n==='index.html')n='./';if(!(n in FILES))return;
  e.respondWith((async()=>{
    const r=await (await caches.open(CACHE)).match(key(n));if(!r)return fetch(e.request);
    const g=/^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range')||'');if(!g)return r;      // Safari asks for music in pieces
    const b=await r.arrayBuffer(),a=+g[1],z=Math.min(g[2]?+g[2]:b.byteLength-1,b.byteLength-1);
    if(a>z)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+b.byteLength}});
    return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}});
  })());
});
