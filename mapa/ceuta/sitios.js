// Sitios del mapa de Ceuta. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 19 de diciembre de 2026. Coordenadas de OpenStreetMap (Nominatim). Sin restaurantes todavía:
// faltan por comprobar.
(window.MAPAS ??= {})['ceuta'] = {
  nombre: 'Ceuta',
  revisado: 'diciembre de 2026',
  centro: [-5.33, 35.893],
  zoom: 12.5,
  limites: [[-5.45, 35.85], [-5.25, 35.94]],
  avisos: ['Con levante o poniente fuerte se cancelan barcos y helicópteros con el Estrecho: mira el parte antes del día de vuelta.'],
  sitios: [
    // ── Qué ver ──
    { id: 'murallas-reales', cat: 'ver', gratis: true, nombre: 'Murallas Reales', lugar: 'Ceuta', lat: 35.8889, lon: -5.3189,
      texto: 'Murallas de origen medieval, rehechas por portugueses y españoles, con un foso de agua de mar que cruza la ciudad de lado a lado.',
      nota: 'El foso se recorre en kayak, y en verano hay salidas al atardecer.',
      reconoce: ['Bien de Interés Cultural'],
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'puerta-califal', cat: 'ver', nombre: 'Puerta Califal', lugar: 'Ceuta', lat: 35.8895, lon: -5.3180,
      texto: 'La antigua puerta de entrada a la medina, descubierta bajo las Murallas Reales.',
      fuente: 'https://paradores.es/es/blog/territorio-paradores-ceuta-y-melilla' },
    { id: 'catedral-ceuta', cat: 'ver', nombre: 'Catedral de la Asunción', lugar: 'Ceuta', lat: 35.8878, lon: -5.3166,
      texto: 'La catedral, en la plaza de África, junto a las murallas.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'parque-maritimo', cat: 'ver', gratis: true, nombre: 'Parque Marítimo del Mediterráneo', lugar: 'Ceuta', lat: 35.8900, lon: -5.3086,
      texto: 'Lagos de agua salada, palmeras y piscinas junto al mar, diseñado por César Manrique.',
      datos: 'Las piscinas abren en verano y son de pago.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'museo-revellin', cat: 'ver', nombre: 'Museo del Revellín', lugar: 'Ceuta', lat: 35.8872, lon: -5.3104,
      texto: 'Museo de la ciudad, con su historia desde la prehistoria hasta hoy y obras de arte.',
      fuente: 'https://www.turismodeceuta.com/' },
    { id: 'fortaleza-hacho', cat: 'ver', nombre: 'Fortaleza del Monte Hacho', lugar: 'Monte Hacho', lat: 35.8954, lon: -5.2907,
      texto: 'La fortaleza en lo alto del monte Hacho, que algunos identifican con una de las columnas de Hércules.',
      nota: 'Es zona militar: se ve desde fuera y desde los miradores del monte.',
      fuente: 'https://paradores.es/es/blog/territorio-paradores-ceuta-y-melilla' },
    // ── Naturaleza ──
    { id: 'mirador-san-antonio', cat: 'naturaleza', gratis: true, nombre: 'Mirador de San Antonio', lugar: 'Monte Hacho', lat: 35.9002, lon: -5.2945,
      texto: 'Vistas de la ciudad, el puerto y las dos bahías, con Gibraltar enfrente en los días claros.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'faro-punta-almina', cat: 'naturaleza', nombre: 'Punta Almina', lugar: 'Monte Hacho', lat: 35.8983, lon: -5.2808,
      texto: 'El extremo de la península de Ceuta, con su faro, donde se juntan el Mediterráneo y el Estrecho.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'mirador-isabel-ii', cat: 'naturaleza', nombre: 'Mirador de Isabel II', lugar: 'Campo exterior', lat: 35.8928, lon: -5.3636,
      texto: 'Mirador en el campo exterior, en el camino de la sierra de Bullones, con la ciudad y el Estrecho a los pies.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    // ── Playas ──
    { id: 'playa-ribera', cat: 'playa', gratis: true, nombre: 'Playa de la Ribera', lugar: 'Ceuta', lat: 35.8868, lon: -5.3138,
      texto: 'La playa del centro, en la bahía sur, con bares de tapas cerca.',
      fuente: 'https://www.spain.info/es/top/ceuta-planes-actividades-mar/' },
    { id: 'playa-chorrillo', cat: 'playa', nombre: 'Playa del Chorrillo', lugar: 'Ceuta', lat: 35.8844, lon: -5.3230,
      texto: 'Playa larga y urbana en la bahía sur, junto al paseo marítimo.',
      fuente: 'https://www.turismodeceuta.com/' },
    { id: 'playa-benitez', cat: 'playa', nombre: 'Playa de Benítez', lugar: 'Ceuta', lat: 35.8955, lon: -5.3378,
      texto: 'Playa de la bahía norte, mirando a la península y a Gibraltar.',
      fuente: 'https://www.turismodeceuta.com/' },
    { id: 'playa-calamocarro', cat: 'playa', nombre: 'Playa de Calamocarro', lugar: 'Campo exterior', lat: 35.9117, lon: -5.3569,
      texto: 'Cala de cantos al pie del monte, la más tranquila de la ciudad.',
      fuente: 'https://www.turismodeceuta.com/' }
  ]
};
