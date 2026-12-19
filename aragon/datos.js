// Datos de Aragón: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const iryo = { operator: 'Iryo', url: 'https://iryo.eu/es' };
  const ouigo = { operator: 'Ouigo', url: 'https://www.ouigo.com/es/' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'En autobús desde muchas ciudades', station, via: [alsa] });

  (window.DESTINOS ??= {}).aragon = {
    name: 'Aragón',
    zone: 'provincia',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      zaragoza: { all: 'zaragoza-l1630', list: [
        ['Basílica del Pilar', 'Visitas a la basílica y subida a la torre.', 'basilica-de-nuestra-senora-del-pilar-l64126'],
        ['Monasterio de Piedra', 'Cascadas y un monasterio cisterciense.', 'monasterio-de-piedra-l97105'],
        ['Tarazona', 'Catedral mudéjar y casas colgadas sobre el Queiles.', 'tarazona-l188257']
      ] },
      huesca: { all: 'huesca-l101520', list: [
        ['Ordesa y Monte Perdido', 'Rutas a la cola de caballo y por las fajas.', 'parque-nacional-de-ordesa-y-monte-perdido-l97114'],
        ['Castillo de Loarre', 'Visitas guiadas al castillo románico.', 'castillo-de-loarre-l144276'],
        ['Alquézar', 'Pasarelas en el río Vero y barranquismo.', 'alquezar-espana-l266050'],
        ['Aínsa', 'Villa medieval a la entrada del Pirineo.', 'ainsa-l2806']
      ] },
      teruel: { all: 'teruel-l99909', list: [
        ['Torre del Salvador', 'Se sube por dentro de la torre mudéjar.', 'torre-de-el-salvador-teruel-l190501'],
        ['Albarracín', 'Visitas guiadas por el pueblo y la muralla.', 'albarracin-l144270'],
        ['Rubielos de Mora', 'Villa de piedra y casonas en Gúdar-Javalambre.', 'rubielos-de-mora-l188245']
      ] }
    },
    islands: {
      zaragoza: {
        name: 'Zaragoza',
        airports: [{ name: 'Zaragoza', code: 'ZAZ' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 1 h 20 min en alta velocidad', station: 'Zaragoza Delicias', via: [renfe, iryo, ouigo] },
          { origin: 'Desde Barcelona', time: 'unas 1 h 30 min en alta velocidad', station: 'Zaragoza Delicias', via: [renfe, iryo, ouigo] },
          bus('la estación de Zaragoza Delicias')
        ],
        booking: { region: 783 }, airbnb: 'Provincia-de-Zaragoza--Spain',
        car: { discovercars: 'spain/zaragoza', localrent: 'zaragoza' }
      },
      huesca: {
        name: 'Huesca', noAirport: true, flightVia: 'Zaragoza',
        intro: 'Huesca no tiene vuelos regulares: se vuela a Zaragoza, a 1 h en coche, o se llega en tren rápido desde Madrid.',
        airports: [{ name: 'Zaragoza, a 1 h en coche', code: 'ZAZ' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 2 h 10 min', station: 'Huesca', via: [renfe] },
          { origin: 'Desde Zaragoza', time: 'unos 40 min', station: 'Huesca', via: [renfe] },
          bus('Huesca, Jaca y los valles del Pirineo')
        ],
        booking: { region: 2078 }, airbnb: 'Provincia-de-Huesca--Spain',
        car: { discovercars: 'spain/huesca' }
      },
      teruel: {
        name: 'Teruel', noAirport: true, flightVia: 'Valencia',
        intro: 'Teruel no tiene vuelos regulares: Valencia está a 1 h 45 min en coche y Zaragoza a 2 h.',
        airports: [{ name: 'Valencia, a 1 h 45 min en coche', code: 'VLC' }, { name: 'Zaragoza, a 2 h en coche', code: 'ZAZ' }],
        train: [
          { origin: 'Desde Zaragoza', time: 'unas 2 h 30 min', station: 'Teruel', via: [renfe] },
          { origin: 'Desde Valencia', time: 'unas 2 h 30 min', station: 'Teruel', via: [renfe] },
          bus('Teruel, desde Madrid, Valencia y Zaragoza')
        ],
        booking: { region: 1595 }, airbnb: 'Provincia-de-Teruel--Spain',
        car: { discovercars: 'spain/teruel' }
      }
    }
  };
})();
