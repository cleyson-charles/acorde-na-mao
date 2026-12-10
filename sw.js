const CACHE='acorde-na-mao-v60';
const SUPABASE_CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
const CORE=['./','./index.html','./manifest.webmanifest','./assets/cleyson-charles-logo.webp','./assets/acorde-na-mao-icon.jpg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(async cache=>{await cache.addAll(CORE);try{await cache.add(SUPABASE_CDN);}catch(error){console.warn('Biblioteca de autenticação não pôde ser armazenada offline:',error);}}).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin===self.location.origin&&(event.request.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/chords.json'))){
    event.respondWith(fetch(event.request).then(response=>{
      if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
      return response;
    }).catch(()=>caches.match(event.request).then(cached=>cached||caches.match('./index.html'))));
    return;
  }
  // Mantém a biblioteca Supabase em cache: sem ela, o HTML abre mas o app não inicializa offline.
  if(event.request.url.startsWith(SUPABASE_CDN)){
    event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}return response;})));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
});