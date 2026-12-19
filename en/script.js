// Pon aquí el correo de la agencia cuando exista: las postales se abrirán dirigidas a él.
const CONTACT_EMAIL = 'hola@outofoffice.fly';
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
  const url = `https://www.ferryhopper.com/en/ferries/spain/${id}`;
  return FERRYHOPPER_REF ? `${url}?${FERRYHOPPER_REF}` : url;
};

// Ciudades de salida del selector de vuelos. Los códigos son los de Aviasales;
// isle es la isla o provincia en la que está el aeropuerto, para no buscar un vuelo a ella misma.
const FLIGHT_ORIGINS = [
  { code: 'MAD', name: 'Madrid', isle: 'madrid' },
  { code: 'BCN', name: 'Barcelona', isle: 'barcelona' },
  { code: 'VLC', name: 'Valencia', isle: 'valencia' },
  { code: 'SVQ', name: 'Seville', isle: 'sevilla' },
  { code: 'AGP', name: 'Málaga', isle: 'malaga' },
  { code: 'BIO', name: 'Bilbao', isle: 'bizkaia' },
  { code: 'TCI', name: 'Tenerife', isle: 'tenerife' },
  { code: 'LPA', name: 'Gran Canaria', isle: 'gran-canaria' },
  { code: 'PMI', name: 'Mallorca', isle: 'mallorca' }
];

// Alquiler de coche: programas de Travelpayouts. host y promo son los del enlace de ejemplo
// de cada programa en Travelpayouts (Herramientas → Enlaces); hay que estar unido a cada uno.
// En Discover Cars cada isla es una ruta entera: spain-canary-islands/tenerife, spain-balearic-islands/mallorca.
const DISCOVER_CARS = { id: 'discovercars', name: 'Discover Cars', host: 'c117', promo: 3555, url: (path) => `https://www.discovercars.com/${path}` };
// Cicar es canaria, está en las siete islas con aeropuerto y no tiene programa de afiliados: enlace directo.
const CICAR = { name: 'Cicar', url: (slug) => `https://www.cicar.com/ES/alquiler-coches-${slug}` };
const LOCALRENT = { id: 'localrent', name: 'Localrent', host: 'c87', promo: 2043, url: (slug) => `https://localrent.com/en/spain/${slug}/` };

// Alojamiento: Booking.com también es programa de Travelpayouts (campaign_id 84, p 2076, del enlace de ejemplo).
// Se busca por región (dest_id de booking.com/region/es/<isla>.es.html) para que salga toda la isla y no solo
// la capital; ht_id=223 es el filtro «Casas rurales». La Graciosa no es región en Booking: se busca Caleta de Sebo.
const BOOKING = {
  id: 'booking', name: 'Booking.com', host: 'c84', promo: 2076,
  url: ({ region, search }, filter) => `https://www.booking.com/searchresults.en-gb.html?${new URLSearchParams({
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
const GETYOURGUIDE = { id: 'getyourguide', name: 'GetYourGuide', promo: 3965, campaign: 108, url: (path) => `https://www.getyourguide.com/${path}/` };
const tpMedia = (program, url) => (joined(program)
  ? `https://tp.media/r?${new URLSearchParams({ campaign_id: program.campaign, marker: TRAVELPAYOUTS_MARKER, p: program.promo, u: url })}`
  : url);

/* Sin conexión: el service worker (sw.js) guarda lo que se visita para abrirlo sin red. Ver docs/sin-conexion.md */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

/* Menú */
const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#main-nav');
const setMenu = (open) => {
  menu.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
// Las páginas con cabecera de guía («¿Dónde voy en…?») no tienen menú desplegable
menuButton?.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
// «Destinos» despliega la lista de destinos (solo en la portada)
const dropButton = document.querySelector('.nav-drop-btn');
const dropList = document.querySelector('#nav-destinos');
const setDrop = (open) => {
  if (!dropButton) return;
  dropList.hidden = !open;
  dropButton.setAttribute('aria-expanded', String(open));
};
dropButton?.addEventListener('click', () => setDrop(dropList.hidden));
dropList?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setDrop(false)));
document.addEventListener('click', (event) => {
  if (dropButton && !dropList.hidden && !event.target.closest('.nav-drop')) setDrop(false);
});
document.querySelector('.nav-drop')?.addEventListener('focusout', (event) => {
  if (!event.currentTarget.contains(event.relatedTarget) && matchMedia('(min-width: 1000px) and (min-height: 640px)').matches) setDrop(false);
});
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && dropButton && !dropList.hidden) {
    setDrop(false);
    dropButton.focus();
    return;
  }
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

// Precio en euros: «45 €» en español, «€45» en inglés
const euro = (n) => (document.documentElement.lang === 'en' ? `€${n}` : `${n} €`);
const formatMeters = (value) => String(value).replace(/\B(?=(\d{3})+$)/g, document.documentElement.lang === 'en' ? ',' : '.');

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
  nightButton.textContent = night ? 'Turn the light on' : 'Turn the light off';
  nightButton.closest('.poster').classList.toggle('night', night);
});

