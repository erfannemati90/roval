const C='roval-offline-v11';const assets=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('roval-offline-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;let u=new URL(e.request.url),local=u.origin===self.location.origin,font=u.origin==='https://cdn.jsdelivr.net'&&u.pathname.startsWith('/gh/rastikerdar/vazirmatn@');if(!local&&!font)return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(async r=>{if(r.ok){let c=await caches.open(C);await c.put('./index.html',r.clone())}return r}).catch(()=>caches.match('./index.html')));return}e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(async r=>{if(r.ok||r.type==='opaque'){let c=await caches.open(C);await c.put(e.request,r.clone())}return r}))) });

self.addEventListener('push',event=>{
 const {label,id}=event.data.json()
 event.waitUntil(self.registration.showNotification('Reval · روال',{body:label,tag:'reval-'+id,icon:'./icon-192.png',dir:'rtl',lang:'fa'}))
})
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 event.waitUntil((async()=>{
 const app=new URL('./',self.registration.scope).href
 const client=(await self.clients.matchAll({type:'window'})).find(w=>w.url.startsWith(app))
 return client?client.focus():self.clients.openWindow(app)
 })())
})
