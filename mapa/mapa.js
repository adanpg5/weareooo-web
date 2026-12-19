// Mapa interactivo de una isla: sitios con ficha, filtros, guardados, notas de la gente y
// propuestas de sitios nuevos (que Adan revisa antes de publicarse). Ver docs/mapa.md.
// Los sitios están en <isla>/sitios.js (window.MAPAS); el mapa base es OpenFreeMap con MapLibre.

// Dirección del Worker (votos y propuestas). La rellena publicar.yml con la variable PRICES_API;
// vacía, el mapa funciona igual pero sin notas ni propuestas.
const MAPA_API = 'https://weareooo-precios.outofoffice-welcome.workers.dev';

// Plan de pago. 'libre': todo a la vista. 'borroso': solo se ven los sitios con gratis: true; el resto
// sale difuminado, con el aviso de compra y el campo para el código. Las tres constantes las rellena
// publicar.yml con las variables MAPA_PLAN, MAPA_COMPRA_URL (página de pago, p. ej. un enlace de pago de
// Stripe) y MAPA_PRECIO (texto, p. ej. «9 €»). Ver «Plan de pago» en docs/mapa.md.
const MAPA_PLAN = 'libre';
const MAPA_COMPRA = '';
const MAPA_PRECIO = '';

// Estilo del mapa base (papel, mar cobalto, autopistas amarillas). Lo usan los mapas y «Mi viaje» (mi-viaje/viaje.js).
// Sin conexión, el mapa usa directamente las teselas guardadas con «Guardar sin conexión» (su dirección
// y su zoom máximo quedan en localStorage) y amplía las del último nivel guardado. Ver docs/sin-conexion.md
const mapaFuenteSinConexion = () => {
  if (navigator.onLine) return null;
  try {
    const guardado = JSON.parse(localStorage.getItem('mapa-sin-conexion'));
    // Cada zona guarda hasta su propio zoom (zooms); «Mi viaje», que mezcla zonas, usa el más bajo (zoom)
    const zona = document.querySelector('[data-mapa]')?.dataset.mapa;
    return guardado?.teselas ? { type: 'vector', tiles: [guardado.teselas], minzoom: 0, maxzoom: guardado.zooms?.[zona] || guardado.zoom || 12 } : null;
  } catch { return null; }
};

// El service worker (sw.js) guarda lo visitado para poder abrirlo sin conexión
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

function mapaEstilo() {
  const tinta = '#140c1c', papel = '#fff6e3', mar = '#1438c8', amarillo = '#ffc400';
  const fuente = ['Noto Sans Regular'];
  const negrita = ['Noto Sans Bold'];
  return {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: { omt: mapaFuenteSinConexion() || { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
    layers: [
      { id: 'fondo', type: 'background', paint: { 'background-color': papel } },
      { id: 'bosque', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['wood', 'forest']]], paint: { 'fill-color': '#d8e8b0', 'fill-opacity': 0.8 } },
      { id: 'hierba', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['grass', 'farmland', 'scrub']]], paint: { 'fill-color': '#ecefc6', 'fill-opacity': 0.7 } },
      { id: 'roca', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['rock', 'bare_rock', 'scree']]], paint: { 'fill-color': '#f0dcc0', 'fill-opacity': 0.8 } },
      { id: 'arena', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'sand'], paint: { 'fill-color': '#ffe08a' } },
      { id: 'pueblos', type: 'fill', source: 'omt', 'source-layer': 'landuse', filter: ['in', ['get', 'class'], ['literal', ['residential', 'suburb', 'neighbourhood', 'commercial', 'industrial', 'retail']]], paint: { 'fill-color': '#f6e2c4', 'fill-opacity': 0.9 } },
      { id: 'parques', type: 'line', source: 'omt', 'source-layer': 'park', paint: { 'line-color': '#2f6b3f', 'line-width': 1.4, 'line-dasharray': [3, 2], 'line-opacity': 0.55 } },
      { id: 'agua', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': mar } },
      { id: 'senderos', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 12, filter: ['in', ['get', 'class'], ['literal', ['path', 'track']]], paint: { 'line-color': '#9a6a3a', 'line-width': 1, 'line-dasharray': [2, 2] } },
      { id: 'calles', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 11, filter: ['in', ['get', 'class'], ['literal', ['minor', 'service', 'tertiary']]], paint: { 'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.6, 16, 6] } },
      { id: 'carreteras-borde', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary']]], layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': tinta, 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.2, 16, 12] } },
      { id: 'carreteras', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary']]], layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': ['match', ['get', 'class'], ['motorway', 'trunk'], amarillo, '#ffffff'], 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 0.6, 16, 9] } },
      { id: 'nombres-calles', type: 'symbol', source: 'omt', 'source-layer': 'transportation_name', minzoom: 14, layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': fuente, 'text-size': 11 }, paint: { 'text-color': tinta, 'text-halo-color': papel, 'text-halo-width': 1.5 } },
      { id: 'picos', type: 'symbol', source: 'omt', 'source-layer': 'mountain_peak', minzoom: 10, filter: ['has', 'name'], layout: { 'text-field': ['concat', '▲ ', ['get', 'name']], 'text-font': fuente, 'text-size': 11, 'text-anchor': 'top', 'text-offset': [0, 0.4] }, paint: { 'text-color': '#7a3b1d', 'text-halo-color': papel, 'text-halo-width': 1.5 } },
      { id: 'pueblos-nombre', type: 'symbol', source: 'omt', 'source-layer': 'place', minzoom: 10.5, filter: ['in', ['get', 'class'], ['literal', ['village', 'hamlet', 'suburb']]], layout: { 'text-field': ['get', 'name'], 'text-font': fuente, 'text-size': 12 }, paint: { 'text-color': tinta, 'text-halo-color': papel, 'text-halo-width': 1.6 } },
      { id: 'ciudades-nombre', type: 'symbol', source: 'omt', 'source-layer': 'place', filter: ['in', ['get', 'class'], ['literal', ['city', 'town']]], layout: { 'text-field': ['get', 'name'], 'text-font': negrita, 'text-size': ['interpolate', ['linear'], ['zoom'], 8, 11, 14, 17], 'text-transform': 'uppercase', 'text-letter-spacing': 0.04 }, paint: { 'text-color': tinta, 'text-halo-color': papel, 'text-halo-width': 2 } }
    ]
  };
}

