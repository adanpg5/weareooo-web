// Sitios del mapa de Ceuta. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 19 de diciembre de 2026. Coordenadas de OpenStreetMap (Nominatim). Sin restaurantes todavía:
// faltan por comprobar.
(window.MAPAS ??= {})['ceuta'] = {
  nombre: 'Ceuta',
  revisado: 'December 2026',
  centro: [-5.33, 35.893],
  zoom: 12.5,
  limites: [[-5.45, 35.85], [-5.25, 35.94]],
  avisos: ['Strong easterly or westerly winds cancel ferries and helicopters across the Strait: check the forecast before your return day.'],
  sitios: [
    // ── Qué ver ──
    { id: 'murallas-reales', cat: 'ver', gratis: true, nombre: 'Royal Walls', lugar: 'Ceuta', lat: 35.8889, lon: -5.3189,
      texto: 'Walls of medieval origin, rebuilt by the Portuguese and the Spanish, with a seawater moat that cuts across the city from side to side.',
      nota: 'You can paddle the moat by kayak, and in summer there are sunset trips.',
      reconoce: ['Site of Cultural Interest (BIC)'],
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'puerta-califal', cat: 'ver', nombre: 'Caliphal Gate', lugar: 'Ceuta', lat: 35.8895, lon: -5.3180,
      texto: 'The old entrance gate to the medina, uncovered beneath the Royal Walls.',
      fuente: 'https://paradores.es/es/blog/territorio-paradores-ceuta-y-melilla' },
    { id: 'catedral-ceuta', cat: 'ver', nombre: 'Cathedral of the Assumption', lugar: 'Ceuta', lat: 35.8878, lon: -5.3166,
      texto: 'The cathedral, on Plaza de África, next to the walls.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'parque-maritimo', cat: 'ver', gratis: true, nombre: 'Parque Marítimo del Mediterráneo', lugar: 'Ceuta', lat: 35.8900, lon: -5.3086,
      texto: 'Saltwater lakes, palm trees and pools by the sea, designed by César Manrique.',
      datos: 'The pools open in summer and charge admission.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'museo-revellin', cat: 'ver', nombre: 'Museo del Revellín', lugar: 'Ceuta', lat: 35.8872, lon: -5.3104,
      texto: 'The city museum, with its history from prehistory to today and works of art.',
      fuente: 'https://www.turismodeceuta.com/' },
    { id: 'fortaleza-hacho', cat: 'ver', nombre: 'Monte Hacho Fortress', lugar: 'Monte Hacho', lat: 35.8954, lon: -5.2907,
      texto: 'The fortress on top of Monte Hacho, which some identify with one of the Pillars of Hercules.',
      nota: 'It\'s a military zone: you see it from outside and from the hill\'s viewpoints.',
      fuente: 'https://paradores.es/es/blog/territorio-paradores-ceuta-y-melilla' },
    // ── Naturaleza ──
    { id: 'mirador-san-antonio', cat: 'naturaleza', gratis: true, nombre: 'San Antonio viewpoint', lugar: 'Monte Hacho', lat: 35.9002, lon: -5.2945,
      texto: 'Views of the city, the port and both bays, with Gibraltar opposite on clear days.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'faro-punta-almina', cat: 'naturaleza', nombre: 'Punta Almina', lugar: 'Monte Hacho', lat: 35.8983, lon: -5.2808,
      texto: 'The tip of the Ceuta peninsula, with its lighthouse, where the Mediterranean meets the Strait.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'mirador-isabel-ii', cat: 'naturaleza', nombre: 'Isabel II viewpoint', lugar: 'Outer area', lat: 35.8928, lon: -5.3636,
      texto: 'A viewpoint in the outer area, on the way to the Bullones hills, with the city and the Strait below.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    // ── Playas ──
    { id: 'playa-ribera', cat: 'playa', gratis: true, nombre: 'Playa de la Ribera', lugar: 'Ceuta', lat: 35.8868, lon: -5.3138,
      texto: 'The city-centre beach, on the south bay, with tapas bars nearby.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'playa-chorrillo', cat: 'playa', nombre: 'Playa del Chorrillo', lugar: 'Ceuta', lat: 35.8844, lon: -5.3230,
      texto: 'A long city beach on the south bay, by the seafront promenade.',
      fuente: 'https://www.turismodeceuta.com/' },
    { id: 'playa-benitez', cat: 'playa', nombre: 'Playa de Benítez', lugar: 'Ceuta', lat: 35.8955, lon: -5.3378,
      texto: 'A beach on the north bay, facing the mainland and Gibraltar.',
      fuente: 'https://www.turismodeceuta.com/' },
    { id: 'playa-calamocarro', cat: 'playa', nombre: 'Playa de Calamocarro', lugar: 'Outer area', lat: 35.9117, lon: -5.3569,
      texto: 'A pebble cove at the foot of the hill, the quietest in the city.',
      fuente: 'https://www.turismodeceuta.com/' }
  ]
};
