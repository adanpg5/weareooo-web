// Pon aquí el correo de la agencia cuando exista: las postales se abrirán dirigidas a él.
const CONTACT_EMAIL = 'outofoffice.welcome@gmail.com';
// Dirección del Worker de precios (ver docs/backend-precios.md), sin barra final.
// Vacía, la web no pide precios de vuelos y enlaza a los buscadores como siempre.
// En la web publicada la rellena publicar.yml con la variable PRICES_API del repositorio.
const PRICES_API = 'https://weareooo-precios.outofoffice-welcome.workers.dev';
// ID de afiliado de Travelpayouts (marker). No es secreto: va en los enlaces.
// Vacío, los enlaces de alojamiento, alquiler de coche y excursiones van directos a cada web, sin comisión.
// En la web publicada lo rellena publicar.yml con la variable TRAVELPAYOUTS_MARKER del repositorio.
const TRAVELPAYOUTS_MARKER = '819003';
// Programas de Travelpayouts en los que ya está aprobado el marker, separados por comas
// (booking, discovercars, localrent, getyourguide). Un enlace a un programa sin aprobar da error 400
// («marker is not subscribed to campaign»), así que los que no están aquí van directos.
// En la web publicada lo rellena publicar.yml con la variable TRAVELPAYOUTS_PROGRAMS del repositorio.
const TRAVELPAYOUTS_PROGRAMS = '';
// Parámetros de afiliado de Ferryhopper, tal como salen en el enlace que da su panel de afiliados
// (lo que va detrás de «?», sin la «?»). Vacío, el enlace a Ferryhopper va directo, sin comisión.
// En la web publicada lo rellena publicar.yml con la variable FERRYHOPPER_REF del repositorio.
const FERRYHOPPER_REF = '';

/* Analítica sin cookies: cuenta qué isla se abre y a qué web se sale (ver docs/analitica.md).
   Solo envía el tipo de evento, la isla y el sitio, al Worker de precios; nada que identifique
   a la persona. No envía nada si el navegador pide no ser rastreado (Global Privacy Control o Do Not Track). */
const noTracking = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
const track = (tipo, isla, que = '', donde = '') => {
  if (!PRICES_API || noTracking || !navigator.sendBeacon) return;
  try {
    navigator.sendBeacon(`${PRICES_API}/evento`, JSON.stringify({ tipo, isla, que, donde }));
  } catch {}
};
const slug = (text) => String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
// Datos de cada destino: los deja su datos.js (canarias/datos.js, baleares/datos.js…) en
// window.DESTINOS antes de este script. La portada carga los de todos, para «Book now!».
const DESTINOS = window.DESTINOS || {};
const islands = {};
const plans = {};
Object.entries(DESTINOS).forEach(([destino, data]) => {
  Object.entries(data.islands).forEach(([id, island]) => { islands[id] = { ...island, destino }; });
  Object.assign(plans, data.plans);
});

// Ferryhopper compara todas las navieras. Página de ferris de cada isla:
// ferryhopper.com/es/ferries/spain/<id de la isla> (existen todas las de Canarias y Baleares).
const ferryhopperUrl = (id) => {
  const url = `https://www.ferryhopper.com/es/ferries/spain/${id}`;
  return FERRYHOPPER_REF ? `${url}?${FERRYHOPPER_REF}` : url;
};

// Ciudades de salida del selector de vuelos. Los códigos son los de Aviasales;
// isle es la isla o provincia en la que está el aeropuerto, para no buscar un vuelo a ella misma.
const FLIGHT_ORIGINS = [
  { code: 'MAD', name: 'Madrid', isle: 'madrid' },
  { code: 'BCN', name: 'Barcelona', isle: 'barcelona' },
  { code: 'VLC', name: 'Valencia', isle: 'valencia' },
  { code: 'SVQ', name: 'Sevilla', isle: 'sevilla' },
  { code: 'AGP', name: 'Málaga', isle: 'malaga' },
  { code: 'BIO', name: 'Bilbao', isle: 'bizkaia' },
  { code: 'TCI', name: 'Tenerife', isle: 'tenerife' },
  { code: 'LPA', name: 'Gran Canaria', isle: 'gran-canaria' },
  { code: 'PMI', name: 'Mallorca', isle: 'mallorca' }
];

// Alquiler de coche: programas de Travelpayouts. host y promo son los del enlace de ejemplo
// de cada programa en Travelpayouts (Herramientas → Enlaces); hay que estar unido a cada uno.
// En Discover Cars cada isla es una ruta entera: spain-canary-islands/tenerife, spain-balearic-islands/mallorca.
const DISCOVER_CARS = { id: 'discovercars', name: 'Discover Cars', host: 'c117', promo: 3555, url: (path) => `https://www.discovercars.com/es/${path}` };
// Cicar es canaria, está en las siete islas con aeropuerto y no tiene programa de afiliados: enlace directo.
const CICAR = { name: 'Cicar', url: (slug) => `https://www.cicar.com/ES/alquiler-coches-${slug}` };
const LOCALRENT = { id: 'localrent', name: 'Localrent', host: 'c87', promo: 2043, url: (slug) => `https://localrent.com/es/spain/${slug}/` };

// Alojamiento: Booking.com también es programa de Travelpayouts (campaign_id 84, p 2076, del enlace de ejemplo).
// Se busca por región (dest_id de booking.com/region/es/<isla>.es.html) para que salga toda la isla y no solo
// la capital; ht_id=223 es el filtro «Casas rurales». La Graciosa no es región en Booking: se busca Caleta de Sebo.
const BOOKING = {
  id: 'booking', name: 'Booking.com', host: 'c84', promo: 2076,
  url: ({ region, search }, filter) => `https://www.booking.com/searchresults.es.html?${new URLSearchParams({
    ...(region ? { dest_id: region, dest_type: 'region' } : { ss: search }), ...(filter && { nflt: filter })
  })}`
};
const RURAL_HOUSES = 'ht_id=223';

const joined = (program) => Boolean(TRAVELPAYOUTS_MARKER)
  && TRAVELPAYOUTS_PROGRAMS.split(',').map((id) => id.trim()).includes(program.id);
const affiliate = (program, url) => (joined(program)
  ? `https://${program.host}.travelpayouts.com/click?${new URLSearchParams({
    shmarker: TRAVELPAYOUTS_MARKER, promo_id: program.promo, source_type: 'customlink', type: 'click', custom_url: url
  })}`
  : url);

// Excursiones y actividades: GetYourGuide por Travelpayouts. A diferencia de los de coche, este
// programa usa el enlace nuevo de Travelpayouts (tp.media/r), con promo_id (p) y campaign_id
// sacados de un enlace creado en el panel (Herramientas → Enlaces); hay que estar unido al programa.
// Cada página es una zona (-lNNN) o una categoría de una isla (-tcNN) de getyourguide.com/es-es.
const GETYOURGUIDE = { id: 'getyourguide', name: 'GetYourGuide', promo: 3965, campaign: 108, url: (path) => `https://www.getyourguide.com/es-es/${path}/` };
const tpMedia = (program, url) => (joined(program)
  ? `https://tp.media/r?${new URLSearchParams({ campaign_id: program.campaign, marker: TRAVELPAYOUTS_MARKER, p: program.promo, u: url })}`
  : url);

/* Menú */
const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#main-nav');
const setMenu = (open) => {
  menu.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
};
// Las páginas con cabecera de guía («¿Dónde voy en…?») no tienen menú desplegable
menuButton?.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu?.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

/* Texto que se va encendiendo y titulares letra a letra */
const wordSpans = [];
document.querySelectorAll('[data-words]').forEach((node) => {
  const words = node.textContent.trim().split(/\s+/);
  node.textContent = '';
  words.forEach((word, index) => {
    const span = document.createElement('span');
    span.className = 'w';
    span.textContent = word;
    node.append(span, index < words.length - 1 ? ' ' : '');
    wordSpans.push(span);
  });
});

document.querySelectorAll('[data-letters]').forEach((node) => {
  const text = node.textContent;
  node.setAttribute('aria-label', text);
  node.textContent = '';
  [...text].forEach((letter, index) => {
    const span = document.createElement('span');
    span.textContent = letter;
    span.setAttribute('aria-hidden', 'true');
    span.style.setProperty('--o', (index + 1) / text.length);
    node.append(span);
  });
});