/* La Gomera: un silbido sintetizado, y su dibujo */
const whistleButton = document.querySelector('[data-whistle]');
const whistlePath = document.querySelector('.whistle path');
const whistleTune = [[0, 1500], [.18, 2300], [.32, 2300], [.5, 1400], [.62, 1400], [.8, 2600], [.95, 2100], [1.1, 2500], [1.4, 1300]];
if (whistlePath) {
  whistlePath.setAttribute('d', whistleTune.map(([time, hz], index) => `${index ? 'M' : 'M'}${(time / 1.4 * 400).toFixed(1)} ${(55 - (hz - 1300) / 1300 * 50).toFixed(1)}`).join(''));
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
const RESIDENCES = { canarias: 'Canaries', baleares: 'Balearics' };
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
  select.append(new Option('I\'m not a resident', ''),
    ...Object.entries(RESIDENCES).map(([id, name]) => new Option(`Resident in ${name}`, id)));
  select.value = resident;
  select.addEventListener('change', () => setResident(select.value));
  label.append('Discount ', select);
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
const RESIDENT_FLIGHT_NOTE = `With the resident discount: approximate price, with 75% off the fare plus about ${euro(RESIDENT_FLIGHT_TAXES)} in taxes per journey, which are paid in full. Comparison sites show the price without the discount: it's applied at checkout, on the airline's or agency's website, with your Spanish ID (DNI or NIE).`;

/* Vuelos: ciudad de salida (se recuerda entre páginas) y precios orientativos del Worker */
const ORIGIN_KEY = 'origen-vuelos';
const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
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

/* Alertas de precio (ver docs/alertas.md): «Avísame si baja» bajo las filas de vuelos guarda la ruta y el
   precio en el navegador (localStorage «alertas-precio»). Al volver a la web, como mucho cada 6 horas, se mira
   otra vez el precio y, si ha bajado, sale un aviso abajo. Si la persona activa los avisos del navegador en
   alertas/, el Worker guarda su suscripción y sus alertas y lo mira cada 6 horas aunque la web esté cerrada */
const ALERTS_KEY = 'alertas-precio';
const ALERTS_CHECKED_KEY = 'alertas-revisadas';
const ALERTS_MAX = 20;
const ALERTS_EVERY = 6 * 60 * 60 * 1000;
const ALERTS_PAGE = `${document.documentElement.lang === 'en' ? '/en' : ''}/alertas/`;
const alertListeners = new Set();
const readAlerts = () => {
  try {
    const list = JSON.parse(localStorage.getItem(ALERTS_KEY));
    return Array.isArray(list) ? list.filter((item) => item && Array.isArray(item.destinos)) : [];
  } catch {
    return [];
  }
};
const alertKey = (item) => [item.origen, item.destinos.join('+'), item.ida || '', item.vuelta || ''].join('|');

const pushSupported = () => Boolean(PRICES_API) && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushSubscription = async () => {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  return registration ? registration.pushManager.getSubscription() : null;
};
// Manda al Worker las alertas de este navegador, si tiene los avisos activados
const syncPush = async (list) => {
  try {
    const subscription = await pushSubscription();
    if (!subscription) return;
    await fetch(`${PRICES_API}/alertas/guardar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        suscripcion: subscription.toJSON(),
        idioma: document.documentElement.lang === 'en' ? 'en' : 'en-GB',
        alertas: list.map((item) => ({
          origen: item.origen, destinos: item.destinos, nombre: `${item.origenNombre} → ${item.nombre}`.slice(0, 60),
          ida: item.ida || '', vuelta: item.vuelta || '', precio: item.precio
        }))
      })
    });
  } catch {}
};
const saveAlerts = (list, sync = true) => {
  try {
    if (list.length) localStorage.setItem(ALERTS_KEY, JSON.stringify(list));
    else localStorage.removeItem(ALERTS_KEY);
  } catch {}
  alertListeners.forEach((listener) => listener(list));
  if (sync) syncPush(list);
};

// Bajo las filas de vuelos: «Avísame si baja de X €» o, si ya está guardada, «Te avisamos si baja»
const alertBar = (container) => {
  if (container.alertBar) return container.alertBar;
  const bar = document.createElement('div');
  bar.className = 'alerta-bar';
  bar.hidden = true;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'alerta-btn';
  const link = document.createElement('a');
  link.href = ALERTS_PAGE;
  link.textContent = 'My alerts';
  bar.append(button, link);
  const paint = () => {
    const item = bar.alerta;
    if (!item) return;
    const saved = readAlerts().some((entry) => alertKey(entry) === alertKey(item));
    button.setAttribute('aria-pressed', String(saved));
    button.textContent = saved ? 'We\'ll tell you if it drops' : `Tell me if it drops below ${euro(item.precio)}`;
    link.hidden = !saved;
  };
  button.addEventListener('click', () => {
    const item = bar.alerta;
    const list = readAlerts();
    const index = list.findIndex((entry) => alertKey(entry) === alertKey(item));
    if (index >= 0) list.splice(index, 1);
    else list.unshift({ ...item, ahora: item.precio, creada: new Date().toISOString().slice(0, 10) });
    saveAlerts(list.slice(0, ALERTS_MAX));
  });
  alertListeners.add(paint);
  bar.paint = paint;
  // Va después de la nota de residente, que tiene que seguir justo detrás de las filas
  const discount = container.nextElementSibling?.classList.contains('resident-note') ? container.nextElementSibling : null;
  (discount || container).after(bar);
  container.alertBar = bar;
  return bar;
};

// Precio de una alerta ahora: el más barato de sus aeropuertos, o null si no hay datos
const alertPrice = async (item) => {
  const trip = item.ida ? { out: item.ida, back: item.vuelta || '' } : null;
  const found = await Promise.all(item.destinos.map((code) => fetchPrice(item.origen, code, trip)));
  const prices = found
    .filter((data) => data?.mejor && (!trip || (data.ida === trip.out && (data.vuelta || '') === trip.back)))
    .map((data) => data.mejor.precio);
  return prices.length ? Math.min(...prices) : null;
};

// Mira el precio de cada alerta (como mucho cada 6 horas, salvo force) y devuelve las que han bajado
const checkAlerts = async (force = false) => {
  if (!PRICES_API) return [];
  const today = new Date().toISOString().slice(0, 10);
  const saved = readAlerts();
  const list = saved.filter((item) => !item.ida || item.ida >= today);
  if (list.length !== saved.length) saveAlerts(list);
  if (!list.length) return [];
  let last = 0;
  try { last = Number(localStorage.getItem(ALERTS_CHECKED_KEY)) || 0; } catch {}
  if (!force && Date.now() - last < ALERTS_EVERY) return [];
  try { localStorage.setItem(ALERTS_CHECKED_KEY, String(Date.now())); } catch {}
  const drops = [];
  await Promise.all(list.map(async (item) => {
    const now = await alertPrice(item);
    if (now === null) return;
    item.ahora = now;
    const before = item.avisado ?? item.precio;
    if (now < before) {
      drops.push({ ...item, antes: before });
      item.avisado = now;
    }
  }));
  // Se vuelve a leer por si mientras tanto se ha quitado o añadido alguna
  const current = readAlerts();
  current.forEach((item) => {
    const checked = list.find((entry) => alertKey(entry) === alertKey(item));
    if (checked) Object.assign(item, { ahora: checked.ahora, avisado: checked.avisado });
  });
  saveAlerts(current);
  return drops;
};

const alertRoute = (item) => `${item.origenNombre} → ${item.nombre}`;

// Aviso abajo de la página cuando ha bajado algo
const showDropNotice = (drops) => {
  const box = document.createElement('div');
  box.className = 'alerta-aviso';
  box.setAttribute('role', 'status');
  const text = document.createElement('p');
  text.textContent = drops.length === 1
    ? `Price drop on ${alertRoute(drops[0])}: ${euro(drops[0].ahora)} (was ${euro(drops[0].antes)}).`
    : `Price drops on ${drops.length} flights you're watching.`;
  const link = document.createElement('a');
  link.href = ALERTS_PAGE;
  link.textContent = 'See my alerts';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'alerta-aviso-cerrar';
  close.setAttribute('aria-label', 'Close');
  close.textContent = '×';
  close.addEventListener('click', () => box.remove());
  box.append(text, link, close);
  document.body.append(box);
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
  if (container.alertBar) container.alertBar.hidden = true;

  // En la península varias provincias comparten aeropuerto (Córdoba y Huelva vuelan a Sevilla):
  // no se busca un vuelo desde la ciudad de salida a ella misma
  const airports = island.airports.filter((airport) => airport.code !== origin.code);
  if (origin.isle === id || !airports.length) {
    const sameIsland = document.createElement('p');
    sameIsland.className = 'rows-note';
    sameIsland.textContent = origin.isle === id
      ? `You're already leaving from ${island.name}. ${sameIslandHint}`
      : `For ${island.name} you fly to ${origin.name}, and you're already leaving from there. ${sameIslandHint}`;
    container.replaceChildren(sameIsland);
    return;
  }

  // Nota del descuento de residente, si alguna fila lo tiene (va justo después de las filas)
  const discountNote = container.nextElementSibling?.classList.contains('resident-note') ? container.nextElementSibling : null;
  if (discountNote) {
    discountNote.hidden = !airports.some((airport) => flightHasDiscount(origin.code, airport.code));
    discountNote.textContent = PRICES_API ? RESIDENT_FLIGHT_NOTE
      : 'With your resident discount you\'ll pay 75% less on the fare; taxes in full. It\'s applied at checkout, on the airline\'s or agency\'s website, with your DNI or NIE.';
  }

  // Lo más barato que se ha visto entre los aeropuertos de la isla, para «Avísame si baja»
  let cheapest = null;
  container.replaceChildren(...airports.map((airport) => {
    const row = trip
      ? externalRow(aviasalesSearch(origin.code, airport.code, trip),
        `Search flights from ${origin.name} to ${airport.name} ${trip.back ? 'return' : 'one-way'} for your dates`,
        airport.code, airport.name, 'See flights', Boolean(TRAVELPAYOUTS_MARKER))
      : externalRow(
        `https://www.google.com/travel/flights?q=${encodeURIComponent(`flights from ${origin.name} to ${airport.code}`)}`,
        `Search flights from ${origin.name} to ${airport.name}`, airport.code, airport.name, 'See flights'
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
        const stops = best.escalas === 0 ? 'direct' : best.escalas > 0 ? `${best.escalas} stop${best.escalas > 1 ? 's' : ''}` : '';
        const price = trip
          ? [`${trip.back ? 'Round trip' : 'One way'} from ${euro(best.precio)}`, stops]
          : [`From ${euro(best.precio)}`, best.fecha && `on ${dayFormat.format(new Date(best.fecha))}`, stops];
        showPrice(row, price.filter(Boolean).join(' · '));
        if (flightHasDiscount(origin.code, airport.code)) {
          showResidentPrice(row, `Resident: about ${euro(residentFlightPrice(best.precio, trip?.back ? 2 : 1))}`);
        }
        if (best.enlace) {
          row.href = best.enlace;
          row.dataset.go = 'aviasales';
        }
        note.hidden = false;
        if (cheapest === null || best.precio < cheapest) {
          cheapest = best.precio;
          const bar = alertBar(container);
          bar.alerta = {
            origen: origin.code, origenNombre: origin.name, zona: id, nombre: island.name,
            destinos: airports.map((item) => item.code), ida: trip?.out || '', vuelta: trip?.back || '', precio: cheapest
          };
          bar.paint();
          bar.hidden = false;
        }
      });
    }
    return row;
  }));
};

/* El tiempo de AEMET en el pasaje: previsión de 7 días, playa y avisos (ver docs/tiempo.md).
   La pestaña solo aparece si el Worker responde; sin la clave de AEMET (503) no se ve nada */
const SKY_BASE = { 1: 'Partly cloudy', 2: 'Cloudy', 3: 'Mostly cloudy', 4: 'Overcast' };
const SKY_WITH = { 2: 'with rain', 3: 'with snow', 4: 'with light rain', 5: 'with thunderstorms', 6: 'with thunderstorms and light rain', 7: 'with light snow' };
const SKY_ONLY = { 11: 'Clear', 12: 'Few clouds', 13: 'Partly cloudy', 14: 'Cloudy', 15: 'Mostly cloudy', 16: 'Overcast', 17: 'High cloud', 81: 'Fog', 82: 'Mist', 83: 'Dust haze' };
const skyText = (code) => {
  const value = Number(code);
  if (SKY_ONLY[value]) return SKY_ONLY[value];
  const group = Math.floor(value / 10);
  // 23–26, 33–36 y 43–46 empiezan en 3; 51–54, 61–64 y 71–74, en 1
  const base = SKY_BASE[value % 10 - (group <= 4 ? 2 : 0)];
  const extra = SKY_WITH[group];
  return base && extra ? `${base} ${extra}` : '';
};
// Dibujo de cada día (clases de styles.css)
const skyIcon = (code) => {
  const value = Number(code);
  if (value === 11) return 'sol';
  if (value === 12 || value === 13 || value === 17) return 'sol-nube';
  if (value >= 14 && value <= 16) return 'nube';
  if (value >= 81) return 'niebla';
  const group = Math.floor(value / 10);
  if (group === 3 || group === 7) return 'nieve';
  if (group === 5 || group === 6) return 'tormenta';
  if (group === 2 || group === 4) return 'lluvia';
  return 'nube';
};
// Palabras de la predicción de playas de AEMET, tal como llegan
const BEACH_WORDS = {
  despejado: 'Clear', 'poco nuboso': 'Few clouds', nuboso: 'Cloudy', 'muy nuboso': 'Mostly cloudy', cubierto: 'Overcast',
  chubascos: 'Showers', lluvia: 'Rain', 'muy nuboso con lluvia': 'Mostly cloudy with rain', tormenta: 'Thunderstorms',
  flojo: 'Light', moderado: 'Moderate', fuerte: 'Strong', débil: 'Slight',
  'muy frío': 'Very cold', frío: 'Cold', 'muy fresco': 'Very cool', fresco: 'Cool', suave: 'Mild',
  'calor agradable': 'Pleasantly warm', 'calor moderado': 'Moderately hot', 'calor fuerte': 'Hot', 'calor muy fuerte': 'Very hot'
};
const beachWord = (word) => (word ? BEACH_WORDS[word] || `${word[0].toUpperCase()}${word.slice(1)}` : '');
// «Nuboso, luego despejado» si cambia entre la mañana y la tarde
const morningAfternoon = ([morning, afternoon]) => {
  const first = beachWord(morning);
  const second = beachWord(afternoon);
  return second && second !== first ? `${first}, then ${second.toLowerCase()}` : first;
};
const WARNING_LEVELS = { amarillo: 'Yellow warning', naranja: 'Orange warning', rojo: 'Red warning' };
const weekDay = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const dayLabel = (date) => {
  const label = date === today() ? 'Today' : weekDay.format(new Date(`${date}T00:00:00Z`));
  return `${label[0].toUpperCase()}${label.slice(1)}`;
};
const english = document.documentElement.lang === 'en';
const weatherCache = new Map();

const loadWeather = (id) => {
  if (!weatherCache.has(id)) {
    const request = fetch(`${PRICES_API}/tiempo?zona=${id}`, { signal: AbortSignal.timeout(10000) })
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null);
    weatherCache.set(id, request);
    // Si falla, se vuelve a intentar al abrir otra vez el pasaje
    request.then((data) => { if (!data) weatherCache.delete(id); });
  }
  return weatherCache.get(id);
};

const weatherEl = (tagName, className, text) => {
  const el = document.createElement(tagName);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
};

