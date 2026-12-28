// abre logo a cópia guardada e procura uma versão nova em segundo plano
const C = 'sete-inicial', F = ['./', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const pag = r.mode === 'navigate', k = pag ? './' : r;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(k, {ignoreSearch: true});
    const ant = old && old.clone(); // copiar antes de a página gastar a resposta
    const net = fetch(pag ? './' : r, {cache: 'no-cache'}).then(async n => {
      if (!n.ok || n.redirected) return n;
      const cp = n.clone();
      if (pag && old) {
        const [a, b] = await Promise.all([ant.text(), n.clone().text()]);
        if (a !== b) { await c.put(k, cp); for (const w of await self.clients.matchAll()) w.postMessage('nova'); }
      } else await c.put(k, cp);
      return n;
    });
    if (old) { e.waitUntil(net.catch(() => {})); return old; }
    return net;
  })());
});
