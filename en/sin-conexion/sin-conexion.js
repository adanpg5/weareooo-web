// Página «Sin conexión» (sin-conexion/): guarda guías y herramientas en la caché del service worker (sw.js),
// enseña lo guardado y lo borra. Los mapas se guardan desde cada mapa (mapa/mapa.js). Ver docs/sin-conexion.md.
(() => {
  // Ha de ser la misma caché que usa sw.js (PAGINAS)
  const CACHE = 'ooo-paginas-v1';
  const CLAVE_MAPAS = 'mapa-sin-conexion';
  const T = {
    sinRed: 'You\'re offline right now. You can open everything you\'ve saved, listed below.',
    noSoportado: 'Your browser doesn\'t allow saving the site for offline use.',
    guardando: 'Saving',
    de: 'of',
    listoGuias: 'Done: the guides and tools are now on this device.',
    fallo: 'Not everything could be saved. Try again with a good connection.',
    necesitaRed: 'You need a connection to save.',
    mapa: 'Map of',
    guias: 'guides',
    unaGuia: '1 guide',
    paginas: 'more pages',
    unaPagina: '1 more page',
    nada: 'You haven\'t saved anything yet.',
    ocupa: 'It takes up about',
    mb: 'MB on this device.',
    borrado: 'Deleted. Save what you need again before you go.'
  };
  const $ = (id) => document.getElementById(id);
  const estado = $('offline-estado');
  const lista = $('offline-lista');
  const espacio = $('offline-espacio');
  const ingles = location.pathname.startsWith('/en/');
  const prefijo = ingles ? '/en' : '';
  const soportado = 'serviceWorker' in navigator && 'caches' in window;

  if (soportado) navigator.serviceWorker.register('/sw.js').catch(() => {});
  if (!soportado) {
    estado.textContent = T.noSoportado;
    estado.hidden = false;
    document.querySelectorAll('.offline-boton').forEach((b) => { b.disabled = true; });
    return;
  }
  const avisoRed = () => {
    estado.hidden = navigator.onLine;
    if (!navigator.onLine) estado.textContent = T.sinRed;
  };
  avisoRed();
  window.addEventListener('online', avisoRed);
  window.addEventListener('offline', avisoRed);

  // Guarda una página y sus estilos, scripts y fuentes
  const guardarPagina = async (cache, ruta) => {
    const response = await fetch(ruta);
    if (!response.ok) throw new Error(ruta);
    await cache.put(ruta, response.clone());
    const html = await response.text();
    const base = new URL(ruta, location.origin);
    const ficheros = [...html.matchAll(/(?:href|src)="([^"#]+\.(?:css|js|woff2|svg)(?:\?[^"]*)?)"/g)]
      .map((m) => new URL(m[1], base)).filter((url) => url.origin === location.origin).map((url) => url.href);
    for (const url of new Set(ficheros)) {
      if (!(await cache.match(url))) await cache.add(url).catch(() => {});
    }
  };

  const leerMapas = () => {
    try { return JSON.parse(localStorage.getItem(CLAVE_MAPAS))?.zonas || {}; } catch { return {}; }
  };

  const pintar = async () => {
    const cache = await caches.open(CACHE);
    const rutas = (await cache.keys()).map((r) => new URL(r.url).pathname)
      .filter((p) => p.endsWith('/') && p.startsWith(`${prefijo}/`) && (ingles || !p.startsWith('/en/')));
    const guias = rutas.filter((p) => p.startsWith(`${prefijo}/guias/`) && p !== `${prefijo}/guias/`).length;
    const mapas = Object.entries(leerMapas());
    const otras = rutas.length - guias;
    const items = mapas.map(([zona, nombre]) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `${prefijo}/mapa/${zona}/`;
      a.textContent = `${T.mapa} ${nombre}`;
      li.append(a);
      return li;
    });
    if (guias) items.push(Object.assign(document.createElement('li'), { textContent: guias === 1 ? T.unaGuia : `${guias} ${T.guias}` }));
    if (otras > 0) items.push(Object.assign(document.createElement('li'), { textContent: otras === 1 ? T.unaPagina : `${otras} ${T.paginas}` }));
    if (!items.length) items.push(Object.assign(document.createElement('li'), { textContent: T.nada }));
    lista.replaceChildren(...items);
    if (navigator.storage?.estimate) {
      const { usage } = await navigator.storage.estimate();
      espacio.textContent = usage ? `${T.ocupa} ${Math.max(1, Math.round(usage / 1048576))} ${T.mb}` : '';
    }
  };

  $('offline-guardar-guias').addEventListener('click', async (e) => {
    const boton = e.currentTarget;
    const progreso = $('offline-progreso-guias');
    if (!navigator.onLine) { progreso.textContent = T.necesitaRed; return; }
    boton.disabled = true;
    try {
      const xml = await (await fetch('/sitemap.xml', { cache: 'no-store' })).text();
      const quiero = ['/guias/', '/antes-de-ir/', '/donde-ir/', '/fiestas/', '/maleta/', '/mi-viaje/', '/sin-conexion/'];
      const rutas = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
        .filter((p) => (ingles ? p.startsWith('/en/') : !p.startsWith('/en/')) && quiero.some((q) => p.startsWith(`${prefijo}${q}`))))];
      const cache = await caches.open(CACHE);
      let hechas = 0;
      let fallos = 0;
      for (const ruta of rutas) {
        progreso.textContent = `${T.guardando} ${hechas + 1} ${T.de} ${rutas.length}…`;
        try { await guardarPagina(cache, ruta); } catch { fallos++; }
        hechas++;
      }
      progreso.textContent = fallos ? T.fallo : T.listoGuias;
    } catch {
      progreso.textContent = T.fallo;
    }
    boton.disabled = false;
    pintar();
  });

  $('offline-borrar').addEventListener('click', async () => {
    const claves = await caches.keys();
    await Promise.all(claves.filter((k) => k.startsWith('ooo-')).map((k) => caches.delete(k)));
    try { localStorage.removeItem(CLAVE_MAPAS); } catch { /* sin almacenamiento */ }
    // La propia página se vuelve a guardar, para que siga abriéndose sin conexión
    if (navigator.onLine) await guardarPagina(await caches.open(CACHE), location.pathname).catch(() => {});
    estado.textContent = T.borrado;
    estado.hidden = false;
    pintar();
  });

  pintar();
})();