const renderWeather = (panel, data, island) => {
  const timeZone = island.destino === 'canarias' ? 'Atlantic/Canary' : 'Europe/Madrid';
  const when = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone });
  const parts = [];

  // Avisos primero: es lo que más importa si los hay
  if (data.avisos.length) {
    const list = weatherEl('div', 'tiempo-avisos');
    data.avisos.forEach((warning) => {
      const item = weatherEl('p', `tiempo-aviso tiempo-${warning.nivel}`);
      const text = english && warning.en ? warning.en : warning;
      item.append(weatherEl('b', '', WARNING_LEVELS[warning.nivel]),
        weatherEl('span', '', `${text.detalle || text.fenomeno}. ${warning.lugar}.`),
        weatherEl('small', '', `From ${when.format(new Date(warning.inicio))} until ${when.format(new Date(warning.fin))}.`));
      list.append(item);
    });
    parts.push(list);
  } else if (data.avisosOk) {
    parts.push(weatherEl('p', 'tiempo-sin-avisos', `No active AEMET warnings for ${island.name}.`));
  }

  if (data.dias.length) {
    parts.push(weatherEl('h3', 'tiempo-titulo', `Next few days in ${data.lugar}`));
    const days = weatherEl('ol', 'tiempo-dias');
    data.dias.forEach((item) => {
      const sky = skyText(item.cielo);
      const li = weatherEl('li');
      const icon = weatherEl('i', `tiempo-icono tiempo-${skyIcon(item.cielo)}`);
      icon.setAttribute('aria-hidden', 'true');
      const temps = weatherEl('span', 'tiempo-temp');
      temps.append(weatherEl('b', '', item.max != null ? `${item.max}°` : '–'), weatherEl('small', '', item.min != null ? `${item.min}°` : ''));
      li.append(weatherEl('span', 'tiempo-dia', dayLabel(item.fecha)), icon, temps,
        weatherEl('span', 'tiempo-cielo', sky),
        weatherEl('small', 'tiempo-prob', item.lluvia != null ? `Rain ${item.lluvia} %` : ''));
      li.setAttribute('aria-label', [dayLabel(item.fecha), sky, item.max != null ? `high ${item.max} °C` : '',
        item.min != null ? `low ${item.min} °C` : '', item.lluvia != null ? `chance of rain ${item.lluvia} %` : ''].filter(Boolean).join(', '));
      days.append(li);
    });
    parts.push(days);
  }

  if (data.playa) {
    parts.push(weatherEl('h3', 'tiempo-titulo', `On the beach: ${data.playa.nombre}`));
    const rows = weatherEl('div', 'rows');
    data.playa.dias.forEach((item) => {
      const row = weatherEl('div', 'row tiempo-playa');
      const text = weatherEl('span');
      const facts = [
        item.viento[0] && `Wind: ${beachWord(item.viento[0]).toLowerCase()}`,
        item.oleaje[0] && `Waves: ${beachWord(item.oleaje[0]).toLowerCase()}`,
        item.agua != null && `Water: ${item.agua} °C`,
        item.uv != null && `UV: ${item.uv}`,
        item.sensacion && `Feels: ${beachWord(item.sensacion).toLowerCase()}`
      ].filter(Boolean).join(' · ');
      text.append(weatherEl('b', '', `${dayLabel(item.fecha)}: ${morningAfternoon(item.cielo)}`), weatherEl('small', '', facts));
      const tag = weatherEl('strong', '', item.max != null ? `${item.max}°` : '');
      row.append(text, tag);
      rows.append(row);
    });
    parts.push(rows);
  }

  const source = weatherEl('p', 'ticket-source');
  const link = weatherEl('a', '', 'AEMET');
  link.href = 'https://www.aemet.es/es/eltiempo/prediccion';
  link.target = '_blank';
  link.rel = 'noreferrer';
  source.append('Source: ', link, '. Forecast from the Spanish State Meteorological Agency, updated several times a day.');
  parts.push(source);
  panel.replaceChildren(...parts);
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

  // Pestaña «Tiempo»: se crea aquí para todas las páginas y se enseña solo si AEMET responde
  const weatherTab = weatherEl('button', 'ticket-tab', 'Weather');
  Object.assign(weatherTab, { id: 'weather-tab', type: 'button', tabIndex: -1, hidden: true });
  weatherTab.setAttribute('role', 'tab');
  weatherTab.setAttribute('aria-selected', 'false');
  weatherTab.setAttribute('aria-controls', 'weather-panel');
  const weatherPanel = weatherEl('section', 'ticket-panel tiempo');
  Object.assign(weatherPanel, { id: 'weather-panel', hidden: true });
  weatherPanel.setAttribute('role', 'tabpanel');
  weatherPanel.setAttribute('aria-labelledby', 'weather-tab');
  if (PRICES_API) {
    ticket.querySelector('.ticket-tabs').append(weatherTab);
    ticket.querySelector('.ticket-main').append(weatherPanel);
  }
  const fillWeather = (id) => {
    weatherTab.hidden = true;
    weatherTab.classList.remove('tiempo-con-aviso');
    weatherTab.removeAttribute('aria-description');
    if (!PRICES_API) return;
    loadWeather(id).then((data) => {
      // El pasaje puede haber cambiado de isla mientras tanto
      if (!data || ticket.dataset.isle !== id || (!data.dias.length && !data.playa && !data.avisos.length)) return;
      renderWeather(weatherPanel, data, islands[id]);
      weatherTab.hidden = false;
      if (data.avisos.length) {
        weatherTab.classList.add('tiempo-con-aviso');
        weatherTab.setAttribute('aria-description', 'AEMET warnings in force');
      }
    });
  };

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
    islands[id].ferry ? 'Pick another departure city or check the ferries.' : 'Pick another departure city or check the train and bus.');

  flightOrigin.addEventListener('change', () => {
    saveOrigin(flightOrigin.value);
    fillFlights(ticket.dataset.isle);
  });

  const fillTicket = (id) => {
    const island = islands[id];
    const checked = DESTINOS[island.destino].faresChecked;
    // «isla» en Canarias y Baleares, «provincia» en la península
    const zone = DESTINOS[island.destino].zone || 'island';
    ticket.dataset.isle = id;
    document.querySelector('#ticket-title').textContent = island.name;
    document.querySelector('#ticket-shape').setAttribute('href', `#i-${id}`);
    document.querySelector('#ticket-intro').textContent = island.intro
      || (island.ferry
        ? `Compare flights and ferries to ${island.name}, find somewhere to stay, rent a car and choose what to do.`
        : `Compare flights, trains and buses to ${island.name}, find somewhere to stay, rent a car and choose what to do.`);

    fillFlights(id);
    fillWeather(id);

    // Tren y bus (península): una fila por compañía y trayecto, como los ferris
    if (trainRoutes && island.train) {
      trainRoutes.replaceChildren(...island.train.flatMap((route) => route.via.map((company) => externalRow(
        company.url, `Check ${company.operator}: ${route.origin}`, company.operator,
        `${route.origin}${route.time ? `, ${route.time}` : ''}. Arrives at ${route.station}.`, 'See timetables'
      ))));
    }

    // Precio de ferry solo donde se ha revisado a mano (faresChecked en los datos del destino)
    if (ferryRoutes && island.ferry) {
      ferryNote.textContent = `${checked ? `Indicative prices per person and journey, checked in ${checked}. ` : ''}Check the route, stops, timetables, seats and final price with each ferry company.${FERRYHOPPER_REF ? ' If you book through Ferryhopper, the site may earn a commission; it costs you nothing extra.' : ''}`;
      ferryRoutes.replaceChildren(externalRow(ferryhopperUrl(id), `Compare ferries to ${island.name} on Ferryhopper`, 'Ferryhopper',
        'Compares every ferry company, with timetables and prices for your dates.', 'Compare', Boolean(FERRYHOPPER_REF)),
      ...island.ferry.flatMap((route) => route.via.map((company) => {
        const row = externalRow(
          company.url, `Check ${company.operator}: ${route.origin}`, company.operator, `${route.origin}. Arrives at ${route.ports}.`, 'See routes'
        );
        if (company.from) showPrice(row, `From ${euro(company.from)}`);
        if (company.from && islandHasDiscount(id)) showResidentPrice(row, `Resident: about ${euro(residentFerryPrice(company.from))}`);
        return row;
      })));
      ferryResidentNote.hidden = !islandHasDiscount(id);
      ferryResidentNote.textContent = `With the resident discount: 75% off the indicative price, approximately. Ferry companies and Ferryhopper apply it when you book, with your DNI or NIE and a residence certificate if asked.`;
    }

    const sponsored = joined(BOOKING);
    // Los títulos dicen el tipo de alojamiento; data-go, la web a la que se sale (para la analítica).
    const goTo = (go, row) => Object.assign(row.dataset, { go }) && row;
    const stayLinks = [
      goTo('booking', externalRow(affiliate(BOOKING, BOOKING.url(island.booking)),
        `Search hotels and apartments in ${island.name} on Booking.com`, 'Hotels and apartments',
        `On Booking.com, across the whole ${zone}.`, 'Choose dates', sponsored))
    ];
    if (island.booking.region) {
      stayLinks.push(goTo('booking-casas-rurales', externalRow(affiliate(BOOKING, BOOKING.url(island.booking, RURAL_HOUSES)),
        `Search country houses in ${island.name} on Booking.com`, 'Country houses',
        'On Booking.com. Farmhouses and cottages, many of them inland.', 'Choose dates', sponsored)));
    }
    stayLinks.push(goTo('airbnb', externalRow(`https://www.airbnb.com/s/${island.airbnb}/homes`,
      `Search private homes in ${island.name} on Airbnb`, 'Private homes', 'On Airbnb. Whole houses and apartments or rooms.', 'Choose dates')));
    stayCards.replaceChildren(...stayLinks);

    // Coche: Cicar solo donde está (Canarias); car.note explica por qué hay que alquilar en otra isla
    const car = island.car;
    const where = car.via || island.name;
    const carLinks = [];
    if (car.cicar) {
      carLinks.push(externalRow(CICAR.url(car.cicar), `Rent a car in ${where} with Cicar`, CICAR.name,
        'The local one. Fully comprehensive insurance with no excess and an additional driver included.', 'See cars'));
    }
    carLinks.push(externalRow(affiliate(DISCOVER_CARS, DISCOVER_CARS.url(car.discovercars)),
      `Compare car hire in ${where} on Discover Cars`, DISCOVER_CARS.name,
      'Compares the big names and the local ones, with airport pick-up.', 'See cars', joined(DISCOVER_CARS)));
    if (car.localrent) {
      carLinks.push(externalRow(affiliate(LOCALRENT, LOCALRENT.url(car.localrent)),
        `Rent a car in ${where} with local companies on Localrent`, LOCALRENT.name,
        `Companies from the ${zone}, many with no deposit.`, 'See cars', joined(LOCALRENT)));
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
    // Donde GetYourGuide no tiene casi nada (Ceuta, Melilla), plan.web es la web oficial de turismo y cada
    // plan lleva su propia dirección completa (https://…) en vez de la ruta de GetYourGuide
    planRows.replaceChildren(
      ...plan.list.map(([title, detail, path]) => (path.startsWith('https://')
        ? externalRow(path, `${title} in ${island.name}: more information at ${plan.web.name}`, title, detail, 'See more')
        : withPlan(externalRow(tpMedia(GETYOURGUIDE, GETYOURGUIDE.url(path)),
          `${title} in ${island.name}: see tours on GetYourGuide`, title, detail, 'See ideas', planSponsored), slug(`plan ${title}`)))),
      plan.web
        ? externalRow(plan.web.url, `What to do in ${island.name}: official tourism website`, `Everything in ${island.name}`,
          `In ${plan.web.name}, the official tourism website: what to see, events and where to stay.`, 'See all')
        : withPlan(externalRow(tpMedia(GETYOURGUIDE, GETYOURGUIDE.url(plan.all)),
          `All tours and activities in ${island.name} on GetYourGuide`, `Everything in ${island.name}`,
          'Tours, tickets and activities, most with free cancellation.', 'See all', planSponsored), 'plan-todo')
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
    tab.addEventListener('keydown', (event) => arrowTabs(ticketTabs.filter((item) => !item.hidden), event));
  });

  const openTicket = (id) => {
    fillTicket(id);
    track('island', id, 'pasaje');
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

const islandOption = (id) => new Option(islands[id].flightVia ? `${islands[id].name} (via ${islands[id].flightVia})` : islands[id].name, id);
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
    bookHint.textContent = 'Prices and links for your dates, per person.';
    return { out, back };
  }
  bookHint.textContent = out
    ? 'Choose the return date to search your dates. Meanwhile, here\'s the cheapest outbound flight in the next three months.'
    : 'With no dates, we show you the cheapest one-way flight in the next three months.';
  return null;
};

/* Calendario de precios: bajo las fechas, el precio de solo ida más barato guardado para cada día
   del mes y los días más baratos marcados. Al pulsar un día se rellena la ida o la vuelta.
   La vuelta enseña los precios del sentido contrario (de la isla a casa). Solo con el Worker de precios */