/* Scroll: un único bucle reparte el progreso de cada sección */
const scrollers = [...document.querySelectorAll('[data-scroll]')];
const stages = scrollers.filter((el) => el.classList.contains('stage'));
const stacked = matchMedia('(min-width: 1000px) and (min-height: 640px)');
const tenerife = document.querySelector('#tenerife');
const altimeter = document.querySelector('[data-alti]');
const railLinks = new Map([...document.querySelectorAll('[data-rail]')].map((link) => [link.dataset.rail, link]));
const rail = document.querySelector('.rail');
const islandsSection = document.querySelector('#islas');
const manifesto = document.querySelector('.manifesto');
const leanTarget = document.querySelector('[data-lean]');
let lastY = scrollY;
let velocity = 0;
let ticking = false;

const formatMeters = (value) => String(value).replace(/\B(?=(\d{3})+$)/g, '.');

const onScroll = () => {
  ticking = false;
  const vh = innerHeight;
  let current = null;

  scrollers.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (stages.includes(el) && rect.top <= vh * .5) current = el.dataset.isle;
    if (rect.bottom < -vh || rect.top > vh * 1.5) return;
    const travel = stages.includes(el) && stacked.matches ? vh * 1.35 : vh + rect.height;
    el.style.setProperty('--p', clamp((vh - rect.top) / travel).toFixed(3));
  });

  railLinks.forEach((link, id) => {
    if (id === current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  if (rail && islandsSection) {
    const islandsRect = islandsSection.getBoundingClientRect();
    rail.classList.toggle('show', islandsRect.top < vh * .4 && islandsRect.bottom > vh * .6);
  }

  if (altimeter && tenerife) altimeter.textContent = formatMeters(Math.round(Number(tenerife.style.getPropertyValue('--p') || 0) * 3715));

  if (wordSpans.length) {
    const rect = manifesto.getBoundingClientRect();
    const lit = clamp((vh * .85 - rect.top) / (vh * .75)) * wordSpans.length;
    wordSpans.forEach((span, index) => span.classList.toggle('on', index < lit));
  }

  if (!reduceMotion) {
    velocity += (scrollY - lastY - velocity) * .2;
    lastY = scrollY;
    leanTarget?.style.setProperty('--gust', clamp(velocity / 60, -1, 1).toFixed(3));
    document.documentElement.style.setProperty('--tick', `${(scrollY * -.25).toFixed(1)}px`);
  }
};

const requestScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(onScroll);
};
addEventListener('scroll', requestScroll, { passive: true });
addEventListener('resize', requestScroll);
onScroll();

/* Lanzarote: el color está debajo de la lupa */
const lensStage = document.querySelector('[data-lens]');
if (lensStage) {
  const poster = lensStage.querySelector('.poster');
  let lastMove = 0;
  poster.addEventListener('pointermove', (event) => {
    const rect = poster.getBoundingClientRect();
    poster.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    poster.style.setProperty('--my', `${event.clientY - rect.top}px`);
    lastMove = performance.now();
  });
  if (!reduceMotion) {
    const drift = (time) => {
      const rect = poster.getBoundingClientRect();
      if (time - lastMove > 2500 && rect.bottom > 0 && rect.top < innerHeight) {
        poster.style.setProperty('--mx', `${rect.width * (.6 + .28 * Math.sin(time / 2600))}px`);
        poster.style.setProperty('--my', `${rect.height * (.5 + .26 * Math.cos(time / 1900))}px`);
      }
      requestAnimationFrame(drift);
    };
    requestAnimationFrame(drift);
  }
}

/* Fuerteventura: el viento empuja el titular */
const windStage = document.querySelector('[data-wind]');
if (windStage && !reduceMotion) {
  const poster = windStage.querySelector('.poster');
  let target = 0;
  let wind = 0;
  let running = false;
  const blow = () => {
    wind += (target - wind) * .06;
    poster.style.setProperty('--w', wind.toFixed(3));
    if (Math.abs(target - wind) > .002) requestAnimationFrame(blow);
    else running = false;
  };
  poster.addEventListener('pointermove', (event) => {
    const rect = poster.getBoundingClientRect();
    target = (event.clientX - rect.left) / rect.width * 2 - 1;
    if (!running) {
      running = true;
      requestAnimationFrame(blow);
    }
  });
}

/* La Palma: estrellas y apagón */
const stars = document.querySelector('.stars');
if (stars) {
  const svgNS = 'http://www.w3.org/2000/svg';
  stars.setAttribute('viewBox', '0 0 1000 700');
  stars.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  let seed = 28;
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (let index = 0; index < 190; index += 1) {
    const star = document.createElementNS(svgNS, 'circle');
    star.setAttribute('cx', (random() * 1000).toFixed(1));
    star.setAttribute('cy', (random() * 700).toFixed(1));
    star.setAttribute('r', (random() ** 3 * 2.4 + .5).toFixed(2));
    if (index % 7 === 0) star.classList.add('twinkle');
    star.style.animationDelay = `${(random() * 4).toFixed(2)}s`;
    stars.append(star);
  }
}
const nightButton = document.querySelector('[data-night]');
nightButton?.addEventListener('click', () => {
  const night = nightButton.getAttribute('aria-pressed') !== 'true';
  nightButton.setAttribute('aria-pressed', String(night));
  nightButton.textContent = night ? 'Enciende la luz' : 'Apaga la luz';
  nightButton.closest('.poster').classList.toggle('night', night);
});

/* La Gomera: un silbido sintetizado, y su dibujo */
const whistleButton = document.querySelector('[data-whistle]');
const whistlePath = document.querySelector('.whistle path');
const whistleTune = [[0, 1500], [.18, 2300], [.32, 2300], [.5, 1400], [.62, 1400], [.8, 2600], [.95, 2100], [1.1, 2500], [1.4, 1300]];
if (whistlePath) {
  whistlePath.setAttribute('d', whistleTune.map(([time, hz], index) => `${index ? 'L' : 'M'}${(time / 1.4 * 400).toFixed(1)} ${(55 - (hz - 1300) / 1300 * 50).toFixed(1)}`).join(''));
  whistlePath.setAttribute('pathLength', '1');
}
let audioContext;
whistleButton?.addEventListener('click', async () => {
  audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
  await audioContext.resume();
  const now = audioContext.currentTime + .03;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(whistleTune[0][1], now);
  whistleTune.slice(1).forEach(([time, hz]) => oscillator.frequency.linearRampToValueAtTime(hz, now + time));
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(.18, now + .05);
  gain.gain.setValueAtTime(.18, now + 1.3);
  gain.gain.linearRampToValueAtTime(0, now + 1.4);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 1.45);
  const svg = whistlePath.closest('svg');
  svg.classList.remove('play');
  svg.getBoundingClientRect();
  svg.classList.add('play');
});

/* Pestañas con flechas de teclado, compartido por el pasaje y la libreta */
const arrowTabs = (tabs, event) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const next = tabs[(tabs.indexOf(event.currentTarget) + step + tabs.length) % tabs.length];
  next.focus();
  next.click();
};

/* Filas de enlaces a otras webs, compartidas por el pasaje y «Book now!» */
const externalRow = (href, label, title, detail, action, sponsored = false) => {
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = sponsored ? 'sponsored noreferrer' : 'noreferrer';
  link.className = 'row';
  link.dataset.go = slug(title);
  link.setAttribute('aria-label', label);
  const text = document.createElement('span');
  const strong = document.createElement('b');
  strong.textContent = title;
  const small = document.createElement('small');
  small.textContent = detail;
  text.append(strong, small);
  const tag = document.createElement('strong');
  tag.textContent = action;
  link.append(text, tag);
  return link;
};

const showPrice = (row, price) => {
  const tag = document.createElement('i');
  tag.className = 'price';
  tag.textContent = price;
  row.firstElementChild.append(tag);
  row.setAttribute('aria-label', `${row.getAttribute('aria-label')}. ${price}`);
};

/* Descuento de residente: quien vive en Canarias o en Baleares paga el 75 % menos de la tarifa en los
   vuelos y barcos entre su comunidad y el resto de España, y entre sus islas (Real Decreto 1316/2001).
   Las tasas del aeropuerto o del puerto se pagan enteras. Los comparadores enseñan el precio sin descuento:
   aquí se calcula aparte, aproximado. La elección se recuerda en el navegador, como la ciudad de salida,
   y se puede pasar en el enlace (?residente=canarias). Ver docs/residente.md */
