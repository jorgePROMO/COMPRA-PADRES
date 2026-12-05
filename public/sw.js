"use strict";
// Cache static shell only. Never intercept API calls or cache purchase data.
const CACHE="compra-padres-shell-v10";
const ASSETS=["/","/app.css","/app.js","/manifest.webmanifest","/intro.js","/branding/icon-32.png","/branding/icon-48.png","/branding/icon-180.png","/branding/icon-192.png","/branding/icon-512.png","/branding/icon-maskable-512.png","/branding/intro.webp"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS))));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("compra-padres-shell-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=="GET"||url.origin!==self.location.origin||url.search||!ASSETS.includes(url.pathname))return;
  event.respondWith(fetch(event.request).catch(()=>caches.match(event.request).then(response=>response||Response.error())));
});

self.addEventListener("push",event=>{
  let p={title:"Mi compra",body:"Tienes un aviso nuevo.",page:"alerts"};
  try{const parsed=event.data?.json();if(parsed&&["alerts","ticket","history"].includes(parsed.page)&&typeof parsed.body==="string"){p={title:"Mi compra",body:parsed.body.slice(0,150),page:parsed.page};}}catch{}
  event.waitUntil(self.registration.showNotification(p.title,{body:p.body,icon:"/branding/icon-192.png",tag:"mi-compra-"+p.page,data:{page:p.page}}));
});
self.addEventListener("notificationclick",event=>{
  event.notification.close();
  const page=event.notification.data?.page;
  const url=new URL("/",self.location.origin);url.searchParams.set("page",["alerts","ticket","history"].includes(page)?page:"alerts");
  event.waitUntil((async()=>{
    const clients=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    for(const client of clients){if(new URL(client.url).origin===self.location.origin){await client.navigate(url.href);await client.focus();return;}}
    await self.clients.openWindow(url.href);
  })());
});
