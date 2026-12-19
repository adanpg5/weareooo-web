// Sitios del mapa de Guadalajara. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales: UNESCO, Michelin, Repsol…; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 17 de diciembre de 2026. Coordenadas de OpenStreetMap y Overture Maps.
(window.MAPAS ??= {})['guadalajara'] = {
  nombre: 'Guadalajara',
  revisado: 'diciembre de 2026',
  centro: [-2.6, 40.8],
  zoom: 8,
  limites: [[-3.55, 40.2], [-1.5, 41.35]],
  avisos: [],
  sitios: [
    // ── Qué ver ──
    { id: 'siguenza', cat: 'ver', gratis: true, nombre: 'Sigüenza', lugar: 'Sigüenza', lat: 41.0681, lon: -2.6411,
      texto: 'Ciudad medieval con catedral, la tumba del Doncel y un castillo parador.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    { id: 'infantado', cat: 'ver', nombre: 'Palacio del Infantado', lugar: 'Guadalajara', lat: 40.6359, lon: -3.1687,
      texto: 'Palacio gótico de los Mendoza con una fachada de puntas de diamante.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    { id: 'pastrana', cat: 'ver', nombre: 'Pastrana', lugar: 'Pastrana', lat: 40.4170, lon: -2.9220,
      texto: 'Villa ducal ligada a la princesa de Éboli, con tapices flamencos en la colegiata.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    { id: 'majaelrayo', cat: 'ver', gratis: true, nombre: 'Majaelrayo y la arquitectura negra', lugar: 'Majaelrayo', lat: 41.1120, lon: -3.3016,
      texto: 'Pueblos de casas de pizarra negra al pie del Ocejón.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    // ── Naturaleza ──
    { id: 'tejera-negra', cat: 'naturaleza', nombre: 'Hayedo de Tejera Negra', lugar: 'Cantalojas', lat: 41.2373, lon: -3.3510,
      texto: 'Hayedo de los más al sur de Europa, espectacular en otoño.',
      datos: 'Acceso en coche limitado en otoño.',
      reconoce: ['Patrimonio Mundial de la UNESCO', 'Parque natural'],
      fuente: 'https://www.turismocastillalamancha.es/' },
    // ── Comer ──
    { id: 'el-doncel', cat: 'comer', nombre: 'El Doncel', lugar: 'Sigüenza', lat: 41.0699, lon: -2.6433,
      texto: 'Cocina de autor en el centro de Sigüenza.',
      datos: 'Alta cocina con menú degustación: reserva con antelación.',
      reconoce: ['1 estrella Michelin (guía 2027)'],
      fuente: 'https://vinotendencias.com/2026/12/02/guia-michelin-2027-descubre-el-listado-completo-de-restaurantes-con-estrella-michelin-en-espana/' },
    { id: 'molino-alcuneza', cat: 'comer', nombre: 'El Molino de Alcuneza', lugar: 'Sigüenza', lat: 41.1060, lon: -2.6042,
      texto: 'Cocina de autor en un antiguo molino, hoy hotel.',
      datos: 'Alta cocina con menú degustación: reserva con antelación.',
      reconoce: ['1 estrella Michelin (guía 2027)'],
      fuente: 'https://vinotendencias.com/2026/12/02/guia-michelin-2027-descubre-el-listado-completo-de-restaurantes-con-estrella-michelin-en-espana/' }
  ]
};
