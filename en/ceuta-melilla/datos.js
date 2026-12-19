// Datos de Ceuta y Melilla: barcos, aeropuertos, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que baleares/datos.js (ver docs/destinos.md).
// Navieras y rutas de las páginas de Ferryhopper de Ceuta y Melilla (diciembre de 2026); vuelos de Melilla, de Aena.
// GetYourGuide casi no tiene planes aquí: «Qué hacer» enlaza a las webs oficiales de turismo (plan.web).
(() => {
  const balearia = { operator: 'Baleària', url: 'https://www.balearia.com/es' };
  const dfds = { operator: 'DFDS', url: 'https://www.dfds.com/es-es' };
  const armas = { operator: 'Naviera Armas', url: 'https://www.navieraarmas.com/es' };
  const helity = { operator: 'Hélity (helicopter)', url: 'https://www.helity.es/' };
  const turismoCeuta = { name: 'Turismo de Ceuta', url: 'https://www.turismodeceuta.com/' };
  const turismoMelilla = { name: 'Melilla Turismo', url: 'https://www.melillaturismo.com/' };

  (window.DESTINOS ??= {})['ceuta-melilla'] = {
    name: 'Ceuta and Melilla',
    zone: 'ciudad',
    plans: {
      ceuta: { web: turismoCeuta, list: [
        ['Royal Walls', 'The walls and their navigable moat, which you can explore by kayak or boat.', 'https://www.turismodeceuta.com/'],
        ['Monte Hacho', 'The fortress and the viewpoints over the Strait, with Gibraltar across the water.', 'https://www.turismodeceuta.com/'],
        ['Diving', 'Around twenty dive sites close together, with sea fans and corals.', 'https://www.turismodeceuta.com/']
      ] },
      melilla: { web: turismoMelilla, list: [
        ['Melilla la Vieja', 'The walled citadel above the port, with its cisterns, caves and museums.', 'https://www.melillaturismo.com/descubre/melilla-la-vieja/'],
        ['Modernist route', 'Hundreds of modernist and art deco facades in the new town.', 'https://www.melillaturismo.com/descubre/arquitectura/'],
        ['Beaches', 'The city\'s beaches, along the seafront promenade.', 'https://www.melillaturismo.com/que-hacer/playas/']
      ] }
    },
    islands: {
      ceuta: {
        name: 'Ceuta', noAirport: true, flightVia: 'Málaga',
        intro: 'Ceuta has no airport: you arrive by ferry from Algeciras, in about an hour, or by helicopter from Málaga or Algeciras.',
        airports: [{ name: 'Málaga, then a ferry from Algeciras or a helicopter', code: 'AGP' }],
        ferry: [
          { origin: 'From Algeciras, one hour to an hour and a half', ports: 'Ceuta', via: [balearia, dfds] },
          { origin: 'From Málaga or Algeciras, by helicopter', ports: 'Ceuta heliport', via: [helity] }
        ],
        booking: { search: 'Ceuta' }, airbnb: 'Ceuta--Spain',
        car: { discovercars: 'spain/algeciras', via: 'Algeciras', note: 'There\'s hardly any car hire in Ceuta. The city is easy on foot and by bus; if you want a car, hire it in Algeciras and take it across on the ferry, or bring your own.' }
      },
      melilla: {
        name: 'Melilla', airports: [{ name: 'Melilla', code: 'MLN' }],
        ferry: [
          { origin: 'From Málaga, about 6 hours', ports: 'Melilla', via: [balearia] },
          { origin: 'From Almería or Motril, 5 hr 30 min to 7 hours', ports: 'Melilla', via: [armas] }
        ],
        booking: { search: 'Melilla' }, airbnb: 'Melilla--Spain',
        car: { discovercars: 'spain/melilla' }
      }
    }
  };
})();
