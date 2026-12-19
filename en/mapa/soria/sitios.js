// Sitios del mapa de Soria. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales: UNESCO, Michelin, Repsol…; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 17 de diciembre de 2026. Coordenadas de OpenStreetMap y Overture Maps.
(window.MAPAS ??= {})['soria'] = {
  nombre: 'Soria',
  revisado: 'December 2026',
  centro: [-2.65, 41.6],
  zoom: 8,
  limites: [[-3.55, 40.95], [-1.75, 42.15]],
  avisos: [],
  sitios: [
    // ── Qué ver ──
    { id: 'san-juan-duero', cat: 'ver', gratis: true, nombre: 'San Juan de Duero', lugar: 'Soria', lat: 41.7674, lon: -2.4541,
      texto: 'A Romanesque cloister of interlaced arches by the Duero.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'san-saturio', cat: 'ver', nombre: 'San Saturio Hermitage', lugar: 'Soria', lat: 41.7535, lon: -2.4572,
      texto: 'A hermitage perched over a cave by the river, at the end of a walk loved by Machado.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'numancia', cat: 'ver', gratis: true, nombre: 'Numantia', lugar: 'Garray', lat: 41.8096, lon: -2.4443,
      texto: 'The ruins of the Celtiberian city that held out against Rome.',
      datos: 'Paid entry.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'medinaceli', cat: 'ver', nombre: 'Medinaceli', lugar: 'Medinaceli', lat: 41.1712, lon: -2.4345,
      texto: 'A hilltop town with a three-arched Roman gateway.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'burgo-osma', cat: 'ver', nombre: 'El Burgo de Osma', lugar: 'El Burgo de Osma', lat: 41.5856, lon: -3.0703,
      texto: 'A cathedral town with an arcaded main street.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'gormaz', cat: 'ver', nombre: 'Gormaz Castle', lugar: 'Gormaz', lat: 41.4754, lon: -2.9940,
      texto: 'A huge Caliphate fortress above the Duero.',
      fuente: 'https://www.turismocastillayleon.com/' },
    // ── Naturaleza ──
    { id: 'laguna-negra', cat: 'naturaleza', gratis: true, nombre: 'Laguna Negra', lugar: 'Vinuesa', lat: 41.9985, lon: -2.8500,
      texto: 'A glacial lake below a rock cirque, among pine woods.',
      reconoce: ['Natural park'],
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'rio-lobos', cat: 'naturaleza', gratis: true, nombre: 'Río Lobos Canyon', lugar: 'Ucero', lat: 41.7522, lon: -3.0680,
      texto: 'A canyon with vultures and the Templar hermitage of San Bartolomé.',
      reconoce: ['Natural park'],
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'calatanazor', cat: 'naturaleza', nombre: 'Calatañazor juniper wood', lugar: 'Calatañazor', lat: 41.7169, lon: -2.8405,
      texto: 'A wood of ancient junipers next to a medieval village.',
      fuente: 'https://www.turismocastillayleon.com/' },
    { id: 'fuentona', cat: 'naturaleza', nombre: 'La Fuentona', lugar: 'Muriel de la Fuente', lat: 41.7258, lon: -2.8564,
      texto: 'A blue spring welling out of a cave.',
      fuente: 'https://www.turismocastillayleon.com/' },
    // ── Comer ──
    { id: 'la-lobita', cat: 'comer', nombre: 'La Lobita', lugar: 'Navaleno', lat: 41.8367, lon: -3.0063,
      texto: 'Creative cooking with mushrooms and game from the pine forests.',
      datos: 'Fine dining with a tasting menu: book well ahead.',
      reconoce: ['1 Michelin star (2027 guide)'],
      fuente: 'https://vinotendencias.com/2026/12/02/guia-michelin-2027-descubre-el-listado-completo-de-restaurantes-con-estrella-michelin-en-espana/' }
  ]
};