const RESIDENT_KEY = 'residente';
const RESIDENCES = { canarias: 'Canarias', baleares: 'Baleares' };
// Tasas de un vuelo nacional por trayecto, más o menos: se restan antes de descontar el 75 %
const RESIDENT_FLIGHT_TAXES = 12;
const residentSelects = new Set();
const residentListeners = new Set();

const readResident = () => {
  const asked = new URLSearchParams(location.search).get('residente');
  if (asked !== null) return RESIDENCES[asked] ? asked : '';
  try {
    const saved = localStorage.getItem(RESIDENT_KEY);
    if (RESIDENCES[saved]) return saved;
  } catch {}
  return '';
};
let resident = readResident();

const setResident = (value) => {
  resident = RESIDENCES[value] ? value : '';
  try {
    if (resident) localStorage.setItem(RESIDENT_KEY, resident);
    else localStorage.removeItem(RESIDENT_KEY);
  } catch {}
  residentSelects.forEach((select) => { select.value = resident; });
  residentListeners.forEach((listener) => listener());
};

// Comunidad (canarias, baleares…) de un aeropuerto de la web o de una ciudad de salida
const airportRegion = (code) => {
  const origin = FLIGHT_ORIGINS.find((item) => item.code === code);
  if (origin) return islands[origin.isle]?.destino || '';
  const island = Object.values(islands).find((item) => item.airports.some((airport) => airport.code === code));
  return island?.destino || '';
};
const flightHasDiscount = (from, to) => Boolean(resident) && [airportRegion(from), airportRegion(to)].includes(resident);
const islandHasDiscount = (id) => Boolean(resident) && islands[id]?.destino === resident;

// Precio con descuento, aproximado: el 75 % fuera de la tarifa (precio menos tasas) y las tasas enteras
const residentFlightPrice = (price, legs = 1) => {
  const taxes = RESIDENT_FLIGHT_TAXES * legs;
  return price <= taxes ? price : Math.round((price - taxes) * .25 + taxes);
};
const residentFerryPrice = (price) => Math.max(1, Math.round(price * .25));

const showResidentPrice = (row, text) => {
  const tag = document.createElement('i');
  tag.className = 'price price-resident';
  tag.textContent = text;
  row.firstElementChild.append(tag);
  row.setAttribute('aria-label', `${row.getAttribute('aria-label')}. ${text}`);
};

// Selector «Soy residente…»: uno en cada panel que lo usa, todos sincronizados
const residentField = (onChange) => {
  const label = document.createElement('label');
  label.className = 'ticket-origin resident-field';
  const select = document.createElement('select');
  select.append(new Option('No soy residente', ''),
    ...Object.entries(RESIDENCES).map(([id, name]) => new Option(`Residente en ${name}`, id)));
  select.value = resident;
  select.addEventListener('change', () => setResident(select.value));
  label.append('Descuento ', select);
  residentSelects.add(select);
  if (onChange) residentListeners.add(onChange);
  return label;
};

const residentNote = () => {
  const note = document.createElement('p');
  note.className = 'ticket-source resident-note';
  note.hidden = true;
  return note;
};
const RESIDENT_FLIGHT_NOTE = `Con descuento de residente: precio aproximado, con el 75 % menos de la tarifa y unos ${RESIDENT_FLIGHT_TAXES} € de tasas por trayecto, que se pagan enteras. Los comparadores enseñan el precio sin descuento: se aplica al comprar, en la web de la aerolínea o de la agencia, con tu DNI o NIE.`;

/* Vuelos: ciudad de salida (se recuerda entre páginas) y precios orientativos del Worker */
const ORIGIN_KEY = 'origen-vuelos';
const dayFormat = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const priceCache = new Map();
const originOptions = () => FLIGHT_ORIGINS.map((origin) => new Option(origin.name, origin.code));

const savedOrigin = () => {
  try {
    const saved = localStorage.getItem(ORIGIN_KEY);
    if (FLIGHT_ORIGINS.some((origin) => origin.code === saved)) return saved;
  } catch {}
  return FLIGHT_ORIGINS[0].code;
};

const saveOrigin = (code) => {
  try {
    localStorage.setItem(ORIGIN_KEY, code);
  } catch {}
};

// trip (opcional, de «Book now!»): { out: 'AAAA-MM-DD', back: 'AAAA-MM-DD' o '' si es solo ida }
const tripQuery = (trip) => (trip ? `&ida=${trip.out}${trip.back ? `&vuelta=${trip.back}` : ''}` : '');

const fetchPrice = (origin, destination, trip) => {
  const key = `${origin}-${destination}${tripQuery(trip)}`;
  if (!priceCache.has(key)) {
    const request = fetch(`${PRICES_API}/precios?origen=${origin}&destino=${destination}${tripQuery(trip)}`, { signal: AbortSignal.timeout(8000) })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((data) => {
        if (!data) priceCache.delete(key);
        return data;
      });
    priceCache.set(key, request);
  }
  return priceCache.get(key);
};

// Búsqueda de Aviasales con fechas: /search/MAD0804ACE16041 (origen, ida DDMM, destino, vuelta DDMM, 1 persona)
const ddmm = (date) => date.slice(8, 10) + date.slice(5, 7);
const aviasalesSearch = (origin, destination, trip) => {
  const url = new URL(`https://www.aviasales.com/search/${origin}${ddmm(trip.out)}${destination}${trip.back ? ddmm(trip.back) : ''}1`);
  if (TRAVELPAYOUTS_MARKER) url.searchParams.set('marker', TRAVELPAYOUTS_MARKER);
  return url.toString();
};

// Pinta en container las filas de vuelo desde originCode a cada aeropuerto de la isla id.
// token evita que un precio que llega tarde se pinte sobre una búsqueda más nueva.
// Con trip (fechas de «Book now!») las filas buscan esas fechas y el precio es el de esas fechas.
const renderFlights = (container, note, originCode, id, token, sameIslandHint, trip = null) => {
  const island = islands[id];
  const origin = FLIGHT_ORIGINS.find((item) => item.code === originCode);
  const current = ++token.value;
  note.hidden = true;

  // En la península varias provincias comparten aeropuerto (Córdoba y Huelva vuelan a Sevilla):
  // no se busca un vuelo desde la ciudad de salida a ella misma
  const airports = island.airports.filter((airport) => airport.code !== origin.code);
  if (origin.isle === id || !airports.length) {
    const sameIsland = document.createElement('p');
    sameIsland.className = 'rows-note';
    sameIsland.textContent = origin.isle === id
      ? `Ya sales desde ${island.name}. ${sameIslandHint}`
      : `Para ${island.name} se vuela a ${origin.name}, y ya sales desde allí. ${sameIslandHint}`;
    container.replaceChildren(sameIsland);
    return;
  }

  // Nota del descuento de residente, si alguna fila lo tiene (va justo después de las filas)
  const discountNote = container.nextElementSibling?.classList.contains('resident-note') ? container.nextElementSibling : null;
  if (discountNote) {
    discountNote.hidden = !airports.some((airport) => flightHasDiscount(origin.code, airport.code));
    discountNote.textContent = PRICES_API ? RESIDENT_FLIGHT_NOTE
      : 'Con tu descuento de residente pagarás el 75 % menos de la tarifa; las tasas, enteras. Se aplica al comprar, en la web de la aerolínea o de la agencia, con tu DNI o NIE.';
  }

  container.replaceChildren(...airports.map((airport) => {
    const row = trip
      ? externalRow(aviasalesSearch(origin.code, airport.code, trip),
        `Buscar vuelos de ${origin.name} a ${airport.name} ${trip.back ? 'de ida y vuelta' : 'de solo ida'} para tus fechas`,
        airport.code, airport.name, 'Ver vuelos', Boolean(TRAVELPAYOUTS_MARKER))
      : externalRow(
        `https://www.google.com/travel/flights?q=${encodeURIComponent(`flights from ${origin.name} to ${airport.code}`)}`,
        `Buscar vuelos de ${origin.name} a ${airport.name}`, airport.code, airport.name, 'Ver vuelos'
      );
    row.dataset.go = trip ? 'aviasales' : 'google-flights';
    if (trip) row.dataset.trip = trip.back ? 'ida-vuelta' : 'ida';
    row.dataset.where = `${origin.code}-${airport.code}`.toLowerCase();
    if (PRICES_API) {
      fetchPrice(origin.code, airport.code, trip).then((data) => {
        const best = data?.mejor;
        if (current !== token.value || !best) return;
        // Un Worker sin fechas devolvería el más barato de tres meses: solo vale si responde a estas fechas
        if (trip && (data.ida !== trip.out || (data.vuelta || '') !== trip.back)) return;
        const stops = best.escalas === 0 ? 'directo' : best.escalas > 0 ? `${best.escalas} escala${best.escalas > 1 ? 's' : ''}` : '';
        const price = trip
          ? [`${trip.back ? 'Ida y vuelta' : 'Solo ida'} desde ${best.precio} €`, stops]
          : [`Desde ${best.precio} €`, best.fecha && `el ${dayFormat.format(new Date(best.fecha))}`, stops];
        showPrice(row, price.filter(Boolean).join(' · '));
        if (flightHasDiscount(origin.code, airport.code)) {
          showResidentPrice(row, `Residente: unos ${residentFlightPrice(best.precio, trip?.back ? 2 : 1)} €`);
        }
        if (best.enlace) {
          row.href = best.enlace;
          row.dataset.go = 'aviasales';
        }
        note.hidden = false;
      });
    }
    return row;
  }));
};

