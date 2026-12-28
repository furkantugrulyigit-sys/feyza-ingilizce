// Önce internetten güncel hâli alır, internet yoksa kayıtlı kopyayı açar.
const C='ingilizce-2',FILES=['./','diary.css','learn.css','diary.js','learn.js','words.js','dict.js','books.js','songs.js','manifest.webmanifest','icon-192.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ingilizce-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!font&&u.origin!==location.origin)return;
  const net=()=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r});
  e.respondWith(font?caches.match(e.request).then(r=>r||net()):net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))));
});
