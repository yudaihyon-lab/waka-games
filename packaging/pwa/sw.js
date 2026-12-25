const scope=self.registration.scope;
const prefix='origami-hime:'+scope+':', version=prefix+'__BUILD__';
const files=/*FILES*/;
const urls=new Set(files.map(path=>new URL(path,scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 // Limit simultaneous downloads on mobile. Activate only a complete build.
 try{
  const list=[...urls].map(url=>new Request(url,{cache:'reload'}));
  for(let i=0;i<list.length;i+=5)await cache.addAll(list.slice(i,i+5));
 }catch(e){await caches.delete(version);throw e}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 url.search='';
 if(url.pathname.endsWith('/'))url.pathname+='index.html';
 if(!urls.has(url.href))return;
 event.respondWith((async()=>{
  const hit=await (await caches.open(version)).match(url.href);
  if(!hit)return fetch(req);
  // Safari requests byte ranges even for locally cached music.
  const range=req.headers.get('range');
  if(!range)return hit;
  const m=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!m)return hit;
  const blob=await hit.blob(),n=blob.size;
  const start=m[1]?Number(m[1]):Math.max(0,n-Number(m[2]));
  const end=m[1]&&m[2]?Math.min(n-1,Number(m[2])):n-1;
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
  return new Response(blob.slice(start,end+1,blob.type),{status:206,headers:{
   'Content-Range':'bytes '+start+'-'+end+'/'+n,'Content-Length':end-start+1,
   'Content-Type':blob.type,'Accept-Ranges':'bytes'
  }});
 })());
});