/* Pasaje: cómo llegar, dónde dormir, coche y qué hacer. Solo en las páginas de destino.
   Las islas tienen pestaña de ferris; la península (provincias), de tren y bus */
const ticket = document.querySelector('#ticket');
const flightOrigin = document.querySelector('#flight-origin');

if (ticket) {
  const flightRoutes = document.querySelector('#flight-routes');
  const flightNote = document.querySelector('#flight-price-note');
  const ferryRoutes = document.querySelector('#ferry-routes');
  const ferryNote = document.querySelector('#ferry-price-note');
  const trainRoutes = document.querySelector('#train-routes');
  const stayCards = document.querySelector('#stay-cards');
  const carRows = document.querySelector('#car-rows');
  const planRows = document.querySelector('#plan-rows');
  const ticketTabs = [...ticket.querySelectorAll('.ticket-tab')];
  const ticketFlights = { value: 0 };

  flightOrigin.replaceChildren(...originOptions());
  flightOrigin.value = savedOrigin();
  // Descuento de residente en vuelos y ferris
  const refillTicket = () => {
    if (ticket.open) fillTicket(ticket.dataset.isle);
  };
  flightOrigin.closest('label').after(residentField(refillTicket));
  flightRoutes.after(residentNote());
  const ferryResidentNote = residentNote();
  if (ferryRoutes) {
    ferryRoutes.before(residentField());
    ferryRoutes.after(ferryResidentNote);
  }

  const fillFlights = (id) => renderFlights(flightRoutes, flightNote, flightOrigin.value, id, ticketFlights,
    islands[id].ferry ? 'Elige otra ciudad de salida o mira los ferries.' : 'Elige otra ciudad de salida o mira el tren y el autobús.');

  flightOrigin.addEventListener('change', () => {
    saveOrigin(flightOrigin.value);
    fillFlights(ticket.dataset.isle);
  });

  const fillTicket = (id) => {
    const island = islands[id];
    const checked = DESTINOS[island.destino].faresChecked;
    // «isla» en Canarias y Baleares, «provincia» en la península
    const zone = DESTINOS[island.destino].zone || 'isla';
    ticket.dataset.isle = id;
    document.querySelector('#ticket-title').textContent = island.name;
    document.querySelector('#ticket-shape').setAttribute('href', `#i-${id}`);
    document.querySelector('#ticket-intro').textContent = island.intro
      || (island.ferry
        ? `Compara vuelos y ferries hasta ${island.name}, busca dónde dormir, alquila coche y elige qué hacer.`
        : `Compara vuelos, trenes y autobuses hasta ${island.name}, busca dónde dormir, alquila coche y elige qué hacer.`);

    fillFlights(id);

    // Tren y bus (península): una fila por compañía y trayecto, como los ferris
    if (trainRoutes && island.train) {
      trainRoutes.replaceChildren(...island.train.flatMap((route) => route.via.map((company) => externalRow(
        company.url, `Consultar ${company.operator}: ${route.origin}`, company.operator,
        `${route.origin}${route.time ? `, ${route.time}` : ''}. Llega a ${route.station}.`, 'Ver horarios'
      ))));
    }

    // Precio de ferry solo donde se ha revisado a mano (faresChecked en los datos del destino)
    if (ferryRoutes && island.ferry) {
      ferryNote.textContent = `${checked ? `Precios orientativos por persona y trayecto, revisados en ${checked}. ` : ''}Comprueba ruta, escalas, horarios, plazas y precio final en cada naviera.${FERRYHOPPER_REF ? ' Si reservas desde Ferryhopper, la web puede llevarse una comisión; a ti no te cuesta más.' : ''}`;
      ferryRoutes.replaceChildren(externalRow(ferryhopperUrl(id), `Comparar ferris a ${island.name} en Ferryhopper`, 'Ferryhopper',
        'Compara todas las navieras, con horarios y precio para tus fechas.', 'Comparar', Boolean(FERRYHOPPER_REF)),
      ...island.ferry.flatMap((route) => route.via.map((company) => {
        const row = externalRow(
          company.url, `Consultar ${company.operator}: ${route.origin}`, company.operator, `${route.origin}. Llega a ${route.ports}.`, 'Ver rutas'
        );
        if (company.from) showPrice(row, `Desde ${company.from} €`);
        if (company.from && islandHasDiscount(id)) showResidentPrice(row, `Residente: unos ${residentFerryPrice(company.from)} €`);
        return row;
      })));
      ferryResidentNote.hidden = !islandHasDiscount(id);
      ferryResidentNote.textContent = `Con descuento de residente: 75 % menos sobre el precio orientativo, aproximado. Las navieras y Ferryhopper lo aplican al reservar, con tu DNI o NIE y el certificado de residencia si te lo piden.`;
    }

    const sponsored = joined(BOOKING);
    // Los títulos dicen el tipo de alojamiento; data-go, la web a la que se sale (para la analítica).
    const goTo = (go, row) => Object.assign(row.dataset, { go }) && row;
    const stayLinks = [
      goTo('booking', externalRow(affiliate(BOOKING, BOOKING.url(island.booking)),
        `Buscar hoteles y apartamentos en ${island.name} en Booking.com`, 'Hoteles y apartamentos',
        `En Booking.com, de toda la ${zone}.`, 'Elegir fechas', sponsored))
    ];
    if (island.booking.region) {
      stayLinks.push(goTo('booking-casas-rurales', externalRow(affiliate(BOOKING, BOOKING.url(island.booking, RURAL_HOUSES)),
        `Buscar casas rurales en ${island.name} en Booking.com`, 'Casas rurales',
        'En Booking.com. Fincas y casas de campo, muchas en el interior.', 'Elegir fechas', sponsored)));
    }
    stayLinks.push(goTo('airbnb', externalRow(`https://www.airbnb.es/s/${island.airbnb}/homes`,
      `Buscar casas de particulares en ${island.name} en Airbnb`, 'Casas de particulares', 'En Airbnb. Casas y apartamentos enteros o habitaciones.', 'Elegir fechas')));
    stayCards.replaceChildren(...stayLinks);

    // Coche: Cicar solo donde está (Canarias); car.note explica por qué hay que alquilar en otra isla
    const car = island.car;
    const where = car.via || island.name;
    const carLinks = [];
    if (car.cicar) {
      carLinks.push(externalRow(CICAR.url(car.cicar), `Alquilar coche en ${where} en Cicar`, CICAR.name,
        'La de aquí. Seguro a todo riesgo sin franquicia y conductor adicional incluidos.', 'Ver coches'));
    }
    carLinks.push(externalRow(affiliate(DISCOVER_CARS, DISCOVER_CARS.url(car.discovercars)),
      `Comparar alquiler de coche en ${where} en Discover Cars`, DISCOVER_CARS.name,
      'Compara las grandes y las locales, recogida en el aeropuerto.', 'Ver coches', joined(DISCOVER_CARS)));
    if (car.localrent) {
      carLinks.push(externalRow(affiliate(LOCALRENT, LOCALRENT.url(car.localrent)),
        `Alquilar coche en ${where} con empresas locales en Localrent`, LOCALRENT.name,
        `Empresas de la ${zone}, muchas sin fianza.`, 'Ver coches', joined(LOCALRENT)));
    }
    if (car.note) {
      const note = document.createElement('p');
      note.className = 'rows-note';
      note.textContent = car.note;
      carLinks.unshift(note);
    }
    carRows.replaceChildren(...carLinks);

    // Excursiones: data-go es GetYourGuide y data-where, el plan (plan-el-teide, plan-todo), para la analítica.
    const plan = plans[id];
    const planSponsored = joined(GETYOURGUIDE);
    const withPlan = (row, where) => Object.assign(row.dataset, { go: 'getyourguide', where }) && row;
    planRows.replaceChildren(
      ...plan.list.map(([title, detail, path]) => withPlan(externalRow(tpMedia(GETYOURGUIDE, GETYOURGUIDE.url(path)),
        `${title} en ${island.name}: ver excursiones en GetYourGuide`, title, detail, 'Ver planes', planSponsored), slug(`plan ${title}`))),
      withPlan(externalRow(tpMedia(GETYOURGUIDE, GETYOURGUIDE.url(plan.all)),
        `Todas las excursiones y actividades en ${island.name} en GetYourGuide`, `Todo en ${island.name}`,
        'Excursiones, entradas y actividades, con cancelación gratis en la mayoría.', 'Ver todo', planSponsored), 'plan-todo')
    );
  };

  const selectTicketTab = (tab) => {
    ticketTabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.querySelector(`#${item.getAttribute('aria-controls')}`).hidden = !selected;
    });
  };

  ticketTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectTicketTab(tab));
    tab.addEventListener('keydown', (event) => arrowTabs(ticketTabs, event));
  });

  const openTicket = (id) => {
    fillTicket(id);
    track('isla', id, 'pasaje');
    selectTicketTab(ticketTabs[0]);
    ticket.showModal();
  };

  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-open]');
    if (opener) openTicket(opener.dataset.open);
  });
}

