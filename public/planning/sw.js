// Garde la dernière version du planning pour l'afficher sans réseau.
// En ligne, la version du site passe toujours en premier.
const CACHE = 'planning-1';
const PAGE = '/planning/';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fetch(PAGE, { cache: 'no-cache' });
    if (!page.ok) throw new Error('Planning indisponible');
    const html = await page.clone().text();
    await cache.put(PAGE, page);
    const fichiers = new Set([...html.matchAll(/(?:href|src)="(\/_astro\/[^"]+\.(?:css|js))"/g)].map((m) => m[1]));
    await Promise.allSettled([...fichiers].map((f) => cache.add(f)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const cle = e.request.mode === 'navigate' ? PAGE : e.request;

  const reseau = fetch(e.request).then(async (r) => {
    if (r.ok) await (await caches.open(CACHE)).put(cle, r.clone());
    return r;
  });
  e.waitUntil(reseau.catch(() => {}));

  e.respondWith((async () => {
    // Réseau faible en montagne : après 4 secondes, on affiche la copie enregistrée.
    const attente = new Promise((ok) => setTimeout(ok, 4000));
    const reponse = await Promise.race([reseau.catch(() => undefined), attente]);
    return reponse ?? (await caches.match(cle)) ?? reseau;
  })());
});
