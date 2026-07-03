const CACHE = 'bmh-shell-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  self.clients.claim();
});

// Network-first: always try live data, fall back to cache only if offline.
// This is intentionally simple — good enough for "Add to Home Screen" to
// work, without pretending the app functions fully offline (it can't,
// since task data lives in Supabase).
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, clone));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
