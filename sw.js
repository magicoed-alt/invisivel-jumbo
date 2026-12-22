// trocar o número a cada versão nova do app
const V = 'invisivel-jumbo-1.3';
const FILES = ['./', './index.html', './manifest.webmanifest', './caixa-bigbox.jpg', './caixa-rider.jpg', './caixa-elite.jpg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('invisivel-jumbo') === 0 && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// página: internet primeiro (pega a versão nova), com limite de 2,5 s; sem internet usa a guardada
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const saved = () => caches.open(V).then(c => c.match(e.request, { ignoreSearch: true }));
  if (e.request.mode === 'navigate') {
    const net = fetch(e.request).then(r => {
      if (r && r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put('./', cp)); }
      return r;
    });
    const wait = new Promise((ok, no) => setTimeout(no, 2500));
    e.respondWith(Promise.race([net, wait]).catch(() => saved().then(h => h || caches.match('./index.html')).then(h => h || net)));
    return;
  }
  e.respondWith(saved().then(h => h || fetch(e.request)));
});
