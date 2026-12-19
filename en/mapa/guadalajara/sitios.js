// Sitios del mapa de Guadalajara. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales: UNESCO, Michelin, Repsol…; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 17 de diciembre de 2026. Coordenadas de OpenStreetMap y Overture Maps.
(window.MAPAS ??= {})['guadalajara'] = {
  nombre: 'Guadalajara',
  revisado: 'December 2026',
  centro: [-2.6, 40.8],
  zoom: 8,
  limites: [[-3.55, 40.2], [-1.5, 41.35]],
  avisos: [],
  sitios: [
    // ── Qué ver ──
    { id: 'siguenza', cat: 'ver', gratis: true, nombre: 'Sigüenza', lugar: 'Sigüenza', lat: 41.0681, lon: -2.6411,
      texto: 'A medieval town with a cathedral, the Doncel’s tomb and a castle parador.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    { id: 'infantado', cat: 'ver', nombre: 'Infantado Palace', lugar: 'Guadalajara', lat: 40.6359, lon: -3.1687,
      texto: 'The Mendozas’ Gothic palace with a diamond-point façade.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    { id: 'pastrana', cat: 'ver', nombre: 'Pastrana', lugar: 'Pastrana', lat: 40.4170, lon: -2.9220,
      texto: 'A ducal town linked to the Princess of Éboli, with Flemish tapestries in its collegiate church.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    { id: 'majaelrayo', cat: 'ver', gratis: true, nombre: 'Majaelrayo and the black architecture', lugar: 'Majaelrayo', lat: 41.1120, lon: -3.3016,
      texto: 'Villages of black slate houses at the foot of the Ocejón.',
      fuente: 'https://www.turismocastillalamancha.es/' },
    // ── Naturaleza ──
    { id: 'tejera-negra', cat: 'naturaleza', nombre: 'Tejera Negra Beech Forest', lugar: 'Cantalojas', lat: 41.2373, lon: -3.3510,
      texto: 'One of Europe’s southernmost beech forests, spectacular in autumn.',
      datos: 'Car access is limited in autumn.',
      reconoce: ['UNESCO World Heritage Site', 'Natural park'],
      fuente: 'https://www.turismocastillalamancha.es/' },
    // ── Comer ──
    { id: 'el-doncel', cat: 'comer', nombre: 'El Doncel', lugar: 'Sigüenza', lat: 41.0699, lon: -2.6433,
      texto: 'Creative cooking in central Sigüenza.',
      datos: 'Fine dining with a tasting menu: book well ahead.',
      reconoce: ['1 Michelin star (2027 guide)'],
      fuente: 'https://vinotendencias.com/2026/12/02/guia-michelin-2027-descubre-el-listado-completo-de-restaurantes-con-estrella-michelin-en-espana/' },
    { id: 'molino-alcuneza', cat: 'comer', nombre: 'El Molino de Alcuneza', lugar: 'Sigüenza', lat: 41.1060, lon: -2.6042,
      texto: 'Creative cooking in an old mill, now a hotel.',
      datos: 'Fine dining with a tasting menu: book well ahead.',
      reconoce: ['1 Michelin star (2027 guide)'],
      fuente: 'https://vinotendencias.com/2026/12/02/guia-michelin-2027-descubre-el-listado-completo-de-restaurantes-con-estrella-michelin-en-espana/' }
  ]
};
