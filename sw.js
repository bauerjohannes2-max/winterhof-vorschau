// Automatisch erzeugt beim Bauen (Baustein 14) – nicht von Hand bearbeiten.
const CACHE = "winterhof-mxdymwj4";
const CORE = [
  "./",
  "./assets/fonts/fredoka-600-latin-ext.woff2",
  "./assets/fonts/fredoka-600-latin.woff2",
  "./assets/fonts/fredoka-700-latin-ext.woff2",
  "./assets/fonts/fredoka-700-latin.woff2",
  "./assets/fredoka-600-latin-DM6njrJ3.woff2",
  "./assets/fredoka-600-latin-ext-CYrqKuxd.woff2",
  "./assets/icon-180-QXbzIHRw.png",
  "./assets/icon-180.png",
  "./assets/icon-512.png",
  "./assets/index-Bg96nj2k.js",
  "./assets/manifest-BL6cr30l.json",
  "./assets/splash_art-Cnl23yBT.webp",
  "./assets/splash_art.webp",
  "./assets/three-GfbFMvA0.js",
  "./index.html",
  "./manifest.json"
];
const QUALITY_ASSETS = {
  "1": [],
  "2": []
};

const toAbs = (rel) => new URL(rel, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE.map(toAbs)))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('winterhof-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function warmUrls(urls) {
  const cache = await caches.open(CACHE);
  let count = 0;
  for (const rel of urls) {
    const abs = toAbs(rel);
    if (await cache.match(abs, { ignoreVary: true })) continue;
    try {
      const res = await fetch(abs);
      if (res.ok) {
        await cache.put(abs, res);
        count++;
      }
    } catch {
      // Einzelne Datei offline fehlgeschlagen: stiller Übersprung
    }
  }
  return count;
}

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  let urls = null;
  if (data.type === 'WARM_QUALITY') {
    const q = String(data.quality) === '1' ? '1' : '2';
    urls = QUALITY_ASSETS[q] || [];
  } else if (data.type === 'CACHE_URLS' && Array.isArray(data.urls)) {
    urls = data.urls.filter((u) => typeof u === 'string');
  }
  if (!urls) return;
  const replyPort = event.ports && event.ports[0];
  event.waitUntil(
    warmUrls(urls).then(
      (count) => { if (replyPort) replyPort.postMessage({ ok: true, count }); },
      () => { if (replyPort) replyPort.postMessage({ ok: false, count: 0 }); }
    )
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = (await cache.match(req, { ignoreVary: true })) || (await cache.match(toAbs('./index.html'), { ignoreVary: true }));
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res.ok && res.type === 'basic') await cache.put(req, res.clone());
        return res;
      } catch {
        return new Response('Offline', { status: 503 });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreVary: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') {
        await cache.put(req, res.clone());
      }
      return res;
    } catch {
      const loose = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
      if (loose) return loose;
      return new Response('Offline', { status: 503 });
    }
  })());
});