const calendarCache = new Map();
const calendar = { leg: 'ida', month: '', token: 0, notice: '' };
const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayName = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const shortDay = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const utcDay = (day) => new Date(`${day}T00:00:00Z`);
const addMonths = (month, count) => isoDay(new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7) - 1 + count, 1))).slice(0, 7);

const calendarBox = document.createElement('div');
calendarBox.className = 'price-cal';
calendarBox.hidden = true;
calendarBox.innerHTML = `
  <div class="price-cal-head"> <p class="price-cal-title" id="price-cal-title">Cheapest days</p> <div class="price-cal-legs" role="group" aria-label="Which date you're choosing on the calendar"> <button type="button" data-leg="ida">Outbound</button> <button type="button" data-leg="vuelta">Return</button> </div> </div> <div class="price-cal-nav"> <button type="button" class="price-cal-prev" aria-label="Previous month">‹</button> <p class="price-cal-month" aria-live="polite"></p> <button type="button" class="price-cal-next" aria-label="Next month">›</button> </div> <div class="price-cal-week" aria-hidden="true"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div> <div class="price-cal-grid" role="group" aria-labelledby="price-cal-title"></div> <p class="price-cal-status" aria-live="polite"></p> <p class="price-cal-legend"><span><i class="price-cal-key is-cheapest"></i> Cheapest of the month</span> <span><i class="price-cal-key is-cheap"></i> Cheap</span></p> <p class="ticket-source">One way, per person, from recent searches on Aviasales. They may have changed. A day with no price means there's no data, not that there are no flights.</p>`;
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
      calendar.notice = `Outbound on ${shortDay.format(utcDay(day))}. Now choose the return. `;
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
  calendarStatus.textContent = 'Looking up prices…';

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
        ? 'No prices saved for this month yet. Try another month or search your dates anyway.'
        : 'Prices couldn\'t be loaded. You can still choose your dates.');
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
      button.querySelector('small').textContent = document.documentElement.lang === 'en' ? `€${item.precio}` : `${item.precio}€`;
      button.setAttribute('aria-label', `${dayName.format(utcDay(button.dataset.day))}, from ${euro(item.precio)}${
        level === 'is-cheapest' ? ', cheapest of the month' : level ? ', cheap' : ''}`);
    });
    const withoutDiscount = routes.some(([from, to]) => flightHasDiscount(from, to)) ? ' Prices without the resident discount.' : '';
    calendarStatus.textContent = `${notice}${calendar.leg === 'vuelta' ? 'Return' : 'Outbound'}: cheapest in ${monthName.format(utcDay(`${month}-01`))}, from ${euro(cheapest)}.${withoutDiscount}`;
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
  renderFlights(bookRoutes, bookNote, bookOrigin.value, bookDestination.value, bookFlights, 'Choose another destination.', bookTrip());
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
  track('island', bookDestination.value, 'book-now');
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
  <div class="ticket-main"> <p class="ticket-to">Leaving weare.ooo</p> <h2 id="leaving-title"></h2> <p class="ticket-intro" id="leaving-text"></p> <p class="ticket-source" id="leaving-note"></p> <div class="leaving-actions"> <a class="leaving-go" target="_blank"></a> <button class="leaving-back" type="button">Go back</button> </div> </div>`;
// Se añade a la página la primera vez que hace falta: así su enlace sin dirección no cuenta como enlace roto
// para los buscadores (Lighthouse «crawlable-anchors»)
const leavingGo = leaving.querySelector('.leaving-go');
let leavingExit = null;

const leavingText = (row, site, panel) => {
  if (row.dataset.trip) {
    return `We're taking you to ${site}, an external website, where you can compare prices for ${row.dataset.trip === 'ida-vuelta' ? 'return' : 'one-way'} flights on the dates you've chosen and pick your best option.`;
  }
  const what = {
    flight: 'compare flights, dates and prices and pick your best option',
    'book-now': 'compare flights, dates and prices and pick your best option',
    ferry: 'see ferry routes, timetables and prices for your dates',
    train: 'check train and bus timetables and prices',
    stay: 'see places to stay and prices for your dates and pick the one you like best',
    car: 'see cars and prices for your dates',
    plan: 'see tours and activities, with their prices and reviews'
  }[panel] || 'carry on with your search';
  return `We're taking you to ${site}, an external website, where you can ${what}.`;
};

const askBeforeLeaving = (dialog, row) => {
  const panel = rowPanel(dialog, row);
  const site = SITE_NAMES[row.dataset.go] || row.querySelector('b').textContent;
  leavingExit = ['salida', ticketIsle(dialog), row.dataset.go, row.dataset.where || panel];
  leaving.querySelector('#leaving-title').textContent = `You're going to ${site}`;
  leaving.querySelector('#leaving-text').textContent = leavingText(row, site, panel);
  leaving.querySelector('#leaving-note').textContent = `It opens in a new tab and this one stays where it was. weare.ooo doesn't sell anything: the final price and the booking are handled by ${site}.${row.rel.includes('sponsored') ? ' If you book from here, the site may earn a commission; it costs you nothing extra.' : ''}`;
  if (!leaving.isConnected) document.body.append(leaving);
  leavingGo.href = row.href;
  leavingGo.rel = row.rel;
  leavingGo.textContent = `Continue to ${site}`;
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
      track('island', id, 'libreta');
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
    if (event.target.name !== 'island') return;
    postcard.dataset.isle = event.target.value;
    stamp.setAttribute('href', `#i-${event.target.value}`);
  });
  postcard.addEventListener('submit', (event) => {
    event.preventDefault();
    const isleId = new FormData(postcard).get('island');
    const island = islands[isleId];
    track('postal', isleId);
    const message = postcard.querySelector('textarea').value.trim();
    const subject = encodeURIComponent(`A road I'd like to walk: ${island.name}`);
    const body = encodeURIComponent(`Heading to ${island.name}.\n\n${message}`);
    location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  });
}

