// Raise VERSION whenever any file changes, so installed apps pick it up.
const VERSION = 'aane-v2';
const FILES = ['./', 'index.html', 'style.css', 'letters.js', 'strokes.js', 'app.js', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png'];
const FONT = 'https://fonts.googleapis.com/css2?family=Baloo+Tamma+2:wght@500;600;700;800&display=swap';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
    try { // keep the lettering for offline use; the app still works without it
      const css = await fetch(FONT, { mode: 'cors', signal: AbortSignal.timeout(8000) }), text = await css.clone().text();
      await c.put(FONT, css);
      await Promise.all([...text.matchAll(/url\((https:[^)]+)\)/g)].map(m => c.add(m[1])));
    } catch {}
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('aane-') && k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !/^http/.test(e.request.url)) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), hit = await c.match(e.request, { ignoreVary: true });
    if (hit) return hit;
    try { return await fetch(e.request); }
    catch (err) { if (e.request.mode === 'navigate') return c.match('index.html'); throw err; }
  })());
});
