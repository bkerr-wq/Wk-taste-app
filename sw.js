// Newest version first. The saved copy is used only with no signal or a very slow one.
const C='wk-taste-app-v1',FILES=['./','icon-180.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),page=e.request.mode==='navigate';
  if(e.request.method!=='GET'||u.origin!==location.origin||!(page||u.pathname.endsWith('/icon-180.png')))return;
  const key=page?'./':'icon-180.png';
  const fresh=(async()=>{const r=await fetch(key,{cache:'no-cache'});if(!r.ok)throw Error('Unavailable');await(await caches.open(C)).put(key,r.clone());return r})();
  const saved=()=>caches.open(C).then(c=>c.match(key));
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith((async()=>{
    const slow=new Promise(yes=>setTimeout(async()=>{const s=await saved();if(s)yes(s)},4000));
    try{return await Promise.race([fresh,slow])}catch(_){return await saved()||Response.error()}
  })());
});
