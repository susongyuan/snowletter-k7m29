// Cache only complete, immutable media fragments in this show's directory.
// A native player can request a byte range even for the small initialization file.
'use strict';
const collection='christmas-film-44994b2e-hls',pending=new Map();
const folder=new URL('hd/',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));

async function complete(url){
 let cache;
 try{
  cache=await caches.open(collection);
  const hit=await cache.match(url);
  if(hit)return hit
 }catch(_){}
 const res=await fetch(url);
 if(!res.ok||res.status!==200)return res;
 if(cache)try{await cache.put(url,res.clone())}catch(_){}
 return res
}
async function media(req){
 const url=req.url;
 if(!pending.has(url))pending.set(url,complete(url).finally(()=>pending.delete(url)));
 const original=await pending.get(url);
 const range=req.headers.get('Range');
 if(!range||range==="bytes=0-"||!original.ok)return original.clone();
 const m=/^bytes=(\d*)-(\d*)$/i.exec(range);
 if(!m)return fetch(req);
 const blob=await original.clone().blob();
 const start=m[1]?Number(m[1]):Math.max(0,blob.size-Number(m[2]));
 const end=m[1]&&m[2]?Math.min(Number(m[2])+1,blob.size):blob.size;
 if(end<=start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
 return new Response(blob.slice(start,end),{status:206,headers:{
  'Content-Type':blob.type,'Accept-Ranges':'bytes','Content-Length':String(end-start),
  'Content-Range':'bytes '+start+'-'+(end-1)+'/'+blob.size}})
}
self.addEventListener('fetch',e=>{
 const r=e.request;
 // Keep native Apple range negotiation on its own network stack.
 if((r.destination==='video'||r.headers.has('Range'))&&/iPhone|iPod|iPad|Macintosh/i.test(self.navigator.userAgent))return;
 if(r.method==='GET'&&r.url.startsWith(folder)&&/^(star\.m3u8|init\.mp4|s[0-6]\d\.m4s|restore\.bin)$/.test(r.url.slice(folder.length))){
  e.respondWith(media(r).catch(()=>fetch(r)))
 }
});
