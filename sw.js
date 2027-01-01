/* =====================================================================
   sw.js · Service worker del Aula Digital (CCH-Docs)
   ---------------------------------------------------------------------
   GitHub Pages solo deja guardar los archivos 10 minutos; después el
   navegador vuelve a preguntar por cada uno. Este service worker guarda
   en el teléfono o la computadora las librerías, estilos, código y
   fuentes, y los entrega al instante en la siguiente visita.

   · Páginas .html: primero la red (así siempre ves lo último que subiste);
     si no hay internet, se muestra la copia guardada.
   · El código propio de js/ (el menú, los laboratorios): también primero
     la red, para que una página nueva aparezca en el menú desde la primera
     visita; sin internet se usa la copia guardada.
   · Todo lo demás del sitio (libs/, css, fuentes, imágenes): se
     entrega lo guardado al instante y se actualiza en segundo plano.
     Un cambio subido se ve a más tardar en la segunda visita.
   · No toca nada de otros sitios (Apps Script, Google, etc.) ni los PDF.
   · Para borrar todo lo guardado en todos los equipos: cambia VERSION.
   Autor: Pedro Nequiz · 2026
   ===================================================================== */
const VERSION = 'aula-20270101';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

function guardar(req, res) {
  if (res && res.ok && res.type === 'basic') {
    const copia = res.clone();
    caches.open(VERSION).then(c => c.put(req, copia)).catch(() => {});
  }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (/\.pdf$/i.test(url.pathname)) return;
  if (req.cache === 'no-store') return;

  const esPagina = req.mode === 'navigate' || /\.html?$/i.test(url.pathname) || url.pathname.endsWith('/');
  const esCodigo = /\/js\/[^/]+\.js$/i.test(url.pathname) || /\/js\/3d\/[^/]+\.js$/i.test(url.pathname);
  if (esPagina || esCodigo) {
    e.respondWith(fetch(req).then(r => guardar(req, r)).catch(async () => (await caches.match(req)) || Response.error()));
    return;
  }
  e.respondWith((async () => {
    const c = await caches.match(req);
    const red = fetch(req).then(r => guardar(req, r));
    if (c) { e.waitUntil(red.catch(() => {})); return c; }
    return red;
  })());
});
