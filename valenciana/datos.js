// Datos de la Comunitat Valenciana: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que canarias/datos.js (ver docs/destinos.md).
// En la península cada «isla» es una provincia: no hay ferris, y en su lugar va «En tren y bus».
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const iryo = { operator: 'Iryo', url: 'https://iryo.eu/es' };
  const ouigo = { operator: 'Ouigo', url: 'https://www.ouigo.com/es/' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'En autobús desde muchas ciudades', station, via: [alsa] });

  (window.DESTINOS ??= {}).valenciana = {
    name: 'Comunitat Valenciana',
    zone: 'provincia',
    plans: {
      valencia: { all: 'valencia-l49', list: [
        ['Albufera', 'En barca por el lago, mejor al atardecer.', 'albufera-l87843'],
        ['Ciudad de las Artes y las Ciencias', 'Oceanogràfic, Hemisfèric y el museo de ciencias.', 'ciudad-de-las-artes-y-las-ciencias-l4756'],
        ['Paella', 'Clases y comidas de paella valenciana.', 'valencia-l49/clases-y-degustaciones-de-paella-tc2044'],
        ['En bici', 'El jardín del Turia y el casco antiguo, pedaleando.', 'valencia-l49/tours-en-bici-tc7']
      ] },
      alicante: { all: 'alicante-l414', list: [
        ['Tabarca', 'En barco a la isla y snorkel en su reserva marina.', 'tabarca-l145381'],
        ['Castillo de Santa Bárbara', 'En lo alto del Benacantil, con el mar a los pies.', 'castillo-de-santa-barbara-l145632'],
        ['Guadalest', 'Un castillo y un pueblo colgados de la roca.', 'castell-de-guadalest-l118135'],
        ['Barco por la costa', 'Calas y salidas desde el puerto.', 'alicante-l414/cruceros-y-tours-en-barco-tc48']
      ] },
      castellon: { all: 'castellon-de-la-plana-l154392', list: [
        ['Peñíscola', 'El castillo del Papa Luna y el casco antiguo amurallado.', 'peniscola-l4555'],
        ['Montanejos', 'Pozas de agua turquesa en el río Mijares.', 'montanejos-l165203'],
        ['Cuevas de Sant Josep', 'Un río subterráneo que se recorre en barca.', 'cuevas-de-sant-josep-l167977'],
        ['Barco por la costa', 'Salidas en barco desde Peñíscola.', 'peniscola-l4555/cruceros-y-tours-en-barco-tc48']
      ] }
    },
    islands: {
      valencia: {
        name: 'Valencia', airports: [{ name: 'Valencia', code: 'VLC' }],
        train: [
          { origin: 'Desde Madrid', time: 'algo menos de 2 h en alta velocidad', station: 'Valencia Joaquín Sorolla', via: [renfe, iryo, ouigo] },
          { origin: 'Desde Barcelona', time: 'unas 3 h', station: 'Valencia', via: [renfe] },
          bus('la estación de autobuses de Valencia')
        ],
        booking: { region: 779 }, airbnb: 'Provincia-de-Valencia--Spain',
        car: { discovercars: 'spain/valencia', localrent: 'valencia' }
      },
      alicante: {
        name: 'Alicante', airports: [{ name: 'Alicante-Elche Miguel Hernández', code: 'ALC' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 2 h 15 min en alta velocidad', station: 'Alicante', via: [renfe, iryo, ouigo] },
          { origin: 'Desde Barcelona', time: 'unas 5 h', station: 'Alicante', via: [renfe] },
          bus('Alicante, Benidorm y la costa')
        ],
        booking: { region: 742 }, airbnb: 'Provincia-de-Alicante--Spain',
        car: { discovercars: 'spain/alicante', localrent: 'alicante' }
      },
      castellon: {
        name: 'Castellón', airports: [{ name: 'Castellón', code: 'CDT' }, { name: 'Valencia, a 1 h en coche', code: 'VLC' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 2 h 30 min', station: 'Castelló de la Plana', via: [renfe] },
          { origin: 'Desde Barcelona', time: 'unas 2 h 30 min', station: 'Castelló de la Plana', via: [renfe] },
          bus('Castellón, Peñíscola y los pueblos del interior')
        ],
        booking: { region: 1520 }, airbnb: 'Provincia-de-Castellón--Spain',
        car: { discovercars: 'spain/castellon' }
      }
    }
  };
})();
