// Sitios del mapa de Palencia. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales: UNESCO, Michelin, Repsol…; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 17 de diciembre de 2026. Coordenadas de OpenStreetMap y Overture Maps.
(window.MAPAS ??= {})['palencia'] = {
  nombre: 'Palencia',
  revisado: 'December 2026',
  centro: [-4.5, 42.4],
  zoom: 8,
  limites: [[-4.95, 41.75], [-3.95, 43.05]],
  avisos: [],
  sitios: [
    // ── Qué ver ──
    { id: 'catedral-palencia', cat: 'ver', gratis: true, nombre: 'Palencia Cathedral', lugar: 'Palencia', lat: 42.0108, lon: -4.5366,
      texto: 'The “unknown beauty”, a Gothic cathedral with a Visigothic crypt.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'cristo-otero', cat: 'ver', nombre: 'Cristo del Otero', lugar: 'Palencia', lat: 42.0283, lon: -4.5294,
      texto: 'A large statue by Victorio Macho on a hill, overlooking the city.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'banos', cat: 'ver', nombre: 'San Juan de Baños', lugar: 'Venta de Baños', lat: 41.9204, lon: -4.4731,
      texto: 'A 7th-century Visigothic basilica, one of the oldest churches in Spain.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'fromista', cat: 'ver', gratis: true, nombre: 'San Martín de Frómista', lugar: 'Frómista', lat: 42.2670, lon: -4.4065,
      texto: 'A model Romanesque church on the French Way.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'olmeda', cat: 'ver', gratis: true, nombre: 'La Olmeda Roman villa', lugar: 'Pedrosa de la Vega', lat: 42.4816, lon: -4.7366,
      texto: 'A Roman villa with large mosaics, under a modern roof.',
      datos: 'Paid entry.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'aguilar', cat: 'ver', nombre: 'Aguilar de Campoo', lugar: 'Aguilar de Campoo', lat: 42.7920, lon: -4.2620,
      texto: 'A town with a castle, the Santa María la Real monastery and plenty of Romanesque nearby.',
      fuente: 'https://www.turismocastillayleon.com/' },
    // ── Naturaleza ──
    { id: 'covalagua', cat: 'naturaleza', nombre: 'Covalagua cave and waterfall', lugar: 'Pomar de Valdivia', lat: 42.7704, lon: -4.1287,
      texto: 'A tufa waterfall springing from a cave.',
      reconoce: ['UNESCO Global Geopark'],
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'tuerces', cat: 'naturaleza', gratis: true, nombre: 'Las Tuerces', lugar: 'Aguilar de Campoo', lat: 42.7565, lon: -4.2514,
      texto: 'A labyrinth of rocks on top of a plateau.',
      reconoce: ['UNESCO Global Geopark'],
      fuente: 'https://www.turismocastillayleon.com/' },
    // ── Comer ──
    { id: 'casa-chesmy', cat: 'comer', nombre: 'Casa Chesmy', lugar: 'Tariego de Cerrato', lat: 41.9064, lon: -4.4894,
      texto: 'Traditional cooking at a good price in Tariego de Cerrato.',
      reconoce: ['Michelin Bib Gourmand (2027 guide)'],
      fuente: 'https://guide.michelin.com/es/es/castilla-y-leon/tariego-de-cerrato/restaurante/casa-chesmy' },
    { id: 'terra-palencia', cat: 'comer', nombre: 'Terra Palencia', lugar: 'Palencia', lat: 42.0078, lon: -4.5334,
      texto: 'Contemporary cooking at a good price in Palencia.',
      reconoce: ['Michelin Bib Gourmand (2027 guide)'],
      fuente: 'https://guide.michelin.com/es/es/castilla-y-leon/palencia/restaurante/terra-1189297' }
  ]
};