/* Book now!: buscador de vuelos del menú, con origen y destino. En la portada
   salen las islas de todos los destinos, agrupadas */
const booker = document.querySelector('#booker');
const bookOrigin = document.querySelector('#book-origin');
const bookDestination = document.querySelector('#book-destination');
const bookRoutes = document.querySelector('#book-routes');
const bookNote = document.querySelector('#book-price-note');
const bookFlights = { value: 0 };

if (bookOrigin) {
  bookOrigin.closest('.booker-fields').after(residentField(() => {
    if (booker.open) fillBooker();
  }));
  bookRoutes.after(residentNote());
}

const islandOption = (id) => new Option(islands[id].flightVia ? `${islands[id].name} (vía ${islands[id].flightVia})` : islands[id].name, id);
bookOrigin.replaceChildren(...originOptions());
const destinos = Object.entries(DESTINOS);
bookDestination.replaceChildren(...(destinos.length > 1
  ? destinos.map(([, data]) => {
    const group = document.createElement('optgroup');
    group.label = data.name;
    group.append(...Object.keys(data.islands).map(islandOption));
    return group;
  })
  : Object.keys(islands).map(islandOption)));

// Ida y vuelta o solo ida, y fechas. Sin fechas completas se busca como antes: el más barato de tres meses
const tripTypes = [...booker.querySelectorAll('[name="book-trip"]')];
const bookOut = document.querySelector('#book-out');
const bookBack = document.querySelector('#book-back');
const bookBackField = document.querySelector('#book-back-field');
const bookHint = document.querySelector('#book-hint');
const isoDay = (date) => date.toISOString().slice(0, 10);

const bookTrip = () => {
  const oneWay = tripTypes.find((input) => input.checked)?.value === 'ida';
  bookBackField.hidden = oneWay;
  const today = isoDay(new Date(Date.now() - new Date().getTimezoneOffset() * 60000));
  const last = new Date(`${today}T00:00:00Z`);
  last.setUTCFullYear(last.getUTCFullYear() + 1);
  bookOut.min = today;
  bookOut.max = isoDay(last);
  if (bookOut.value && (bookOut.value < bookOut.min || bookOut.value > bookOut.max)) bookOut.value = '';
  bookBack.min = bookOut.value || today;
  bookBack.max = bookOut.max;
  if (bookBack.value && (bookBack.value < bookBack.min || bookBack.value > bookBack.max)) bookBack.value = '';
  const out = bookOut.value;
  const back = oneWay ? '' : bookBack.value;
  if (out && (oneWay || back)) {
    bookHint.textContent = 'Precios y enlaces para tus fechas, por persona.';
    return { out, back };
  }
  bookHint.textContent = out
    ? 'Elige la vuelta para buscar tus fechas. Mientras, te enseñamos el vuelo de ida más barato de los próximos tres meses.'
    : 'Sin fechas te enseñamos el vuelo de ida más barato de los próximos tres meses.';
  return null;
};

/* Calendario de precios: bajo las fechas, el precio de solo ida más barato guardado para cada día
   del mes y los días más baratos marcados. Al pulsar un día se rellena la ida o la vuelta.
   La vuelta enseña los precios del sentido contrario (de la isla a casa). Solo con el Worker de precios */
const calendarCache = new Map();
const calendar = { leg: 'ida', month: '', token: 0, notice: '' };
const monthName = new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayName = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const shortDay = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const utcDay = (day) => new Date(`${day}T00:00:00Z`);
const addMonths = (month, count) => isoDay(new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7) - 1 + count, 1))).slice(0, 7);

const calendarBox = document.createElement('div');
calendarBox.className = 'price-cal';
calendarBox.hidden = true;
calendarBox.innerHTML = `
  <div class="price-cal-head">
    <p class="price-cal-title" id="price-cal-title">Días más baratos</p>
    <div class="price-cal-legs" role="group" aria-label="Qué fecha eliges en el calendario">
      <button type="button" data-leg="ida">Ida</button>
      <button type="button" data-leg="vuelta">Vuelta</button>
    </div>
  </div>
  <div class="price-cal-nav">
    <button type="button" class="price-cal-prev" aria-label="Mes anterior">‹</button>
    <p class="price-cal-month" aria-live="polite"></p>
    <button type="button" class="price-cal-next" aria-label="Mes siguiente">›</button>
  </div>
  <div class="price-cal-week" aria-hidden="true"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
  <div class="price-cal-grid" role="group" aria-labelledby="price-cal-title"></div>
  <p class="price-cal-status" aria-live="polite"></p>
  <p class="price-cal-legend"><span><i class="price-cal-key is-cheapest"></i> El más barato del mes</span> <span><i class="price-cal-key is-cheap"></i> Barato</span></p>
  <p class="ticket-source">Solo ida, por persona, de búsquedas recientes en Aviasales. Pueden haber cambiado. Un día sin precio es que no hay datos, no que no haya vuelos.</p>`;
if (PRICES_API) bookHint.after(calendarBox);
const calendarGrid = calendarBox.querySelector('.price-cal-grid');
const calendarStatus = calendarBox.querySelector('.price-cal-status');
const calendarMonth = calendarBox.querySelector('.price-cal-month');
const calendarPrev = calendarBox.querySelector('.price-cal-prev');
const calendarNext = calendarBox.querySelector('.price-cal-next');
const calendarLegs = [...calendarBox.querySelectorAll('[data-leg]')];

const fetchCalendar = (origin, destination, month) => {
  const key = `${origin}-${destination}-${month}`;
  if (!calendarCache.has(key)) {
    const request = fetch(`${PRICES_API}/calendario?origen=${origin}&destino=${destination}&mes=${month}`, { signal: AbortSignal.timeout(8000) })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null)
      .then((data) => {
        if (!data) calendarCache.delete(key);
        return data?.mes === month ? data.dias || {} : null;
      });
    calendarCache.set(key, request);
  }
  return calendarCache.get(key);
};

// Rutas del calendario: a cada aeropuerto de la isla y, en la vuelta, desde cada uno. Por día, el más barato
const calendarRoutes = () => {
  const origin = FLIGHT_ORIGINS.find((item) => item.code === bookOrigin.value);
  const island = islands[bookDestination.value];
  if (!origin || !island || origin.isle === bookDestination.value) return [];
  const airports = island.airports.filter((airport) => airport.code !== origin.code);
  return airports.map((airport) => (calendar.leg === 'vuelta' ? [airport.code, origin.code] : [origin.code, airport.code]));
};

