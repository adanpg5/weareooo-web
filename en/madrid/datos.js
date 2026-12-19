// Datos de Madrid y Castilla-La Mancha: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const iryo = { operator: 'Iryo', url: 'https://iryo.eu/es' };
  const ouigo = { operator: 'Ouigo', url: 'https://www.ouigo.com/es/' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'By coach from many cities', station, via: [alsa] });

  (window.DESTINOS ??= {}).madrid = {
    name: 'Madrid and Castilla-La Mancha',
    zone: 'province',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      madrid: { all: 'madrid-l46', list: [
        ['Prado Museum', 'Tickets and guided tours.', 'museo-del-prado-l2773'],
        ['Royal Palace', 'State rooms, armoury and views over the Campo del Moro.', 'palacio-real-de-madrid-l3611'],
        ['El Retiro', 'Rowing on the lake and the Crystal Palace.', 'parque-del-retiro-l3614'],
        ['El Escorial', 'Philip II\'s monastery, 1 hour from Madrid.', 'el-escorial-l1709']
      ] },
      toledo: { all: 'toledo-l663', list: [
        ['Toledo Cathedral', 'The primate cathedral and its sacristy of paintings.', 'catedral-de-toledo-l36943'],
        ['El Greco Museum', 'And “The Burial of the Count of Orgaz”, in Santo Tomé.', 'museo-del-greco-l67781'],
        ['Puy du Fou', 'History shows on the outskirts.', 'puy-du-fou-espana-l120515'],
        ['Consuegra', 'Castle and windmills on Calderico hill.', 'castillo-de-consuegra-l266918']
      ] },
      cuenca: { all: 'cuenca-l2321', list: [
        ['Hanging Houses', 'Guided tours of the old town.', 'casas-colgadas-l118435'],
        ['Enchanted City', 'The walk among the rocks.', 'ciudad-encantada-l139976'],
        ['Museum of Abstract Art', 'In one of the Hanging Houses.', 'museo-de-arte-abstracto-espanol-l118415'],
        ['Belmonte Castle', '15th-century castle in the La Mancha area of Cuenca.', 'castillo-de-belmonte-l162662']
      ] },
      guadalajara: { all: 'guadalajara-espana-l102033', list: [
        ['Sigüenza', 'Cathedral, castle and Plaza Mayor.', 'siguenza-l189376'],
        ['Brihuega lavender', 'Trips to the fields in bloom, in July.', 'campos-de-lavanda-brihuega-l246802']
      ] },
      ciudadreal: { all: 'ciudad-real-l96847', list: [
        ['Almagro', 'The Corral de Comedias and the Plaza Mayor.', 'almagro-l188198'],
        ['Valdepeñas', 'La Mancha wineries.', 'valdepenas-l188197']
      ] },
      albacete: { all: 'albacete-l101499', list: [
        ['Alcalá del Júcar', 'Castle, viewpoint caves and the river at its feet.', 'alcala-del-jucar-l218606']
      ] }
    },
    islands: {
      madrid: {
        name: 'Madrid',
        airports: [{ name: 'Madrid-Barajas', code: 'MAD' }],
        train: [
          { origin: 'From Barcelona', time: 'about 2 hr 30 min by high-speed train', station: 'Madrid Puerta de Atocha', via: [renfe, iryo, ouigo] },
          { origin: 'From Seville', time: 'about 2 hr 30 min by high-speed train', station: 'Madrid Puerta de Atocha', via: [renfe, iryo, ouigo] },
          { origin: 'From Valencia', time: 'about 1 hr 45 min', station: 'Madrid Chamartín or Atocha', via: [renfe, iryo, ouigo] },
          bus('Madrid Estación Sur and Avenida de América')
        ],
        booking: { region: 765 }, airbnb: 'Comunidad-de-Madrid--Spain',
        car: { discovercars: 'spain/madrid', localrent: 'madrid' }
      },
      toledo: {
        name: 'Toledo', noAirport: true, flightVia: 'Madrid',
        intro: 'Toledo has no airport: fly to Madrid and continue by fast train, 33 min.',
        airports: [{ name: 'Madrid, then a 33 min train', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'about 33 min by high-speed train', station: 'Toledo', via: [renfe] },
          bus('Toledo, from Madrid Plaza Elíptica')
        ],
        booking: { region: 778 }, airbnb: 'Provincia-de-Toledo--Spain',
        car: { discovercars: 'spain/toledo', localrent: 'toledo' }
      },
      cuenca: {
        name: 'Cuenca', noAirport: true, flightVia: 'Madrid',
        intro: 'Cuenca has no airport: fly to Madrid or Valencia and continue by fast train, under 1 hour.',
        airports: [{ name: 'Madrid, then the train', code: 'MAD' }, { name: 'Valencia, then the train', code: 'VLC' }],
        train: [
          { origin: 'From Madrid', time: 'about 55 min by high-speed train', station: 'Cuenca Fernando Zóbel', via: [renfe] },
          { origin: 'From Valencia', time: 'about 1 hour', station: 'Cuenca Fernando Zóbel', via: [renfe] },
          bus('Cuenca bus station')
        ],
        booking: { region: 1519 }, airbnb: 'Provincia-de-Cuenca--Spain',
        car: { discovercars: 'spain/cuenca' }
      },
      guadalajara: {
        name: 'Guadalajara', noAirport: true, flightVia: 'Madrid',
        intro: 'Guadalajara has no airport: Madrid-Barajas is about 45 min away by car.',
        airports: [{ name: 'Madrid, 45 min by car', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'between 25 min (high-speed, to Yebes) and 1 hour (Cercanías)', station: 'Guadalajara', via: [renfe] },
          { origin: 'From Madrid', time: 'about 1 hr 30 min', station: 'Sigüenza', via: [renfe] },
          bus('Guadalajara bus station')
        ],
        booking: { region: 756 }, airbnb: 'Provincia-de-Guadalajara--Spain',
        car: { discovercars: 'spain/guadalajara', localrent: 'guadalajara' }
      },
      ciudadreal: {
        name: 'Ciudad Real', noAirport: true, flightVia: 'Madrid',
        intro: 'Ciudad Real has no scheduled flights: fly to Madrid and the fast train gets there in about 50 min.',
        airports: [{ name: 'Madrid, then the train', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'about 50 min by high-speed train', station: 'Ciudad Real', via: [renfe] },
          bus('Ciudad Real bus station')
        ],
        booking: { region: 749 }, airbnb: 'Provincia-de-Ciudad-Real--Spain',
        car: { discovercars: 'spain/ciudad-real', localrent: 'ciudad-real' }
      },
      albacete: {
        name: 'Albacete', noAirport: true, flightVia: 'Alicante',
        intro: 'Albacete has hardly any flights: fly to Alicante or Valencia, 1 hr 45 min away by car, or take the fast train from Madrid.',
        airports: [{ name: 'Alicante, 1 hr 45 min by car', code: 'ALC' }, { name: 'Valencia, 1 hr 45 min by car', code: 'VLC' }],
        train: [
          { origin: 'From Madrid', time: 'about 1 hr 30 min by high-speed train', station: 'Albacete Los Llanos', via: [renfe] },
          bus('Albacete bus station')
        ],
        booking: { region: 1362 }, airbnb: 'Provincia-de-Albacete--Spain',
        car: { discovercars: 'spain/albacete', localrent: 'albacete' }
      }
    }
  };
})();
