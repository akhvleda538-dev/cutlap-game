/**
 * Keeps the game on the phone, so the second time it opens without waiting for the network.
 * GitHub Pages lets browsers keep files for ten minutes only; after that every one of them is asked for again.
 *  - the page itself: always the newest one when there is a connection, the kept one when there isn't
 *  - _next/static: file names change with their content, so a kept copy is always right
 *  - models, photos, stickers, sounds: the kept copy at once, and a check in the background for next time
 * BUILD and FIRST are filled in by scripts/after-export.mjs.
 */
const BUILD = '94a0ad4c0b', FIRST = ["./","/cutlap-game/_next/static/css/134ec076849a42ef.css","/cutlap-game/_next/static/chunks/webpack-4e374e082908b971.js","/cutlap-game/_next/static/chunks/57ff86ce-cc8442c521c55626.js","/cutlap-game/_next/static/chunks/569-091b03b38124b159.js","/cutlap-game/_next/static/chunks/main-app-00e8cc6ba6f50496.js","/cutlap-game/_next/static/chunks/app/page-c603c52e8264a9d1.js","/cutlap-game/_next/static/chunks/polyfills-42372ed130431b0a.js","/cutlap-game/_next/static/chunks/6b5f536a.9ac359373576c1d8.js","/cutlap-game/_next/static/chunks/3a147fbf.fa31bed62f1030f3.js","/cutlap-game/_next/static/chunks/16372c2c.800de71c62f1a3f1.js","/cutlap-game/_next/static/chunks/592.be913d46dff7d07c.js","/cutlap-game/_next/static/chunks/280.4b683299a47cf249.js","/cutlap-game/_next/static/chunks/477.fabd52c3c946604d.js","/cutlap-game/_next/static/chunks/858.36c1e72ac40644a3.js","./pbr/empty_workshop.jpg","./models/bay.glb","./models/bay-shell.webp","./models/bay-props.webp","./models/stand.glb","./models/stand-props.webp","./models/polisher.glb","./models/draco/draco_wasm_wrapper.js","./models/draco/draco_decoder.wasm","./pbr/white_plaster_02_diff.webp","./pbr/white_plaster_02_nor_gl.webp","./pbr/white_plaster_02_rough.webp","./pbr/concrete_floor_worn_001_diff.webp","./pbr/concrete_floor_worn_001_nor_gl.webp","./pbr/concrete_floor_worn_001_rough.webp","./pbr/plywood_diff.webp","./pbr/plywood_nor_gl.webp","./pbr/plywood_rough.webp"];
const CODE = `cutlap-code-${BUILD}`, FILES = 'cutlap-files';

self.addEventListener('install', (e) => {
  self.skipWaiting();
  // what the workshop just used, straight from the browser's own cache
  e.waitUntil((async () => {
    const code = await caches.open(CODE), files = await caches.open(FILES);
    await Promise.all(FIRST.map((u) => (u.includes('_next/') ? code : files).add(u).catch(() => {})));
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('cutlap-code-') && k !== CODE) await caches.delete(k);
    await self.clients.claim();
  })());
});

const keep = async (cache, req, res) => { if (res.ok && res.status === 200 && res.type === 'basic') await cache.put(req, res.clone()); return res; };

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope) || req.headers.has('range')) return;
  if (req.mode === 'navigate') {
    // one kept page whatever the ?g= or Google's answer in the address says: never store those
    const bare = self.registration.scope;
    e.respondWith((async () => {
      const cache = await caches.open(CODE);
      try { const res = await fetch(req); if (res.ok && url.href.split(/[?#]/)[0] === bare) await cache.put(bare, res.clone()); return res; } catch (err) { const hit = await cache.match(bare); if (hit) return hit; throw err; }
    })());
    return;
  }
  if (url.pathname.includes('/_next/static/')) {
    e.respondWith((async () => { const cache = await caches.open(CODE); return (await cache.match(req)) || keep(cache, req, await fetch(req)); })());
    return;
  }
  if (/\.(webp|jpg|png|glb|wasm|js|mp3)$/.test(url.pathname) && !url.pathname.endsWith('/sw.js')) {
    e.respondWith((async () => {
      const cache = await caches.open(FILES), hit = await cache.match(req), fresh = fetch(req).then((r) => keep(cache, req, r));
      if (!hit) return fresh;
      e.waitUntil(fresh.catch(() => {}));
      return hit;
    })());
  }
});
