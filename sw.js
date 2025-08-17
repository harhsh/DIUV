
self.addEventListener('install', e=>{
  e.waitUntil(caches.open('harsha-v1').then(cache=>cache.addAll([
    '/', '/index.html', '/style.css', '/app.js',
    '/manifest.webmanifest',
    '/assets/logo.svg','/assets/banner1.svg','/assets/banner2.svg',
    '/icons/icon-192.png','/icons/icon-512.png','/icons/maskable-512.png',
    '/data/services.json','/data/schemes.json','/data/jobs.json','/data/admit.json','/data/results.json','/data/study.json','/data/posters.json'
  ])));
});
self.addEventListener('fetch', e=>{
  e.respondWith(
    caches.match(e.request).then(resp=> resp || fetch(e.request).then(r=>{
      const copy = r.clone();
      caches.open('harsha-v1').then(c=>c.put(e.request, copy));
      return r;
    }).catch(()=>resp))
  );
});
