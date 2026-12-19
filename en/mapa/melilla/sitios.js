// Sitios del mapa de Melilla. Lo usa ../mapa.js; ver docs/mapa.md.
// Cada sitio: id (único y estable: los votos se guardan con él), cat (ver, naturaleza, playa, comer),
// nombre, lugar (municipio o zona), lat, lon, texto (qué es), nota (consejo práctico; opcional),
// datos (precio, reserva, horario; opcional), reconoce (distinciones oficiales; opcional),
// fuente (dónde se ha comprobado) y gratis (true = se verá aunque algún día el mapa sea de pago; ver docs/mapa.md).
// Revisado el 19 de diciembre de 2026. Coordenadas de OpenStreetMap (Nominatim). Sin restaurantes todavía:
// faltan por comprobar.
(window.MAPAS ??= {})['melilla'] = {
  nombre: 'Melilla',
  revisado: 'December 2026',
  centro: [-2.938, 35.290],
  zoom: 13.5,
  limites: [[-3.0, 35.25], [-2.9, 35.34]],
  avisos: [],
  sitios: [
    // ── Qué ver ──
    { id: 'melilla-la-vieja', cat: 'ver', gratis: true, nombre: 'Melilla la Vieja', lugar: 'Melilla', lat: 35.2940, lon: -2.9336,
      texto: 'The citadel above the port: four walled enclosures with cisterns, caves, churches and museums.',
      nota: 'Go in from Plaza de las Culturas and take it slowly: there are slopes and steps.',
      reconoce: ['Site of Cultural Interest (BIC)'],
      fuente: 'https://www.melillaturismo.com/descubre/melilla-la-vieja/' },
    { id: 'purisima-concepcion', cat: 'ver', nombre: 'Church of the Immaculate Conception', lugar: 'Melilla la Vieja', lat: 35.2945, lon: -2.9339,
      texto: 'The oldest church in the city, inside Melilla la Vieja.',
      fuente: 'https://www.melillaturismo.com/descubre/melilla-la-vieja/' },
    { id: 'museo-militar', cat: 'ver', nombre: 'Military Museum', lugar: 'Melilla la Vieja', lat: 35.2952, lon: -2.9340,
      texto: 'A museum in the Concepción bastion, at the top of the citadel, with sea views.',
      fuente: 'https://www.melillaturismo.com/descubre/historia-militar/' },
    { id: 'plaza-espana-asamblea', cat: 'ver', gratis: true, nombre: 'Plaza de España and the Assembly Palace', lugar: 'Melilla', lat: 35.2922, lon: -2.9368,
      texto: 'The round square that opens onto the new town, with the art deco Assembly Palace by the architect Enrique Nieto.',
      fuente: 'https://www.melillaturismo.com/descubre/arquitectura/' },
    { id: 'casa-cristales', cat: 'ver', nombre: 'Casa de los Cristales', lugar: 'Melilla', lat: 35.2938, lon: -2.9417,
      texto: 'One of the best-known modernist buildings in the new town.',
      fuente: 'https://paradores.es/es/blog/territorio-paradores-ceuta-y-melilla' },
    { id: 'mezquita-central', cat: 'ver', nombre: 'Central Mosque', lugar: 'Melilla', lat: 35.2958, lon: -2.9451,
      texto: 'A 1940s mosque, also by Enrique Nieto, in the Polígono neighbourhood.',
      fuente: 'https://paradores.es/es/blog/territorio-paradores-ceuta-y-melilla' },
    // ── Naturaleza ──
    { id: 'parque-hernandez', cat: 'naturaleza', gratis: true, nombre: 'Parque Hernández', lugar: 'Melilla', lat: 35.2918, lon: -2.9409,
      texto: 'The new town\'s big park, with palm trees, between Plaza de España and Avenida Juan Carlos I.',
      fuente: 'https://www.melillaturismo.com/que-hacer/parques-jardines/' },
    // ── Playas ──
    { id: 'playa-carabos', cat: 'playa', gratis: true, nombre: 'Playa de los Cárabos', lugar: 'Melilla', lat: 35.2828, lon: -2.9375,
      texto: 'One of the beaches on the seafront promenade, a short walk from the centre.',
      fuente: 'https://www.melillaturismo.com/que-hacer/playas/' },
    { id: 'playa-hipica', cat: 'playa', nombre: 'Playa de la Hípica', lugar: 'Melilla', lat: 35.2751, lon: -2.9325,
      texto: 'A beach south of the promenade, wider and quieter.',
      fuente: 'https://www.melillaturismo.com/que-hacer/playas/' }
  ]
};
