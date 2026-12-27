// Tigomara Safe Static Shell Service Worker
// Caches ONLY public static assets. Never caches private Supabase API responses across users.
const CACHE_NAME = 'tigomara-shell-v1';
const STATIC_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/branding/logo-symbol.svg',
  '/branding/pwa-icon-192.png',
  '/branding/pwa-icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Never cache Supabase API, auth, storage, or APK binaries
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/app') ||
    url.pathname.startsWith('/auth') ||
    url.pathname.startsWith('/downloads/')
  ) {
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && (url.pathname.startsWith('/branding/') || url.pathname === '/manifest.webmanifest')) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => undefined);
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
