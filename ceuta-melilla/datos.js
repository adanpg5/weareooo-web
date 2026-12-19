// Datos de Ceuta y Melilla: barcos, aeropuertos, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que baleares/datos.js (ver docs/destinos.md).
// Navieras y rutas de las páginas de Ferryhopper de Ceuta y Melilla (diciembre de 2026); vuelos de Melilla, de Aena.
// GetYourGuide casi no tiene planes aquí: «Qué hacer» enlaza a las webs oficiales de turismo (plan.web).
(() => {
  const balearia = { operator: 'Baleària', url: 'https://www.balearia.com/es' };
  const dfds = { operator: 'DFDS', url: 'https://www.dfds.com/es-es' };
  const armas = { operator: 'Naviera Armas', url: 'https://www.navieraarmas.com/es' };
  const helity = { operator: 'Hélity (helicóptero)', url: 'https://www.helity.es/' };
  const turismoCeuta = { name: 'Turismo de Ceuta', url: 'https://www.turismodeceuta.com/' };
  const turismoMelilla = { name: 'Melilla Turismo', url: 'https://www.melillaturismo.com/' };

  (window.DESTINOS ??= {})['ceuta-melilla'] = {
    name: 'Ceuta y Melilla',
    zone: 'ciudad',
    plans: {
      ceuta: { web: turismoCeuta, list: [
        ['Murallas Reales', 'Las murallas y su foso navegable, que se recorre en kayak o en barco.', 'https://www.turismodeceuta.com/'],
        ['Monte Hacho', 'La fortaleza y los miradores sobre el Estrecho, con Gibraltar enfrente.', 'https://www.turismodeceuta.com/'],
        ['Buceo', 'Una veintena de puntos de inmersión cerca unos de otros, con gorgonias y corales.', 'https://www.turismodeceuta.com/']
      ] },
      melilla: { web: turismoMelilla, list: [
        ['Melilla la Vieja', 'La ciudadela amurallada sobre el puerto, con sus aljibes, cuevas y museos.', 'https://www.melillaturismo.com/descubre/melilla-la-vieja/'],
        ['Ruta modernista', 'Centenares de fachadas modernistas y art déco en el ensanche.', 'https://www.melillaturismo.com/descubre/arquitectura/'],
        ['Playas', 'Las playas de la ciudad, junto al paseo marítimo.', 'https://www.melillaturismo.com/que-hacer/playas/']
      ] }
    },
    islands: {
      ceuta: {
        name: 'Ceuta', noAirport: true, flightVia: 'Málaga',
        intro: 'Ceuta no tiene aeropuerto: se llega en barco desde Algeciras, en una hora más o menos, o en helicóptero desde Málaga o Algeciras.',
        airports: [{ name: 'Málaga, y luego barco desde Algeciras o helicóptero', code: 'AGP' }],
        ferry: [
          { origin: 'Desde Algeciras, de una hora a hora y media', ports: 'Ceuta', via: [balearia, dfds] },
          { origin: 'Desde Málaga o Algeciras, en helicóptero', ports: 'el helipuerto de Ceuta', via: [helity] }
        ],
        booking: { search: 'Ceuta' }, airbnb: 'Ceuta--Spain',
        car: { discovercars: 'spain/algeciras', via: 'Algeciras', note: 'En Ceuta casi no hay alquiler de coches. La ciudad se recorre a pie y en autobús; si quieres coche, alquílalo en Algeciras y cruza con él en el ferry, o lleva el tuyo.' }
      },
      melilla: {
        name: 'Melilla', airports: [{ name: 'Melilla', code: 'MLN' }],
        ferry: [
          { origin: 'Desde Málaga, unas 6 h', ports: 'Melilla', via: [balearia] },
          { origin: 'Desde Almería o Motril, de 5 h 30 a 7 h', ports: 'Melilla', via: [armas] }
        ],
        booking: { search: 'Melilla' }, airbnb: 'Melilla--Spain',
        car: { discovercars: 'spain/melilla' }
      }
    }
  };
})();
