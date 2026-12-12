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
    name: 'Baleares',
    // Planes de cada isla en GetYourGuide. all es la página de la isla.
    plans: {
      mallorca: { all: 'mallorca-l47', list: [
        ['Tren de Sóller', 'El tren de madera de 1912 que cruza la Tramuntana de Palma a Sóller.', 'tren-de-soller-l174245'],
        ['Senderismo', 'Rutas por la Serra de Tramuntana, con guía o por tu cuenta.', 'mallorca-l47/senderismo-tc71'],
        ['Cabrera', 'El parque nacional marítimo, en barco desde Colònia de Sant Jordi.', 'parque-nacional-maritimo-terrestre-del-archipielago-de-cabrera-l266897'],
        ['Cuevas del Drach', 'Un lago bajo tierra y música en barca.', 'cuevas-del-drach-l4481']
      ] },
      menorca: { all: 'menorca-l465', list: [
        ['Cala Macarella', 'Macarella y Macarelleta, las calas del sur, a pie o en barco.', 'cala-macarella-l149440'],
        ['Kayak', 'Calas y cuevas de la costa, remando.', 'menorca-l465/tours-en-canoa-y-kayak-tc61'],
        ['Barco por la costa', 'Salidas de un día con paradas para bañarse.', 'menorca-l465/cruceros-y-tours-en-barco-tc48'],
        ['Cova d’en Xoroi', 'Una cueva colgada del acantilado, al atardecer.', 'cueva-de-en-xoroi-l109237']
      ] },
      ibiza: { all: 'ibiza-l276', list: [
        ['Es Vedrà', 'El islote frente a Cala d’Hort, en barco o desde el mirador.', 'es-vedra-l91561'],
        ['Ses Salines', 'El parque natural del sur: salinas, dunas y playa.', 'parque-natural-de-ses-salines-l248863'],
        ['Barco por la costa', 'Calas del oeste y del norte, y salidas a Formentera.', 'ibiza-l276/cruceros-y-tours-en-barco-tc48'],
        ['Snorkel', 'Praderas de posidonia y agua muy clara.', 'ibiza-l276/snorkel-tc57']
      ] },
      formentera: { all: 'formentera-l1216', list: [
        ['Ses Illetes', 'La lengua de arena del norte, entre dos mares.', 'playa-de-ses-illetes-l56614'],
        ['En bici', 'La isla es plana y cabe en un día de pedales.', 'formentera-l1216/tours-en-bici-tc7'],
        ['Kayak', 'Por la costa y hasta s’Espalmador.', 'formentera-l1216/tours-en-canoa-y-kayak-tc61'],
        ['Cap de Barbaria', 'El faro del sur, al final de una carretera recta.', 'cap-de-barberia-formentera-l181714']
      ] }
    },
    islands: {
      mallorca: {
        name: 'Mallorca', airports: [{ name: 'Palma de Mallorca', code: 'PMI' }],
        ferry: [
          { origin: 'Desde Barcelona, Valencia o Dénia', ports: 'Palma o Alcúdia, según la ruta', via: [balearia] },
          { origin: 'Desde Barcelona o Valencia', ports: 'Palma', via: [trasmed, gnv] },
          { origin: 'Desde Menorca, con Menorca Lines', ports: 'Alcúdia', via: [trasmapi] }
        ],
        booking: { region: 767 }, airbnb: 'Mallorca--Spain',
        car: { discovercars: 'spain-balearic-islands/mallorca', localrent: 'majorca' }
      },
      menorca: {
        name: 'Menorca', airports: [{ name: 'Menorca', code: 'MAH' }],
        ferry: [
          { origin: 'Desde Barcelona o Mallorca', ports: 'Maó o Ciutadella, según la ruta', via: [balearia] },
          { origin: 'Desde Barcelona o Valencia', ports: 'Maó', via: [trasmed] },
          { origin: 'Desde Barcelona', ports: 'Maó', via: [gnv] },
          { origin: 'Desde Mallorca, con Menorca Lines', ports: 'Ciutadella', via: [trasmapi] }
        ],
        booking: { region: 1409 }, airbnb: 'Menorca--Spain',
        car: { discovercars: 'spain-balearic-islands/menorca', localrent: 'menorca' }
      },
      ibiza: {
        name: 'Ibiza', airports: [{ name: 'Ibiza', code: 'IBZ' }],
        ferry: [
          { origin: 'Desde Barcelona, Valencia o Dénia', ports: 'Ibiza o Sant Antoni, según la ruta', via: [balearia] },
          { origin: 'Desde Barcelona, Valencia o Palma', ports: 'Ibiza', via: [trasmed, gnv] },
          { origin: 'Desde Formentera', ports: 'Ibiza', via: [trasmapi] }
        ],
        booking: { region: 1408 }, airbnb: 'Ibiza--Spain',
        car: { discovercars: 'spain-balearic-islands/ibiza', localrent: 'ibiza' }
      },
      formentera: {
        name: 'Formentera', noAirport: true, flightVia: 'Ibiza',
        intro: 'Formentera no tiene aeropuerto: se llega en avión a Ibiza y después en barco desde el puerto de Ibiza, una media hora.',
        airports: [{ name: 'Ibiza, y luego barco a La Savina', code: 'IBZ' }],
        ferry: [
          { origin: 'Desde Ibiza, Palma, Dénia o Barcelona', ports: 'La Savina', via: [balearia] },
          { origin: 'Desde Ibiza', ports: 'La Savina', via: [trasmapi] }
        ],
        booking: { region: 1406 }, airbnb: 'Formentera--Spain',
        car: { discovercars: 'spain-balearic-islands/formentera', localrent: 'formentera' }
      }
    }
  };
})();
