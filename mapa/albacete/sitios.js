// Sitios del mapa de Albacete. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales: UNESCO, Michelin, Repsol…; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 17 de diciembre de 2026. Coordenadas de OpenStreetMap y Overture Maps.
(window.MAPAS ??= {})['albacete'] = {
  nombre: 'Albacete',
  revisado: 'diciembre de 2026',
  centro: [-1.85, 38.75],
  zoom: 8,
  limites: [[-2.6, 38.02], [-0.9, 39.45]],
  avisos: [],
  sitios: [
    // ── Qué ver ──
    { id: 'alcala-jucar', cat: 'ver', gratis: true, nombre: 'Alcalá del Júcar', lugar: 'Alcalá del Júcar', lat: 39.1920, lon: -1.4310,
      texto: 'Pueblo colgado en la ladera de la hoz del Júcar, con casas-cueva.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    { id: 'chinchilla', cat: 'ver', nombre: 'Chinchilla de Montearagón', lugar: 'Chinchilla de Montearagón', lat: 38.9220, lon: -1.7205,
      texto: 'Villa monumental sobre un cerro, con castillo.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    { id: 'almansa', cat: 'ver', gratis: true, nombre: 'Castillo de Almansa', lugar: 'Almansa', lat: 38.8708, lon: -1.0934,
      texto: 'Castillo sobre una roca en medio de la ciudad.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    // ── Naturaleza ──
    { id: 'rio-mundo', cat: 'naturaleza', gratis: true, nombre: 'Nacimiento del río Mundo', lugar: 'Riópar', lat: 38.4501, lon: -2.4371,
      texto: 'Cascada que sale de una cueva; en épocas de lluvia, el «reventón».',
      reconoce: ['Parque natural'],
      fuente: 'https://www.turismocastillalamancha.es/' },
    { id: 'letur', cat: 'naturaleza', nombre: 'Letur', lugar: 'Letur', lat: 38.3672, lon: -2.1008,
      texto: 'Pueblo de calles árabes con una cascada al pie.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    // ── Comer ──
    { id: 'maralba', cat: 'comer', nombre: 'Maralba', lugar: 'Almansa', lat: 38.8696, lon: -1.0912,
      texto: 'Cocina de Fran Martínez y Cristina Díaz junto al castillo.',
      datos: 'Alta cocina con menú degustación: reserva con antelación.',
      reconoce: ['2 estrellas Michelin (guía 2027)'],
      fuente: 'https://vinotendencias.com/2026/12/02/guia-michelin-2027-descubre-el-listado-completo-de-restaurantes-con-estrella-michelin-en-espana/' },
    { id: 'ababol', cat: 'comer', nombre: 'Ababol', lugar: 'Albacete', lat: 38.9888, lon: -1.8543,
      texto: 'Cocina de autor en Albacete.',
      datos: 'Alta cocina con menú degustación: reserva con antelación.',
      reconoce: ['1 estrella Michelin (guía 2027)'],
      fuente: 'https://vinotendencias.com/2026/12/02/guia-michelin-2027-descubre-el-listado-completo-de-restaurantes-con-estrella-michelin-en-espana/' },
    { id: 'oba', cat: 'comer', nombre: 'Oba-', lugar: 'Casas-Ibáñez', lat: 39.2873, lon: -1.4695,
      texto: 'Cocina creativa en Casas-Ibáñez.',
      datos: 'Alta cocina con menú degustación: reserva con antelación.',
      reconoce: ['1 estrella Michelin (guía 2027)'],
      fuente: 'https://guide.michelin.com/es/es/castilla-la-mancha/casas-ibanez/restaurante/oba' },
    { id: 'azafran', cat: 'comer', nombre: 'Azafrán', lugar: 'Villarrobledo', lat: 39.2706, lon: -2.5953,
      texto: 'Cocina regional con buena relación calidad-precio en Villarrobledo.',
      reconoce: ['Bib Gourmand Michelin (guía 2027)'],
      fuente: 'https://guide.michelin.com/es/es/castilla-la-mancha/villarrobledo/restaurante/azafran' }
  ]
};
