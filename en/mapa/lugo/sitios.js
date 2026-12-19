// Sitios del mapa de Lugo. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales: UNESCO, Michelin, Repsol…; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 17 de diciembre de 2026. Coordenadas de OpenStreetMap y Overture Maps.
(window.MAPAS ??= {})['lugo'] = {
  nombre: 'Lugo',
  revisado: 'December 2026',
  centro: [-7.4, 43.05],
  zoom: 8,
  limites: [[-7.95, 42.25], [-6.75, 43.8]],
  avisos: ['As Catedrais needs a free permit at Easter and in summer, and can only be walked at low tide.'],
  sitios: [
    // ── Qué ver ──
    { id: 'muralla-lugo', cat: 'ver', gratis: true, nombre: 'Roman walls of Lugo', lugar: 'Lugo', lat: 43.0089, lon: -7.5593,
      texto: 'A complete Roman wall around the old town; you can walk along the top, about 2 km.',
      reconoce: ['UNESCO World Heritage Site'],
      fuente: 'https://www.turismo.gal/' },
    { id: 'catedral-lugo', cat: 'ver', nombre: 'Lugo Cathedral', lugar: 'Lugo', lat: 43.0094, lon: -7.5582,
      texto: 'A cathedral by the walls, on the Camino Primitivo.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'cebreiro', cat: 'ver', gratis: true, nombre: 'O Cebreiro', lugar: 'Pedrafita do Cebreiro', lat: 42.7081, lon: -7.0433,
      texto: 'A mountain hamlet with thatched pallozas, the gateway of the French Way into Galicia.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'samos', cat: 'ver', nombre: 'Samos Monastery', lugar: 'Samos', lat: 42.7310, lon: -7.3258,
      texto: 'A great Benedictine monastery in a valley on the French Way.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'portomarin', cat: 'ver', nombre: 'Portomarín', lugar: 'Portomarín', lat: 42.8062, lon: -7.6168,
      texto: 'A village moved stone by stone when the Belesar reservoir was built.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'mondonedo', cat: 'ver', nombre: 'Mondoñedo', lugar: 'Mondoñedo', lat: 43.4281, lon: -7.3628,
      texto: 'A small cathedral town with its cathedral on a quiet square.',
      fuente: 'https://www.turismo.gal/' },
    // ── Naturaleza ──
    { id: 'belesar', cat: 'naturaleza', gratis: true, nombre: 'Belesar vineyards', lugar: 'Chantada', lat: 42.5911, lon: -7.7250,
      texto: 'Vineyard terraces hanging over the Miño, in the Ribeira Sacra.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'ancares', cat: 'naturaleza', nombre: 'Os Ancares', lugar: 'Cervantes', lat: 42.7797, lon: -6.9256,
      texto: 'A range of forests and villages with pallozas on the border with León.',
      reconoce: ['Biosphere Reserve'],
      fuente: 'https://www.turismo.gal/' },
    { id: 'illa-pancha', cat: 'naturaleza', nombre: 'Illa Pancha', lugar: 'Ribadeo', lat: 43.5552, lon: -7.0424,
      texto: 'An islet with a lighthouse joined by a bridge, at the mouth of the Ribadeo estuary.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'fucino-porco', cat: 'naturaleza', nombre: 'Fuciño do Porco', lugar: 'Viveiro', lat: 43.7170, lon: -7.6070,
      texto: 'A path with walkways over a headland, with views of the open sea.',
      fuente: 'https://www.turismo.gal/' },
    // ── Playas y charcos ──
    { id: 'catedrais', cat: 'playa', gratis: true, nombre: 'Cathedrals Beach', lugar: 'Ribadeo', lat: 43.5543, lon: -7.1563,
      texto: 'Rock arches up to 30 m high that you walk among at low tide.',
      datos: 'Check the tide table.',
      fuente: 'https://www.turismo.gal/' },
    // ── Comer ──
    { id: 'vertigo', cat: 'comer', nombre: 'Vértigo', lugar: 'Sober', lat: 42.4088, lon: -7.4765,
      texto: 'Contemporary cooking in Sober.',
      datos: 'Fine dining with a tasting menu: book well ahead.',
      reconoce: ['1 Michelin star (2027 guide)'],
      fuente: 'https://guide.michelin.com/es/es/galicia/sober_3313368/restaurante/vertigo-1205008' }
  ]
};
