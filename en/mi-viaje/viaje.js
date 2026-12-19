// «Mi viaje»: los sitios guardados en los mapas (localStorage `mapa-guardados-<zona>`), repartidos
// por días y por cercanía, con la ruta de cada día y un enlace para compartir. Sin cuentas ni servidor.
// Ver docs/mi-viaje.md. Usa mapaEstilo() y MAPA_API de ../mapa/mapa.js y los sitios de ../mapa/<zona>/sitios.js.

(() => {
  const raiz = document.querySelector('[data-viaje]');
  if (!raiz) return;

  // Textos que ve la gente (el inglés sale de i18n/en/mi-viaje/viaje.js.json)
  const T = {
    dia: 'Day',
    diaLibre: 'Free day: to rest, go back to your favourite spot or improvise.',
    unSitio: '1 place',
    sitios: 'places',
    unDia: '1 day',
    dias: 'days',
    automatico: 'Automatic',
    km: 'km between stops',
    ruta: 'Day\'s route in Google Maps',
    verMapa: 'Show on the map',
    subir: 'Move up',
    bajar: 'Move down',
    quitar: 'Remove from the trip',
    alDiaAnterior: 'Move to the previous day',
    alDiaSiguiente: 'Move to the next day',
    reordenado: 'Done: sorted again into days by distance.',
    enlaceCopiado: 'Link copied. Paste it wherever you like.',
    copiaEnlace: 'Copy the link',
    tituloCompartir: 'My trip on Out of office',
    compartidoTitulo: 'Someone shared a trip with you',
    compartidoTexto: 'This is how the person who sent it arranged it. If you like it, save it and change it however you want.',
    guardarlo: 'Save to my trip',
    sustituir: 'Replace mine with this one',
    juntar: 'Add it to mine',
    tienesUno: 'You already have a trip with',
    volverAlMio: 'Show mine',
    guardadoCompartido: 'Saved to your trip.',
    noCargado: 'Some maps couldn\'t be loaded. Check your connection and open the page again.',
    tusSitios: 'Your places',
    sitioTuyo: 'Your place',
    tocaMapa: 'Search for the place or tap the map where it is.',
    marcado: 'Point marked. You can drag it to adjust.',
    faltaPunto: 'The point is missing: search for it or tap the map.',
    faltaNombre: 'Give it a name.',
    buscando: 'Searching…',
    sinResultados: 'We couldn\'t find it. Try another name or tap the map.',
    errorBuscar: 'Search isn\'t working right now. Tap the map where it is.',
    anadido: 'Added to your trip.',
    muchosPropios: 'You already have 50 places of your own, which is the maximum.',
    abrirGoogle: 'Open in Google Maps',
    atribucion: 'Data ©',
    osm: 'OpenStreetMap contributors'
  };

  const ICONOS = {
    ver: '<path d="M4 20h16M6 20V10l6-5 6 5v10M10 20v-5h4v5"/>',
    naturaleza: '<path d="M12 3 5 14h4l-3 5h12l-3-5h4zM12 19v3"/>',
    playa: '<path d="M3 18c2 0 2-1.5 4.5-1.5S9.5 18 12 18s2-1.5 4.5-1.5S18.5 18 21 18M12 14V4M12 4c-4 0-7 2.5-7.5 5.5h15C19 6.5 16 4 12 4z"/>',
    comer: '<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8a2 2 0 0 1-2 2M9 3v6M17 21V3c-2 1.5-3 4-3 7v3h3"/>',
    propio: '<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/>'
  };
  const icono = (cat) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[cat] || ICONOS.ver}</svg>`;

  // Colores de los días (los de la web), con el color de letra que contrasta
  const COLORES = [['#1438c8', '#fff6e3'], ['#ff4a1c', '#140c1c'], ['#2f6b3f', '#fff6e3'], ['#ff5fa2', '#140c1c'], ['#ffc400', '#140c1c'], ['#2a0a4a', '#fff6e3']];
  const color = (i) => COLORES[i % COLORES.length];

  // Horas que se calculan para cada sitio, según su tipo, y velocidad media en coche (km/h)
  const VISITA = { ver: 1.5, naturaleza: 2, playa: 2, comer: 1.5 };
  const VELOCIDAD = 45;
  const HORAS_DIA = 7;

  const $ = (sel, el = raiz) => el.querySelector(sel);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lengua = document.documentElement.lang || 'es';

  const leer = (clave, vacio) => { try { return JSON.parse(localStorage.getItem(clave)) ?? vacio; } catch { return vacio; } };
  const escribir = (clave, valor) => { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* modo privado */ } };
  const PREFIJO = 'mapa-guardados-';
  const CLAVE = 'mi-viaje';
  // Sitios que añade la persona (no están en ningún mapa): [{ id, nombre, nota, lat, lon }]
  const CLAVE_PROPIOS = 'mi-viaje-propios';
  const MAX_PROPIOS = 50;
  const ZONA = /^[a-z][a-z-]{1,30}$/;
  const ID = /^[a-z0-9][a-z0-9-]{0,80}$/;

  const lista = $('[data-viaje-lista]');
  const cuerpo = $('[data-viaje-cuerpo]');
  const vacio = $('[data-viaje-vacio]');
  const ajustes = $('[data-viaje-ajustes]');
  const selDias = $('[data-viaje-dias]');
  const inInicio = $('[data-viaje-inicio]');
  const estadoTexto = $('[data-viaje-estado]');
  const cuenta = $('[data-viaje-cuenta]');
  const compartido = $('[data-viaje-compartido]');
  const lienzo = $('[data-mapa-lienzo]');

  // ── Lo guardado ──
  const guardadosPorZona = () => {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k?.startsWith(PREFIJO)) continue;
        const zona = k.slice(PREFIJO.length);
        const ids = [].concat(leer(k, [])).filter((id) => typeof id === 'string' && ID.test(id));
        if (ZONA.test(zona) && ids.length) out[zona] = ids;
      }
    } catch { /* sin almacenamiento */ }
    return out;
  };

  const limpiarPropio = (p) => {
    const lat = Number(p?.lat), lon = Number(p?.lon);
    const nombre = String(p?.nombre ?? '').trim().slice(0, 80);
    if (!nombre || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    const id = ID.test(String(p.id ?? '')) ? String(p.id) : nuevoId();
    return { id, nombre, nota: String(p.nota ?? '').trim().slice(0, 200), lat: Math.round(lat * 1e5) / 1e5, lon: Math.round(lon * 1e5) / 1e5 };
  };
  const nuevoId = () => `x${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const leerPropios = () => [].concat(leer(CLAVE_PROPIOS, [])).map(limpiarPropio).filter(Boolean).slice(0, MAX_PROPIOS);
  const escribirPropios = (lista) => escribir(CLAVE_PROPIOS, lista.slice(0, MAX_PROPIOS));

  // Un sitio propio cuenta como de la zona del sitio de mapa más cercano (a menos de 80 km), para repartirlo con ellos
  const sitioPropio = (p, clave, catalogo) => {
    let cerca = null;
    for (const s of catalogo) if (!cerca || km(p, s) < km(p, cerca)) cerca = s;
    const zona = cerca && km(p, cerca) < 80 ? cerca : null;
    return { ...p, cat: 'propio', propio: true, lugar: p.nota || T.sitioTuyo, zona: zona ? zona.zona : 'propio', zonaNombre: zona ? zona.zonaNombre : T.tusSitios, clave };
  };

  // Carga los sitios.js de las zonas que hagan falta (y los sitios propuestos por la gente, si hay Worker)
  const cargados = {};
  const cargarZona = (zona) => cargados[zona] ??= new Promise((ok) => {
    if (window.MAPAS?.[zona]) return ok(true);
    const s = document.createElement('script');
    s.src = `../mapa/${zona}/sitios.js`;
    s.onload = () => ok(Boolean(window.MAPAS?.[zona]));
    s.onerror = () => ok(false);
    document.head.append(s);
  }).then(async (bien) => {
    const api = typeof MAPA_API === 'string' ? MAPA_API : '';
    if (bien && api) {
      try {
        const r = await fetch(`${api}/mapa/sitios?isla=${zona}`, { signal: AbortSignal.timeout(6000) });
        if (r.ok) window.MAPAS[zona].comunidad = (await r.json()).sitios || [];
      } catch { /* sin sitios de la gente */ }
    }
    return bien;
  });

  const sitioDe = (zona, id) => {
    const datos = window.MAPAS?.[zona];
    if (!datos) return null;
    const s = datos.sitios.find((x) => x.id === id) || (datos.comunidad || []).find((x) => x.id === id);
    if (!s || !Number.isFinite(s.lat) || !Number.isFinite(s.lon)) return null;
    return { ...s, zona, zonaNombre: datos.nombre, clave: `${zona}:${id}` };
  };

  // ── Distancias y reparto por días ──
  const km = (a, b) => {
    const r = Math.PI / 180;
    const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  };
  // Horas de trayecto entre dos sitios. Saltar de una isla o provincia a otra lejana pesa tanto
  // que el reparto lo deja siempre entre dos días, salvo que no haya días para tanto.
  const trayecto = (a, b) => {
    const d = km(a, b);
    return (d * 1.3) / VELOCIDAD + (a.zona !== b.zona && d > 40 ? 12 : 0);
  };
  const visita = (s) => VISITA[s.cat] ?? 1.5;

  // Recorrido corto que pasa una vez por cada sitio: vecino más cercano desde un extremo y luego 2-opt
  const recorrido = (puntos) => {
    if (puntos.length < 3) return puntos.slice();
    const c = { lat: puntos.reduce((t, p) => t + p.lat, 0) / puntos.length, lon: puntos.reduce((t, p) => t + p.lon, 0) / puntos.length };
    let actual = puntos.reduce((m, p) => (km(p, c) > km(m, c) ? p : m));
    const quedan = new Set(puntos);
    const ruta = [];
    while (quedan.size) {
      quedan.delete(actual);
      ruta.push(actual);
      let mejor = null;
      for (const p of quedan) if (!mejor || km(actual, p) < km(actual, mejor)) mejor = p;
      actual = mejor;
    }
    for (let vuelta = 0, mejora = true; mejora && vuelta < 40; vuelta++) {
      mejora = false;
      for (let i = 0; i < ruta.length - 2; i++) {
        for (let j = i + 2; j < ruta.length; j++) {
          const antes = km(ruta[i], ruta[i + 1]) + (j + 1 < ruta.length ? km(ruta[j], ruta[j + 1]) : 0);
          const despues = km(ruta[i], ruta[j]) + (j + 1 < ruta.length ? km(ruta[i + 1], ruta[j + 1]) : 0);
          if (despues + 1e-9 < antes) {
            ruta.splice(i + 1, j - i, ...ruta.slice(i + 1, j + 1).reverse());
            mejora = true;
          }
        }
      }
    }
    return ruta;
  };

  const centro = (ps) => ({ lat: ps.reduce((t, p) => t + p.lat, 0) / ps.length, lon: ps.reduce((t, p) => t + p.lon, 0) / ps.length });

  // Todas las paradas en un orden: zona a zona (de oeste a este y luego la más cercana), y dentro de cada zona, el recorrido corto
  const ordenar = (sitios) => {
    const grupos = new Map();
    for (const s of sitios) (grupos.get(s.zona) || grupos.set(s.zona, []).get(s.zona)).push(s);
    const zonas = [...grupos.values()].map((ps) => ({ ps: recorrido(ps), c: centro(ps) }));
    const orden = [];
    let actual = zonas.reduce((m, z) => (z.c.lon < m.c.lon ? z : m));
    const quedan = new Set(zonas);
    while (actual) {
      quedan.delete(actual);
      // El recorrido de la zona empieza por el extremo más cercano a donde se viene
      const ultimo = orden[orden.length - 1];
      if (ultimo && km(ultimo, actual.ps[0]) > km(ultimo, actual.ps[actual.ps.length - 1])) actual.ps.reverse();
      orden.push(...actual.ps);
      let mejor = null;
      for (const z of quedan) if (!mejor || km(actual.c, z.c) < km(actual.c, mejor.c)) mejor = z;
      actual = mejor;
    }
    return orden;
  };

  const horasTramo = (orden, i, j) => {
    let h = 0;
    for (let k = i; k <= j; k++) h += visita(orden[k]) + (k > i ? trayecto(orden[k - 1], orden[k]) : 0);
    return h;
  };

  // Días que proponemos: unas 7 horas de visitas y trayectos al día, y al menos uno por zona
  const diasAuto = (sitios) => {
    if (!sitios.length) return 1;
    const orden = ordenar(sitios);
    let dias = 0, ini = 0;
    for (let k = 1; k <= orden.length; k++) {
      if (k === orden.length || orden[k].zona !== orden[k - 1].zona) {
        dias += Math.max(1, Math.round(horasTramo(orden, ini, k - 1) / HORAS_DIA));
        ini = k;
      }
    }
    return Math.min(30, dias);
  };

  // Corta el orden en días seguidos, con las horas lo más igualadas posible (suma de cuadrados mínima)
  const repartir = (sitios, dias) => {
    const orden = ordenar(sitios);
    const n = orden.length;
    const partes = Math.min(dias, n);
    if (!n) return Array.from({ length: dias }, () => []);
    const coste = Array.from({ length: n }, (_, i) => {
      const fila = new Array(n).fill(Infinity);
      let h = 0;
      for (let j = i; j < n; j++) {
        h += visita(orden[j]) + (j > i ? trayecto(orden[j - 1], orden[j]) : 0);
        fila[j] = h * h;
      }
      return fila;
    });
    // mejor[d][j]: coste mínimo de repartir los j primeros sitios en d días
    const mejor = Array.from({ length: partes + 1 }, () => new Array(n + 1).fill(Infinity));
    const corte = Array.from({ length: partes + 1 }, () => new Array(n + 1).fill(0));
    mejor[0][0] = 0;
    for (let d = 1; d <= partes; d++) {
      for (let j = d; j <= n; j++) {
        for (let i = d - 1; i < j; i++) {
          const v = mejor[d - 1][i] + coste[i][j - 1];
          if (v < mejor[d][j]) { mejor[d][j] = v; corte[d][j] = i; }
        }
      }
    }
    const plan = [];
    for (let d = partes, j = n; d > 0; d--) {
      const i = corte[d][j];
      plan.unshift(orden.slice(i, j).map((s) => s.clave));
      j = i;
    }
    while (plan.length < dias) plan.push([]);
    return plan;
  };

  // Mete un sitio nuevo donde menos alarga el recorrido, en un día que ya tenga sitios de su zona
  const insertar = (plan, s, porClave) => {
    let mejor = null;
    plan.forEach((dia, d) => {
      const ps = dia.map((k) => porClave.get(k)).filter(Boolean);
      if (!ps.some((p) => p.zona === s.zona)) return;
      for (let pos = 0; pos <= ps.length; pos++) {
        const a = ps[pos - 1], b = ps[pos];
        const extra = (a ? km(a, s) : 0) + (b ? km(s, b) : 0) - (a && b ? km(a, b) : 0) + ps.length * 2;
        if (!mejor || extra < mejor.extra) mejor = { d, pos, extra };
      }
    });
    // Sin días de su zona (un sitio propio lejos de todo), va al día donde menos alarga el recorrido
    if (!mejor) {
      plan.forEach((dia, d) => {
        const ps = dia.map((k) => porClave.get(k)).filter(Boolean);
        if (!ps.length) return;
        for (let pos = 0; pos <= ps.length; pos++) {
          const a = ps[pos - 1], b = ps[pos];
          const extra = (a ? km(a, s) : 0) + (b ? km(s, b) : 0) - (a && b ? km(a, b) : 0) + ps.length * 2;
          if (!mejor || extra < mejor.extra) mejor = { d, pos, extra };
        }
      });
    }
    if (!mejor) return false;
    plan[mejor.d].splice(mejor.pos, 0, s.clave);
    return true;
  };

  // ── Estado ──
  let estado = { dias: null, inicio: '', plan: null };
  let sitios = [];
  let porClave = new Map();
  let modoCompartido = null;
  let mapa = null;
  let marcadores = [];
  let anadiendo = false;
  let pinNuevo = null;

  const guardarEstado = () => { if (!modoCompartido) escribir(CLAVE, estado); };

  const recalcular = () => {
    const dias = estado.dias || diasAuto(sitios);
    estado.plan = repartir(sitios, dias);
    guardarEstado();
  };

  // Pone el plan guardado al día con lo que hay guardado en los mapas
  const sincronizar = (todoCargado) => {
    // En automático (sin días elegidos ni cambios a mano) se reparte de nuevo con lo que haya
    if (!estado.dias || !Array.isArray(estado.plan) || !estado.plan.length) return todoCargado ? recalcular() : (estado.plan = repartir(sitios, diasAuto(sitios)));
    let plan = estado.plan.map((d) => (Array.isArray(d) ? d.filter((k) => porClave.has(k) || (!todoCargado && typeof k === 'string')) : []));
    const enPlan = new Set(plan.flat());
    for (const s of sitios) {
      if (enPlan.has(s.clave)) continue;
      if (!insertar(plan, s, porClave)) return recalcular();
    }
    // Sin sitios guardados ya no hay viaje: se vuelve al reparto automático
    if (!plan.flat().length) return recalcular();
    estado.plan = plan;
    if (todoCargado) guardarEstado();
  };

  // ── Enlace para compartir: #v=zona:id,zona:id~zona:id (un día por «~») y &f=fecha de inicio ──
  // Los sitios propios van enteros en el enlace: p:lat;lon;nombre;nota
  const cod = (t) => encodeURIComponent(t).replace(/[~!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  const enlace = () => {
    const item = (k) => {
      const s = porClave.get(k);
      if (!s?.propio) return k;
      return `p:${s.lat};${s.lon};${cod(s.nombre)}${s.nota ? `;${cod(s.nota)}` : ''}`;
    };
    const v = estado.plan.map((d) => d.filter((k) => porClave.has(k)).map(item).join(',')).join('~');
    return `${location.origin}${location.pathname}#v=${v}${estado.inicio ? `&f=${estado.inicio}` : ''}`;
  };
  // Se lee a mano (no con URLSearchParams) para que las comas y «~» de los nombres, codificados, no partan nada
  const leerEnlace = () => {
    const h = location.hash.slice(1);
    if (!h.startsWith('v=')) return null;
    const partes = Object.fromEntries(h.split('&').map((x) => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)]));
    const dec = (t) => { try { return decodeURIComponent(t || ''); } catch { return ''; } };
    const propios = [];
    const plan = (partes.v || '').split('~').slice(0, 30).map((d) => d.split(',').map((k) => {
      if (k.startsWith('p:')) {
        const [lat, lon, nombre, nota] = k.slice(2).split(';');
        const p = limpiarPropio({ id: `c${propios.length}`, lat, lon, nombre: dec(nombre), nota: dec(nota) });
        if (!p || propios.length >= MAX_PROPIOS) return null;
        propios.push(p);
        return `p:${p.id}`;
      }
      const [z, id] = k.split(':');
      return ZONA.test(z || '') && ID.test(id || '') ? k : null;
    }).filter(Boolean).slice(0, 60));
    if (!plan.flat().length) return null;
    const f = dec(partes.f);
    return { dias: plan.length, inicio: /^\d{4}-\d{2}-\d{2}$/.test(f) ? f : '', plan, propios };
  };

  // ── Pintar ──
  const fecha = (d) => {
    if (!estado.inicio) return '';
    const f = new Date(`${estado.inicio}T12:00:00`);
    if (Number.isNaN(f.getTime())) return '';
    f.setDate(f.getDate() + d);
    return f.toLocaleDateString(lengua, { weekday: 'short', day: 'numeric', month: 'short' });
  };

  const rutaGoogle = (ps) => {
    const punto = (p) => `${p.lat},${p.lon}`;
    if (ps.length === 1) return `https://www.google.com/maps/search/?api=1&query=${punto(ps[0])}`;
    const medio = ps.slice(1, -1).slice(0, 9).map(punto).join('|');
    return `https://www.google.com/maps/dir/?api=1&origin=${punto(ps[0])}&destination=${punto(ps[ps.length - 1])}${medio ? `&waypoints=${encodeURIComponent(medio)}` : ''}`;
  };

  // Enlace al presupuesto con la zona que más días ocupa, los días y el mes de inicio (ver docs/presupuesto.md)
  const enlacePresupuesto = () => {
    const boton = $('[data-viaje-presupuesto]');
    if (!boton) return;
    const cuenta = {};
    estado.plan.forEach((dia) => {
      const zonas = new Set(dia.map((k) => porClave.get(k)?.zona).filter((z) => z && z !== 'propio'));
      zonas.forEach((z) => { cuenta[z] = (cuenta[z] || 0) + 1; });
    });
    const zona = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0]?.[0];
    const q = new URLSearchParams({ dias: estado.plan.length || 1 });
    if (zona) q.set('zona', zona);
    if (estado.inicio) q.set('mes', estado.inicio.slice(0, 7));
    boton.href = `../presupuesto/?${q}`;
  };

  const pintarLista = () => {
    const plan = estado.plan;
    enlacePresupuesto();
    const total = plan.flat().filter((k) => porClave.has(k)).length;
    cuenta.textContent = `${total === 1 ? T.unSitio : `${total} ${T.sitios}`} · ${plan.length === 1 ? T.unDia : `${plan.length} ${T.dias}`}`;
    const editable = !modoCompartido;
    lista.innerHTML = plan.map((dia, d) => {
      const ps = dia.map((k) => porClave.get(k)).filter(Boolean);
      const [fondo, letra] = color(d);
      let kms = 0;
      for (let i = 1; i < ps.length; i++) kms += km(ps[i - 1], ps[i]);
      const zonas = [...new Set(ps.map((p) => p.zonaNombre))].join(' · ');
      const cuando = fecha(d);
      return `<section class="viaje-dia" style="--dia: ${fondo}; --dia-letra: ${letra}" aria-labelledby="viaje-dia-${d}">
        <div class="viaje-dia-cabeza">
          <h3 id="viaje-dia-${d}"><span class="viaje-dia-num">${T.dia} ${d + 1}</span>${cuando ? ` <small>${esc(cuando)}</small>` : ''}</h3>
          ${ps.length ? `<p class="viaje-dia-datos">${esc(zonas)} · ${ps.length === 1 ? T.unSitio : `${ps.length} ${T.sitios}`}${ps.length > 1 ? ` · ${Math.round(kms)} ${T.km}` : ''}</p>` : ''}
          ${ps.length ? `<p class="viaje-dia-botones"><a class="mapa-boton mapa-boton--principal" href="${esc(rutaGoogle(ps))}" target="_blank" rel="noopener">${T.ruta}</a>${mapa ? `<button type="button" class="mapa-boton" data-ver-dia="${d}">${T.verMapa}</button>` : ''}</p>` : ''}
        </div>
        ${ps.length ? `<ol class="viaje-paradas">${ps.map((s, i) => {
          const primero = i === 0, ultimo = i === ps.length - 1;
          return `<li class="viaje-parada mapa-item--${esc(s.cat)}" data-clave="${esc(s.clave)}">
            <span class="viaje-parada-num" aria-hidden="true">${i + 1}</span>
            <span class="mapa-item-icono">${icono(s.cat)}</span>
            ${s.propio
              ? `<a class="viaje-parada-texto" href="https://www.google.com/maps/search/?api=1&amp;query=${s.lat},${s.lon}" target="_blank" rel="noopener" title="${esc(T.abrirGoogle)}"><b>${esc(s.nombre)}</b><small>${esc(s.lugar)}</small></a>`
              : `<a class="viaje-parada-texto" href="../mapa/${esc(s.zona)}/#${encodeURIComponent(s.id)}"><b>${esc(s.nombre)}</b><small>${esc(s.lugar)}</small></a>`}
            ${editable ? `<span class="viaje-parada-botones">
              <button type="button" data-mover="-1" aria-label="${esc(primero ? T.alDiaAnterior : T.subir)}: ${esc(s.nombre)}"${primero && d === 0 ? ' disabled' : ''}>↑</button>
              <button type="button" data-mover="1" aria-label="${esc(ultimo ? T.alDiaSiguiente : T.bajar)}: ${esc(s.nombre)}"${ultimo && d === plan.length - 1 ? ' disabled' : ''}>↓</button>
              <button type="button" data-quitar aria-label="${esc(T.quitar)}: ${esc(s.nombre)}">×</button> </span>` : ''}
          </li>`;
        }).join('')}</ol>` : `<p class="viaje-dia-libre">${T.diaLibre}</p>`}
      </section>`;
    }).join('');
  };

  // ── Mapa ──
  const iniciarMapa = () => {
    if (mapa || !window.maplibregl || typeof mapaEstilo !== 'function') return;
    try {
      mapa = new maplibregl.Map({
        container: lienzo,
        style: mapaEstilo(),
        center: [-3.7, 40.2],
        zoom: 5,
        maxZoom: 18,
        attributionControl: { compact: true, customAttribution: `<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · ${T.atribucion} <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">${T.osm}</a>` },
        dragRotate: false,
        pitchWithRotate: false
      });
    } catch {
      mapa = null;
      raiz.classList.add('mapa--sin-mapa');
      return;
    }
    mapa.touchZoomRotate.disableRotation();
    mapa.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
    mapa.on('error', () => {});
    mapa.on('load', pintarRutas);
    mapa.on('click', (e) => { if (anadiendo) marcar(e.lngLat.lat, e.lngLat.lng, false); });
  };

  const lineas = () => ({
    type: 'FeatureCollection',
    features: estado.plan.map((dia, d) => {
      const ps = dia.map((k) => porClave.get(k)).filter(Boolean);
      return { type: 'Feature', properties: { color: color(d)[0] }, geometry: { type: 'LineString', coordinates: ps.map((p) => [p.lon, p.lat]) } };
    }).filter((f) => f.geometry.coordinates.length > 1)
  });

  const pintarRutas = () => {
    if (!mapa?.isStyleLoaded()) return;
    const src = mapa.getSource('viaje');
    if (src) src.setData(lineas());
    else {
      mapa.addSource('viaje', { type: 'geojson', data: lineas() });
      mapa.addLayer({ id: 'viaje-borde', type: 'line', source: 'viaje', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#140c1c', 'line-width': 6 } });
      mapa.addLayer({ id: 'viaje-linea', type: 'line', source: 'viaje', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 3, 'line-dasharray': [2, 1.5] } });
    }
  };

  const pintarMapa = (encuadrar) => {
    if (!mapa) return;
    marcadores.forEach((m) => m.remove());
    marcadores = [];
    const caja = new maplibregl.LngLatBounds();
    estado.plan.forEach((dia, d) => {
      const [fondo, letra] = color(d);
      dia.map((k) => porClave.get(k)).filter(Boolean).forEach((s, i) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'viaje-pin';
        el.style.setProperty('--dia', fondo);
        el.style.setProperty('--dia-letra', letra);
        el.innerHTML = `<span>${s.propio ? '★ ' : ''}${d + 1}<small>.${i + 1}</small></span>`;
        if (s.propio) el.classList.add('viaje-pin--propio');
        el.setAttribute('aria-label', `${T.dia} ${d + 1}, ${i + 1}: ${s.nombre}`);
        el.title = s.nombre;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          const fila = lista.querySelector(`[data-clave="${CSS.escape(s.clave)}"]`);
          if (fila) {
            fila.scrollIntoView({ behavior: 'smooth', block: 'center' });
            fila.classList.add('viaje-parada--activa');
            setTimeout(() => fila.classList.remove('viaje-parada--activa'), 1600);
            fila.querySelector('a')?.focus({ preventScroll: true });
          }
        });
        marcadores.push(new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([s.lon, s.lat]).addTo(mapa));
        caja.extend([s.lon, s.lat]);
      });
    });
    pintarRutas();
    if (encuadrar && !caja.isEmpty()) mapa.fitBounds(caja, { padding: 60, maxZoom: 13, duration: 0 });
  };

  const verDia = (d) => {
    const ps = estado.plan[d].map((k) => porClave.get(k)).filter(Boolean);
    if (!mapa || !ps.length) return;
    const caja = new maplibregl.LngLatBounds();
    ps.forEach((p) => caja.extend([p.lon, p.lat]));
    mapa.fitBounds(caja, { padding: 70, maxZoom: 14 });
    if (window.matchMedia('(max-width: 820px)').matches) lienzo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const pintar = (encuadrar) => {
    const hay = estado.plan?.flat().some((k) => porClave.has(k));
    vacio.hidden = Boolean(hay) || anadiendo;
    cuerpo.hidden = !hay && !anadiendo;
    ajustes.hidden = !hay || Boolean(modoCompartido);
    raiz.querySelectorAll('[data-viaje-anadir]').forEach((b) => { b.hidden = Boolean(modoCompartido); });
    if (!hay && !anadiendo) return;
    iniciarMapa();
    if (hay) pintarLista();
    else { lista.innerHTML = ''; cuenta.textContent = ''; }
    pintarMapa(encuadrar && hay);
  };

  const pintarAjustes = () => {
    const auto = diasAuto(sitios);
    const max = Math.max(21, estado.plan.length);
    selDias.innerHTML = `<option value="">${T.automatico} (${auto})</option>` +
      Array.from({ length: max }, (_, i) => `<option value="${i + 1}">${i + 1 === 1 ? T.unDia : `${i + 1} ${T.dias}`}</option>`).join('');
    selDias.value = estado.dias ? String(estado.dias) : '';
    inInicio.value = estado.inicio || '';
  };

  // ── Acciones ──
  lista.addEventListener('click', (e) => {
    const ver = e.target.closest('[data-ver-dia]');
    if (ver) return verDia(Number(ver.dataset.verDia));
    const fila = e.target.closest('[data-clave]');
    if (!fila || modoCompartido) return;
    const clave = fila.dataset.clave;
    const plan = estado.plan;
    const d = plan.findIndex((dia) => dia.includes(clave));
    if (d < 0) return;
    const i = plan[d].indexOf(clave);
    const mover = e.target.closest('[data-mover]');
    if (mover) {
      const paso = Number(mover.dataset.mover);
      plan[d].splice(i, 1);
      if (paso < 0 && i === 0) plan[d - 1].push(clave);
      else if (paso > 0 && i === plan[d].length) plan[d + 1].unshift(clave);
      else plan[d].splice(i + paso, 0, clave);
      estado.dias = plan.length;
    } else if (e.target.closest('[data-quitar]')) {
      plan[d].splice(i, 1);
      const s = porClave.get(clave);
      if (s.propio) escribirPropios(leerPropios().filter((p) => p.id !== s.id));
      else {
        const k = PREFIJO + s.zona;
        escribir(k, [].concat(leer(k, [])).filter((id) => id !== s.id));
      }
      sitios = sitios.filter((x) => x.clave !== clave);
      porClave.delete(clave);
    } else return;
    guardarEstado();
    pintarAjustes();
    pintar(false);
    // El foco vuelve al mismo sitio (o al siguiente) para seguir moviéndolo con el teclado
    const boton = mover && lista.querySelector(`[data-clave="${CSS.escape(clave)}"] [data-mover="${mover.dataset.mover}"]`);
    (boton && !boton.disabled ? boton : lista.querySelector(`[data-clave="${CSS.escape(clave)}"] a`) || lista.querySelector('.viaje-parada a'))?.focus();
  });

  selDias.addEventListener('change', () => {
    estado.dias = Number(selDias.value) || null;
    recalcular();
    pintarAjustes();
    pintar(true);
  });

  inInicio.addEventListener('change', () => {
    estado.inicio = /^\d{4}-\d{2}-\d{2}$/.test(inInicio.value) ? inInicio.value : '';
    guardarEstado();
    pintarLista();
  });

  $('[data-viaje-reordenar]').addEventListener('click', () => {
    recalcular();
    pintarAjustes();
    pintar(true);
    estadoTexto.textContent = T.reordenado;
  });

  $('[data-viaje-compartir]').addEventListener('click', async (e) => {
    const url = enlace();
    if (navigator.share) {
      try { await navigator.share({ title: T.tituloCompartir, url }); } catch { /* cancelado */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); estadoTexto.textContent = T.enlaceCopiado; } catch { prompt(T.copiaEnlace, url); }
    e.currentTarget?.focus();
  });

  ajustes.addEventListener('submit', (e) => e.preventDefault());

  // Viaje compartido: se ve tal cual y se puede guardar (sustituyendo o añadiéndolo al propio)
  const pintarCompartido = (propios) => {
    const n = Object.values(propios).flat().length + leerPropios().length;
    compartido.innerHTML = `<h2>${T.compartidoTitulo}</h2>
      <p>${T.compartidoTexto}${n ? ` ${T.tienesUno} ${n === 1 ? T.unSitio : `${n} ${T.sitios}`}.` : ''}</p>
      <p class="viaje-compartido-botones">${n
        ? `<button type="button" class="mapa-boton mapa-boton--principal" data-usar="sustituir">${T.sustituir}</button>
           <button type="button" class="mapa-boton" data-usar="juntar">${T.juntar}</button>
           <button type="button" class="mapa-boton" data-usar="no">${T.volverAlMio}</button>`
        : `<button type="button" class="mapa-boton mapa-boton--principal" data-usar="sustituir">${T.guardarlo}</button>`}</p>`;
    compartido.hidden = false;
  };

  compartido.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-usar]');
    if (!b) return;
    const modo = b.dataset.usar;
    const viaje = modoCompartido;
    modoCompartido = null;
    compartido.hidden = true;
    compartido.innerHTML = '';
    history.replaceState(null, '', location.pathname + location.search);
    if (modo !== 'no') {
      // Los sitios propios del enlace pasan a ser tuyos, con un id nuevo
      const cambio = new Map();
      const mios = modo === 'sustituir' ? [] : leerPropios();
      for (const p of viaje.propios || []) {
        if (mios.length >= MAX_PROPIOS) break;
        const nuevo = { ...p, id: nuevoId() };
        mios.push(nuevo);
        cambio.set(`p:${p.id}`, `p:${nuevo.id}`);
      }
      escribirPropios(mios);
      const nuevas = viaje.plan.map((d) => d.filter((k) => porClave.has(k) && (!k.startsWith('p:') || cambio.has(k))).map((k) => cambio.get(k) || k));
      const propio = leer(CLAVE, {});
      if (modo === 'sustituir') {
        for (const z of Object.keys(guardadosPorZona())) escribir(PREFIJO + z, []);
        estado = { dias: nuevas.length, inicio: viaje.inicio, plan: nuevas };
      } else {
        const antes = Array.isArray(propio.plan) ? propio.plan : [];
        const ya = new Set(antes.flat());
        const extra = nuevas.map((d) => d.filter((k) => !ya.has(k))).filter((d) => d.length);
        estado = { dias: antes.length + extra.length, inicio: propio.inicio || viaje.inicio || '', plan: antes.concat(extra) };
      }
      for (const k of viaje.plan.flat()) {
        const s = porClave.get(k);
        if (!s || s.propio) continue;
        const clave = PREFIJO + s.zona;
        const ids = [].concat(leer(clave, []));
        if (!ids.includes(s.id)) escribir(clave, ids.concat(s.id));
      }
      escribir(CLAVE, estado);
    }
    await iniciar();
    if (modo !== 'no') estadoTexto.textContent = T.guardadoCompartido;
  });

  // ── Añadir un sitio tuyo (busca con Nominatim, de OpenStreetMap, o se marca en el mapa) ──
  const panel = $('[data-viaje-panel]');
  const form = $('form', panel);
  const ubicacion = $('[data-viaje-ubicacion]', panel);
  const estadoPanel = $('[data-viaje-panel-estado]', panel);
  const resultados = $('[data-viaje-resultados]', panel);

  const marcar = (lat, lon, volar) => {
    form.elements.lat.value = lat.toFixed(5);
    form.elements.lon.value = lon.toFixed(5);
    ubicacion.textContent = T.marcado;
    raiz.classList.remove('mapa--eligiendo');
    if (!mapa) return;
    if (!pinNuevo) {
      const el = document.createElement('div');
      el.className = 'mapa-pin mapa-pin--nuevo';
      el.innerHTML = icono('propio');
      pinNuevo = new maplibregl.Marker({ element: el, anchor: 'bottom', draggable: true }).setLngLat([lon, lat]).addTo(mapa);
      pinNuevo.on('dragend', () => { const ll = pinNuevo.getLngLat(); marcar(ll.lat, ll.lng, false); });
    } else pinNuevo.setLngLat([lon, lat]);
    if (volar) mapa.flyTo({ center: [lon, lat], zoom: Math.max(mapa.getZoom(), 13) });
  };

  const abrirPanel = () => {
    if (leerPropios().length >= MAX_PROPIOS) { estadoTexto.textContent = T.muchosPropios; return; }
    anadiendo = true;
    pintar(false);
    panel.hidden = false;
    form.reset();
    resultados.innerHTML = '';
    estadoPanel.textContent = '';
    ubicacion.textContent = T.tocaMapa;
    raiz.classList.add('mapa--proponiendo', 'mapa--eligiendo');
    mapa?.resize();
    form.elements.buscar.focus();
  };

  const cerrarPanel = () => {
    anadiendo = false;
    panel.hidden = true;
    raiz.classList.remove('mapa--proponiendo', 'mapa--eligiendo');
    if (pinNuevo) { pinNuevo.remove(); pinNuevo = null; }
    pintar(false);
  };

  raiz.querySelectorAll('[data-viaje-anadir]').forEach((b) => b.addEventListener('click', abrirPanel));
  $('[data-viaje-cerrar-panel]', panel).addEventListener('click', cerrarPanel);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && anadiendo) cerrarPanel(); });

  $('[data-viaje-buscar]', panel).addEventListener('click', async () => {
    const q = form.elements.buscar.value.trim();
    if (q.length < 2) return;
    resultados.innerHTML = '';
    estadoPanel.textContent = T.buscando;
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=es&accept-language=${lengua}&q=${encodeURIComponent(q)}`;
      const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(String(r.status));
      const lista = (await r.json()).filter((x) => Number.isFinite(Number(x.lat)) && Number.isFinite(Number(x.lon)));
      estadoPanel.textContent = lista.length ? '' : T.sinResultados;
      resultados.innerHTML = lista.map((x, i) => `<li><button type="button" data-resultado="${i}">${esc(x.display_name)}</button></li>`).join('');
      resultados.querySelectorAll('[data-resultado]').forEach((b) => b.addEventListener('click', () => {
        const x = lista[Number(b.dataset.resultado)];
        marcar(Number(x.lat), Number(x.lon), true);
        if (!form.elements.nombre.value.trim()) form.elements.nombre.value = String(x.name || x.display_name.split(',')[0]).slice(0, 80);
        resultados.innerHTML = '';
        form.elements.nombre.focus();
      }));
    } catch {
      estadoPanel.textContent = T.errorBuscar;
    }
  });
  // Intro en el buscador busca, no envía el formulario
  form.elements.buscar.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); $('[data-viaje-buscar]', panel).click(); }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = form.elements;
    if (!f.lat.value) { estadoPanel.textContent = T.faltaPunto; return; }
    if (!f.nombre.value.trim()) { estadoPanel.textContent = T.faltaNombre; f.nombre.focus(); return; }
    const p = limpiarPropio({ id: nuevoId(), nombre: f.nombre.value, nota: f.nota.value, lat: f.lat.value, lon: f.lon.value });
    if (!p) return;
    escribirPropios(leerPropios().concat(p));
    cerrarPanel();
    await iniciar();
    estadoTexto.textContent = T.anadido;
    const fila = lista.querySelector(`[data-clave="${CSS.escape(`p:${p.id}`)}"]`);
    fila?.scrollIntoView({ block: 'center' });
    fila?.querySelector('a')?.focus({ preventScroll: true });
  });

  // ── Arranque ──
  const iniciar = async () => {
    const recibido = leerEnlace();
    const propios = guardadosPorZona();
    modoCompartido = recibido;
    const fuente = recibido
      ? recibido.plan.flat().filter((k) => !k.startsWith('p:')).reduce((o, k) => { const [z, id] = k.split(':'); (o[z] ??= []).push(id); return o; }, {})
      : propios;
    const zonas = Object.keys(fuente);
    const resultados = await Promise.all(zonas.map(cargarZona));
    const todoCargado = resultados.every(Boolean);
    sitios = zonas.flatMap((z) => fuente[z].map((id) => sitioDe(z, id)).filter(Boolean));
    const catalogo = sitios.slice();
    for (const p of recibido ? recibido.propios : leerPropios()) sitios.push(sitioPropio(p, `p:${p.id}`, catalogo));
    porClave = new Map(sitios.map((s) => [s.clave, s]));
    estadoTexto.textContent = todoCargado ? '' : T.noCargado;

    if (recibido) {
      estado = { ...recibido };
      pintarCompartido(propios);
    } else {
      const guardado = leer(CLAVE, {});
      estado = {
        dias: Number.isInteger(guardado.dias) && guardado.dias > 0 ? Math.min(guardado.dias, 30) : null,
        inicio: typeof guardado.inicio === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(guardado.inicio) ? guardado.inicio : '',
        plan: Array.isArray(guardado.plan) ? guardado.plan : null
      };
      if (sitios.length) sincronizar(todoCargado);
      else estado.plan = [];
    }
    if (estado.plan?.length) pintarAjustes();
    pintar(true);
  };

  window.addEventListener('hashchange', () => { if (location.hash.startsWith('#v=')) iniciar(); });
  // Si se guarda o quita un sitio en otra pestaña, el viaje se pone al día
  window.addEventListener('storage', (e) => { if (!modoCompartido && (e.key?.startsWith(PREFIJO) || e.key === CLAVE_PROPIOS)) iniciar(); });
  iniciar();
})();
