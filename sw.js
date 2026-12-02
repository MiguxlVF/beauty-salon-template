/* Mi Salón · service worker: permite instalar la app y abrirla con señal débil.
   Siempre intenta traer la versión más nueva; usa la copia guardada solo si no hay internet.
   Nunca guarda las respuestas de la API (datos del salón). */
const CACHE = 'salon-v22';
const BASE = ['/', '/index.html', '/styles.css', '/theme.css', '/inventario.css', '/landing.css', '/config.js', '/data.js', '/art.js', '/qr.js', '/app.js', '/exportar.js', '/carrusel.js', '/portal.js', '/portal-app.js', '/img/logo.svg', '/videos.js', '/app-movil.js', '/motion.js', '/nube.js', '/inventario.js', '/app-native.js', '/main.js', '/icon.svg', '/manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); } return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('/'))));
});