(() => {
  const raiz = document.querySelector('[data-mapa]');
  if (!raiz) return;
  const isla = raiz.dataset.mapa;
  const datos = window.MAPAS?.[isla];
  if (!datos) return;

  // Textos que ve la gente (el inglés sale de i18n/en/mapa/mapa.js.json)
  const T = {
    sinNotas: 'Sin notas aún',
    unaNota: '1 nota',
    notas: 'notas',
    unSitio: '1 sitio',
    sitios: 'sitios',
    sinGuardados: 'Aún no has guardado ningún sitio. Abre uno y pulsa «Guardar».',
    sinSitios: 'No hay sitios de este tipo.',
    guardado: 'Guardado',
    tuNota: 'Tu nota',
    deCinco: 'de 5',
    graciasNota: 'Gracias. Puedes cambiar tu nota cuando quieras.',
    pulsaEstrella: 'Pulsa una estrella para puntuar.',
    cerrar: 'Cerrar',
    candadoTitulo: 'Este sitio es solo para el mapa completo',
    candadoTexto: 'Con el mapa completo ves todos los sitios de todos los mapas, sus fichas y las notas de la gente.',
    comprar: 'Comprar el mapa completo',
    pagoUnico: 'pago único, para todos los mapas',
    avisame: 'Avísame cuando se pueda comprar',
    asuntoCompra: 'Quiero el mapa completo',
    yaTengo: '¿Ya lo tienes? Escribe tu código',
    usarCodigo: 'Desbloquear',
    codigoMal: 'Ese código no vale. Revisa que esté bien escrito o escríbenos a hola@outofoffice.fly.',
    codigoSinRed: 'No hemos podido comprobar el código. Prueba otra vez en un rato.',
    comprobando: 'Comprobando…',
    mapaGratis: 'Mapa gratis: ves',
    verCompleto: 'Ver el mapa completo',
    comunidad: 'Propuesto por la comunidad',
    ojo: 'Ojo:',
    comoLlegar: 'Cómo llegar',
    botonGuardado: '♥ Guardado',
    botonGuardar: '♡ Guardar',
    compartir: 'Compartir',
    revisadoComunidad: 'Revisado por weare.ooo.',
    comprobadoEn: 'Comprobado en',
    algoCambiado: 'Si algo ha cambiado,',
    avisanos: 'avísanos',
    asuntoCorreo: 'Mapa:',
    enlaceCopiado: 'Enlace copiado',
    copiaEnlace: 'Copia el enlace',
    guardandoNota: 'Guardando tu nota…',
    errorNota: 'No se ha podido guardar tu nota. Prueba otra vez en un rato.',
    marcado: 'Sitio marcado. Puedes arrastrar el punto para afinar.',
    tocaMapa: 'Toca el mapa donde está el sitio.',
    faltaMarcar: 'Falta marcar dónde está: toca el mapa.',
    noAbiertas: 'Las propuestas aún no están abiertas. Escríbenos a hola@outofoffice.fly.',
    enviando: 'Enviando…',
    graciasPropuesta: '¡Gracias! Lo revisamos y, si encaja, saldrá en el mapa en unos días.',
    muchasPropuestas: 'Has enviado varias propuestas seguidas. Prueba mañana.',
    errorPropuesta: 'No se ha podido enviar. Prueba otra vez en un rato.',
    atribucion: 'Datos ©',
    osm: 'colaboradores de OpenStreetMap',
    distinciones: 'Distinciones',
    miViaje: 'Mi viaje:',
    unSitioGuardado: '1 sitio guardado',
    sitiosGuardados: 'sitios guardados',
    verPorDias: 'míralos ordenados por días',
    guardaParaViaje: 'guarda sitios con ♡ Guardar y te los ordenamos por días',
    guardarOffline: 'Guardar sin conexión',
    guardadoOffline: 'Guardado para usar sin conexión',
    actualizarOffline: 'Volver a guardar',
    guardandoOffline: 'Guardando el mapa',
    de: 'de',
    necesitaRed: 'Para guardar el mapa hace falta conexión.',
    falloOffline: 'No se ha podido guardar todo el mapa. Prueba otra vez con buena conexión.',
    listoOffline: 'Listo: el mapa y sus sitios ya se abren sin conexión.',
    sinRedMapa: 'Sin conexión: ves el mapa guardado.',
    sinSoporte: 'Tu navegador no permite guardar el mapa.',
    capas: 'Capas',
    capasTitulo: 'Qué más enseñar en el mapa',
    capaAparcamiento: 'Aparcamientos',
    capaGuagua: 'Paradas de guagua',
    capaBus: 'Paradas de bus',
    capaGasolinera: 'Gasolineras',
    capaMirador: 'Miradores',
    capasAcerca: 'Acerca el mapa para verlas.',
    capasFuente: 'Datos de OpenStreetMap: puede faltar alguno.',
    unAparcamiento: 'Aparcamiento',
    unaParada: 'Parada',
    unaGasolinera: 'Gasolinera',
    unMirador: 'Mirador',
    ahora: 'Ahora mismo',
    avisoAmarillo: 'Aviso amarillo',
    avisoNaranja: 'Aviso naranja',
    avisoRojo: 'Aviso rojo',
    hasta: 'hasta el',
    sinAvisos: 'Sin avisos de AEMET en la zona.',
    fuenteAemet: 'Fuente: AEMET',
    avisosZona: 'Avisos de AEMET en vigor'
  };

  const CATEGORIAS = {
    ver: { nombre: 'Qué ver', una: 'Qué ver' },
    naturaleza: { nombre: 'Naturaleza', una: 'Naturaleza' },
    playa: { nombre: 'Playas y charcos', una: 'Playa o charco' },
    comer: { nombre: 'Comer', una: 'Comer' }
  };
  const ICONOS = {
    ver: '<path d="M4 20h16M6 20V10l6-5 6 5v10M10 20v-5h4v5"/>',
    naturaleza: '<path d="M12 3 5 14h4l-3 5h12l-3-5h4zM12 19v3"/>',
    playa: '<path d="M3 18c2 0 2-1.5 4.5-1.5S9.5 18 12 18s2-1.5 4.5-1.5S18.5 18 21 18M12 14V4M12 4c-4 0-7 2.5-7.5 5.5h15C19 6.5 16 4 12 4z"/>',
    comer: '<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8a2 2 0 0 1-2 2M9 3v6M17 21V3c-2 1.5-3 4-3 7v3h3"/>',
    nuevo: '<path d="M12 5v14M5 12h14"/>'
  };
  const icono = (cat) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[cat] || ICONOS.ver}</svg>`;

  const $ = (sel, el = raiz) => el.querySelector(sel);
  const lista = $('[data-mapa-lista]');
  const ficha = $('[data-mapa-ficha]');
  const cuenta = $('[data-mapa-cuenta]');
  const lienzo = $('[data-mapa-lienzo]');
  const filtros = [...raiz.querySelectorAll('[data-filtro]')];
  // Una isla sin sitios de un tipo (por ejemplo, sin restaurantes) no enseña ese filtro
  for (const b of filtros) if (CATEGORIAS[b.dataset.filtro] && !datos.sitios.some((s) => s.cat === b.dataset.filtro)) b.hidden = true;
  const aviso = $('[data-mapa-aviso]');

  // Guardados y votos propios, en este navegador
  const leer = (clave, vacio) => { try { return JSON.parse(localStorage.getItem(clave)) ?? vacio; } catch { return vacio; } };
  const escribir = (clave, valor) => { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* modo privado */ } };
  const claveGuardados = `mapa-guardados-${isla}`;
  const claveVotos = `mapa-votos-${isla}`;
  let guardados = new Set(leer(claveGuardados, []));
  let misVotos = leer(claveVotos, {});
  // Enlace a «Mi viaje» (mi-viaje/, ver docs/mi-viaje.md) con lo guardado en todos los mapas
  const barraViaje = document.createElement('a');
  barraViaje.className = 'mapa-viaje';
  barraViaje.href = '../../mi-viaje/';
  $('.mapa-filtros')?.after(barraViaje);
  // «Guardar sin conexión»: la página, sus scripts y las teselas de la zona en la caché del service worker
  // (sw.js). Hasta el zoom 14 (calles) en zonas pequeñas, y menos cuanto más grande es la zona (máx. 1500 teselas). Ver docs/sin-conexion.md
  const CACHE_PAGINAS = 'ooo-paginas-v1';
  const CACHE_MAPAS = 'ooo-mapas';
  const CLAVE_OFFLINE = 'mapa-sin-conexion';
  const offline = document.createElement('div');
  offline.className = 'mapa-offline';
  offline.innerHTML = '<button type="button" class="mapa-boton"></button><span role="status"></span>';
  barraViaje.after(offline);
  const botonOffline = offline.querySelector('button');
  const estadoOffline = offline.querySelector('span');
  const leerOffline = () => leer(CLAVE_OFFLINE, {}) || {};
  const pintarOffline = () => {
    const guardada = Boolean(leerOffline().zonas?.[isla]);
    botonOffline.textContent = guardada ? `✓ ${T.guardadoOffline} · ${T.actualizarOffline}` : `⬇ ${T.guardarOffline}`;
    if (!navigator.onLine) estadoOffline.textContent = T.sinRedMapa;
  };
  if (!('caches' in window) || !('serviceWorker' in navigator)) offline.hidden = true;
  pintarOffline();
  const teselasDe = ([[oeste, sur], [este, norte]], z) => {
    const x = (lon) => Math.floor((lon + 180) / 360 * 2 ** z);
    const y = (lat) => Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * 2 ** z);
    const lista = [];
    for (let i = x(oeste); i <= x(este); i++) for (let j = y(norte); j <= y(sur); j++) lista.push([z, i, j]);
    return lista;
  };
  botonOffline.addEventListener('click', async () => {
    if (!navigator.onLine) { estadoOffline.textContent = T.necesitaRed; return; }
    botonOffline.disabled = true;
    try {
      const paginas = await caches.open(CACHE_PAGINAS);
      const propios = [location.pathname, ...[...document.querySelectorAll('link[rel="stylesheet"], link[rel="preload"], script[src]')]
        .map((el) => el.href || el.src).filter((url) => url && new URL(url).origin === location.origin)];
      await Promise.all([...new Set(propios)].map((url) => paginas.add(url).catch(() => {})));
      const indice = await (await fetch('https://tiles.openfreemap.org/planet')).json();
      const plantilla = indice.tiles[0];
      let zoom = 14;
      let teselas = [];
      for (; zoom >= 9; zoom--) {
        teselas = [];
        for (let z = 5; z <= zoom; z++) teselas.push(...teselasDe(datos.limites, z));
        if (teselas.length <= 1500) break;
      }
      const urls = teselas.map(([z, x, y]) => plantilla.replace('{z}', z).replace('{x}', x).replace('{y}', y));
      // Letras del mapa: latín, puntuación y el ▲ de los picos
      for (const fuente of ['Noto Sans Regular', 'Noto Sans Bold']) {
        for (const rango of ['0-255', '256-511', '8192-8447', '9472-9727']) urls.push(`https://tiles.openfreemap.org/fonts/${encodeURIComponent(fuente)}/${rango}.pbf`);
      }
      const mapas = await caches.open(CACHE_MAPAS);
      let hechas = 0;
      let fallos = 0;
      const cola = [...urls];
      const trabajar = async () => {
        while (cola.length) {
          const url = cola.shift();
          try {
            if (!(await mapas.match(url))) {
              const r = await fetch(url);
              if (r.ok) await mapas.put(url, r); else fallos++;
            }
          } catch { fallos++; }
          hechas++;
          if (hechas % 10 === 0 || hechas === urls.length) estadoOffline.textContent = `${T.guardandoOffline}: ${hechas} ${T.de} ${urls.length}…`;
        }
      };
      await Promise.all(Array.from({ length: 6 }, trabajar));
      if (fallos > urls.length * 0.05) throw new Error('teselas');
      const guardado = leerOffline();
      escribir(CLAVE_OFFLINE, {
        teselas: plantilla, zoom: Math.min(zoom, guardado.zoom || 99),
        zooms: { ...(guardado.zooms || {}), [isla]: zoom }, zonas: { ...(guardado.zonas || {}), [isla]: datos.nombre }
      });
      estadoOffline.textContent = T.listoOffline;
    } catch {
      estadoOffline.textContent = T.falloOffline;
    }
    botonOffline.disabled = false;
    pintarOffline();
  });
  const pintarViaje = () => {
    let n = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k?.startsWith('mapa-guardados-')) n += [].concat(leer(k, [])).length;
      }
    } catch { /* sin almacenamiento */ }
    barraViaje.innerHTML = n
      ? `<b>${T.miViaje}</b> ${n === 1 ? T.unSitioGuardado : `${n} ${T.sitiosGuardados}`}, ${T.verPorDias} <span aria-hidden="true">→</span>`
      : `<b>${T.miViaje}</b> ${T.guardaParaViaje} <span aria-hidden="true">→</span>`;
  };
  // Número al azar de este navegador, para contar una nota por sitio. Solo se crea al puntuar o proponer
  // (no con solo mirar el mapa); ver la sección de privacidad de legal.html.
  const dispositivo = () => leer('mapa-dispositivo', null) || (() => {
    const id = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now();
    escribir('mapa-dispositivo', id);
    return id;
  })();

  let sitios = datos.sitios.map((s) => ({ ...s }));
  let votos = {};
  let filtro = 'todo';
  let abierto = null;
  let mapa = null;
  let modoProponer = false;
  let pinPropuesta = null;
  const pines = new Map();

  // Con un código válido (guardado en este navegador) el mapa completo se ve entero
  const acceso = Boolean(leer('mapa-acceso', null));
  const bloqueado = (s) => MAPA_PLAN === 'borroso' && !acceso && !s.gratis;
  const enlaceCompra = MAPA_COMPRA
    ? `<a class="mapa-boton mapa-boton--principal" href="${MAPA_COMPRA}" target="_blank" rel="noopener">${T.comprar}${MAPA_PRECIO ? ` · ${MAPA_PRECIO}` : ''}</a>`
    : `<a class="mapa-boton mapa-boton--principal" href="mailto:hola@outofoffice.fly?subject=${encodeURIComponent(T.asuntoCompra)}">${T.avisame}</a>`;
  const visible = (s) => filtro === 'todo' || (filtro === 'guardados' ? guardados.has(s.id) : s.cat === filtro);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const numero = (n) => n.toLocaleString(document.documentElement.lang || 'es', { maximumFractionDigits: 1, minimumFractionDigits: 1 });

  const notaDe = (id) => {
    const v = votos[id];
    if (!v || !v.n) return null;
    return { media: v.suma / v.n, n: v.n };
  };
  const textoNota = (id) => {
    const nota = notaDe(id);
    if (!nota) return T.sinNotas;
    return `${numero(nota.media)} ★ · ${nota.n === 1 ? T.unaNota : `${nota.n} ${T.notas}`}`;
  };

  const estilo = mapaEstilo;

  const pin = (s) => {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = `mapa-pin mapa-pin--${s.cat}${s.comunidad ? ' mapa-pin--comunidad' : ''}${bloqueado(s) ? ' mapa-pin--borroso' : ''}`;
    boton.innerHTML = icono(s.cat);
    boton.setAttribute('aria-label', s.nombre);
    boton.title = s.nombre;
    boton.addEventListener('click', (e) => { e.stopPropagation(); abrir(s.id, { volar: false }); });
    return boton;
  };

  const ponerPines = () => {
    if (!mapa) return;
    for (const s of sitios) {
      if (pines.has(s.id)) continue;
      const marcador = new maplibregl.Marker({ element: pin(s), anchor: 'bottom' }).setLngLat([s.lon, s.lat]).addTo(mapa);
      pines.set(s.id, marcador);
    }
    for (const s of sitios) pines.get(s.id).getElement().hidden = !visible(s);
  };

  const iniciarMapa = () => {
    // Sin WebGL, MapLibre falla al crear el mapa: entonces se queda solo la lista.
    try {
      mapa = new maplibregl.Map({
        container: lienzo,
        style: estilo(),
        center: datos.centro,
        zoom: datos.zoom,
        minZoom: 8,
        maxZoom: 18,
        maxBounds: datos.limites,
        attributionControl: { compact: true, customAttribution: `<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · ${T.atribucion} <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">${T.osm}</a>` },
        cooperativeGestures: false,
        dragRotate: false,
        pitchWithRotate: false
      });
    } catch {
      raiz.classList.add('mapa--sin-mapa');
      return;
    }
    mapa.touchZoomRotate.disableRotation();
    mapa.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
    mapa.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: false }), 'bottom-right');
    mapa.on('error', () => {});
    mapa.on('click', (e) => {
      if (modoProponer) marcarPropuesta(e.lngLat);
    });
    ponerPines();
    ponerCapas();
    const hash = decodeURIComponent(location.hash.slice(1));
    if (hash && sitios.some((s) => s.id === hash)) abrir(hash, { volar: true });
  };

  // ── Capas útiles: aparcamientos, paradas, gasolineras y miradores ──
  // Salen de las mismas teselas de OpenFreeMap (capa «poi» de OpenMapTiles, con datos de OpenStreetMap),
  // así que no hace falta descargar nada más y funcionan también sin conexión. Desde el zoom 13.
  // Lo que la persona enciende se recuerda en este navegador (mapa-capas). Ver docs/mapa.md.
  const ISLAS_GUAGUA = ['tenerife', 'gran-canaria', 'lanzarote', 'fuerteventura', 'la-palma', 'la-gomera', 'el-hierro', 'la-graciosa'];
  const CAPAS = [
    { id: 'aparcamiento', nombre: T.capaAparcamiento, una: T.unAparcamiento, filtro: ['==', ['get', 'class'], 'parking'], color: '#1438c8',
      dibujo: '<path fill="#fff" fill-rule="evenodd" d="M10.5 7.5h5a4 4 0 0 1 0 8h-2.5v5h-2.5zM13 10v3h2.4a1.5 1.5 0 0 0 0-3z"/>' },
    { id: 'bus', nombre: ISLAS_GUAGUA.includes(isla) ? T.capaGuagua : T.capaBus, una: T.unaParada, filtro: ['==', ['get', 'class'], 'bus'], color: '#2f6b3f',
      dibujo: '<rect x="8" y="7" width="12" height="12" rx="2" fill="#fff"/><rect x="9.5" y="9" width="9" height="4" fill="#2f6b3f"/><circle cx="11" cy="21" r="1.6" fill="#fff"/><circle cx="17" cy="21" r="1.6" fill="#fff"/>' },
    { id: 'gasolinera', nombre: T.capaGasolinera, una: T.unaGasolinera, filtro: ['==', ['get', 'class'], 'fuel'], color: '#c9300a',
      dibujo: '<rect x="8" y="7" width="8" height="14" rx="1" fill="#fff"/><rect x="9.5" y="9" width="5" height="4" fill="#c9300a"/><path d="M16 10h2.5v8a1.5 1.5 0 0 0 3 0v-7l-2-2" stroke="#fff" stroke-width="1.6" fill="none"/>' },
    { id: 'mirador', nombre: T.capaMirador, una: T.unMirador, filtro: ['==', ['get', 'subclass'], 'viewpoint'], color: '#ffc400',
      dibujo: '<path d="M5 15c2.5-4 5.5-6 9-6s6.5 2 9 6c-2.5 4-5.5 6-9 6s-6.5-2-9-6z" fill="#140c1c"/><circle cx="14" cy="15" r="3.2" fill="#ffc400"/>' }
  ];
  const ponerCapas = () => {
    let encendidas = new Set(leer('mapa-capas', []));
    const control = document.createElement('div');
    control.classList.add('maplibregl-ctrl', 'mapa-capas');
    control.innerHTML = `<button type="button" class="mapa-capas-boton" aria-expanded="false" aria-controls="mapa-capas-panel">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/></svg> ${T.capas}</button>
      <div class="mapa-capas-panel" id="mapa-capas-panel" hidden>
        <p><b>${T.capasTitulo}</b></p>
        <div data-capas-extra></div>
        ${CAPAS.map((c) => `<label><input type="checkbox" data-capa="${c.id}"${encendidas.has(c.id) ? ' checked' : ''}>
          <img src="${imagenCapa(c)}" alt="" width="22" height="22"> ${esc(c.nombre)}</label>`).join('')}
        <p class="mapa-capas-nota" data-capas-zoom>${T.capasAcerca}</p>
        <p class="mapa-capas-nota">${T.capasFuente}</p>
      </div>`;
    const boton = control.querySelector('.mapa-capas-boton');
    const panelCapas = control.querySelector('.mapa-capas-panel');
    boton.addEventListener('click', () => {
      panelCapas.hidden = !panelCapas.hidden;
      boton.setAttribute('aria-expanded', String(!panelCapas.hidden));
    });
    mapa.addControl({ onAdd: () => control, onRemove: () => control.remove() }, 'top-left');
    const avisoZoom = control.querySelector('[data-capas-zoom]');
    const pintarZoom = () => { avisoZoom.hidden = mapa.getZoom() >= 13 || !encendidas.size; };
    mapa.on('zoomend', pintarZoom);
    pintarZoom();
    const cargarImagen = (c) => new Promise((ok) => {
      const img = new Image(56, 56);
      img.onload = () => { if (!mapa.hasImage(`capa-${c.id}`)) mapa.addImage(`capa-${c.id}`, img, { pixelRatio: 2 }); ok(); };
      img.onerror = ok;
      img.src = imagenCapa(c, 56);
    });
    const crear = async () => {
      await Promise.all(CAPAS.map(cargarImagen));
      for (const c of CAPAS) {
        if (mapa.getLayer(`capa-${c.id}`)) continue;
        mapa.addLayer({
          id: `capa-${c.id}`, type: 'symbol', source: 'omt', 'source-layer': 'poi', minzoom: 13, filter: c.filtro,
          layout: { 'icon-image': `capa-${c.id}`, 'icon-allow-overlap': false, 'icon-padding': 1, visibility: encendidas.has(c.id) ? 'visible' : 'none' }
        });
        mapa.on('click', `capa-${c.id}`, (e) => {
          if (modoProponer) return;
          const f = e.features?.[0];
          if (!f) return;
          const [lon, lat] = f.geometry.coordinates;
          const nombre = f.properties.name || c.una;
          new maplibregl.Popup({ closeButton: true, maxWidth: '240px', className: 'mapa-capas-popup' })
            .setLngLat([lon, lat])
            .setHTML(`<p><small>${esc(c.una)}</small><b>${esc(nombre)}</b></p><a href="https://www.google.com/maps/dir/?api=1&amp;destination=${lat.toFixed(5)},${lon.toFixed(5)}" target="_blank" rel="noopener">${T.comoLlegar} →</a>`)
            .addTo(mapa);
        });
        mapa.on('mouseenter', `capa-${c.id}`, () => { mapa.getCanvas().style.cursor = 'pointer'; });
        mapa.on('mouseleave', `capa-${c.id}`, () => { mapa.getCanvas().style.cursor = ''; });
      }
    };
    if (mapa.isStyleLoaded()) crear(); else mapa.once('load', crear);
    control.addEventListener('change', (e) => {
      const caja = e.target.closest('[data-capa]');
      if (!caja) return;
      caja.checked ? encendidas.add(caja.dataset.capa) : encendidas.delete(caja.dataset.capa);
      escribir('mapa-capas', [...encendidas]);
      if (mapa.getLayer(`capa-${caja.dataset.capa}`)) mapa.setLayoutProperty(`capa-${caja.dataset.capa}`, 'visibility', caja.checked ? 'visible' : 'none');
      if (caja.checked && mapa.getZoom() < 13) mapa.easeTo({ zoom: 13 });
      pintarZoom();
    });
  };
  // Icono redondo de cada capa (borde de tinta, como los pines)
  function imagenCapa(c, lado = 28) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${lado}" height="${lado}" viewBox="0 0 28 28"><circle cx="14" cy="14" r="12" fill="${c.color}" stroke="#140c1c" stroke-width="2.5"/>${c.dibujo}</svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  // ── Lista ──
  const pintarLista = () => {
    const vis = sitios.filter(visible).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    cuenta.textContent = vis.length === 1 ? T.unSitio : `${vis.length} ${T.sitios}`;
    pintarViaje();
    if (!vis.length) {
      lista.innerHTML = filtro === 'guardados'
        ? `<li class="mapa-vacio">${T.sinGuardados}</li>`
        : `<li class="mapa-vacio">${T.sinSitios}</li>`;
    } else {
      lista.innerHTML = vis.map((s) => `
        <li><button type="button" class="mapa-item mapa-item--${s.cat}${bloqueado(s) ? ' mapa-item--borroso' : ''}" data-sitio="${esc(s.id)}"${abierto === s.id ? ' aria-current="true"' : ''}>
          <span class="mapa-item-icono">${icono(s.cat)}</span>
          <span class="mapa-item-texto"><b>${esc(s.nombre)}</b><small>${esc(s.lugar)} · ${esc(textoNota(s.id))}</small></span>
          ${guardados.has(s.id) ? `<span class="mapa-item-guardado" aria-label="${T.guardado}">♥</span>` : ''}
        </button></li>`).join('');
    }
    ponerPines();
  };

  lista.addEventListener('click', (e) => {
    const boton = e.target.closest('[data-sitio]');
    if (boton) abrir(boton.dataset.sitio, { volar: true });
  });

  filtros.forEach((boton) => boton.addEventListener('click', () => {
    filtro = boton.dataset.filtro;
    filtros.forEach((b) => b.setAttribute('aria-pressed', String(b === boton)));
    pintarLista();
  }));

  // ── Ficha ──
  const estrellas = (id) => {
    const mia = misVotos[id] || 0;
    return `<fieldset class="mapa-votar"${MAPA_API ? '' : ' hidden'}>
      <legend>${T.tuNota}</legend>
      <div class="mapa-estrellas">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-votar="${n}" aria-pressed="${n <= mia}" aria-label="${n} ${T.deCinco}">★</button>`).join('')}</div>
      <p class="mapa-votar-estado" data-votar-estado role="status">${mia ? T.graciasNota : T.pulsaEstrella}</p>
    </fieldset>`;
  };

  // ── Estado en tiempo real: avisos de AEMET en vigor en la isla o provincia ──
  // Del Worker (/tiempo, el mismo que la pestaña «Tiempo» del pasaje; ver docs/tiempo.md). Salen arriba
  // del mapa y en la ficha de las playas y los sitios de naturaleza, que son los que dependen del tiempo.
  let tiempo = null;
  const enIngles = document.documentElement.lang === 'en';
  const NIVELES = { amarillo: T.avisoAmarillo, naranja: T.avisoNaranja, rojo: T.avisoRojo };
  const cuando = new Intl.DateTimeFormat(enIngles ? 'en-GB' : 'es-ES', { weekday: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: ISLAS_GUAGUA.includes(isla) ? 'Atlantic/Canary' : 'Europe/Madrid' });
  const textoAviso = (a) => {
    const t = (enIngles && a.en) || a;
    let fin = '';
    try { fin = ` ${T.hasta} ${cuando.format(new Date(a.fin))}`; } catch { /* fecha rara */ }
    return `<p class="mapa-aviso-aemet mapa-aviso-aemet--${esc(a.nivel)}"><b>${esc(NIVELES[a.nivel] || a.nivel)}</b> ${esc(t.detalle || t.fenomeno)}. ${esc(a.lugar)}${esc(fin)}.</p>`;
  };
  const estadoDe = (s) => {
    if (!tiempo || !['playa', 'naturaleza'].includes(s.cat)) return '';
    const avisos = tiempo.avisos || [];
    if (!avisos.length && !tiempo.avisosOk) return '';
    return `<p class="mapa-ficha-estado-titulo">${T.ahora}</p>
      ${avisos.length ? avisos.map(textoAviso).join('') : `<p class="mapa-sin-avisos">✓ ${T.sinAvisos}</p>`}
      <p class="mapa-ficha-estado-fuente"><a href="https://www.aemet.es/es/eltiempo/prediccion/avisos" target="_blank" rel="noopener">${T.fuenteAemet}</a></p>`;
  };
  const cargarTiempo = async () => {
    if (!MAPA_API) return;
    try {
      const r = await fetch(`${MAPA_API}/tiempo?zona=${isla}`, { signal: AbortSignal.timeout(10000) });
      if (!r.ok) return;
      tiempo = await r.json();
      if (tiempo.avisos?.length && aviso) {
        const bloque = document.createElement('div');
        bloque.className = 'mapa-aviso-bloque';
        bloque.innerHTML = `<p class="mapa-ficha-estado-titulo">${T.avisosZona}</p>${tiempo.avisos.map(textoAviso).join('')}`;
        aviso.append(bloque);
        aviso.hidden = false;
      }
      if (abierto) { const e = ficha.querySelector('[data-estado]'); const s = sitios.find((x) => x.id === abierto); if (e && s) e.innerHTML = estadoDe(s); }
    } catch { /* sin datos del tiempo */ }
  };

  const abrir = (id, { volar } = {}) => {
    const s = sitios.find((x) => x.id === id);
    if (!s) return;
    abierto = id;
    raiz.classList.add('mapa--ficha');
    if (bloqueado(s)) {
      ficha.innerHTML = `<div class="mapa-ficha-candado">
        <button type="button" class="mapa-cerrar" data-cerrar aria-label="${T.cerrar}">×</button>
        <p class="mapa-ficha-cat">${esc(CATEGORIAS[s.cat]?.una)}</p>
        <h2>${T.candadoTitulo}</h2>
        <p>${T.candadoTexto}</p>
        <p class="mapa-compra">${enlaceCompra}${MAPA_COMPRA && MAPA_PRECIO ? ` <small>${MAPA_PRECIO}, ${T.pagoUnico}</small>` : ''}</p>
        <form class="mapa-codigo" data-codigo${MAPA_API ? '' : ' hidden'}>
          <label for="mapa-codigo">${T.yaTengo}</label>
          <span><input id="mapa-codigo" name="codigo" autocomplete="off" autocapitalize="characters" spellcheck="false" required minlength="8" maxlength="40">
          <button type="submit" class="mapa-boton">${T.usarCodigo}</button></span>
          <p role="status"></p>
        </form>
      </div>`;
    } else {
      const destino = `${s.lat},${s.lon}`;
      ficha.innerHTML = `
        <button type="button" class="mapa-cerrar" data-cerrar aria-label="${T.cerrar}">×</button>
        <p class="mapa-ficha-cat mapa-ficha-cat--${s.cat}">${icono(s.cat)} ${esc(CATEGORIAS[s.cat]?.una)}${s.comunidad ? ` · <span>${T.comunidad}</span>` : ''}</p>
        <h2 id="mapa-ficha-titulo">${esc(s.nombre)}</h2>
        <p class="mapa-ficha-lugar">${esc(s.lugar)}</p>
        <p class="mapa-ficha-nota" data-nota>${esc(textoNota(s.id))}</p>
        <p>${esc(s.texto)}</p>
        ${s.nota ? `<p class="mapa-ficha-consejo"><b>${T.ojo}</b> ${esc(s.nota)}</p>` : ''}
        ${s.datos ? `<p class="mapa-ficha-datos">${esc(s.datos)}</p>` : ''}
        ${s.reconoce?.length ? `<ul class="mapa-ficha-sellos" aria-label="${T.distinciones}">${s.reconoce.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
        <div class="mapa-ficha-estado" data-estado>${estadoDe(s)}</div>
        <div class="mapa-ficha-botones">
          <a class="mapa-boton mapa-boton--principal" href="https://www.google.com/maps/dir/?api=1&amp;destination=${destino}" target="_blank" rel="noopener">${T.comoLlegar}</a>
          <button type="button" class="mapa-boton" data-guardar aria-pressed="${guardados.has(s.id)}">${guardados.has(s.id) ? T.botonGuardado : T.botonGuardar}</button>
          <button type="button" class="mapa-boton" data-compartir>${T.compartir}</button>
        </div>
        ${estrellas(s.id)}
        ${s.fuente ? `<p class="mapa-ficha-fuente">${s.comunidad ? T.revisadoComunidad : `${T.comprobadoEn} <a href="${esc(s.fuente)}" target="_blank" rel="noopener">${esc(new URL(s.fuente).hostname.replace(/^www\./, ''))}</a>, ${esc(datos.revisado)}.`} ${T.algoCambiado} <a href="mailto:hola@outofoffice.fly?subject=${encodeURIComponent(`${T.asuntoCorreo} ${s.nombre}`)}">${T.avisanos}</a>.</p>` : ''}`;
    }
    ficha.hidden = false;
    ficha.setAttribute('aria-labelledby', 'mapa-ficha-titulo');
    for (const [pid, m] of pines) m.getElement().classList.toggle('mapa-pin--activo', pid === id);
    lista.querySelectorAll('[data-sitio]').forEach((b) => (b.dataset.sitio === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    history.replaceState(null, '', `#${id}`);
    if (mapa && volar) mapa.flyTo({ center: [s.lon, s.lat], zoom: Math.max(mapa.getZoom(), 12.5), speed: 1.4 });
    ficha.focus({ preventScroll: true });
  };

  const cerrar = () => {
    if (!abierto && ficha.hidden) return;
    const antes = abierto;
    abierto = null;
    ficha.hidden = true;
    raiz.classList.remove('mapa--ficha');
    for (const m of pines.values()) m.getElement().classList.remove('mapa-pin--activo');
    history.replaceState(null, '', location.pathname + location.search);
    const boton = lista.querySelector(`[data-sitio="${CSS.escape(antes || '')}"]`);
    if (boton) { boton.removeAttribute('aria-current'); boton.focus({ preventScroll: true }); }
  };

  // Código del mapa completo: lo comprueba el Worker y, si vale, se guarda en este navegador
  ficha.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-codigo]');
    if (!form) return;
    e.preventDefault();
    const estado = form.querySelector('[role="status"]');
    const boton = form.querySelector('button');
    const codigo = form.codigo.value.trim().toUpperCase();
    estado.textContent = T.comprobando;
    boton.disabled = true;
    try {
      const r = await fetch(`${MAPA_API}/mapa/codigo`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ codigo }), signal: AbortSignal.timeout(10000)
      });
      if ((await r.json()).ok) {
        escribir('mapa-acceso', codigo);
        location.reload();
        return;
      }
      estado.textContent = T.codigoMal;
    } catch {
      estado.textContent = T.codigoSinRed;
    }
    boton.disabled = false;
  });

  ficha.addEventListener('click', async (e) => {
    const s = sitios.find((x) => x.id === abierto);
    if (e.target.closest('[data-cerrar]')) return cerrar();
    if (!s) return;
    const guardar = e.target.closest('[data-guardar]');
    if (guardar) {
      guardados.has(s.id) ? guardados.delete(s.id) : guardados.add(s.id);
      escribir(claveGuardados, [...guardados]);
      guardar.setAttribute('aria-pressed', String(guardados.has(s.id)));
      guardar.textContent = guardados.has(s.id) ? T.botonGuardado : T.botonGuardar;
      pintarLista();
      return;
    }
    if (e.target.closest('[data-compartir]')) {
      const url = `${location.origin}${location.pathname}#${s.id}`;
      if (navigator.share) {
        try { await navigator.share({ title: s.nombre, url }); } catch { /* cancelado */ }
      } else {
        try { await navigator.clipboard.writeText(url); e.target.textContent = T.enlaceCopiado; } catch { prompt(T.copiaEnlace, url); }
      }
      return;
    }
    const voto = e.target.closest('[data-votar]');
    if (voto) votar(s, Number(voto.dataset.votar));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modoProponer) return salirProponer();
      cerrar();
    }
  });

  // ── Notas de la gente ──
  const cargarVotos = async () => {
    if (!MAPA_API) return;
    try {
      const r = await fetch(`${MAPA_API}/mapa/votos?isla=${isla}`, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) return;
      votos = (await r.json()).votos || {};
      pintarLista();
      if (abierto) { const n = ficha.querySelector('[data-nota]'); if (n) n.textContent = textoNota(abierto); }
    } catch { /* sin notas */ }
  };

  const votar = async (s, nota) => {
    const estado = ficha.querySelector('[data-votar-estado]');
    const antes = misVotos[s.id];
    ficha.querySelectorAll('[data-votar]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.votar) <= nota)));
    estado.textContent = T.guardandoNota;
    try {
      const r = await fetch(`${MAPA_API}/mapa/votar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isla, sitio: s.id, nota, dispositivo: dispositivo() }),
        signal: AbortSignal.timeout(8000)
      });
      if (!r.ok) throw new Error(String(r.status));
      const v = (await r.json()).voto;
      if (v) votos[s.id] = v;
      misVotos[s.id] = nota;
      escribir(claveVotos, misVotos);
      estado.textContent = T.graciasNota;
      const n = ficha.querySelector('[data-nota]');
      if (n) n.textContent = textoNota(s.id);
      pintarLista();
    } catch {
      ficha.querySelectorAll('[data-votar]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.votar) <= (antes || 0))));
      estado.textContent = T.errorNota;
    }
  };

  // Sitios que propuso la gente y Adan aprobó
  const cargarComunidad = async () => {
    if (!MAPA_API) return;
    try {
      const r = await fetch(`${MAPA_API}/mapa/sitios?isla=${isla}`, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) return;
      const nuevos = ((await r.json()).sitios || []).filter((s) => CATEGORIAS[s.cat] && !sitios.some((x) => x.id === s.id));
      sitios = sitios.concat(nuevos.map((s) => ({ ...s, comunidad: true })));
      pintarLista();
    } catch { /* sin sitios nuevos */ }
  };

  // ── Proponer un sitio ──
  const panel = $('[data-proponer]');
  const form = panel && $('form', panel);
  const estadoForm = panel && $('[data-proponer-estado]', panel);
  const ubicacion = panel && $('[data-proponer-ubicacion]', panel);

  const marcarPropuesta = (lngLat) => {
    form.elements.lat.value = lngLat.lat.toFixed(5);
    form.elements.lon.value = lngLat.lng.toFixed(5);
    if (!pinPropuesta) {
      const el = document.createElement('div');
      el.className = 'mapa-pin mapa-pin--nuevo';
      el.innerHTML = icono('nuevo');
      pinPropuesta = new maplibregl.Marker({ element: el, anchor: 'bottom', draggable: true }).setLngLat(lngLat).addTo(mapa);
      pinPropuesta.on('dragend', () => marcarPropuesta(pinPropuesta.getLngLat()));
    } else {
      pinPropuesta.setLngLat(lngLat);
    }
    ubicacion.textContent = T.marcado;
    raiz.classList.remove('mapa--eligiendo');
  };

  const salirProponer = () => {
    modoProponer = false;
    panel.hidden = true;
    raiz.classList.remove('mapa--proponiendo', 'mapa--eligiendo');
    if (pinPropuesta) { pinPropuesta.remove(); pinPropuesta = null; }
  };

  if (panel) {
    raiz.querySelectorAll('[data-abrir-proponer]').forEach((b) => b.addEventListener('click', () => {
      cerrar();
      modoProponer = true;
      panel.hidden = false;
      estadoForm.textContent = '';
      raiz.classList.add('mapa--proponiendo', 'mapa--eligiendo');
      ubicacion.textContent = T.tocaMapa;
      form.elements.nombre.focus();
    }));
    panel.querySelector('[data-cerrar-proponer]').addEventListener('click', salirProponer);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = form.elements;
      if (!f.lat.value) { estadoForm.textContent = T.faltaMarcar; return; }
      if (!MAPA_API) { estadoForm.textContent = T.noAbiertas; return; }
      const boton = form.querySelector('[type="submit"]');
      boton.disabled = true;
      estadoForm.textContent = T.enviando;
      try {
        const r = await fetch(`${MAPA_API}/mapa/proponer`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            isla, nombre: f.nombre.value, cat: f.cat.value, texto: f.texto.value, nota: f.consejo.value,
            firma: f.firma.value, lat: Number(f.lat.value), lon: Number(f.lon.value), dispositivo: dispositivo(), web: f.web.value
          }),
          signal: AbortSignal.timeout(10000)
        });
        if (r.status === 429) throw new Error('muchas');
        if (!r.ok) throw new Error(String(r.status));
        form.reset();
        if (pinPropuesta) { pinPropuesta.remove(); pinPropuesta = null; }
        estadoForm.textContent = T.graciasPropuesta;
        ubicacion.textContent = T.tocaMapa;
      } catch (err) {
        estadoForm.textContent = err.message === 'muchas'
          ? T.muchasPropuestas
          : T.errorPropuesta;
      } finally {
        boton.disabled = false;
      }
    });
  }

  // ── Arranque ──
  if (aviso && datos.avisos?.length) {
    aviso.innerHTML = datos.avisos.map((t) => `<p>${esc(t)}</p>`).join('');
    aviso.hidden = false;
  }
  if (MAPA_PLAN === 'borroso' && !acceso) {
    raiz.classList.add('mapa--borroso');
    const libres = sitios.filter((s) => s.gratis).length;
    const franja = document.createElement('p');
    franja.className = 'mapa-gratis';
    franja.innerHTML = `${T.mapaGratis} <b>${libres} ${T.de} ${sitios.length}</b> ${T.sitios}. ${enlaceCompra.replace(/mapa-boton mapa-boton--principal/, 'mapa-gratis-enlace').replace(/>[^<]*<\/a>$/, `>${T.verCompleto} →</a>`)}`;
    $('.mapa-filtros')?.before(franja);
  }
  pintarLista();
  if (window.maplibregl) iniciarMapa();
  else raiz.classList.add('mapa--sin-mapa');
  if (!mapa) {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (hash && sitios.some((s) => s.id === hash)) abrir(hash);
  }
  cargarVotos();
  cargarComunidad();
  cargarTiempo();
})();
