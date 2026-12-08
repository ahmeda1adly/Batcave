const C='batcave-v11',F=['./','index.html','app.js','report.js','extra.js','more.js','ui.js','pro.js','lib.js','brain.js','food.js','style.css','manifest.json','icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('batcave-')&&n!==C).map(n=>caches.delete(n))))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(e.request.url.startsWith('https://cdn.jsdelivr.net/')&&n.ok){const copy=n.clone();caches.open('cdn-v1').then(c=>c.put(e.request,copy))}return n}))));