const pickDay = (day) => {
  if (calendar.leg === 'ida') {
    bookOut.value = day;
    if (bookBack.value && bookBack.value < day) bookBack.value = '';
    if (!bookBackField.hidden && !bookBack.value) {
      calendar.leg = 'vuelta';
      calendar.notice = `Ida el ${shortDay.format(utcDay(day))}. Ahora elige la vuelta. `;
    }
  } else {
    bookBack.value = day;
  }
  fillBooker();
  const leg = calendarLegs.find((button) => button.dataset.leg === calendar.leg);
  if (calendar.leg === 'vuelta' && !bookBack.value) leg.focus();
};

const renderCalendar = () => {
  const routes = calendarRoutes();
  calendarBox.hidden = !PRICES_API || !routes.length;
  if (calendarBox.hidden) return;
  if (bookBackField.hidden) calendar.leg = 'ida';
  calendarLegs.forEach((button) => {
    button.hidden = bookBackField.hidden;
    button.setAttribute('aria-pressed', String(button.dataset.leg === calendar.leg));
  });

  const first = bookOut.min;
  const last = bookOut.max;
  const min = calendar.leg === 'vuelta' && bookOut.value ? bookOut.value : first;
  const selected = calendar.leg === 'vuelta' ? bookBack.value : bookOut.value;
  if (!calendar.month || calendar.month < first.slice(0, 7) || calendar.month > last.slice(0, 7)) {
    calendar.month = (selected || min).slice(0, 7);
  }
  const month = calendar.month;
  calendarMonth.textContent = monthName.format(utcDay(`${month}-01`));
  calendarPrev.disabled = month <= min.slice(0, 7);
  calendarNext.disabled = month >= last.slice(0, 7);

  // Rejilla de lunes a domingo; los días se pintan ya y los precios cuando llegan
  const days = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).getUTCDate();
  const offset = (utcDay(`${month}-01`).getUTCDay() + 6) % 7;
  const cells = Array.from({ length: offset }, () => document.createElement('span'));
  const buttons = Array.from({ length: days }, (_, index) => {
    const day = `${month}-${String(index + 1).padStart(2, '0')}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.day = day;
    button.disabled = day < min || day > last;
    button.setAttribute('aria-pressed', String(day === selected));
    button.setAttribute('aria-label', dayName.format(utcDay(day)));
    const number = document.createElement('span');
    number.textContent = index + 1;
    const price = document.createElement('small');
    button.append(number, price);
    return button;
  });
  calendarGrid.replaceChildren(...cells, ...buttons);
  calendarStatus.textContent = 'Buscando precios…';

  const current = ++calendar.token;
  const notice = calendar.notice;
  calendar.notice = '';
  Promise.all(routes.map(([from, to]) => fetchCalendar(from, to, month))).then((results) => {
    if (current !== calendar.token) return;
    const best = {};
    results.filter(Boolean).forEach((found) => Object.entries(found).forEach(([day, item]) => {
      if (!best[day] || item.precio < best[day].precio) best[day] = item;
    }));
    // Solo cuentan los días que se pueden elegir
    const open = buttons.filter((button) => !button.disabled && best[button.dataset.day]);
    if (!open.length) {
      calendarStatus.textContent = notice + (results.some(Boolean)
        ? 'Aún no hay precios guardados para este mes. Prueba otro mes o busca tus fechas igualmente.'
        : 'No se han podido cargar los precios. Puedes elegir las fechas igualmente.');
      return;
    }
    const sorted = open.map((button) => best[button.dataset.day].precio).sort((a, b) => a - b);
    const cheapest = sorted[0];
    // Baratos: hasta el primer cuarto de los precios del mes, y como mucho un 15 % por encima del más barato
    const cheap = sorted.length >= 4 ? Math.min(sorted[Math.floor((sorted.length - 1) / 4)], Math.round(cheapest * 1.15)) : cheapest;
    open.forEach((button) => {
      const item = best[button.dataset.day];
      const level = item.precio === cheapest ? 'is-cheapest' : item.precio <= cheap ? 'is-cheap' : '';
      if (level) button.classList.add(level);
      button.querySelector('small').textContent = `${item.precio}€`;
      button.setAttribute('aria-label', `${dayName.format(utcDay(button.dataset.day))}, desde ${item.precio} €${
        level === 'is-cheapest' ? ', el más barato del mes' : level ? ', barato' : ''}`);
    });
    const withoutDiscount = routes.some(([from, to]) => flightHasDiscount(from, to)) ? ' Precios sin descuento de residente.' : '';
    calendarStatus.textContent = `${notice}${calendar.leg === 'vuelta' ? 'Vuelta' : 'Ida'}: lo más barato de ${monthName.format(utcDay(`${month}-01`))}, desde ${cheapest} €.${withoutDiscount}`;
  });
};

calendarGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-day]');
  if (button && !button.disabled) pickDay(button.dataset.day);
});
calendarLegs.forEach((button) => button.addEventListener('click', () => {
  calendar.leg = button.dataset.leg;
  calendar.month = ((calendar.leg === 'vuelta' ? bookBack.value || bookOut.value : bookOut.value) || calendar.month).slice(0, 7);
  renderCalendar();
}));
calendarPrev.addEventListener('click', () => {
  calendar.month = addMonths(calendar.month, -1);
  renderCalendar();
});
calendarNext.addEventListener('click', () => {
  calendar.month = addMonths(calendar.month, 1);
  renderCalendar();
});

const fillBooker = () => {
  renderFlights(bookRoutes, bookNote, bookOrigin.value, bookDestination.value, bookFlights, 'Elige otro destino.', bookTrip());
  if (PRICES_API) renderCalendar();
};
tripTypes.forEach((input) => input.addEventListener('change', fillBooker));
bookOut.addEventListener('focus', () => {
  if (calendar.leg === 'ida') return;
  calendar.leg = 'ida';
  if (bookOut.value) calendar.month = bookOut.value.slice(0, 7);
  renderCalendar();
});
bookBack.addEventListener('focus', () => {
  if (calendar.leg === 'vuelta') return;
  calendar.leg = 'vuelta';
  calendar.month = (bookBack.value || bookOut.value || calendar.month).slice(0, 7);
  renderCalendar();
});
bookOut.addEventListener('change', () => {
  if (bookBack.value && bookBack.value < bookOut.value) bookBack.value = '';
  if (bookOut.value) calendar.month = bookOut.value.slice(0, 7);
  fillBooker();
  if (!bookBackField.hidden && bookOut.value && !bookBack.value) bookBack.focus();
});
bookBack.addEventListener('change', fillBooker);

// month (AAAA-MM, opcional): el mes que enseña el calendario al abrir, desde «¿Dónde voy en…?»
const openBooker = (destination, month = '') => {
  bookOrigin.value = flightOrigin?.value || savedOrigin();
  if (destination && islands[destination]) bookDestination.value = destination;
  const origin = FLIGHT_ORIGINS.find((item) => item.code === bookOrigin.value);
  if (origin.isle === bookDestination.value) {
    bookDestination.value = Object.keys(islands).find((id) => id !== origin.isle);
  }
  if (month) {
    calendar.leg = 'ida';
    calendar.month = month;
  }
  fillBooker();
  booker.showModal();
};

bookOrigin.addEventListener('change', () => {
  saveOrigin(bookOrigin.value);
  if (flightOrigin) flightOrigin.value = bookOrigin.value;
  fillBooker();
});
bookDestination.addEventListener('change', () => {
  fillBooker();
  track('isla', bookDestination.value, 'book-now');
});
// Si «Book now!» se abrió desde el menú del móvil, ese enlace ya no se ve al cerrar:
// el foco vuelve al botón del menú en vez de perderse al principio de la página
booker?.addEventListener('close', () => setTimeout(() => {
  if (document.activeElement === document.body) menuButton?.focus();
}));
document.querySelectorAll('[data-book]').forEach((link) => link.addEventListener('click', (event) => {
  event.preventDefault();
  openBooker(link.dataset.book);
}));

// Cada clic en una fila del pasaje o de «Book now!» cuenta como salida a esa web, con la pestaña
// (flight, ferry, stay, car), en vuelos la ruta (mad-ace) o, en excursiones, el plan (plan-el-teide)
const ticketIsle = (dialog) => (dialog === booker ? bookDestination.value : ticket.dataset.isle);
const dialogs = [ticket, booker].filter(Boolean);
const rowPanel = (dialog, row) => (dialog === booker ? 'book-now' : row.closest('.ticket-panel')?.id.replace('-panel', '') || '');

/* Aviso antes de salir: cada fila lleva a otra web, así que antes se dice a cuál y qué se
   hará allí. «Continuar» es un enlace de verdad, para que el navegador abra la pestaña
   sin bloquearla. Ctrl/Cmd/Mayús + clic sale directamente, como cualquier enlace */
const SITE_NAMES = {
  aviasales: 'Aviasales', 'google-flights': 'Google Flights', booking: 'Booking.com',
  'booking-casas-rurales': 'Booking.com', airbnb: 'Airbnb', getyourguide: 'GetYourGuide'
};
const leaving = document.createElement('dialog');
leaving.className = 'ticket booker leaving';
leaving.setAttribute('aria-labelledby', 'leaving-title');
leaving.setAttribute('aria-describedby', 'leaving-text');
leaving.innerHTML = `
  <div class="ticket-main">
    <p class="ticket-to">Sales de weare.ooo</p>
    <h2 id="leaving-title"></h2>
    <p class="ticket-intro" id="leaving-text"></p>
    <p class="ticket-source" id="leaving-note"></p>
    <div class="leaving-actions">
      <a class="leaving-go" target="_blank"></a>
      <button class="leaving-back" type="button">Volver</button>
    </div>
  </div>`;
document.body.append(leaving);
const leavingGo = leaving.querySelector('.leaving-go');
let leavingExit = null;

const leavingText = (row, site, panel) => {
  if (row.dataset.trip) {
    return `Te llevamos a ${site}, una web externa, donde podrás comparar los precios de los vuelos ${row.dataset.trip === 'ida-vuelta' ? 'de ida y vuelta' : 'de solo ida'} para las fechas que has elegido y quedarte con tu mejor opción.`;
  }
  const what = {
    flight: 'comparar vuelos, fechas y precios y quedarte con tu mejor opción',
    'book-now': 'comparar vuelos, fechas y precios y quedarte con tu mejor opción',
    ferry: 'ver rutas, horarios y precios de los ferris para tus fechas',
    train: 'consultar horarios y precios de trenes y autobuses',
    stay: 'ver alojamientos y precios para tus fechas y elegir el que más te guste',
    car: 'ver coches y precios para tus fechas',
    plan: 'ver excursiones y actividades, con sus precios y opiniones'
  }[panel] || 'seguir con tu búsqueda';
  return `Te llevamos a ${site}, una web externa, donde podrás ${what}.`;
};

const askBeforeLeaving = (dialog, row) => {
  const panel = rowPanel(dialog, row);
  const site = SITE_NAMES[row.dataset.go] || row.querySelector('b').textContent;
  leavingExit = ['salida', ticketIsle(dialog), row.dataset.go, row.dataset.where || panel];
  leaving.querySelector('#leaving-title').textContent = `Vas a ${site}`;
  leaving.querySelector('#leaving-text').textContent = leavingText(row, site, panel);
  leaving.querySelector('#leaving-note').textContent = `Se abre en una pestaña nueva y esta se queda donde estaba. weare.ooo no vende nada: el precio final y la reserva son cosa de ${site}.${row.rel.includes('sponsored') ? ' Si reservas desde aquí, la web puede llevarse una comisión; a ti no te cuesta más.' : ''}`;
  leavingGo.href = row.href;
  leavingGo.rel = row.rel;
  leavingGo.textContent = `Continuar a ${site}`;
  leaving.showModal();
  leavingGo.focus();
};

leavingGo.addEventListener('click', () => {
  if (leavingExit) track(...leavingExit);
  leavingExit = null;
  leaving.close();
});
leaving.querySelector('.leaving-back').addEventListener('click', () => leaving.close());
leaving.addEventListener('click', (event) => {
  if (event.target === leaving) leaving.close();
});

dialogs.forEach((dialog) => dialog.addEventListener('click', (event) => {
  const row = event.target.closest('a.row');
  if (!row) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) {
    track('salida', ticketIsle(dialog), row.dataset.go, row.dataset.where || rowPanel(dialog, row));
    return;
  }
  event.preventDefault();
  askBeforeLeaving(dialog, row);
}));

dialogs.forEach((dialog) => {
  dialog.querySelector('.ticket-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});

/* Libreta: las notas de cada isla están escritas en el HTML, para que las lean
   también los buscadores; aquí solo se convierten en pestañas */
const notebookTabs = document.querySelector('.nb-tabs');
const notebookPages = [...document.querySelectorAll('.nb-page')];

if (notebookTabs) {
  const showNotes = (id) => {
    notebookTabs.querySelectorAll('[role="tab"]').forEach((tab) => {
      const selected = tab.dataset.tab === id;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    notebookPages.forEach((page) => { page.hidden = page.dataset.isle !== id; });
  };

  notebookTabs.setAttribute('role', 'tablist');
  const tabs = notebookPages.map((page) => {
    const id = page.dataset.isle;
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `nb-${id}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', page.id);
    tab.dataset.tab = id;
    tab.dataset.isle = id;
    tab.textContent = islands[id].name;
    tab.addEventListener('click', () => {
      showNotes(id);
      track('isla', id, 'libreta');
    });
    page.setAttribute('role', 'tabpanel');
    page.setAttribute('aria-labelledby', tab.id);
    page.tabIndex = 0;
    return tab;
  });
  tabs.forEach((tab) => tab.addEventListener('keydown', (event) => arrowTabs(tabs, event)));
  notebookTabs.replaceChildren(...tabs);
  showNotes(notebookPages[0].dataset.isle);
}

