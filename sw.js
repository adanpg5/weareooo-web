// Service worker de la web: guarda lo que se visita para poder abrirlo sin conexión y sirve los mapas
// guardados con «Guardar sin conexión». No guarda datos de nadie, solo ficheros de la web y teselas del
// mapa. Ver docs/sin-conexion.md. Al cambiar algo de este fichero, sube VERSION.
const VERSION = 'v2';
const PAGINAS = `ooo-paginas-${VERSION}`;
// Dirección del Worker de precios, para las alertas de precio. La rellena publicar.yml como en script.js.
const PRICES_API = 'https://weareooo-precios.outofoffice-welcome.workers.dev';
const MAPAS = 'ooo-mapas';
const TESELAS = 'https://tiles.openfreemap.org/';
const MAX_PAGINAS = 400;

// Al instalar se guarda la página «Sin conexión» (en los dos idiomas) con sus estilos, fuentes y scripts,
// para tener siempre algo que enseñar si se pierde la conexión
const guardarConFicheros = async (cache, ruta) => {
  const response = await fetch(ruta);
  if (!response.ok) return;
  await cache.put(ruta, response.clone());
  const html = await response.text();
  const base = new URL(ruta, self.location.origin);
  const ficheros = [...html.matchAll(/(?:href|src)="([^"#]+\.(?:css|js|woff2|svg)(?:\?[^"]*)?)"/g)]
    .map((m) => new URL(m[1], base)).filter((url) => url.origin === self.location.origin).map((url) => url.href);
  await Promise.all([...new Set(ficheros)].map((url) => cache.add(url).catch(() => {})));
};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(PAGINAS)
    .then((cache) => Promise.all(['/sin-conexion/', '/en/sin-conexion/'].map((ruta) => guardarConFicheros(cache, ruta).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith('ooo-paginas-') && key !== PAGINAS).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

// Que la caché de páginas no crezca sin fin: se quitan las más antiguas
const recortar = async () => {
  const cache = await caches.open(PAGINAS);
  const keys = await cache.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - MAX_PAGINAS))) await cache.delete(key);
};

const guardar = async (nombre, request, response) => {
  if (!response || !response.ok || response.type === 'opaque') return response;
  const cache = await caches.open(nombre);
  await cache.put(request, response.clone());
  return response;
};

// Páginas: primero la red (para ver siempre lo último) y, sin conexión, la copia guardada
const pagina = async (event) => {
  const { request } = event;
  try {
    const response = await fetch(request);
    // Se guarda con una petición normal (no la de navegación) para poder buscarla después sin conexión
    if (response.ok && !response.redirected) {
      event.waitUntil(guardar(PAGINAS, new Request(request.url), response.clone()).then(recortar).catch(() => {}));
    }
    return response;
  } catch {
    const copia = await caches.match(request, { ignoreSearch: true });
    if (copia) return copia;
    const ruta = new URL(request.url).pathname.startsWith('/en/') ? '/en/sin-conexion/' : '/sin-conexion/';
    const aviso = (await caches.match(ruta)) || (await caches.match('/sin-conexion/'));
    if (!aviso) return Response.error();
    // La página «Sin conexión» se enseña en la dirección pedida: <base> para que sus rutas relativas funcionen
    const html = (await aviso.text()).replace('<head>', `<head><base href="${ruta}">`);
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
};

// Estilos, scripts, fuentes e imágenes propias: la copia si es la misma dirección (styles.css?v=… cambia con
// cada versión) y se pone al día por detrás; si no hay copia, la red, y sin conexión la copia de otra versión
const fichero = async (request) => {
  const copia = await caches.match(request);
  const red = fetch(request).then((response) => guardar(PAGINAS, request, response));
  if (copia) {
    red.catch(() => {});
    return copia;
  }
  try {
    return await red;
  } catch {
    return (await caches.match(request, { ignoreSearch: true })) || Response.error();
  }
};

// Teselas y letras del mapa: no cambian (la dirección lleva la versión), así que primero la copia
const tesela = async (request) => {
  const copia = await caches.match(request);
  if (copia) return copia;
  const response = await fetch(request);
  return guardar(MAPAS, request, response);
};

// Descripción de las teselas (dice la versión actual): primero la red, y sin conexión la guardada
const indice = async (request) => {
  try {
    return await guardar(MAPAS, request, await fetch(request));
  } catch {
    return (await caches.match(request)) || Response.error();
  }
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    if (request.mode === 'navigate') event.respondWith(pagina(event));
    else if (!url.pathname.endsWith('/sw.js')) event.respondWith(fichero(request));
    return;
  }
  if (url.href.startsWith(TESELAS)) {
    event.respondWith(url.pathname.endsWith('.pbf') ? tesela(request) : indice(request));
  }
});

// Alertas de precio (ver docs/alertas.md): el Worker manda un aviso vacío cuando baja un vuelo vigilado.
// Aquí se pregunta qué ha bajado y se enseña la notificación en el idioma de la persona.
const textoAviso = (idioma, bajadas) => {
  const en = idioma === 'en';
  if (!bajadas.length) {
    return { titulo: en ? 'A flight you are watching is cheaper' : 'Ha bajado un vuelo que vigilas', cuerpo: en ? 'Open your price alerts to see it.' : 'Abre tus alertas de precio para verlo.' };
  }
  const b = bajadas[bajadas.length - 1];
  const otros = bajadas.length > 1 ? (en ? ` And ${bajadas.length - 1} more.` : ` Y ${bajadas.length - 1} más.`) : '';
  return {
    titulo: en ? `Cheaper: ${b.nombre}` : `Ha bajado: ${b.nombre}`,
    cuerpo: (en ? `From €${b.ahora} (was €${b.antes}).` : `Desde ${b.ahora} € (antes ${b.antes} €).`) + otros
  };
};

self.addEventListener('push', (event) => {
  event.waitUntil((async () => {
    let idioma = 'es';
    let bajadas = [];
    try {
      const suscripcion = await self.registration.pushManager.getSubscription();
      if (PRICES_API && suscripcion) {
        const response = await fetch(`${PRICES_API}/alertas/novedades?endpoint=${encodeURIComponent(suscripcion.endpoint)}`);
        if (response.ok) ({ idioma, bajadas } = await response.json());
      }
    } catch {}
    const { titulo, cuerpo } = textoAviso(idioma, bajadas || []);
    await self.registration.showNotification(titulo, {
      body: cuerpo,
      icon: '/icono-180.png',
      tag: 'alertas-precio',
      data: { url: idioma === 'en' ? '/en/alertas/' : '/alertas/' }
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/alertas/', self.location.origin).href;
  event.waitUntil((async () => {
    const ventanas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const abierta = ventanas.find((ventana) => ventana.url === url);
    if (abierta) return abierta.focus();
    return self.clients.openWindow(url);
  })());
});
