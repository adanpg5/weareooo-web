// Sitios del mapa de Palencia. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales: UNESCO, Michelin, Repsol…; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 17 de diciembre de 2026. Coordenadas de OpenStreetMap y Overture Maps.
(window.MAPAS ??= {})['palencia'] = {
  nombre: 'Palencia',
  revisado: 'diciembre de 2026',
  centro: [-4.5, 42.4],
  zoom: 8,
  limites: [[-4.95, 41.75], [-3.95, 43.05]],
  avisos: [],
  sitios: [
    // ── Qué ver ──
    { id: 'catedral-palencia', cat: 'ver', gratis: true, nombre: 'Catedral de Palencia', lugar: 'Palencia', lat: 42.0108, lon: -4.5366,
      texto: 'La «bella desconocida», catedral gótica con cripta visigoda.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'cristo-otero', cat: 'ver', nombre: 'Cristo del Otero', lugar: 'Palencia', lat: 42.0283, lon: -4.5294,
      texto: 'Gran estatua de Victorio Macho sobre un cerro, con vistas a la ciudad.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'banos', cat: 'ver', nombre: 'San Juan de Baños', lugar: 'Venta de Baños', lat: 41.9204, lon: -4.4731,
      texto: 'Basílica visigoda del siglo VII, de las iglesias más antiguas de España.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'fromista', cat: 'ver', gratis: true, nombre: 'San Martín de Frómista', lugar: 'Frómista', lat: 42.2670, lon: -4.4065,
      texto: 'Iglesia románica modelo en el Camino Francés.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'olmeda', cat: 'ver', gratis: true, nombre: 'Villa romana La Olmeda', lugar: 'Pedrosa de la Vega', lat: 42.4816, lon: -4.7366,
      texto: 'Villa romana con grandes mosaicos, bajo una cubierta moderna.',
      datos: 'Entrada de pago.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'aguilar', cat: 'ver', nombre: 'Aguilar de Campoo', lugar: 'Aguilar de Campoo', lat: 42.7920, lon: -4.2620,
      texto: 'Villa con castillo, monasterio de Santa María la Real y mucho románico alrededor.',
      fuente: 'https://www.turismocastillayleon.com/' },
    // ── Naturaleza ──
    { id: 'covalagua', cat: 'naturaleza', nombre: 'Cueva y cascada de Covalagua', lugar: 'Pomar de Valdivia', lat: 42.7704, lon: -4.1287,
      texto: 'Cascada de roca toba que sale de una cueva.',
      reconoce: ['Geoparque Mundial de la UNESCO'],
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'tuerces', cat: 'naturaleza', gratis: true, nombre: 'Las Tuerces', lugar: 'Aguilar de Campoo', lat: 42.7565, lon: -4.2514,
      texto: 'Laberinto de rocas en lo alto de un páramo.',
      reconoce: ['Geoparque Mundial de la UNESCO'],
      fuente: 'https://www.turismocastillayleon.com/' },
    // ── Comer ──
    { id: 'casa-chesmy', cat: 'comer', nombre: 'Casa Chesmy', lugar: 'Tariego de Cerrato', lat: 41.9064, lon: -4.4894,
      texto: 'Cocina tradicional con buena relación calidad-precio en Tariego de Cerrato.',
      reconoce: ['Bib Gourmand Michelin (guía 2027)'],
      fuente: 'https://guide.michelin.com/es/es/castilla-y-leon/tariego-de-cerrato/restaurante/casa-chesmy' },
    { id: 'terra-palencia', cat: 'comer', nombre: 'Terra Palencia', lugar: 'Palencia', lat: 42.0078, lon: -4.5334,
      texto: 'Cocina actual con buena relación calidad-precio en Palencia.',
      reconoce: ['Bib Gourmand Michelin (guía 2027)'],
      fuente: 'https://guide.michelin.com/es/es/castilla-y-leon/palencia/restaurante/terra-1189297' }
  ]
};
