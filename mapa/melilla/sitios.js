// Sitios del mapa de Melilla. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 19 de diciembre de 2026. Coordenadas de OpenStreetMap (Nominatim). Sin restaurantes todavía:
// faltan por comprobar.
(window.MAPAS ??= {})['melilla'] = {
  nombre: 'Melilla',
  revisado: 'diciembre de 2026',
  centro: [-2.938, 35.290],
  zoom: 13.5,
  limites: [[-3.0, 35.25], [-2.9, 35.34]],
  avisos: [],
  sitios: [
    // ── Qué ver ──
    { id: 'melilla-la-vieja', cat: 'ver', gratis: true, nombre: 'Melilla la Vieja', lugar: 'Melilla', lat: 35.2940, lon: -2.9336,
      texto: 'La ciudadela sobre el puerto: cuatro recintos amurallados con aljibes, cuevas, iglesias y museos.',
      nota: 'Entra por la plaza de las Culturas y sube despacio: hay cuestas y escaleras.',
      reconoce: ['Bien de Interés Cultural'],
      fuente: 'https://www.melillaturismo.com/descubre/melilla-la-vieja/' },
    { id: 'purisima-concepcion', cat: 'ver', nombre: 'Iglesia de la Purísima Concepción', lugar: 'Melilla la Vieja', lat: 35.2945, lon: -2.9339,
      texto: 'La iglesia más antigua de la ciudad, dentro de Melilla la Vieja.',
      fuente: 'https://www.melillaturismo.com/descubre/melilla-la-vieja/' },
    { id: 'museo-militar', cat: 'ver', nombre: 'Museo Militar', lugar: 'Melilla la Vieja', lat: 35.2952, lon: -2.9340,
      texto: 'Museo en el baluarte de la Concepción, en lo alto de la ciudadela, con vistas al mar.',
      fuente: 'https://www.melillaturismo.com/descubre/historia-militar/' },
    { id: 'plaza-espana-asamblea', cat: 'ver', gratis: true, nombre: 'Plaza de España y Palacio de la Asamblea', lugar: 'Melilla', lat: 35.2922, lon: -2.9368,
      texto: 'La plaza redonda que abre el ensanche, con el palacio de la Asamblea, art déco, del arquitecto Enrique Nieto.',
      fuente: 'https://www.melillaturismo.com/descubre/arquitectura/' },
    { id: 'casa-cristales', cat: 'ver', nombre: 'Casa de los Cristales', lugar: 'Melilla', lat: 35.2938, lon: -2.9417,
      texto: 'Uno de los edificios modernistas más conocidos del ensanche.',
      fuente: 'https://paradores.es/es/blog/territorio-paradores-ceuta-y-melilla' },
    { id: 'mezquita-central', cat: 'ver', nombre: 'Mezquita Central', lugar: 'Melilla', lat: 35.2958, lon: -2.9451,
      texto: 'Mezquita de los años cuarenta, también de Enrique Nieto, en el barrio del Polígono.',
      fuente: 'https://paradores.es/es/blog/territorio-paradores-ceuta-y-melilla' },
    // ── Naturaleza ──
    { id: 'parque-hernandez', cat: 'naturaleza', gratis: true, nombre: 'Parque Hernández', lugar: 'Melilla', lat: 35.2918, lon: -2.9409,
      texto: 'El gran parque del ensanche, con palmeras, entre la plaza de España y la avenida Juan Carlos I.',
      fuente: 'https://www.melillaturismo.com/que-hacer/parques-jardines/' },
    // ── Playas ──
    { id: 'playa-carabos', cat: 'playa', gratis: true, nombre: 'Playa de los Cárabos', lugar: 'Melilla', lat: 35.2828, lon: -2.9375,
      texto: 'Una de las playas del paseo marítimo, a un paso del centro.',
      fuente: 'https://www.melillaturismo.com/que-hacer/playas/' },
    { id: 'playa-hipica', cat: 'playa', nombre: 'Playa de la Hípica', lugar: 'Melilla', lat: 35.2751, lon: -2.9325,
      texto: 'Playa al sur del paseo marítimo, más ancha y tranquila.',
      fuente: 'https://www.melillaturismo.com/que-hacer/playas/' }
  ]
};
