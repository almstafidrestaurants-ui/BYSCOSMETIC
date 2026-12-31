// The obsolete nested shop now redirects to the root entry point.
self.addEventListener("install",event=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key==="bys-account-access-v8")await caches.delete(key);
 await self.registration.unregister();
})()));
self.addEventListener("fetch",event=>{
 if(event.request.mode==="navigate")event.respondWith(Response.redirect(new URL("../index.html",self.registration.scope),302));
});