/* Postal */
const postcard = document.querySelector('#postcard');
if (postcard) {
  const stamp = postcard.querySelector('[data-stamp]');
  postcard.addEventListener('change', (event) => {
    if (event.target.name !== 'isla') return;
    postcard.dataset.isle = event.target.value;
    stamp.setAttribute('href', `#i-${event.target.value}`);
  });
  postcard.addEventListener('submit', (event) => {
    event.preventDefault();
    const isleId = new FormData(postcard).get('isla');
    const island = islands[isleId];
    track('postal', isleId);
    const message = postcard.querySelector('textarea').value.trim();
    const subject = encodeURIComponent(`Un camino que me gustaría andar: ${island.name}`);
    const body = encodeURIComponent(`Rumbo a ${island.name}.\n\n${message}`);
    location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  });
}

/* Portada: proponer el siguiente destino por correo */
document.querySelector('[data-suggest]')?.addEventListener('click', () => {
  const subject = encodeURIComponent('El siguiente destino podría ser…');
  const body = encodeURIComponent('Hola. Me gustaría que el siguiente destino fuera ');
  location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
});

/* ¿Dónde voy en…? (donde-ir/): eliges mes, lo que te apetece y desde dónde sales, y salen las zonas
   que mejor encajan, con el tiempo de ese mes (AEMET), el agua, alguna fiesta y el vuelo más barato
   del mes (ruta /mes del Worker). Los datos están en donde-ir/clima.js. Ver docs/donde-ir.md */
