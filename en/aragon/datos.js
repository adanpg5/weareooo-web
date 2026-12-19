// Datos de Aragón: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const iryo = { operator: 'Iryo', url: 'https://iryo.eu/es' };
  const ouigo = { operator: 'Ouigo', url: 'https://www.ouigo.com/es/' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'By coach from many cities', station, via: [alsa] });

  (window.DESTINOS ??= {}).aragon = {
    name: 'Aragon',
    zone: 'province',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      zaragoza: { all: 'zaragoza-l1630', list: [
        ['Basilica del Pilar', 'Visits to the basilica and up the tower.', 'basilica-de-nuestra-senora-del-pilar-l64126'],
        ['Monasterio de Piedra', 'Waterfalls and a Cistercian monastery.', 'monasterio-de-piedra-l97105'],
        ['Tarazona', 'Mudéjar cathedral and houses hanging over the Queiles.', 'tarazona-l188257']
      ] },
      huesca: { all: 'huesca-l101520', list: [
        ['Ordesa and Monte Perdido', 'Hikes to the Cola de Caballo waterfall and along the ledges.', 'parque-nacional-de-ordesa-y-monte-perdido-l97114'],
        ['Loarre Castle', 'Guided tours of the Romanesque castle.', 'castillo-de-loarre-l144276'],
        ['Alquézar', 'Walkways on the Vero river and canyoning.', 'alquezar-espana-l266050'],
        ['Aínsa', 'Medieval town at the gateway to the Pyrenees.', 'ainsa-l2806']
      ] },
      teruel: { all: 'teruel-l99909', list: [
        ['Torre del Salvador', 'You climb up inside the Mudéjar tower.', 'torre-de-el-salvador-teruel-l190501'],
        ['Albarracín', 'Guided tours of the village and the walls.', 'albarracin-l144270'],
        ['Rubielos de Mora', 'A stone town with grand houses in Gúdar-Javalambre.', 'rubielos-de-mora-l188245']
      ] }
    },
    islands: {
      zaragoza: {
        name: 'Zaragoza',
        airports: [{ name: 'Zaragoza', code: 'ZAZ' }],
        train: [
          { origin: 'From Madrid', time: 'about 1 hr 20 min by high-speed train', station: 'Zaragoza Delicias', via: [renfe, iryo, ouigo] },
          { origin: 'From Barcelona', time: 'about 1 hr 30 min by high-speed train', station: 'Zaragoza Delicias', via: [renfe, iryo, ouigo] },
          bus('Zaragoza Delicias station')
        ],
        booking: { region: 783 }, airbnb: 'Provincia-de-Zaragoza--Spain',
        car: { discovercars: 'spain/zaragoza', localrent: 'zaragoza' }
      },
      huesca: {
        name: 'Huesca', noAirport: true, flightVia: 'Zaragoza',
        intro: 'Huesca has no scheduled flights: fly to Zaragoza, 1 hour away by car, or take the fast train from Madrid.',
        airports: [{ name: 'Zaragoza, 1 hour by car', code: 'ZAZ' }],
        train: [
          { origin: 'From Madrid', time: 'about 2 hr 10 min', station: 'Huesca', via: [renfe] },
          { origin: 'From Zaragoza', time: 'about 40 min', station: 'Huesca', via: [renfe] },
          bus('Huesca, Jaca and the Pyrenean valleys')
        ],
        booking: { region: 2078 }, airbnb: 'Provincia-de-Huesca--Spain',
        car: { discovercars: 'spain/huesca' }
      },
      teruel: {
        name: 'Teruel', noAirport: true, flightVia: 'Valencia',
        intro: 'Teruel has no scheduled flights: Valencia is 1 hr 45 min away by car and Zaragoza 2 hours.',
        airports: [{ name: 'Valencia, 1 hr 45 min by car', code: 'VLC' }, { name: 'Zaragoza, 2 hours by car', code: 'ZAZ' }],
        train: [
          { origin: 'From Zaragoza', time: 'about 2 hr 30 min', station: 'Teruel', via: [renfe] },
          { origin: 'From Valencia', time: 'about 2 hr 30 min', station: 'Teruel', via: [renfe] },
          bus('Teruel, from Madrid, Valencia and Zaragoza')
        ],
        booking: { region: 1595 }, airbnb: 'Provincia-de-Teruel--Spain',
        car: { discovercars: 'spain/teruel' }
      }
    }
  };
})();
