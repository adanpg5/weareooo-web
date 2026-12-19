// Datos de la Comunitat Valenciana: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que canarias/datos.js (ver docs/destinos.md).
// En la península cada «isla» es una provincia: no hay ferris, y en su lugar va «En tren y bus».
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const iryo = { operator: 'Iryo', url: 'https://iryo.eu/es' };
  const ouigo = { operator: 'Ouigo', url: 'https://www.ouigo.com/es/' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'By coach from many cities', station, via: [alsa] });

  (window.DESTINOS ??= {}).valenciana = {
    name: 'Valencia region',
    zone: 'province',
    plans: {
      valencia: { all: 'valencia-l49', list: [
        ['Albufera', 'By boat on the lake, best at sunset.', 'albufera-l87843'],
        ['City of Arts and Sciences', 'Oceanogràfic, Hemisfèric and the science museum.', 'ciudad-de-las-artes-y-las-ciencias-l4756'],
        ['Paella', 'Valencian paella classes and meals.', 'valencia-l49/clases-y-degustaciones-de-paella-tc2044'],
        ['By bike', 'The Turia garden and the old town, by pedal power.', 'valencia-l49/tours-en-bici-tc7']
      ] },
      alicante: { all: 'alicante-l414', list: [
        ['Tabarca', 'By boat to the island and snorkelling in its marine reserve.', 'tabarca-l145381'],
        ['Santa Bárbara Castle', 'On top of Mount Benacantil, with the sea at its feet.', 'castillo-de-santa-barbara-l145632'],
        ['Guadalest', 'A castle and a village clinging to the rock.', 'castell-de-guadalest-l118135'],
        ['Boat along the coast', 'Coves and trips from the harbour.', 'alicante-l414/cruceros-y-tours-en-barco-tc48']
      ] },
      castellon: { all: 'castellon-de-la-plana-l154392', list: [
        ['Peñíscola', 'Pope Luna\'s castle and the walled old town.', 'peniscola-l4555'],
        ['Montanejos', 'Turquoise pools on the Mijares river.', 'montanejos-l165203'],
        ['Caves of Sant Josep', 'An underground river you explore by boat.', 'cuevas-de-sant-josep-l167977'],
        ['Boat along the coast', 'Boat trips from Peñíscola.', 'peniscola-l4555/cruceros-y-tours-en-barco-tc48']
      ] }
    },
    islands: {
      valencia: {
        name: 'Valencia', airports: [{ name: 'Valencia', code: 'VLC' }],
        train: [
          { origin: 'From Madrid', time: 'just under 2 hours by high-speed train', station: 'Valencia Joaquín Sorolla', via: [renfe, iryo, ouigo] },
          { origin: 'From Barcelona', time: 'about 3 hours', station: 'Valencia', via: [renfe] },
          bus('Valencia bus station')
        ],
        booking: { region: 779 }, airbnb: 'Provincia-de-Valencia--Spain',
        car: { discovercars: 'spain/valencia', localrent: 'valencia' }
      },
      alicante: {
        name: 'Alicante', airports: [{ name: 'Alicante-Elche Miguel Hernández', code: 'ALC' }],
        train: [
          { origin: 'From Madrid', time: 'about 2 hr 15 min by high-speed train', station: 'Alicante', via: [renfe, iryo, ouigo] },
          { origin: 'From Barcelona', time: 'about 5 hours', station: 'Alicante', via: [renfe] },
          bus('Alicante, Benidorm and the coast')
        ],
        booking: { region: 742 }, airbnb: 'Provincia-de-Alicante--Spain',
        car: { discovercars: 'spain/alicante', localrent: 'alicante' }
      },
      castellon: {
        name: 'Castellón', airports: [{ name: 'Castellón', code: 'CDT' }, { name: 'Valencia, 1 hour by car', code: 'VLC' }],
        train: [
          { origin: 'From Madrid', time: 'about 2 hr 30 min', station: 'Castelló de la Plana', via: [renfe] },
          { origin: 'From Barcelona', time: 'about 2 hr 30 min', station: 'Castelló de la Plana', via: [renfe] },
          bus('Castellón, Peñíscola and the inland villages')
        ],
        booking: { region: 1520 }, airbnb: 'Provincia-de-Castellón--Spain',
        car: { discovercars: 'spain/castellon' }
      }
    }
  };
})();
