const prefix='tg-desk:'+self.registration.scope+':',cacheName=prefix+'6';
const files=['./','index.html','app.js','guides.js','affairs.js','store.js','style.css','manifest.json','icon192.png','icon512.png','data/numerical.json','data/concepts.json','data/lessons.json','data/review.json','data/papers.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith(prefix)&&n!==cacheName).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request))||fetch(e.request)))});
