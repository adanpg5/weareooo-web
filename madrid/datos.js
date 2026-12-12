// Datos de Madrid y Castilla-La Mancha: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const iryo = { operator: 'Iryo', url: 'https://iryo.eu/es' };
  const ouigo = { operator: 'Ouigo', url: 'https://www.ouigo.com/es/' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'En autobús desde muchas ciudades', station, via: [alsa] });

  (window.DESTINOS ??= {}).madrid = {
    name: 'Madrid y Castilla-La Mancha',
    zone: 'provincia',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      madrid: { all: 'madrid-l46', list: [
        ['Museo del Prado', 'Entradas y visitas guiadas.', 'museo-del-prado-l2773'],
        ['Palacio Real', 'Salones, armería y vistas al Campo del Moro.', 'palacio-real-de-madrid-l3611'],
        ['El Retiro', 'Barca en el estanque y el Palacio de Cristal.', 'parque-del-retiro-l3614'],
        ['El Escorial', 'El monasterio de Felipe II, a 1 h de Madrid.', 'el-escorial-l1709']
      ] },
      toledo: { all: 'toledo-l663', list: [
        ['Catedral de Toledo', 'La catedral primada y su sacristía de pinturas.', 'catedral-de-toledo-l36943'],
        ['Museo del Greco', 'Y «El entierro del señor de Orgaz», en Santo Tomé.', 'museo-del-greco-l67781'],
        ['Puy du Fou', 'Espectáculos de historia a las afueras.', 'puy-du-fou-espana-l120515'],
        ['Consuegra', 'Castillo y molinos sobre el cerro Calderico.', 'castillo-de-consuegra-l266918']
      ] },
      cuenca: { all: 'cuenca-l2321', list: [
        ['Casas Colgadas', 'Visitas guiadas por el casco antiguo.', 'casas-colgadas-l118435'],
        ['Ciudad Encantada', 'El paseo entre las rocas.', 'ciudad-encantada-l139976'],
        ['Museo de Arte Abstracto', 'En una de las Casas Colgadas.', 'museo-de-arte-abstracto-espanol-l118415'],
        ['Castillo de Belmonte', 'Castillo del siglo XV en La Mancha conquense.', 'castillo-de-belmonte-l162662']
      ] },
      guadalajara: { all: 'guadalajara-espana-l102033', list: [
        ['Sigüenza', 'Catedral, castillo y plaza Mayor.', 'siguenza-l189376'],
        ['Lavanda de Brihuega', 'Excursiones a los campos en flor, en julio.', 'campos-de-lavanda-brihuega-l246802']
      ] },
      ciudadreal: { all: 'ciudad-real-l96847', list: [
        ['Almagro', 'El Corral de Comedias y la plaza Mayor.', 'almagro-l188198'],
        ['Valdepeñas', 'Bodegas de vino de La Mancha.', 'valdepenas-l188197']
      ] },
      albacete: { all: 'albacete-l101499', list: [
        ['Alcalá del Júcar', 'Castillo, cuevas-mirador y el río a sus pies.', 'alcala-del-jucar-l218606']
      ] }
    },
    islands: {
      madrid: {
        name: 'Madrid',
        airports: [{ name: 'Madrid-Barajas', code: 'MAD' }],
        train: [
          { origin: 'Desde Barcelona', time: 'unas 2 h 30 min en alta velocidad', station: 'Madrid Puerta de Atocha', via: [renfe, iryo, ouigo] },
          { origin: 'Desde Sevilla', time: 'unas 2 h 30 min en alta velocidad', station: 'Madrid Puerta de Atocha', via: [renfe, iryo, ouigo] },
          { origin: 'Desde Valencia', time: 'aproximadamente 1 h 45 min', station: 'Madrid Chamartín o Atocha', via: [renfe, iryo, ouigo] },
          bus('Madrid Estación Sur y Avenida de América')
        ],
        booking: { region: 765 }, airbnb: 'Comunidad-de-Madrid--Spain',
        car: { discovercars: 'spain/madrid', localrent: 'madrid' }
      },
      toledo: {
        name: 'Toledo', noAirport: true, flightVia: 'Madrid',
        intro: 'Toledo no tiene aeropuerto: se vuela a Madrid y se sigue en tren rápido, 33 min.',
        airports: [{ name: 'Madrid, y luego tren de 33 min', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'unos 33 min en alta velocidad', station: 'Toledo', via: [renfe] },
          bus('Toledo, desde Madrid Plaza Elíptica')
        ],
        booking: { region: 778 }, airbnb: 'Provincia-de-Toledo--Spain',
        car: { discovercars: 'spain/toledo', localrent: 'toledo' }
      },
      cuenca: {
        name: 'Cuenca', noAirport: true, flightVia: 'Madrid',
        intro: 'Cuenca no tiene aeropuerto: se vuela a Madrid o Valencia y se sigue en tren rápido, menos de 1 h.',
        airports: [{ name: 'Madrid, y luego tren', code: 'MAD' }, { name: 'Valencia, y luego tren', code: 'VLC' }],
        train: [
          { origin: 'Desde Madrid', time: 'unos 55 min en alta velocidad', station: 'Cuenca Fernando Zóbel', via: [renfe] },
          { origin: 'Desde Valencia', time: 'aproximadamente 1 h', station: 'Cuenca Fernando Zóbel', via: [renfe] },
          bus('la estación de autobuses de Cuenca')
        ],
        booking: { region: 1519 }, airbnb: 'Provincia-de-Cuenca--Spain',
        car: { discovercars: 'spain/cuenca' }
      },
      guadalajara: {
        name: 'Guadalajara', noAirport: true, flightVia: 'Madrid',
        intro: 'Guadalajara no tiene aeropuerto: Madrid-Barajas está a unos 45 min en coche.',
        airports: [{ name: 'Madrid, a 45 min en coche', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'entre 25 min (alta velocidad, a Yebes) y 1 h (Cercanías)', station: 'Guadalajara', via: [renfe] },
          { origin: 'Desde Madrid', time: 'unas 1 h 30 min', station: 'Sigüenza', via: [renfe] },
          bus('la estación de autobuses de Guadalajara')
        ],
        booking: { region: 756 }, airbnb: 'Provincia-de-Guadalajara--Spain',
        car: { discovercars: 'spain/guadalajara', localrent: 'guadalajara' }
      },
      ciudadreal: {
        name: 'Ciudad Real', noAirport: true, flightVia: 'Madrid',
        intro: 'Ciudad Real no tiene vuelos regulares: se vuela a Madrid y el tren rápido llega en unos 50 min.',
        airports: [{ name: 'Madrid, y luego tren', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'unos 50 min en alta velocidad', station: 'Ciudad Real', via: [renfe] },
          bus('la estación de autobuses de Ciudad Real')
        ],
        booking: { region: 749 }, airbnb: 'Provincia-de-Ciudad-Real--Spain',
        car: { discovercars: 'spain/ciudad-real', localrent: 'ciudad-real' }
      },
      albacete: {
        name: 'Albacete', noAirport: true, flightVia: 'Alicante',
        intro: 'Albacete casi no tiene vuelos: se vuela a Alicante o Valencia, a 1 h 45 min en coche, o se llega en tren rápido desde Madrid.',
        airports: [{ name: 'Alicante, a 1 h 45 min en coche', code: 'ALC' }, { name: 'Valencia, a 1 h 45 min en coche', code: 'VLC' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 1 h 30 min en alta velocidad', station: 'Albacete Los Llanos', via: [renfe] },
          bus('la estación de autobuses de Albacete')
        ],
        booking: { region: 1362 }, airbnb: 'Provincia-de-Albacete--Spain',
        car: { discovercars: 'spain/albacete', localrent: 'albacete' }
      }
    }
  };
})();
