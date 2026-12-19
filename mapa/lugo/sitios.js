// Sitios del mapa de Lugo. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales: UNESCO, Michelin, Repsol…; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 17 de diciembre de 2026. Coordenadas de OpenStreetMap y Overture Maps.
(window.MAPAS ??= {})['lugo'] = {
  nombre: 'Lugo',
  revisado: 'diciembre de 2026',
  centro: [-7.4, 43.05],
  zoom: 8,
  limites: [[-7.95, 42.25], [-6.75, 43.8]],
  avisos: ['As Catedrais pide permiso gratuito en Semana Santa y verano, y solo se pasea con marea baja.'],
  sitios: [
    // ── Qué ver ──
    { id: 'muralla-lugo', cat: 'ver', gratis: true, nombre: 'Muralla romana de Lugo', lugar: 'Lugo', lat: 43.0089, lon: -7.5593,
      texto: 'Muralla romana completa que rodea el casco viejo; se pasea por encima, unos 2 km.',
      reconoce: ['Patrimonio Mundial de la UNESCO'],
      fuente: 'https://www.turismo.gal/' },
    { id: 'catedral-lugo', cat: 'ver', nombre: 'Catedral de Lugo', lugar: 'Lugo', lat: 43.0094, lon: -7.5582,
      texto: 'Catedral junto a la muralla, en el Camino Primitivo.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'cebreiro', cat: 'ver', gratis: true, nombre: 'O Cebreiro', lugar: 'Pedrafita do Cebreiro', lat: 42.7081, lon: -7.0433,
      texto: 'Aldea de montaña con pallozas, la puerta del Camino Francés en Galicia.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'samos', cat: 'ver', nombre: 'Mosteiro de Samos', lugar: 'Samos', lat: 42.7310, lon: -7.3258,
      texto: 'Gran monasterio benedictino en un valle del Camino Francés.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'portomarin', cat: 'ver', nombre: 'Portomarín', lugar: 'Portomarín', lat: 42.8062, lon: -7.6168,
      texto: 'Pueblo trasladado piedra a piedra al hacer el embalse de Belesar.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'mondonedo', cat: 'ver', nombre: 'Mondoñedo', lugar: 'Mondoñedo', lat: 43.4281, lon: -7.3628,
      texto: 'Pequeña ciudad episcopal con una catedral en una plaza tranquila.',
      fuente: 'https://www.turismo.gal/' },
    // ── Naturaleza ──
    { id: 'belesar', cat: 'naturaleza', gratis: true, nombre: 'Viñedos de Belesar', lugar: 'Chantada', lat: 42.5911, lon: -7.7250,
      texto: 'Bancales de viña colgados sobre el Miño, en la Ribeira Sacra.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'ancares', cat: 'naturaleza', nombre: 'Os Ancares', lugar: 'Cervantes', lat: 42.7797, lon: -6.9256,
      texto: 'Sierra de bosques y aldeas con pallozas en el límite con León.',
      reconoce: ['Reserva de la Biosfera'],
      fuente: 'https://www.turismo.gal/' },
    { id: 'illa-pancha', cat: 'naturaleza', nombre: 'Illa Pancha', lugar: 'Ribadeo', lat: 43.5552, lon: -7.0424,
      texto: 'Islote con faro unido por un puente, a la entrada de la ría de Ribadeo.',
      fuente: 'https://www.turismo.gal/' },
    { id: 'fucino-porco', cat: 'naturaleza', nombre: 'Fuciño do Porco', lugar: 'Viveiro', lat: 43.7170, lon: -7.6070,
      texto: 'Senda con pasarelas sobre un cabo, con vistas al mar abierto.',
      fuente: 'https://www.turismo.gal/' },
    // ── Playas y charcos ──
    { id: 'catedrais', cat: 'playa', gratis: true, nombre: 'Praia das Catedrais', lugar: 'Ribadeo', lat: 43.5543, lon: -7.1563,
      texto: 'Arcos de roca de hasta 30 m que se pasean con la marea baja.',
      datos: 'Consulta la tabla de mareas.',
      fuente: 'https://www.turismo.gal/' },
    // ── Comer ──
    { id: 'vertigo', cat: 'comer', nombre: 'Vértigo', lugar: 'Sober', lat: 42.4088, lon: -7.4765,
      texto: 'Cocina actual en Sober.',
      datos: 'Alta cocina con menú degustación: reserva con antelación.',
      reconoce: ['1 estrella Michelin (guía 2027)'],
      fuente: 'https://guide.michelin.com/es/es/galicia/sober_3313368/restaurante/vertigo-1205008' }
  ]
};
