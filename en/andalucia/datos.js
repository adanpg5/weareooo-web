// Datos de Andalucía: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que canarias/datos.js (ver docs/destinos.md).
// En la península cada «isla» es una provincia: no hay ferris, y en su lugar va «En tren y bus».
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const iryo = { operator: 'Iryo', url: 'https://iryo.eu/es' };
  const ouigo = { operator: 'Ouigo', url: 'https://www.ouigo.com/es/' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'By coach from many cities', station, via: [alsa] });

  (window.DESTINOS ??= {}).andalucia = {
    name: 'Andalusia',
    zone: 'province',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      sevilla: { all: 'sevilla-l48', list: [
        ['Real Alcázar', 'Courtyards, gardens and the Mudéjar palace. Timed entry.', 'alcazar-de-sevilla-l4542'],
        ['Cathedral and Giralda', 'The largest Gothic cathedral in the world and its tower, climbed by ramps.', 'catedral-de-sevilla-l4543'],
        ['Flamenco', 'Tablaos and shows in Triana and the centre.', 'sevilla-l48/flamenco-tc205'],
        ['Itálica', 'The Roman city at Santiponce, 9 km away, with its great amphitheatre.', 'yacimiento-arqueologico-de-italica-l90222']
      ] },
      cordoba: { all: 'cordoba-l1689', list: [
        ['Mezquita-Catedral', 'Tickets and guided tours, at night too.', 'mezquita-catedral-de-cordoba-l4719'],
        ['Medina Azahara', 'The palace city of the caliphs, 8 km from Córdoba.', 'medina-azahara-l5892'],
        ['Patios', 'Routes through the patios of San Basilio and the centre.', 'patios-de-cordoba-l89784'],
        ['Alcázar de los Reyes Cristianos', 'Gardens with ponds and orange trees by the river.', 'alcazar-de-los-reyes-cristianos-l9449']
      ] },
      granada: { all: 'provincia-de-granada-l96565', list: [
        ['Alhambra', 'Nasrid Palaces, Generalife and Alcazaba. Tickets sell out.', 'alhambra-l2772'],
        ['Flamenco in the Sacromonte', 'Zambras in the neighbourhood\'s caves.', 'granada-l207/flamenco-tc205'],
        ['Sierra Nevada', 'Hikes towards Mulhacén and, in winter, snow.', 'mulhacen-l161135'],
        ['Los Cahorros', 'A gorge with hanging bridges in Monachil.', 'los-cahorros-l140336']
      ] },
      malaga: { all: 'malaga-provincia-l163518', list: [
        ['Caminito del Rey', 'Walkways over the Gaitanes gorge. Tickets sell out.', 'caminito-del-rey-l89646'],
        ['Ronda', 'El Tajo gorge, the Puente Nuevo and the bullring.', 'ronda-l838'],
        ['Nerja', 'The caves, and the Maro cliffs by kayak.', 'nerja-l90213'],
        ['Picasso Museum', 'In central Málaga, near the house where he was born.', 'museo-picasso-malaga-l5011']
      ] },
      cadiz: { all: 'cadiz-l428', list: [
        ['Bolonia', 'The dune and the Roman ruins of Baelo Claudia, by the water.', 'playa-de-bolonia-l234680'],
        ['Dolphins in the Strait', 'Boat trips to see dolphins and, with luck, whales.', 'cadiz-l428/avistar-delfines-y-ballenas-tc49'],
        ['Jerez', 'Sherry wineries and Andalusian horses.', 'jerez-de-la-frontera-l413'],
        ['Sierra de Grazalema', 'White villages and mountain trails.', 'parque-natural-sierra-de-grazalema-l161146']
      ] },
      almeria: { all: 'provincia-de-almeria-l187984', list: [
        ['Tabernas Desert', 'Wild West film towns and 4x4 tours.', 'desierto-de-tabernas-l147469'],
        ['Cabo de Gata', 'Coves and volcanic seabeds, by boat, kayak or on foot.', 'el-cabo-de-gata-l124758'],
        ['Alcazaba of Almería', 'The Andalusí fortress above the city.', 'alcazaba-almeria-l147037'],
        ['Pulpí Geode', 'A cave lined with giant gypsum crystals.', 'geoda-pulpi-l167915']
      ] },
      huelva: { all: 'huelva-l2316', list: [
        ['Doñana', '4x4 or walking tours through the marshes, pine woods and dunes.', 'parque-nacional-de-donana-l90738'],
        ['El Rocío', 'The village of sandy streets, on the edge of the marshes.', 'el-rocio-l164357'],
        ['Gruta de las Maravillas', 'Lakes and formations beneath the town of Aracena.', 'gruta-de-las-maravillas-l89748'],
        ['Wharf of the Caravels', 'Replicas of Columbus\'s ships, next to La Rábida.', 'muelle-de-las-carabelas-l261174']
      ] },
      jaen: { all: 'jaen-espana-l2875', list: [
        ['Úbeda', 'Renaissance squares, churches and palaces.', 'ubeda-l2873'],
        ['Baeza', 'Úbeda\'s neighbour, 9 km away, with the same golden-stone stamp.', 'baeza-l2874'],
        ['Sierra de Cazorla', 'Rivers, waterfalls and the source of the Guadalquivir.', 'parque-natural-de-las-sierras-de-cazorla-l161137'],
        ['Jaén Cathedral', 'Renaissance, by Andrés de Vandelvira.', 'catedral-de-jaen-l191783']
      ] }
    },
    islands: {
      sevilla: {
        name: 'Seville', airports: [{ name: 'Seville', code: 'SVQ' }],
        train: [
          { origin: 'From Madrid', time: 'about 2 hr 30 min by high-speed train', station: 'Sevilla Santa Justa', via: [renfe, iryo, ouigo] },
          { origin: 'From Barcelona', time: 'about 6 hours without changing trains', station: 'Sevilla Santa Justa', via: [renfe] },
          bus('Plaza de Armas station')
        ],
        booking: { region: 774 }, airbnb: 'Provincia-de-Sevilla--Spain',
        car: { discovercars: 'spain/seville', localrent: 'seville' }
      },
      cordoba: {
        name: 'Córdoba', noAirport: true, flightVia: 'Seville',
        intro: 'Córdoba has no scheduled flights: the train is the easy option, 1 hr 45 min from Madrid and 45 min from Seville. You can also fly to Seville and continue on the AVE.',
        airports: [{ name: 'Seville, then the AVE to Córdoba', code: 'SVQ' }],
        train: [
          { origin: 'From Madrid', time: 'about 1 hr 45 min by high-speed train', station: 'Córdoba Central', via: [renfe, iryo, ouigo] },
          { origin: 'From Seville', time: 'about 45 min', station: 'Córdoba Central', via: [renfe] },
          bus('the bus station, next to the train station')
        ],
        booking: { region: 750 }, airbnb: 'Provincia-de-Córdoba--Spain',
        car: { discovercars: 'spain/cordoba', localrent: 'cordoba' }
      },
      granada: {
        name: 'Granada', airports: [{ name: 'Federico García Lorca Granada-Jaén', code: 'GRX' }, { name: 'Málaga, 1 hr 30 min by car', code: 'AGP' }],
        train: [
          { origin: 'From Madrid', time: 'about 3 hr 20 min by high-speed train', station: 'Granada', via: [renfe] },
          { origin: 'From Barcelona', time: 'about 6 hr 30 min', station: 'Granada', via: [renfe] },
          bus('Granada bus station')
        ],
        // Granada no sale como región en Booking: se busca la provincia por nombre
        booking: { search: 'Provincia de Granada, España' }, airbnb: 'Provincia-de-Granada--Spain',
        car: { discovercars: 'spain/granada', localrent: 'granada' }
      },
      malaga: {
        name: 'Málaga', airports: [{ name: 'Málaga-Costa del Sol', code: 'AGP' }],
        train: [
          { origin: 'From Madrid', time: 'about 2 hr 45 min by high-speed train', station: 'Málaga María Zambrano', via: [renfe, iryo, ouigo] },
          { origin: 'From Barcelona', time: 'about 6 hours without changing trains', station: 'Málaga María Zambrano', via: [renfe] },
          bus('Málaga bus station')
        ],
        booking: { region: 766 }, airbnb: 'Provincia-de-Málaga--Spain',
        car: { discovercars: 'spain/malaga', localrent: 'malaga' }
      },
      cadiz: {
        name: 'Cádiz', airports: [{ name: 'Jerez', code: 'XRY' }, { name: 'Seville, 1 hr 30 min by car', code: 'SVQ' }],
        train: [
          { origin: 'From Madrid', time: 'about 4 hours', station: 'Cádiz or Jerez', via: [renfe] },
          { origin: 'From Seville', time: 'just under 2 hours', station: 'Cádiz, stopping at Jerez', via: [renfe] },
          bus('Cádiz, Tarifa and the mountain villages')
        ],
        booking: { region: 747 }, airbnb: 'Provincia-de-Cádiz--Spain',
        car: { discovercars: 'spain/cadiz', localrent: 'cadiz' }
      },
      almeria: {
        name: 'Almería', airports: [{ name: 'Almería', code: 'LEI' }],
        train: [
          { origin: 'From Madrid', time: 'over 6 hours, no high-speed line', station: 'Almería', via: [renfe] },
          bus('Almería intermodal station')
        ],
        booking: { region: 1363 }, airbnb: 'Provincia-de-Almería--Spain',
        car: { discovercars: 'spain/almeria', localrent: 'almeria' }
      },
      huelva: {
        name: 'Huelva', noAirport: true, flightVia: 'Seville',
        intro: 'Huelva has no airport: fly to Seville, an hour away by car, or to Faro, in Portugal, also an hour away.',
        airports: [{ name: 'Seville, 1 hour by car', code: 'SVQ' }, { name: 'Faro (Portugal), 1 hour by car', code: 'FAO' }],
        train: [
          { origin: 'From Madrid', time: 'about 3 hr 45 min', station: 'Huelva', via: [renfe] },
          { origin: 'From Seville', time: 'just over 1 hr 30 min', station: 'Huelva', via: [renfe] },
          bus('Huelva, the coast and the Sierra de Aracena')
        ],
        booking: { region: 758 }, airbnb: 'Provincia-de-Huelva--Spain',
        car: { discovercars: 'spain/huelva' }
      },
      jaen: {
        name: 'Jaén', flightVia: 'Granada',
        intro: 'Jaén shares an airport with Granada, an hour from the city. By train you arrive at Jaén or at Linares-Baeza, the station for Úbeda and Baeza.',
        airports: [{ name: 'Federico García Lorca Granada-Jaén', code: 'GRX' }],
        train: [
          { origin: 'From Madrid', time: 'about 4 hours', station: 'Jaén', via: [renfe] },
          { origin: 'From Madrid, for Úbeda and Baeza', time: 'about 3 hours', station: 'Linares-Baeza', via: [renfe] },
          bus('Jaén, Úbeda, Baeza and Cazorla')
        ],
        booking: { region: 759 }, airbnb: 'Provincia-de-Jaén--Spain',
        car: { discovercars: 'spain/jaen' }
      }
    }
  };
})();
