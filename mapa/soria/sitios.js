// Sitios del mapa de Soria. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales: UNESCO, Michelin, Repsol…; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 17 de diciembre de 2026. Coordenadas de OpenStreetMap y Overture Maps.
(window.MAPAS ??= {})['soria'] = {
  nombre: 'Soria',
  revisado: 'diciembre de 2026',
  centro: [-2.65, 41.6],
  zoom: 8,
  limites: [[-3.55, 40.95], [-1.75, 42.15]],
  avisos: [],
  sitios: [
    // ── Qué ver ──
    { id: 'san-juan-duero', cat: 'ver', gratis: true, nombre: 'San Juan de Duero', lugar: 'Soria', lat: 41.7674, lon: -2.4541,
      texto: 'Claustro románico de arcos cruzados junto al Duero.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'san-saturio', cat: 'ver', nombre: 'Ermita de San Saturio', lugar: 'Soria', lat: 41.7535, lon: -2.4572,
      texto: 'Ermita colgada sobre una cueva junto al río, al final de un paseo machadiano.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'numancia', cat: 'ver', gratis: true, nombre: 'Numancia', lugar: 'Garray', lat: 41.8096, lon: -2.4443,
      texto: 'Ruinas de la ciudad celtíbera que resistió a Roma.',
      datos: 'Entrada de pago.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'medinaceli', cat: 'ver', nombre: 'Medinaceli', lugar: 'Medinaceli', lat: 41.1712, lon: -2.4345,
      texto: 'Villa en un cerro con un arco romano de tres vanos.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'burgo-osma', cat: 'ver', nombre: 'El Burgo de Osma', lugar: 'El Burgo de Osma', lat: 41.5856, lon: -3.0703,
      texto: 'Villa episcopal con catedral y calle Mayor porticada.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'gormaz', cat: 'ver', nombre: 'Castillo de Gormaz', lugar: 'Gormaz', lat: 41.4754, lon: -2.9940,
      texto: 'Fortaleza califal enorme sobre el Duero.',
      fuente: 'https://www.turismocastillayleon.com/' },
    // ── Naturaleza ──
    { id: 'laguna-negra', cat: 'naturaleza', gratis: true, nombre: 'Laguna Negra', lugar: 'Vinuesa', lat: 41.9985, lon: -2.8500,
      texto: 'Laguna glaciar bajo un circo de roca, entre pinares.',
      reconoce: ['Parque natural'],
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'rio-lobos', cat: 'naturaleza', gratis: true, nombre: 'Cañón del Río Lobos', lugar: 'Ucero', lat: 41.7522, lon: -3.0680,
      texto: 'Cañón con buitres y la ermita templaria de San Bartolomé.',
      reconoce: ['Parque natural'],
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'calatanazor', cat: 'naturaleza', nombre: 'Sabinar de Calatañazor', lugar: 'Calatañazor', lat: 41.7169, lon: -2.8405,
      texto: 'Bosque de sabinas centenarias junto a un pueblo medieval.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'fuentona', cat: 'naturaleza', nombre: 'La Fuentona', lugar: 'Muriel de la Fuente', lat: 41.7258, lon: -2.8564,
      texto: 'Manantial de agua azul que brota de una cueva.',
      fuente: 'https://www.turismocastillayleon.com/' },
    // ── Comer ──
    { id: 'la-lobita', cat: 'comer', nombre: 'La Lobita', lugar: 'Navaleno', lat: 41.8367, lon: -3.0063,
      texto: 'Cocina de autor con setas y caza de los pinares.',
      datos: 'Alta cocina con menú degustación: reserva con antelación.',
      reconoce: ['1 estrella Michelin (guía 2027)'],
      fuente: 'https://vinotendencias.com/2026/12/02/guia-michelin-2027-descubre-el-listado-completo-de-restaurantes-con-estrella-michelin-en-espana/' }
  ]
};
