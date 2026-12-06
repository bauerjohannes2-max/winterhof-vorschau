// Automatisch erzeugt beim Bauen (Baustein 14) – nicht von Hand bearbeiten.
const CACHE = "winterhof-mxc44p8f";
const CORE = [
  "./",
  "./assets/browserAll-BHM2kwfn.js",
  "./assets/btn_close_x-CwPWAgP4.png",
  "./assets/btn_gold-DbFNIu04.png",
  "./assets/btn_green-CUL_R24A.png",
  "./assets/btn_red-qbMr6Bkk.png",
  "./assets/btn_wood-Cd0L6K2d.png",
  "./assets/gen/manifest.json",
  "./assets/gen/manifest.json?v=mxc44p8f",
  "./assets/hud_build_medallion-C7HtznMI.png",
  "./assets/hud_corner_btn-vjp3Mtq3.png",
  "./assets/hud_pill_9slice-DAQTrj5r.png",
  "./assets/icon-180-QXbzIHRw.png",
  "./assets/icon-180.png",
  "./assets/icon-512.png",
  "./assets/index-CZDEac1Y.js",
  "./assets/manifest-BL6cr30l.json",
  "./assets/pixi-BNRsG_zB.js",
  "./assets/splash_art-Cnl23yBT.webp",
  "./assets/splash_art.webp",
  "./assets/ui/btn_close_x.png",
  "./assets/ui/btn_gold.png",
  "./assets/ui/btn_green.png",
  "./assets/ui/btn_red.png",
  "./assets/ui/btn_wood.png",
  "./assets/ui/hud_build_medallion.png",
  "./assets/ui/hud_corner_btn.png",
  "./assets/ui/hud_pill_9slice.png",
  "./assets/ui_panel_9slice-BAOMNcJ_.png",
  "./assets/ui_panel_9slice.png",
  "./assets/webworkerAll-Bd0vVpQm.js",
  "./index.html",
  "./manifest.json"
];
const QUALITY_ASSETS = {
  "1": [
    "./assets/gen/spiel/boden/erde-e-Ei.webp",
    "./assets/gen/spiel/boden/steine-P_rr.webp",
    "./assets/gen/spiel/boden/wiese-0PfjMg.webp",
    "./assets/gen/spiel/boden_deko-gmWkkg.webp.json",
    "./assets/gen/spiel/boden_deko-k6hD3A.webp",
    "./assets/gen/spiel/felder-9ZrBuw.webp",
    "./assets/gen/spiel/felder-Q-O3oQ.webp.json",
    "./assets/gen/spiel/objekte-EsnYfQ-1.webp.json",
    "./assets/gen/spiel/objekte-Ot9kXQ-2.webp.json",
    "./assets/gen/spiel/objekte-aTgJOA-0.webp.json",
    "./assets/gen/spiel/objekte-ciKCoQ-1.webp",
    "./assets/gen/spiel/objekte-iv6ixA-0.webp",
    "./assets/gen/spiel/objekte-ob0K6w-2.webp",
    "./assets/gen/spiel/schatten-Huw5yQ.webp",
    "./assets/gen/spiel/schatten-hFlXlg.webp.json"
  ],
  "2": [
    "./assets/gen/spiel/boden/erde-jzRE@2x.webp",
    "./assets/gen/spiel/boden/steine-u1IwEw@2x.webp",
    "./assets/gen/spiel/boden/wiese-9GT3mw@2x.webp",
    "./assets/gen/spiel/boden_deko-2yzU0g@2x.webp.json",
    "./assets/gen/spiel/boden_deko-5mEffQ@2x.webp",
    "./assets/gen/spiel/felder-LM28TA@2x.webp.json",
    "./assets/gen/spiel/felder-Lv4xSA@2x.webp",
    "./assets/gen/spiel/objekte-0f7rDg-2@2x.webp.json",
    "./assets/gen/spiel/objekte-6OTTIg-0@2x.webp.json",
    "./assets/gen/spiel/objekte-7XRqyA-0@2x.webp",
    "./assets/gen/spiel/objekte-jfFVhg-1@2x.webp",
    "./assets/gen/spiel/objekte-sa05lA-1@2x.webp.json",
    "./assets/gen/spiel/objekte-xOBZig-2@2x.webp",
    "./assets/gen/spiel/schatten-NXjmnA@2x.webp.json",
    "./assets/gen/spiel/schatten-lby7dw@2x.webp"
  ]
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