/* Portada: proponer el siguiente destino por correo */
document.querySelector('[data-suggest]')?.addEventListener('click', () => {
  const subject = encodeURIComponent('The next destination could be…');
  const body = encodeURIComponent('Hi. I\'d like the next destination to be ');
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
  const monthLong = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' });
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
    if (max >= 34) { score -= 2; badges.push('Very hot'); }
    if (max < 12) { score -= 2; badges.push('Cold'); }
    if (rain >= 10) badges.push('Rains often');
    score -= Math.max(0, rain - 4) * .35;

    if (wants.has('playa')) {
      if (sea === null) return null;
      if (sea >= 21 && max >= 25) { score += 4; badges.unshift('Proper beach'); }
      else if (sea >= 19 && max >= 21) { score += 2; badges.unshift('Beach, with cool water'); }
      else return null;
    }
    if (wants.has('naturaleza')) score += max > 32 || max < 8 || rain > 12 ? -2 : 1.5;
    if (wants.has('ciudad')) {
      if (!ciudad.includes(id)) return null;
      if (max > 33) score -= 1;
    }
    if (wants.has('sin-coche') && !sinCoche.includes(id)) return null;
    const party = fiestas.filter(([when, where]) => when === month + 1 && where === id).map(([, , what]) => what);
    if (party.length) { score += .5; badges.push('Festival'); }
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
      `${item.max}° high, ${item.min}° low`,
      item.sea !== null && `water at ${item.sea}°`,
      item.rain === 0 ? 'hardly ever rains' : `${item.rain} ${item.rain === 1 ? 'day' : 'days'} of rain`
    ].filter(Boolean).join(' · ');

    const badges = document.createElement('ul');
    badges.className = 'donde-sellos';
    badges.setAttribute('aria-label', 'In short');
    badges.replaceChildren(...item.badges.map((text) => Object.assign(document.createElement('li'), { textContent: text })));

    const parts = [head, weather];
    if (item.badges.length) parts.push(badges);
    item.party.forEach((text) => {
      const party = document.createElement('p');
      party.className = 'donde-fiesta';
      party.textContent = `${text}. Prices go up: book early.`;
      parts.push(party);
    });

    // Vuelo más barato del mes a cualquiera de sus aeropuertos (menos el de salida)
    const price = document.createElement('p');
    price.className = 'donde-precio';
    const airports = island.airports.filter((airport) => airport.code !== origin.code);
    const best = prices && airports.map((airport) => prices[airport.code]).filter(Boolean).sort((a, b) => a.precio - b.precio)[0];
    if (best) {
      price.textContent = `Flights from ${euro(best.precio)} in ${monthLong.format(new Date(`${nextMonth(month)}-01T00:00:00Z`))}`;
      if (flightHasDiscount(origin.code, airports[0]?.code)) {
        price.textContent += ` (resident: about ${euro(residentFlightPrice(best.precio))})`;
      }
    } else if (prices) {
      price.textContent = airports.length ? 'No saved price for that month' : `You fly to ${origin.name}, where you're leaving from`;
    }
    if (price.textContent) parts.push(price);

    const actions = document.createElement('div');
    actions.className = 'donde-acciones';
    const go = document.createElement('a');
    go.className = 'stamp-btn';
    go.href = `../${island.destino}/#${item.id}`;
    go.textContent = `See ${island.name}`;
    actions.append(go);
    if (airports.length) {
      const fly = document.createElement('button');
      fly.type = 'button';
      fly.className = 'stamp-btn donde-vuelos';
      fly.dataset.zone = item.id;
      fly.textContent = 'Flights';
      fly.setAttribute('aria-label', `Search flights to ${island.name}`);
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
      summary.textContent = `In ${monthText} no destination ticks everything you're asking for. Untick a box.`;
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
      summary.textContent = `${sorted.length} ${sorted.length === 1 ? 'destination fits' : 'destinations fit'} in ${monthText}${
        byPrice ? ', from cheapest flight to most expensive' : ', from best fit to worst'}. Leaving from ${origin.name}.`;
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

/* Presupuesto del viaje (presupuesto/): destino, mes, días y personas → vuelo, alojamiento, coche, comida
   y planes con precios de referencia (presupuesto/costes.js) y el vuelo más barato del mes (ruta /mes del
   Worker). Cada cifra se puede cambiar a mano. Ver docs/presupuesto.md */
const presu = document.querySelector('#presu');
if (presu && window.PRESUPUESTO) {
  const COSTES = window.PRESUPUESTO;
  const sinCoche = window.DONDE_IR?.sinCoche || [];
  const zoneSelect = document.querySelector('#presu-zona');
  const originSelect = document.querySelector('#presu-origen');
  const monthSelect = document.querySelector('#presu-mes');
  const daysInput = document.querySelector('#presu-dias');
  const peopleInput = document.querySelector('#presu-personas');
  const carBox = document.querySelector('#presu-coche');
  const lines = document.querySelector('#presu-lineas');
  const status = document.querySelector('#presu-estado');
  const euros = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const monthLong = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  // Lo que cambia con el estilo: hotel (sobre la media), comida (menús del día al día), coche y planes (€/día)
  const STYLES = {
    ahorro: { hotel: .65, comida: 2, coche: 1, planes: 5 },
    normal: { hotel: 1, comida: 3.2, coche: 1.3, planes: 15 },
    capricho: { hotel: 1.7, comida: 5, coche: 1.8, planes: 35 }
  };
  const FUEL_PER_DAY = 8;
  const GROUND_TRIP = 35;
  // Vuelo de ida y vuelta por persona cuando no hay precio guardado, según de dónde a dónde
  const flightGuess = (from, to) => {
    const islas = ['canarias', 'baleares'];
    if (from === to) return 80;
    if (islas.includes(from) && islas.includes(to)) return 200;
    if (from === 'canarias' || to === 'canarias') return 140;
    if (from === 'baleares' || to === 'baleares') return 110;
    return 90;
  };
  const overrides = {};
  const monthPrices = new Map();
  let token = 0;

  // Destinos agrupados por comunidad, en el orden de sus datos (el HTML trae una opción de relleno para que
  // el formulario no salte al cargar)
  zoneSelect.replaceChildren();
  Object.entries(DESTINOS).forEach(([destino, data]) => {
    const group = document.createElement('optgroup');
    group.label = data.name;
    Object.keys(data.islands).filter((id) => COSTES.zonas[id])
      .forEach((id) => group.append(new Option(islands[id].name || id, id)));
    zoneSelect.append(group);
  });
  originSelect.replaceChildren(...originOptions(), new Option('I\'m already there (no flight)', ''));
  presu.querySelector('.donde-pie').append(residentField());

  // Los próximos doce meses, empezando por el que viene
  const now = new Date();
  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + index + 1, 1));
    return date.toISOString().slice(0, 7);
  });
  monthSelect.replaceChildren(...months.map((month) => {
    const text = monthLong.format(new Date(`${month}-01T00:00:00Z`));
    return new Option(text[0].toUpperCase() + text.slice(1), month);
  }));

  // Lo elegido va en la dirección (?zona=tenerife&mes=2027-03&dias=7&gente=2…), para compartirlo y para
  // llegar desde «Mi viaje»
  const params = new URLSearchParams(location.search);
  const clamp = (value, min, max, fallback) => {
    const number = Math.round(Number(value));
    return Number.isFinite(number) && number >= min ? Math.min(number, max) : fallback;
  };
  zoneSelect.value = COSTES.zonas[params.get('zona')] ? params.get('zona') : 'tenerife';
  const askedOrigin = params.get('origen');
  originSelect.value = askedOrigin === '' || FLIGHT_ORIGINS.some((item) => item.code === askedOrigin) ? askedOrigin : savedOrigin();
  const askedMonth = (params.get('mes') || '').slice(0, 7);
  if (months.includes(askedMonth)) monthSelect.value = askedMonth;
  daysInput.value = clamp(params.get('dias'), 1, 30, 7);
  peopleInput.value = clamp(params.get('gente'), 1, 12, 2);
  ['estilo', 'aloja'].forEach((name) => {
    const box = presu.querySelector(`[name="${name}"][value="${CSS.escape(params.get(name) || '')}"]`);
    if (box) box.checked = true;
  });
  carBox.checked = params.has('coche') ? params.get('coche') !== '0' : !sinCoche.includes(zoneSelect.value);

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

  const link = (href, text, sponsored) => {
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = sponsored ? 'noopener sponsored' : 'noopener';
    a.textContent = text;
    return a;
  };

  // Cuenta de cada línea con lo elegido. prices: los vuelos del mes (o null si no hay o aún no han llegado)
  const compute = (prices) => {
    const zone = zoneSelect.value;
    const island = islands[zone];
    const [region, season, factor, extra = {}] = COSTES.zonas[zone];
    const month = monthSelect.value;
    const monthIndex = Number(month.slice(5)) - 1;
    const days = clamp(daysInput.value, 1, 30, 7);
    const nights = Math.max(1, days - 1);
    const people = clamp(peopleInput.value, 1, 12, 2);
    const form = new FormData(presu);
    const style = STYLES[form.get('estilo')] || STYLES.normal;
    const styleIndex = Object.keys(STYLES).indexOf(form.get('estilo'));
    const flat = form.get('aloja') === 'apartamento';
    const origin = FLIGHT_ORIGINS.find((item) => item.code === originSelect.value);
    const result = [];

    // Viaje hasta allí
    const travel = { id: 'viaje', name: 'Getting there', amount: 0, detail: '', links: [] };
    if (!origin) {
      travel.detail = 'You\'re already there: we don\'t count the journey.';
    } else if (origin.isle === zone) {
      travel.detail = `You're leaving from ${origin.name}: no flight needed.`;
    } else {
      const airports = island.airports.filter((airport) => airport.code !== origin.code);
      if (!airports.length) {
        travel.amount = GROUND_TRIP * people;
        travel.detail = `From ${origin.name} you get there by train, bus or car: about ${euro(GROUND_TRIP)} return per person.`;
      } else {
        const best = prices && airports.map((airport) => ({ ...prices[airport.code], code: airport.code }))
          .filter((item) => typeof item.precio === 'number').sort((a, b) => a.precio - b.precio)[0];
        const discount = flightHasDiscount(origin.code, airports[0].code);
        let each;
        if (best) {
          each = discount ? residentFlightPrice(best.precio) * 2 : best.precio * 2;
          travel.detail = `Flights from ${origin.name}, return: ${euros.format(each)} per person, using the cheapest fare seen in ${monthLong.format(new Date(`${month}-01T00:00:00Z`)).split(' ')[0]} (${euro(best.precio)} each way)${discount ? ', with the resident discount' : ''}.`;
        } else {
          each = flightGuess(islands[origin.isle]?.destino, island.destino);
          if (discount) each = residentFlightPrice(each / 2) * 2;
          travel.detail = `Flights from ${origin.name}, return: about ${euros.format(each)} per person, our average${discount ? ' with the resident discount' : ''}${PRICES_API ? ' (no saved fare for that month)' : ''}.`;
        }
        travel.amount = each * people;
        const fly = document.createElement('button');
        fly.type = 'button';
        fly.className = 'presu-link';
        fly.dataset.book = '';
        fly.textContent = 'Search flights';
        travel.links.push(fly);
      }
      if (extra.extra) {
        travel.amount += extra.extra * people;
        travel.detail += ` Plus ${extra.barco}, about ${euro(extra.extra)} return per person.`;
      }
    }
    result.push(travel);

    // Alojamiento
    const night = COSTES.adr[region] * factor * COSTES.temporada[season][monthIndex] * style.hotel;
    const rooms = Math.ceil(people / 2);
    const flatSize = people <= 2 ? .85 : people <= 4 ? 1.25 : people <= 6 ? 1.7 : 1.7 + .3 * (people - 6);
    const perNight = flat ? night * flatSize : night * rooms;
    const sponsored = joined(BOOKING);
    result.push({
      id: 'alojamiento', name: 'Accommodation', amount: perNight * nights,
      detail: `${nights} ${nights === 1 ? 'night' : 'nights'} at about ${euros.format(perNight)} ${flat
        ? `for an apartment for ${people === 1 ? 'one person' : `${people} people`}`
        : `por ${rooms === 1 ? 'one double room' : `${rooms} double rooms`}`}.`,
      links: [flat
        ? link(`https://www.airbnb.com/s/${island.airbnb}/homes`, 'See on Airbnb')
        : link(affiliate(BOOKING, BOOKING.url(island.booking)), 'See on Booking.com', sponsored)]
    });

    // Tasa turística (desde 16 años: contamos a todos)
    let tax = 0;
    if (region === 'baleares') tax = COSTES.tasa.baleares[monthIndex >= 4 && monthIndex <= 9 ? 'alta' : 'baja'][styleIndex];
    else if (zone === 'barcelona') tax = COSTES.tasa.barcelona[styleIndex];
    else if (region === 'cataluna') tax = COSTES.tasa.cataluna[styleIndex];
    else if (zone === 'coruna') tax = COSTES.tasa.coruna[styleIndex];
    if (tax) {
      result.push({
        id: 'tasa', name: 'Tourist tax', amount: tax * people * nights,
        detail: `About ${euro(new Intl.NumberFormat('en-GB').format(tax))} per person per night${zone === 'coruna' ? ', in Santiago and A Coruña' : ''}. You pay it at your accommodation.`,
        links: [link('../antes-de-ir/', 'See taxes')]
      });
    }

    // Coche
    if (carBox.checked) {
      const cars = Math.ceil(people / 5);
      const rent = COSTES.coche[region === 'canarias' || region === 'baleares' ? region : 'resto'][monthIndex] * style.coche;
      const car = island.car || {};
      const carLinks = car.cicar
        ? [link(CICAR.url(car.cicar), 'See on Cicar')]
        : car.discovercars ? [link(affiliate(DISCOVER_CARS, DISCOVER_CARS.url(car.discovercars)), 'See on Discover Cars', joined(DISCOVER_CARS))] : [];
      result.push({
        id: 'coche', name: 'Car', amount: (rent + FUEL_PER_DAY) * days * cars,
        detail: `${days} ${days === 1 ? 'day' : 'days'} of rental at about ${euros.format(rent)}${cars > 1 ? ` (${cars} cars)` : ''}, plus fuel.${car.note ? ` ${car.note}` : ''}`,
        links: carLinks
      });
    }

    // Comida
    const food = COSTES.menu[region] * (1 + (factor - 1) / 2) * style.comida;
    result.push({
      id: 'comida', name: 'Food', amount: food * people * days,
      detail: `About ${euros.format(food)} per person per day.`, links: []
    });

    // Planes
    const all = plans[zone]?.all;
    result.push({
      id: 'planes', name: 'Activities and tickets', amount: style.planes * people * days,
      detail: `About ${euro(style.planes)} per person per day: museums, excursions, boat trips…`,
      links: all ? [link(tpMedia(GETYOURGUIDE, GETYOURGUIDE.url(all)), 'See on GetYourGuide', joined(GETYOURGUIDE))] : []
    });
    return { zone, island, month, days, nights, people, origin, result };
  };

  const paintTotal = () => {
    let total = 0;
    lines.querySelectorAll('input').forEach((input) => { total += Math.max(0, Number(input.value) || 0); });
    const { days, people } = paintTotal.state;
    document.querySelector('#presu-total').textContent = euros.format(total);
    document.querySelector('#presu-por').textContent = [
      people > 1 && `${euros.format(total / people)} per person`,
      `${euros.format(total / days)} a day`
    ].filter(Boolean).join(' · ');
  };

  const paint = (prices) => {
    const state = compute(prices);
    paintTotal.state = state;
    const monthText = monthLong.format(new Date(`${state.month}-01T00:00:00Z`)).split(' ')[0];
    document.querySelector('#presu-titulo').textContent = `${state.island.name} in ${monthText}`;
    document.querySelector('#presu-resumen').textContent = `${state.days} ${state.days === 1 ? 'day' : 'days'} · ${
      state.people === 1 ? '1 person' : `${state.people} people`}${state.origin ? ` · from ${state.origin.name}` : ''}`;
    lines.replaceChildren(...state.result.map((item) => {
      const li = document.createElement('li');
      li.className = 'presu-linea';
      li.dataset.line = item.id;
      const text = document.createElement('div');
      text.className = 'presu-texto';
      const name = document.createElement('h3');
      name.textContent = item.name;
      const detail = document.createElement('p');
      detail.textContent = item.detail;
      text.append(name, detail);
      if (item.links.length) {
        const actions = document.createElement('p');
        actions.className = 'presu-enlaces';
        actions.append(...item.links);
        text.append(actions);
      }
      const amount = document.createElement('label');
      amount.className = 'presu-cifra';
      const input = document.createElement('input');
      input.type = 'number';
      input.min = '0';
      input.step = '1';
      input.inputMode = 'numeric';
      input.dataset.auto = String(Math.round(item.amount));
      input.value = overrides[item.id] ?? Math.round(item.amount);
      input.setAttribute('aria-label', `${item.name}, in euros`);
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.className = 'presu-reset';
      reset.textContent = '↺';
      reset.setAttribute('aria-label', `Go back to our estimate for ${item.name.toLowerCase()}`);
      reset.hidden = overrides[item.id] === undefined;
      amount.append(input, ' €');
      const box = document.createElement('div');
      box.className = 'presu-cifra-caja';
      box.append(amount, reset);
      li.append(text, box);
      return li;
    }));
    paintTotal();
  };

  const render = () => {
    const current = ++token;
    const query = new URLSearchParams({
      zona: zoneSelect.value, mes: monthSelect.value, dias: clamp(daysInput.value, 1, 30, 7),
      gente: clamp(peopleInput.value, 1, 12, 2), origen: originSelect.value
    });
    const form = new FormData(presu);
    if (form.get('estilo') !== 'normal') query.set('estilo', form.get('estilo'));
    if (form.get('aloja') !== 'hotel') query.set('aloja', form.get('aloja'));
    if (carBox.checked === sinCoche.includes(zoneSelect.value)) query.set('coche', carBox.checked ? '1' : '0');
    history.replaceState(null, '', `?${query}`);
    document.querySelector('#presu-maleta').href = `../maleta/?${new URLSearchParams({ zona: zoneSelect.value, dias: query.get('dias') })}`;
    paint(null);
    if (PRICES_API && originSelect.value) {
      fetchMonth(originSelect.value, monthSelect.value).then((prices) => {
        if (current === token && prices) paint(prices);
      });
    }
  };

  presu.addEventListener('change', (event) => {
    if (event.target === originSelect && originSelect.value) saveOrigin(originSelect.value);
    if (event.target === zoneSelect) carBox.checked = !sinCoche.includes(zoneSelect.value);
    render();
  });
  presu.addEventListener('submit', (event) => event.preventDefault());
  lines.addEventListener('input', (event) => {
    const input = event.target.closest('input');
    if (!input) return;
    const id = input.closest('[data-line]').dataset.line;
    if (input.value === input.dataset.auto || input.value === '') delete overrides[id];
    else overrides[id] = input.value;
    input.closest('.presu-linea').querySelector('.presu-reset').hidden = overrides[id] === undefined;
    paintTotal();
  });
  lines.addEventListener('click', (event) => {
    const reset = event.target.closest('.presu-reset');
    if (reset) {
      const line = reset.closest('[data-line]');
      delete overrides[line.dataset.line];
      const input = line.querySelector('input');
      input.value = input.dataset.auto;
      reset.hidden = true;
      paintTotal();
      input.focus();
      return;
    }
    if (event.target.closest('[data-book]')) {
      if (flightOrigin) flightOrigin.value = originSelect.value;
      openBooker(zoneSelect.value, monthSelect.value);
    }
  });
  document.querySelector('#presu-compartir').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = 'Link copied. Whoever opens it will see this same budget (without the figures you changed by hand).';
    } catch {
      status.textContent = `Copy this link: ${location.href}`;
    }
  });
  residentListeners.add(render);
  render();
}