const donde = document.querySelector('#donde');
if (donde && window.DONDE_IR) {
  const { zonas, ciudad, sinCoche, fiestas } = window.DONDE_IR;
  const list = document.querySelector('#donde-lista');
  const summary = document.querySelector('#donde-resumen');
  const more = document.querySelector('#donde-mas');
  const originSelect = document.querySelector('#donde-origen');
  const monthPrices = new Map();
  const monthLong = new Intl.DateTimeFormat('es', { month: 'long', timeZone: 'UTC' });
  const PAGE = 12;
  let shown = PAGE;
  let token = 0;

  originSelect.replaceChildren(...originOptions());
  originSelect.value = savedOrigin();

  // Mes elegido (0-11) → AAAA-MM de la próxima vez que llega ese mes (el actual cuenta)
  const now = new Date();
  const nextMonth = (index) => {
    const year = now.getUTCFullYear() + (index < now.getUTCMonth() ? 1 : 0);
    return `${year}-${String(index + 1).padStart(2, '0')}`;
  };

  // Lo elegido va también en la dirección (?mes=3&gusto=playa), para poder compartirlo
  const params = new URLSearchParams(location.search);
  const startMonth = Number(params.get('mes'));
  const firstMonth = startMonth >= 1 && startMonth <= 12 ? startMonth - 1 : (now.getUTCMonth() + 1) % 12;
  donde.querySelector(`[name="mes"][value="${firstMonth}"]`).checked = true;
  params.getAll('gusto').forEach((value) => {
    const box = donde.querySelector(`[name="gusto"][value="${CSS.escape(value)}"]`);
    if (box) box.checked = true;
  });
  if (params.get('orden') === 'precio') donde.querySelector('[name="orden"][value="precio"]').checked = true;

  const fetchMonth = (origin, month) => {
    const key = `${origin}-${month}`;
    if (!monthPrices.has(key)) {
      const request = fetch(`${PRICES_API}/mes?origen=${origin}&mes=${month}`, { signal: AbortSignal.timeout(8000) })
        .then((response) => (response.ok ? response.json() : null))
        .catch(() => null)
        .then((data) => {
          if (!data) monthPrices.delete(key);
          return data?.mes === month ? data.destinos || {} : null;
        });
      monthPrices.set(key, request);
    }
    return monthPrices.get(key);
  };

  // Puntuación de una zona en un mes: tiempo agradable, poca lluvia y lo que se ha pedido.
  // Devuelve null si la zona no cumple algo obligatorio (playa sin mar o sin calor, ciudad, sin coche)
  const rate = (id, month, wants) => {
    const weather = zonas[id];
    if (!weather || !islands[id]) return null;
    const max = weather.max[month];
    const rain = weather.lluvia[month];
    const sea = weather.mar?.[month] ?? null;
    const badges = [];
    let score = 0;
    if (max >= 20 && max <= 29) score += 3;
    else if (max >= 16 && max <= 32) score += 1.5;
    if (max >= 34) { score -= 2; badges.push('Mucho calor'); }
    if (max < 12) { score -= 2; badges.push('Frío'); }
    if (rain >= 10) badges.push('Llueve a menudo');
    score -= Math.max(0, rain - 4) * .35;

    if (wants.has('playa')) {
      if (sea === null) return null;
      if (sea >= 21 && max >= 25) { score += 4; badges.unshift('Playa de verdad'); }
      else if (sea >= 19 && max >= 21) { score += 2; badges.unshift('Playa, con agua fresca'); }
      else return null;
    }
    if (wants.has('naturaleza')) score += max > 32 || max < 8 || rain > 12 ? -2 : 1.5;
    if (wants.has('ciudad')) {
      if (!ciudad.includes(id)) return null;
      if (max > 33) score -= 1;
    }
    if (wants.has('sin-coche') && !sinCoche.includes(id)) return null;
    const party = fiestas.filter(([when, where]) => when === month + 1 && where === id).map(([, , what]) => what);
    if (party.length) { score += .5; badges.push('Fiesta'); }
    return { id, score, max, min: weather.min[month], rain, sea, badges, party };
  };

  const card = (item, month, origin, prices) => {
    const island = islands[item.id];
    const li = document.createElement('li');
    li.className = 'donde-zona';
    li.dataset.isle = item.id;
    const head = document.createElement('div');
    head.className = 'donde-zona-head';
    const name = document.createElement('h3');
    name.textContent = island.name;
    const where = document.createElement('p');
    where.className = 'donde-zona-destino';
    where.textContent = DESTINOS[island.destino].name;
    head.append(name, where);

    const weather = document.createElement('p');
    weather.className = 'donde-tiempo';
    weather.textContent = [
      `${item.max}° de máxima, ${item.min}° de mínima`,
      item.sea !== null && `agua a ${item.sea}°`,
      item.rain === 0 ? 'casi nunca llueve' : `${item.rain} ${item.rain === 1 ? 'día' : 'días'} de lluvia`
    ].filter(Boolean).join(' · ');

    const badges = document.createElement('ul');
    badges.className = 'donde-sellos';
    badges.setAttribute('aria-label', 'En resumen');
    badges.replaceChildren(...item.badges.map((text) => Object.assign(document.createElement('li'), { textContent: text })));

    const parts = [head, weather];
    if (item.badges.length) parts.push(badges);
    item.party.forEach((text) => {
      const party = document.createElement('p');
      party.className = 'donde-fiesta';
      party.textContent = `${text}. Sube el precio: reserva antes.`;
      parts.push(party);
    });

    // Vuelo más barato del mes a cualquiera de sus aeropuertos (menos el de salida)
    const price = document.createElement('p');
    price.className = 'donde-precio';
    const airports = island.airports.filter((airport) => airport.code !== origin.code);
    const best = prices && airports.map((airport) => prices[airport.code]).filter(Boolean).sort((a, b) => a.precio - b.precio)[0];
    if (best) {
      price.textContent = `Vuelo desde ${best.precio} € en ${monthLong.format(new Date(`${nextMonth(month)}-01T00:00:00Z`))}`;
      if (flightHasDiscount(origin.code, airports[0]?.code)) {
        price.textContent += ` (residente: unos ${residentFlightPrice(best.precio)} €)`;
      }
    } else if (prices) {
      price.textContent = airports.length ? 'Sin precio guardado para ese mes' : `Se vuela a ${origin.name}, desde donde sales`;
    }
    if (price.textContent) parts.push(price);

    const actions = document.createElement('div');
    actions.className = 'donde-acciones';
    const go = document.createElement('a');
    go.className = 'stamp-btn';
    go.href = `../${island.destino}/#${item.id}`;
    go.textContent = `Ver ${island.name}`;
    actions.append(go);
    if (airports.length) {
      const fly = document.createElement('button');
      fly.type = 'button';
      fly.className = 'stamp-btn donde-vuelos';
      fly.dataset.zone = item.id;
      fly.textContent = 'Vuelos';
      fly.setAttribute('aria-label', `Buscar vuelos a ${island.name}`);
      actions.append(fly);
    }
    parts.push(actions);
    li.append(...parts);
    return li;
  };

  const render = () => {
    const form = new FormData(donde);
    const month = Number(form.get('mes'));
    const wants = new Set(form.getAll('gusto'));
    const byPrice = form.get('orden') === 'precio' && PRICES_API;
    const origin = FLIGHT_ORIGINS.find((item) => item.code === originSelect.value);
    const current = ++token;

    const query = new URLSearchParams({ mes: month + 1 });
    wants.forEach((value) => query.append('gusto', value));
    if (form.get('orden') === 'precio') query.set('orden', 'precio');
    history.replaceState(null, '', `?${query}`);

    const rated = Object.keys(zonas).filter((id) => id !== origin.isle)
      .map((id) => rate(id, month, wants)).filter(Boolean);
    const monthText = monthLong.format(new Date(Date.UTC(2027, month, 1)));
    if (!rated.length) {
      list.replaceChildren();
      more.hidden = true;
      summary.textContent = `En ${monthText} no hay ningún destino que cumpla todo lo que pides. Quita alguna casilla.`;
      return;
    }

    const paint = (prices) => {
      if (current !== token) return;
      const cheapest = (item) => {
        const codes = islands[item.id].airports.map((airport) => airport.code).filter((code) => code !== origin.code);
        const found = codes.map((code) => prices?.[code]?.precio).filter((value) => typeof value === 'number');
        return found.length ? Math.min(...found) : Infinity;
      };
      const sorted = [...rated].sort((a, b) => (byPrice
        ? cheapest(a) - cheapest(b) || b.score - a.score
        : b.score - a.score || cheapest(a) - cheapest(b)));
      list.replaceChildren(...sorted.slice(0, shown).map((item) => card(item, month, origin, prices)));
      more.hidden = sorted.length <= shown;
      summary.textContent = `${sorted.length} ${sorted.length === 1 ? 'destino encaja' : 'destinos encajan'} en ${monthText}${
        byPrice ? ', del vuelo más barato al más caro' : ', del que mejor encaja al que menos'}. Saliendo desde ${origin.name}.`;
    };

    if (PRICES_API) {
      paint(null);
      fetchMonth(origin.code, nextMonth(month)).then(paint);
    } else {
      paint(null);
    }
  };

  donde.addEventListener('change', (event) => {
    if (event.target === originSelect) saveOrigin(originSelect.value);
    shown = PAGE;
    render();
  });
  donde.addEventListener('submit', (event) => event.preventDefault());
  more.addEventListener('click', () => {
    const before = list.children.length;
    shown += PAGE;
    render();
    list.children[before]?.querySelector('a')?.focus();
  });
  list.addEventListener('click', (event) => {
    const fly = event.target.closest('.donde-vuelos');
    if (!fly) return;
    if (flightOrigin) flightOrigin.value = originSelect.value;
    openBooker(fly.dataset.zone, nextMonth(Number(new FormData(donde).get('mes'))));
  });
  residentListeners.add(render);
  // Sin precios, ordenar por precio no tiene sentido
  if (!PRICES_API) donde.querySelector('.donde-orden').hidden = true;
  render();
}
