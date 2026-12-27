const SHELL_CACHE = 'kisansathi-shell-v1';
const SHARED_CACHE = 'kisansathi-shared-v1';

const PRECACHE_URLS = [
  '/',
  '/manifest.webmanifest',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== SHARED_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Intercept Web Share Target POST from Chrome or any Android app
  if (event.request.method === 'POST' && url.pathname === '/share-target') {
    event.respondWith(
      (async () => {
        try {
          const formData = await event.request.formData();
          const file = formData.get('image');
          const title = formData.get('title') || '';
          const text = formData.get('text') || '';
          const sharedUrl = formData.get('url') || '';

          const cache = await caches.open(SHARED_CACHE);
          if (file && file instanceof File && file.size > 0) {
            await cache.put(
              '/shared-image',
              new Response(file, {
                headers: {
                  'Content-Type': file.type || 'image/jpeg',
                  'X-Shared-Name': encodeURIComponent(file.name || 'shared-photo.jpg'),
                },
              })
            );
          }

          await cache.put(
            '/shared-meta',
            new Response(
              JSON.stringify({
                title: String(title),
                text: String(text),
                url: String(sharedUrl),
                timestamp: Date.now(),
              }),
              { headers: { 'Content-Type': 'application/json' } }
            )
          );
        } catch {
          // Proceed to app even if share payload could not be parsed
        }
        return Response.redirect('/?shared=1', 303);
      })()
    );
    return;
  }

  // Never cache API calls or non-GET requests
  if (event.request.method !== 'GET' || url.pathname.startsWith('/api/')) {
    return;
  }

  // Network-first for HTML navigations
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/'))
    );
    return;
  }

  // Cache-first for static same-origin assets
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then(
        (cached) =>
          cached ||
          fetch(event.request)
            .then((response) => {
              if (response.ok && /\.(png|svg|jpg|jpeg|webp|webmanifest|woff2)$/i.test(url.pathname)) {
                const copy = response.clone();
                caches.open(SHELL_CACHE).then((cache) => cache.put(event.request, copy));
              }
              return response;
            })
            .catch(() => cached)
      )
    );
  }
});
