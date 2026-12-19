// Datos de Baleares: islas, aeropuertos, ferris, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que canarias/datos.js (ver docs/destinos.md).
// Navieras y rutas sacadas de las páginas de cada isla en Ferryhopper (diciembre de 2026).
// Los ferris no llevan precio: aún no se han revisado a mano como los de Canarias.
(() => {
  const balearia = { operator: 'Baleària', url: 'https://www.balearia.com/es' };
  const trasmed = { operator: 'Trasmed', url: 'https://www.trasmed.com/es' };
  const gnv = { operator: 'GNV', url: 'https://www.gnv.it/es' };
  const trasmapi = { operator: 'Trasmapi', url: 'https://www.trasmapi.com/' };

  (window.DESTINOS ??= {}).baleares = {
    name: 'Balearics',
    // Planes de cada isla en GetYourGuide. all es la página de la isla.
    plans: {
      mallorca: { all: 'mallorca-l47', list: [
        ['Sóller train', 'The 1912 wooden train that crosses the Tramuntana from Palma to Sóller.', 'tren-de-soller-l174245'],
        ['Hiking', 'Routes through the Serra de Tramuntana, guided or on your own.', 'mallorca-l47/senderismo-tc71'],
        ['Cabrera', 'The maritime national park, by boat from Colònia de Sant Jordi.', 'parque-nacional-maritimo-terrestre-del-archipielago-de-cabrera-l266897'],
        ['Caves of Drach', 'An underground lake and music from a boat.', 'cuevas-del-drach-l4481']
      ] },
      menorca: { all: 'menorca-l465', list: [
        ['Cala Macarella', 'Macarella and Macarelleta, the southern coves, on foot or by boat.', 'cala-macarella-l149440'],
        ['Kayak', 'Coves and sea caves along the coast, paddling.', 'menorca-l465/tours-en-canoa-y-kayak-tc61'],
        ['Boat along the coast', 'Day trips with swimming stops.', 'menorca-l465/cruceros-y-tours-en-barco-tc48'],
        ['Cova d’en Xoroi', 'A cave hanging off the cliff, at sunset.', 'cueva-de-en-xoroi-l109237']
      ] },
      ibiza: { all: 'ibiza-l276', list: [
        ['Es Vedrà', 'The islet opposite Cala d’Hort, by boat or from the viewpoint.', 'es-vedra-l91561'],
        ['Ses Salines', 'The southern nature park: salt pans, dunes and beach.', 'parque-natural-de-ses-salines-l248863'],
        ['Boat along the coast', 'Coves in the west and north, and trips to Formentera.', 'ibiza-l276/cruceros-y-tours-en-barco-tc48'],
        ['Snorkel', 'Posidonia meadows and very clear water.', 'ibiza-l276/snorkel-tc57']
      ] },
      formentera: { all: 'formentera-l1216', list: [
        ['Ses Illetes', 'The sand spit in the north, between two seas.', 'playa-de-ses-illetes-l56614'],
        ['By bike', 'The island is flat and fits in a day of pedalling.', 'formentera-l1216/tours-en-bici-tc7'],
        ['Kayak', 'Along the coast and out to s’Espalmador.', 'formentera-l1216/tours-en-canoa-y-kayak-tc61'],
        ['Cap de Barbaria', 'The southern lighthouse, at the end of a straight road.', 'cap-de-barberia-formentera-l181714']
      ] }
    },
    islands: {
      mallorca: {
        name: 'Mallorca', airports: [{ name: 'Palma de Mallorca', code: 'PMI' }],
        ferry: [
          { origin: 'From Barcelona, Valencia or Dénia', ports: 'Palma or Alcúdia, depending on the route', via: [balearia] },
          { origin: 'From Barcelona or Valencia', ports: 'Palma', via: [trasmed, gnv] },
          { origin: 'From Menorca, with Menorca Lines', ports: 'Alcúdia', via: [trasmapi] }
        ],
        booking: { region: 767 }, airbnb: 'Mallorca--Spain',
        car: { discovercars: 'spain-balearic-islands/mallorca', localrent: 'majorca' }
      },
      menorca: {
        name: 'Menorca', airports: [{ name: 'Menorca', code: 'MAH' }],
        ferry: [
          { origin: 'From Barcelona or Mallorca', ports: 'Maó or Ciutadella, depending on the route', via: [balearia] },
          { origin: 'From Barcelona or Valencia', ports: 'Maó', via: [trasmed] },
          { origin: 'From Barcelona', ports: 'Maó', via: [gnv] },
          { origin: 'From Mallorca, with Menorca Lines', ports: 'Ciutadella', via: [trasmapi] }
        ],
        booking: { region: 1409 }, airbnb: 'Menorca--Spain',
        car: { discovercars: 'spain-balearic-islands/menorca', localrent: 'menorca' }
      },
      ibiza: {
        name: 'Ibiza', airports: [{ name: 'Ibiza', code: 'IBZ' }],
        ferry: [
          { origin: 'From Barcelona, Valencia or Dénia', ports: 'Ibiza or Sant Antoni, depending on the route', via: [balearia] },
          { origin: 'From Barcelona, Valencia or Palma', ports: 'Ibiza', via: [trasmed, gnv] },
          { origin: 'From Formentera', ports: 'Ibiza', via: [trasmapi] }
        ],
        booking: { region: 1408 }, airbnb: 'Ibiza--Spain',
        car: { discovercars: 'spain-balearic-islands/ibiza', localrent: 'ibiza' }
      },
      formentera: {
        name: 'Formentera', noAirport: true, flightVia: 'Ibiza',
        intro: 'Formentera has no airport: fly to Ibiza and then take the boat from Ibiza harbour, about half an hour.',
        airports: [{ name: 'Ibiza, then the boat to La Savina', code: 'IBZ' }],
        ferry: [
          { origin: 'From Ibiza, Palma, Dénia or Barcelona', ports: 'La Savina', via: [balearia] },
          { origin: 'From Ibiza', ports: 'La Savina', via: [trasmapi] }
        ],
        booking: { region: 1406 }, airbnb: 'Formentera--Spain',
        car: { discovercars: 'spain-balearic-islands/formentera', localrent: 'formentera' }
      }
    }
  };
})();
