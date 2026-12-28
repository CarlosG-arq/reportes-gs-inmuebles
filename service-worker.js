// Service worker de la app combinada (Correctivo, Preventivo y Handyman).
// Objetivo único: que el "cascarón" de las 3 apps (HTML/CSS/JS, el menú de
// inicio, el ícono) quede guardado en el teléfono o computadora para que
// abra rápido y funcione aunque no haya buena señal. Los datos de cada
// reporte (fotos, respuestas) NO se guardan aquí — eso ya lo hace cada
// formulario con IndexedDB, por su cuenta.

const CACHE_NAME = 'gs-inmuebles-shell-v1';
const ARCHIVOS_DEL_CASCARON = [
  './',
  './index.html',
  './correctivo.html',
  './preventivo.html',
  './handyman.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (evt) => {
  evt.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ARCHIVOS_DEL_CASCARON))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (evt) => {
  evt.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(
        nombres
          .filter((n) => n !== CACHE_NAME)
          .map((n) => caches.delete(n))
      )
    )
  );
  self.clients.claim();
});

// Estrategia: intenta traer la versión más reciente de internet;
// si no hay conexión, usa la copia guardada. Así, cuando se actualice
// cualquiera de los 3 formularios, la persona lo recibe en cuanto tenga
// señal, pero puede seguir usando la app aunque esté sin conexión.
self.addEventListener('fetch', (evt) => {
  if (evt.request.method !== 'GET') return;

  evt.respondWith(
    fetch(evt.request)
      .then((respuestaRed) => {
        const copia = respuestaRed.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(evt.request, copia));
        return respuestaRed;
      })
      .catch(() => caches.match(evt.request))
  );
});