/* Calendario de fiestas (fiestas/): las fiestas de 2027 de fiestas/fiestas.js por mes y comunidad, con enlace
   al destino, al presupuesto y un .ics para el calendario. Ver docs/fiestas.md */
const fiestasForm = document.querySelector('#fiestas');
if (fiestasForm && window.FIESTAS) {
  const list = document.querySelector('#fiestas-lista');
  const summary = document.querySelector('#fiestas-resumen');
  const monthsBox = document.querySelector('#fiestas-meses');
  const whereSelect = document.querySelector('#fiestas-donde');
  const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' });
  const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const dayOnly = new Intl.DateTimeFormat('en-GB', { day: 'numeric', timeZone: 'UTC' });
  const YEAR = 2027;
  const date = (text) => new Date(`${text}T00:00:00Z`);
  const today = new Date().toISOString().slice(0, 10);
  const capital = (text) => text[0].toUpperCase() + text.slice(1);
  const items = window.FIESTAS.filter((item) => islands[item.z])
    .map((item, index) => ({ ...item, id: index, month: item.d ? Number(item.d.slice(5, 7)) : item.m }))
    .filter((item) => (item.a || item.d || `${YEAR}-${String(item.m).padStart(2, '0')}-31`) >= today)
    .sort((a, b) => a.month - b.month || (a.d || '9').localeCompare(b.d || '9'));

  const all = document.createElement('label');
  all.innerHTML = '<input type="radio" name="mes" value="" checked> <span></span>';
  all.querySelector('span').textContent = 'All year';
  monthsBox.replaceChildren(all, ...Array.from({ length: 12 }, (_, index) => {
    const label = document.createElement('label');
    label.innerHTML = `<input type="radio" name="mes" value="${index + 1}"> <span></span>`;
    label.querySelector('span').textContent = capital(monthName.format(new Date(Date.UTC(YEAR, index, 1))));
    return label;
  }));
  whereSelect.replaceChildren(new Option('All of Spain', ''),
    ...Object.entries(DESTINOS).map(([id, data]) => new Option(data.name, id)));

  const params = new URLSearchParams(location.search);
  const askedMonth = fiestasForm.querySelector(`[name="mes"][value="${CSS.escape(params.get('mes') || '')}"]`);
  if (askedMonth) askedMonth.checked = true;
  if (DESTINOS[params.get('donde')]) whereSelect.value = params.get('donde');

  const when = (item) => {
    if (!item.d) return `In ${monthName.format(new Date(Date.UTC(YEAR, item.m - 1, 1)))}, dates to be confirmed`;
    if (!item.a) return `On ${dayMonth.format(date(item.d))}`;
    const sameMonth = item.d.slice(5, 7) === item.a.slice(5, 7);
    return `From ${sameMonth ? dayOnly.format(date(item.d)) : dayMonth.format(date(item.d))} to ${dayMonth.format(date(item.a))}`;
  };

  // Archivo .ics de un día entero (o varios): DTEND es el día siguiente al último
  const ics = (item) => {
    const end = new Date(date(item.a || item.d).getTime() + 864e5).toISOString().slice(0, 10);
    const clean = (text) => text.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\n/g, ' ');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Out of office//Fiestas//EN', 'BEGIN:VEVENT',
      `UID:fiesta-${item.z}-${item.d}@outofoffice.fly`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;VALUE=DATE:${item.d.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${end.replace(/-/g, '')}`,
      `SUMMARY:${clean(item.n)}`, `LOCATION:${clean(`${islands[item.z].name}, ${DESTINOS[islands[item.z].destino].name}`)}`,
      `DESCRIPTION:${clean(`${item.t}${item.p ? ' Expected date: check it before booking.' : ''}`)}`,
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  };

  const card = (item) => {
    const island = islands[item.z];
    const li = document.createElement('li');
    li.className = 'donde-zona fiesta';
    li.dataset.isle = item.z;
    const head = document.createElement('div');
    head.className = 'donde-zona-head';
    const name = document.createElement('h3');
    name.textContent = item.n;
    const where = document.createElement('p');
    where.className = 'donde-zona-destino';
    where.textContent = `${island.name} · ${DESTINOS[island.destino].name}`;
    head.append(name, where);
    const dates = document.createElement('p');
    dates.className = 'donde-precio';
    dates.textContent = when(item);
    const parts = [head, dates];
    if (item.p || !item.d) {
      const badges = document.createElement('ul');
      badges.className = 'donde-sellos';
      badges.append(Object.assign(document.createElement('li'), { textContent: item.d ? 'Expected date' : 'Month only' }));
      parts.push(badges);
    }
    const text = document.createElement('p');
    text.className = 'donde-tiempo';
    text.textContent = item.t;
    parts.push(text);
    const actions = document.createElement('div');
    actions.className = 'donde-acciones';
    const go = document.createElement('a');
    go.className = 'stamp-btn';
    go.href = `../${island.destino}/#${item.z}`;
    go.textContent = `See ${island.name}`;
    const days = item.d ? Math.min(30, Math.round((date(item.a || item.d) - date(item.d)) / 864e5) + 2) : 4;
    const cost = document.createElement('a');
    cost.className = 'stamp-btn';
    cost.href = `../presupuesto/?${new URLSearchParams({ zona: item.z, mes: `${YEAR}-${String(item.month).padStart(2, '0')}`, dias: Math.max(3, days) })}`;
    cost.textContent = 'How much will it cost?';
    actions.append(go, cost);
    if (item.d) {
      const save = document.createElement('button');
      save.type = 'button';
      save.className = 'stamp-btn donde-vuelos';
      save.dataset.fiesta = item.id;
      save.textContent = 'Add to calendar';
      save.setAttribute('aria-label', `Add to calendar: ${item.n}`);
      actions.append(save);
    }
    parts.push(actions);
    li.append(...parts);
    return li;
  };

  const render = () => {
    const month = Number(new FormData(fiestasForm).get('mes')) || 0;
    const where = whereSelect.value;
    const query = new URLSearchParams();
    if (month) query.set('mes', month);
    if (where) query.set('donde', where);
    history.replaceState(null, '', query.toString() ? `?${query}` : location.pathname);
    const shown = items.filter((item) => (!month || item.month === month) && (!where || islands[item.z].destino === where));
    const place = where ? DESTINOS[where].name : 'Spain';
    const monthText = month ? ` in ${monthName.format(new Date(Date.UTC(YEAR, month - 1, 1)))}` : ` in ${YEAR}`;
    summary.textContent = shown.length
      ? `${shown.length} ${shown.length === 1 ? 'festival' : 'festivals'} in ${place}${monthText}.`
      : `We have no festivals listed in ${place}${monthText}. Try another month.`;
    const groups = [...new Set(shown.map((item) => item.month))];
    list.replaceChildren(...groups.map((group) => {
      const section = document.createElement('section');
      section.className = 'fiestas-mes';
      const title = document.createElement('h2');
      title.textContent = capital(monthName.format(new Date(Date.UTC(YEAR, group - 1, 1))));
      const ul = document.createElement('ul');
      ul.className = 'donde-lista';
      ul.append(...shown.filter((item) => item.month === group).map(card));
      section.append(title, ul);
      return section;
    }));
  };

  fiestasForm.addEventListener('change', render);
  fiestasForm.addEventListener('submit', (event) => event.preventDefault());
  list.addEventListener('click', (event) => {
    const save = event.target.closest('[data-fiesta]');
    if (!save) return;
    const item = items.find((entry) => entry.id === Number(save.dataset.fiesta));
    const url = URL.createObjectURL(new Blob([ics(item)], { type: 'text/calendar;charset=utf-8' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: `${item.z}-${item.d}.ics` });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  render();
}

/* Lista de maleta (maleta/): destino, fecha, días y planes → lista para marcar, según el tiempo normal del mes
   (donde-ir/clima.js) o la previsión de AEMET (ruta /tiempo del Worker) si se sale en los próximos días, y lo
   que pide cada destino. Lo marcado se guarda en localStorage («maleta»). Ver docs/maleta.md */
const maletaForm = document.querySelector('#maleta');
if (maletaForm && window.DONDE_IR) {
  const { zonas } = window.DONDE_IR;
  const zoneSelect = document.querySelector('#maleta-zona');
  const dateInput = document.querySelector('#maleta-fecha');
  const daysInput = document.querySelector('#maleta-dias');
  const groupsBox = document.querySelector('#maleta-grupos');
  const weatherLine = document.querySelector('#maleta-tiempo');
  const counter = document.querySelector('#maleta-cuenta');
  const STORE = 'maleta';
  const monthName = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' });
  let ticked = {};
  try { ticked = JSON.parse(localStorage.getItem(STORE)) || {}; } catch {}
  const saveTicked = () => {
    try { localStorage.setItem(STORE, JSON.stringify(ticked)); } catch {}
  };
  let token = 0;

  // Lo que pide cada destino. Las islas de Canarias además llevan el aviso del sol (ver más abajo)
  const ZONE_TIPS = {
    tenerife: [['teide-abrigo', 'A coat, hat and gloves if you go up Teide: it\'s cold at the top all year and it can snow in winter.'],
      ['teide-permiso', 'If you\'re climbing to the summit of Teide, the National Park permit (booked on Tenerife ON) and the cable car ticket, plus the ID or passport you used to book them.']],
    'la-palma': [['roque-abrigo', 'A warm jacket for the Roque de los Muchachos (2,426 m) and for stargazing at night.']],
    'gran-canaria': [['cumbre-abrigo', 'A warm layer for the summit: Roque Nublo and Pico de las Nieves are at almost 2,000 m.']],
    lanzarote: [['cortavientos', 'A windbreaker: the trade winds blow hard most of the year.']],
    fuerteventura: [['cortavientos', 'A windbreaker: the trade winds blow hard most of the year.']],
    'la-graciosa': [['cortavientos', 'A windbreaker: the trade winds blow hard most of the year.'], ['graciosa-agua', 'Water and something to eat for the beaches: there\'s nothing outside Caleta de Sebo.']],
    'la-gomera': [['garajonay-abrigo', 'A jacket for Garajonay: it\'s often misty and cool up there even when it\'s sunny below.']],
    'el-hierro': [['hierro-buceo', 'A mask or snorkel: the rock pools and La Restinga have the clearest water in the Canaries.']],
    ceuta: [['estrecho-dni', 'Your ID card or passport to hand: there are checks at the port on the way back.'], ['estrecho-mareo', 'Something for seasickness on the ferry: the Strait gets rough with easterly or westerly winds.']],
    melilla: [['estrecho-dni', 'Your ID card or passport to hand: there are checks at the port and the airport on the way back.'], ['melilla-calzado', 'Comfortable shoes for the slopes and steps of Melilla la Vieja.']],
    granada: [['alhambra-dni', 'The ID card or passport you used to buy your Alhambra ticket: they ask for it at the entrance.']],
    almeria: [['gata-buceo', 'A diving mask for the coves of Cabo de Gata.']],
    coruna: [['camino-credencial', 'If you\'re walking part of the Camino, the pilgrim\'s credential to get stamped and claim the Compostela.']],
    barcelona: [['carteristas', 'A bag that closes properly: there are lots of pickpockets on the Rambla, the metro and at the Sagrada Família.']],
    madrid: [['carteristas', 'A bag that closes properly: there are pickpockets in Sol, the Rastro and the metro.']],
    huesca: [['pirineo-abrigo', 'Warm clothes for the Pyrenees: it gets much cooler up there even when it\'s hot in Huesca.']],
    leon: [['picos-abrigo', 'Warm clothes if you\'re going to the Picos de Europa or the León mountains.']],
    asturias: [['picos-abrigo', 'Warm clothes if you\'re going to the Picos de Europa: it gets much cooler at the Covadonga lakes.']],
    cantabria: [['picos-abrigo', 'Warm clothes if you go up at Fuente Dé (cable car to 1,800 m).']]
  };
  const RAINY_NORTH = ['coruna', 'lugo', 'ourense', 'pontevedra', 'asturias', 'cantabria', 'bizkaia', 'gipuzkoa'];
  const ROCKY_COVES = ['mallorca', 'menorca', 'ibiza', 'formentera', 'girona', 'almeria', 'tenerife', 'la-palma', 'la-gomera', 'el-hierro', 'gran-canaria'];

  zoneSelect.replaceChildren();
  Object.entries(DESTINOS).forEach(([destino, data]) => {
    const group = document.createElement('optgroup');
    group.label = data.name;
    Object.keys(data.islands).filter((id) => zonas[id])
      .forEach((id) => group.append(new Option(islands[id].name || id, id)));
    zoneSelect.append(group);
  });

  // Lo elegido va en la dirección (?zona=tenerife&fecha=2027-03-04&dias=7&plan=playa&extra=vuelo)
  const params = new URLSearchParams(location.search);
  zoneSelect.value = zonas[params.get('zona')] ? params.get('zona') : 'tenerife';
  if (/^\d{4}-\d{2}-\d{2}$/.test(params.get('fecha') || '')) dateInput.value = params.get('fecha');
  dateInput.min = today();
  const days = () => {
    const number = Math.round(Number(daysInput.value));
    return Number.isFinite(number) && number >= 1 ? Math.min(number, 30) : 7;
  };
  if (params.get('dias')) daysInput.value = Math.min(30, Math.max(1, Math.round(Number(params.get('dias'))) || 7));
  if (params.has('plan') || params.has('extra')) {
    maletaForm.querySelectorAll('[name="extra"]').forEach((box) => { box.checked = false; });
    ['plan', 'extra'].forEach((name) => params.getAll(name).forEach((value) => {
      const box = maletaForm.querySelector(`[name="${name}"][value="${CSS.escape(value)}"]`);
      if (box) box.checked = true;
    }));
  }

  // Tiempo del viaje: { max, min, lluvia (true si hace falta paraguas), mar, fuente }
  const climate = (zone, month, tripDays) => {
    const data = zonas[zone];
    const rainy = data.lluvia[month] / 30 * tripDays;
    return { max: data.max[month], min: data.min[month], rain: rainy >= 1 ? 'mucha' : rainy >= .4 ? 'algo' : '', sea: data.mar?.[month] ?? null, forecast: false };
  };

  const build = (weather, zone, tripDays) => {
    const form = new FormData(maletaForm);
    const plan = new Set(form.getAll('plan'));
    const extra = new Set(form.getAll('extra'));
    const region = islands[zone].destino;
    const hot = weather.max >= 25;
    const beach = plan.has('playa');
    const n = Math.min(tripDays + 1, 8);
    const more = tripDays + 1 > 8 ? ' (for longer, do a wash there)' : '';
    const groups = [];
    const add = (title, items) => {
      const list = items.filter(Boolean);
      if (list.length) groups.push([title, list]);
    };

    add('Documents and money', [
      ['dni', extra.has('vuelo') ? 'A valid ID card or passport: you need it even on flights within Spain.' : 'ID card or passport.'],
      resident && ['residente', 'For the resident discount, the same DNI or NIE you bought the ticket with.'],
      ['tarjeta-sanitaria', 'Health card.'],
      ['dinero', 'A bank card and some cash for small places.'],
      ['reservas', 'Bookings and tickets downloaded on your phone, in case there\'s no signal.'],
      extra.has('coche') && ['carne', 'Driving licence and a credit card in the driver\'s name, for the car deposit.'],
      extra.has('vuelo') && ['embarque', 'Boarding pass on your phone or printed.']
    ]);

    add('Clothes', [
      ['ropa-interior', `Underwear and socks for ${n} days${more}.`],
      ['camisetas', `T-shirts for ${n} days${more}.`],
      hot && ['cortos', 'Shorts, skirts or light dresses.'],
      (weather.max < 24 || weather.min <= 14) && ['largos', 'Long trousers.'],
      weather.min <= 18 && weather.min > 6 && ['jersey', weather.min <= 12 ? 'A jumper or fleece, and a jacket for the evening.' : 'A sweatshirt or light jacket for the evening.'],
      weather.min <= 6 && ['abrigo', 'A winter coat.'],
      weather.min <= 3 && ['gorro', 'Hat, gloves and scarf.'],
      (hot || beach) && ['gorra', 'A cap or sun hat.'],
      weather.rain && ['lluvia', weather.rain === 'mucha' || RAINY_NORTH.includes(zone) ? 'A raincoat or folding umbrella: rain is likely.' : 'A folding umbrella, just in case.'],
      plan.has('marcha') && ['salir', 'Something to wear for going out.'],
      ['pijama', 'Pyjamas.']
    ]);

    add('Shoes', [
      ['zapatillas', 'Comfortable trainers for lots of walking.'],
      (beach || hot) && ['chanclas', 'Flip-flops or sandals.'],
      plan.has('monte') && ['botas', 'Hiking boots or trail shoes with good grip.'],
      plan.has('marcha') && ['zapatos', 'Shoes for going out.'],
      weather.rain === 'mucha' && !plan.has('monte') && ['impermeable', 'Shoes that can handle the rain.']
    ]);

    const sunStrong = region === 'canarias' || weather.max >= 24 || beach;
    add('Toiletries and health', [
      ['aseo', extra.has('mano') ? 'Toothbrush and toothpaste, deodorant and whatever you use (or buy it there).' : 'Toothbrush and toothpaste, deodorant, shampoo and whatever you use.'],
      sunStrong && ['protector', region === 'canarias' ? 'High-factor sunscreen (SPF 50): in the Canaries the sun is strong all year, even when it isn\'t hot.' : 'Sunscreen.'],
      ['gafas-sol', 'Sunglasses.'],
      beach && hot && ['aftersun', 'After-sun.'],
      ['medicinas', 'Your usual medicines, with the prescription in case you need more.'],
      ['botiquin', 'A small first-aid kit: plasters, paracetamol or ibuprofen and something for an upset stomach.'],
      hot && region !== 'canarias' && ['mosquitos', 'Mosquito repellent.']
    ]);

    add('Useful things', [
      ['cargador', 'Phone and charger.'],
      (plan.has('ciudad') || plan.has('monte') || tripDays >= 3) && ['bateria', 'Power bank.'],
      ['botella', 'A reusable water bottle.'],
      ['bolsa', 'A foldable bag for shopping or dirty laundry.'],
      weather.max >= 34 && ['calor', 'In this heat, always carry water and don\'t go walking at midday.'],
      extra.has('coche') && ['soporte', 'A phone holder and cable for the car.'],
      extra.has('mano') && ['liquidos', 'Liquids in containers of 100 ml at most, in a clear one-litre bag, unless your airport says otherwise.'],
      extra.has('mano') && ['medidas', 'Check your airline\'s hand luggage size and weight limits: they vary a lot.']
    ]);

    if (beach) {
      add('Beach', [
        ['banador', tripDays >= 4 ? 'Two swimsuits, so one is always dry.' : 'Swimsuit.'],
        ['toalla', 'A beach towel or sarong.'],
        ROCKY_COVES.includes(zone) && ['escarpines', 'Water shoes: many coves and rock pools are stony.'],
        ['gafas-buceo', 'Mask and snorkel.'],
        ['bolsa-estanca', 'A waterproof pouch for your phone.'],
        weather.sea !== null && weather.sea < 19 && ['agua-fria', `The sea will be around ${weather.sea} °C: chilly for long swims.`]
      ]);
    }
    if (plan.has('monte')) {
      add('Hiking', [
        ['mochila', 'A small daypack.'],
        ['agua-ruta', 'At least a litre and a half of water per person, and something to eat.'],
        ['capa', 'A warm layer and a windbreaker: it gets cooler in the mountains and the weather changes.'],
        ['frontal', 'A head torch, in case the walk takes longer.'],
        ['mapa-offline', 'The route map downloaded on your phone.']
      ]);
    }
    if (extra.has('ninos')) {
      add('For the children', [
        ['ninos-doc', 'Their ID card or passport, or whatever document your airline asks for minors.'],
        ['ninos-sanitaria', 'Their health card.'],
        ['ninos-sol', 'Children\'s sunscreen, a cap and a swim shirt.'],
        ['ninos-entretener', 'Something to keep them busy on the journey and some snacks.'],
        extra.has('coche') && ['ninos-silla', 'A car seat: request one with the rental or bring your own.']
      ]);
    }
    add(`In ${islands[zone].name}`, [
      ...(ZONE_TIPS[zone] || []),
      RAINY_NORTH.includes(zone) && !weather.rain && ['norte-lluvia', 'A raincoat even if the forecast looks good: the weather changes fast here.'],
      ['antes-de-ir', 'Check “Before you go” to see whether what you want to see needs a booking or permit.']
    ]);
    return groups;
  };

  const paint = (weather, zone, tripDays, month) => {
    const groups = build(weather, zone, tripDays);
    document.querySelector('#maleta-titulo').textContent = `${islands[zone].name}, ${tripDays === 1 ? '1 day' : `${tripDays} days`}`;
    weatherLine.textContent = `${weather.forecast ? 'AEMET forecast' : `Usual in ${monthName.format(new Date(Date.UTC(2027, month, 1)))}`}: ${weather.max}° high and ${weather.min}° low${
      weather.rain ? (weather.rain === 'mucha' ? ', with rain' : ', some rainy days') : ''}${weather.sea !== null ? `, sea at ${weather.sea}°` : ''}`;
    groupsBox.replaceChildren(...groups.map(([title, items]) => {
      const section = document.createElement('section');
      section.className = 'maleta-grupo';
      const h3 = document.createElement('h3');
      h3.textContent = title;
      const ul = document.createElement('ul');
      ul.append(...items.map(([id, text]) => {
        const li = document.createElement('li');
        const label = document.createElement('label');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.dataset.item = id;
        box.checked = Boolean(ticked[id]);
        const span = document.createElement('span');
        span.textContent = text;
        label.append(box, span);
        li.append(label);
        return li;
      }));
      section.append(h3, ul);
      return section;
    }));
    count();
  };

  const count = () => {
    const boxes = [...groupsBox.querySelectorAll('[data-item]')];
    counter.textContent = `${boxes.filter((box) => box.checked).length} de ${boxes.length}`;
  };

  const render = () => {
    const current = ++token;
    const zone = zoneSelect.value;
    const tripDays = days();
    const start = dateInput.value;
    const query = new URLSearchParams({ zona: zone, dias: tripDays });
    if (start) query.set('fecha', start);
    new FormData(maletaForm).getAll('plan').forEach((value) => query.append('plan', value));
    new FormData(maletaForm).getAll('extra').forEach((value) => query.append('extra', value));
    history.replaceState(null, '', `?${query}`);
    const month = start ? Number(start.slice(5, 7)) - 1 : (new Date().getMonth() + 1) % 12;
    const normal = climate(zone, month, tripDays);
    paint(normal, zone, tripDays, month);
    // Si se sale en los próximos días, la previsión de AEMET de esos días manda sobre la media
    const ahead = start ? (new Date(`${start}T00:00:00Z`) - new Date(`${today()}T00:00:00Z`)) / 864e5 : -1;
    if (!PRICES_API || ahead < 0 || ahead > 5) return;
    loadWeather(zone).then((data) => {
      if (current !== token || !data?.dias?.length) return;
      const end = new Date(new Date(`${start}T00:00:00Z`).getTime() + (tripDays - 1) * 864e5).toISOString().slice(0, 10);
      const trip = data.dias.filter((day) => day.fecha >= start && day.fecha <= end && typeof day.max === 'number');
      if (!trip.length) return;
      const rainy = trip.filter((day) => (day.lluvia || 0) >= 40).length;
      paint({
        max: Math.max(...trip.map((day) => day.max)), min: Math.min(...trip.map((day) => day.min)),
        rain: rainy >= 2 ? 'mucha' : rainy || normal.rain ? 'algo' : '', sea: normal.sea, forecast: true
      }, zone, tripDays, month);
    });
  };

  maletaForm.addEventListener('change', (event) => { if (!event.target.dataset.item) render(); });
  maletaForm.addEventListener('submit', (event) => event.preventDefault());
  groupsBox.addEventListener('change', (event) => {
    const box = event.target.closest('[data-item]');
    if (!box) return;
    if (box.checked) ticked[box.dataset.item] = 1;
    else delete ticked[box.dataset.item];
    saveTicked();
    count();
  });
  document.querySelector('#maleta-imprimir').addEventListener('click', () => window.print());
  document.querySelector('#maleta-borrar').addEventListener('click', () => {
    ticked = {};
    saveTicked();
    groupsBox.querySelectorAll('[data-item]').forEach((box) => { box.checked = false; });
    count();
  });
  render();
}

/* Mis alertas de precio (alertas/): las rutas vigiladas con su precio de ahora, y los avisos del navegador.
   En el resto de páginas, el aviso de abajo si ha bajado algo. Ver docs/alertas.md */
const alertsPage = document.querySelector('#alertas');
if (alertsPage) {
  const list = document.querySelector('#alertas-lista');
  const empty = document.querySelector('#alertas-vacia');
  const pushBox = document.querySelector('#alertas-avisos');
  const pushStatus = document.querySelector('#alertas-avisos-estado');
  const pushButton = document.querySelector('#alertas-avisos-btn');
  const fullDay = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const day = (text) => fullDay.format(new Date(`${text}T00:00:00Z`));
  const when = (item) => {
    if (!item.ida) return 'No dates: the cheapest in the next three months, one way.';
    return item.vuelta ? `Return: ${day(item.ida)} – ${day(item.vuelta)}.` : `One way: ${day(item.ida)}.`;
  };

  const openSearch = (item) => {
    bookOrigin.value = item.origen;
    if (islands[item.zona]) bookDestination.value = item.zona;
    tripTypes.forEach((input) => { input.checked = input.value === (item.ida && !item.vuelta ? 'ida' : 'ida-vuelta'); });
    bookOut.value = item.ida || '';
    bookBack.value = item.vuelta || '';
    fillBooker();
    booker.showModal();
  };

  const card = (item) => {
    const li = document.createElement('li');
    li.className = 'donde-zona alerta';
    const head = document.createElement('div');
    head.className = 'donde-zona-head';
    const name = document.createElement('h3');
    name.textContent = alertRoute(item);
    const dates = document.createElement('p');
    dates.className = 'donde-zona-destino';
    dates.textContent = when(item);
    head.append(name, dates);
    const price = document.createElement('p');
    price.className = 'donde-precio';
    const now = item.ahora ?? item.precio;
    price.textContent = `Now from ${euro(now)}`;
    const parts = [head, price];
    const diff = now - item.precio;
    const badges = document.createElement('ul');
    badges.className = 'donde-sellos';
    badges.append(Object.assign(document.createElement('li'), {
      textContent: diff < 0 ? `Down ${euro(-diff)}` : diff > 0 ? `Up ${euro(diff)}` : 'Same as when you marked it'
    }));
    if (diff < 0) badges.firstElementChild.className = 'alerta-baja';
    parts.push(badges);
    const note = document.createElement('p');
    note.className = 'donde-tiempo';
    note.textContent = `When you marked it (${day(item.creada || new Date().toISOString().slice(0, 10))}): ${euro(item.precio)}.`;
    parts.push(note);
    const actions = document.createElement('div');
    actions.className = 'donde-acciones';
    const search = document.createElement('button');
    search.type = 'button';
    search.className = 'stamp-btn';
    search.textContent = 'Search flights';
    search.addEventListener('click', () => openSearch(item));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'stamp-btn';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove: ${alertRoute(item)}`);
    remove.addEventListener('click', () => saveAlerts(readAlerts().filter((entry) => alertKey(entry) !== alertKey(item))));
    actions.append(search, remove);
    parts.push(actions);
    li.append(...parts);
    return li;
  };

  const render = (items = readAlerts()) => {
    list.replaceChildren(...items.map(card));
    list.hidden = !items.length;
    empty.hidden = Boolean(items.length);
  };
  alertListeners.add(render);

  // Avisos del navegador: activar, desactivar y en qué estado están
  const pushState = async () => {
    pushButton.hidden = true;
    if (!pushSupported()) {
      pushStatus.textContent = PRICES_API
        ? 'This browser can\'t receive notifications. On iPhone and iPad, first add this page to your Home Screen (Share → Add to Home Screen) and open it from there.'
        : 'Notifications aren\'t available yet.';
      return;
    }
    if (Notification.permission === 'denied') {
      pushStatus.textContent = 'You\'ve blocked notifications from this site. To get alerts, allow them in your browser settings.';
      return;
    }
    const subscription = await pushSubscription().catch(() => null);
    pushStatus.textContent = subscription
      ? 'Notifications are on for this device: we check prices every 6 hours and let you know if one drops, even with the site closed.'
      : 'With notifications on, we check prices every 6 hours and let you know on this device if one drops, even with the site closed.';
    pushButton.textContent = subscription ? 'Turn off notifications' : 'Turn on notifications';
    pushButton.dataset.on = subscription ? '1' : '';
    pushButton.hidden = false;
  };
  const base64Bytes = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0));
  pushButton.addEventListener('click', async () => {
    pushButton.disabled = true;
    try {
      if (pushButton.dataset.on) {
        const subscription = await pushSubscription();
        if (subscription) {
          await fetch(`${PRICES_API}/alertas/borrar`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: subscription.endpoint })
          }).catch(() => {});
          await subscription.unsubscribe();
        }
      } else if (await Notification.requestPermission() === 'granted') {
        const registration = await navigator.serviceWorker.ready;
        const response = await fetch(`${PRICES_API}/alertas/clave`);
        const { clave } = await response.json();
        await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64Bytes(clave) });
        await syncPush(readAlerts());
      }
    } catch {
      pushStatus.textContent = 'We couldn\'t change your notifications. Please try again in a while.';
      pushButton.disabled = false;
      return;
    }
    pushButton.disabled = false;
    pushState();
  });

  render();
  if (pushBox) pushState();
  checkAlerts(true);
} else if (PRICES_API) {
  checkAlerts().then((drops) => { if (drops.length) showDropNotice(drops); });
}
