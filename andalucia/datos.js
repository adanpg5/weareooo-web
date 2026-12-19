// Datos de Andalucía: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que canarias/datos.js (ver docs/destinos.md).
// En la península cada «isla» es una provincia: no hay ferris, y en su lugar va «En tren y bus».
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const iryo = { operator: 'Iryo', url: 'https://iryo.eu/es' };
  const ouigo = { operator: 'Ouigo', url: 'https://www.ouigo.com/es/' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'En autobús desde muchas ciudades', station, via: [alsa] });

  (window.DESTINOS ??= {}).andalucia = {
    name: 'Andalucía',
    zone: 'provincia',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      sevilla: { all: 'sevilla-l48', list: [
        ['Real Alcázar', 'Patios, jardines y el palacio mudéjar. Entrada con hora.', 'alcazar-de-sevilla-l4542'],
        ['Catedral y Giralda', 'La catedral gótica más grande del mundo y su torre, que se sube por rampas.', 'catedral-de-sevilla-l4543'],
        ['Flamenco', 'Tablaos y espectáculos en Triana y en el centro.', 'sevilla-l48/flamenco-tc205'],
        ['Itálica', 'La ciudad romana de Santiponce, a 9 km, con su gran anfiteatro.', 'yacimiento-arqueologico-de-italica-l90222']
      ] },
      cordoba: { all: 'cordoba-l1689', list: [
        ['Mezquita-Catedral', 'Entrada y visitas guiadas, también de noche.', 'mezquita-catedral-de-cordoba-l4719'],
        ['Medina Azahara', 'La ciudad palacio de los califas, a 8 km de Córdoba.', 'medina-azahara-l5892'],
        ['Patios', 'Rutas por los patios de San Basilio y del centro.', 'patios-de-cordoba-l89784'],
        ['Alcázar de los Reyes Cristianos', 'Jardines con estanques y naranjos junto al río.', 'alcazar-de-los-reyes-cristianos-l9449']
      ] },
      granada: { all: 'provincia-de-granada-l96565', list: [
        ['Alhambra', 'Palacios Nazaríes, Generalife y Alcazaba. Las entradas se agotan.', 'alhambra-l2772'],
        ['Flamenco en el Sacromonte', 'Zambras en las cuevas del barrio.', 'granada-l207/flamenco-tc205'],
        ['Sierra Nevada', 'Rutas hacia el Mulhacén y, en invierno, nieve.', 'mulhacen-l161135'],
        ['Los Cahorros', 'Un desfiladero con puentes colgantes en Monachil.', 'los-cahorros-l140336']
      ] },
      malaga: { all: 'malaga-provincia-l163518', list: [
        ['Caminito del Rey', 'Pasarelas sobre el desfiladero de los Gaitanes. Las entradas se agotan.', 'caminito-del-rey-l89646'],
        ['Ronda', 'El Tajo, el Puente Nuevo y la plaza de toros.', 'ronda-l838'],
        ['Nerja', 'Las cuevas, y los acantilados de Maro en kayak.', 'nerja-l90213'],
        ['Museo Picasso', 'En el centro de Málaga, cerca de la casa donde nació.', 'museo-picasso-malaga-l5011']
      ] },
      cadiz: { all: 'cadiz-l428', list: [
        ['Bolonia', 'La duna y las ruinas romanas de Baelo Claudia, junto al agua.', 'playa-de-bolonia-l234680'],
        ['Delfines en el Estrecho', 'Salidas en barco para ver delfines y, con suerte, ballenas.', 'cadiz-l428/avistar-delfines-y-ballenas-tc49'],
        ['Jerez', 'Bodegas de vino de Jerez y caballos andaluces.', 'jerez-de-la-frontera-l413'],
        ['Sierra de Grazalema', 'Pueblos blancos y rutas por la sierra.', 'parque-natural-sierra-de-grazalema-l161146']
      ] },
      almeria: { all: 'provincia-de-almeria-l187984', list: [
        ['Desierto de Tabernas', 'Poblados del oeste de película y rutas en 4x4.', 'desierto-de-tabernas-l147469'],
        ['Cabo de Gata', 'Calas y fondos volcánicos, en barco, en kayak o a pie.', 'el-cabo-de-gata-l124758'],
        ['Alcazaba de Almería', 'La fortaleza andalusí sobre la ciudad.', 'alcazaba-almeria-l147037'],
        ['Geoda de Pulpí', 'Una cueva tapizada de cristales de yeso gigantes.', 'geoda-pulpi-l167915']
      ] },
      huelva: { all: 'huelva-l2316', list: [
        ['Doñana', 'Rutas en 4x4 o a pie por la marisma, el pinar y las dunas.', 'parque-nacional-de-donana-l90738'],
        ['El Rocío', 'La aldea de calles de arena, al borde de la marisma.', 'el-rocio-l164357'],
        ['Gruta de las Maravillas', 'Lagos y formaciones bajo el pueblo de Aracena.', 'gruta-de-las-maravillas-l89748'],
        ['Muelle de las Carabelas', 'Réplicas de las naves de Colón, junto a La Rábida.', 'muelle-de-las-carabelas-l261174']
      ] },
      jaen: { all: 'jaen-espana-l2875', list: [
        ['Úbeda', 'Plazas, iglesias y palacios del Renacimiento.', 'ubeda-l2873'],
        ['Baeza', 'La vecina de Úbeda, a 9 km, con el mismo sello de piedra dorada.', 'baeza-l2874'],
        ['Sierra de Cazorla', 'Ríos, cascadas y el nacimiento del Guadalquivir.', 'parque-natural-de-las-sierras-de-cazorla-l161137'],
        ['Catedral de Jaén', 'Renacentista, de Andrés de Vandelvira.', 'catedral-de-jaen-l191783']
      ] }
    },
    islands: {
      sevilla: {
        name: 'Sevilla', airports: [{ name: 'Sevilla', code: 'SVQ' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 2 h 30 min en alta velocidad', station: 'Sevilla Santa Justa', via: [renfe, iryo, ouigo] },
          { origin: 'Desde Barcelona', time: 'unas 6 h sin cambiar de tren', station: 'Sevilla Santa Justa', via: [renfe] },
          bus('la estación de Plaza de Armas')
        ],
        booking: { region: 774 }, airbnb: 'Provincia-de-Sevilla--Spain',
        car: { discovercars: 'spain/seville', localrent: 'seville' }
      },
      cordoba: {
        name: 'Córdoba', noAirport: true, flightVia: 'Sevilla',
        intro: 'Córdoba no tiene vuelos regulares: lo cómodo es el tren, a 1 h 45 min de Madrid y a 45 min de Sevilla. También puedes volar a Sevilla y seguir en AVE.',
        airports: [{ name: 'Sevilla, y luego AVE a Córdoba', code: 'SVQ' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 1 h 45 min en alta velocidad', station: 'Córdoba Central', via: [renfe, iryo, ouigo] },
          { origin: 'Desde Sevilla', time: 'unos 45 min', station: 'Córdoba Central', via: [renfe] },
          bus('la estación de autobuses, junto a la de tren')
        ],
        booking: { region: 750 }, airbnb: 'Provincia-de-Córdoba--Spain',
        car: { discovercars: 'spain/cordoba', localrent: 'cordoba' }
      },
      granada: {
        name: 'Granada', airports: [{ name: 'Federico García Lorca Granada-Jaén', code: 'GRX' }, { name: 'Málaga, a 1 h 30 min en coche', code: 'AGP' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 3 h 20 min en alta velocidad', station: 'Granada', via: [renfe] },
          { origin: 'Desde Barcelona', time: 'unas 6 h 30 min', station: 'Granada', via: [renfe] },
          bus('la estación de autobuses de Granada')
        ],
        // Granada no sale como región en Booking: se busca la provincia por nombre
        booking: { search: 'Provincia de Granada, España' }, airbnb: 'Provincia-de-Granada--Spain',
        car: { discovercars: 'spain/granada', localrent: 'granada' }
      },
      malaga: {
        name: 'Málaga', airports: [{ name: 'Málaga-Costa del Sol', code: 'AGP' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 2 h 45 min en alta velocidad', station: 'Málaga María Zambrano', via: [renfe, iryo, ouigo] },
          { origin: 'Desde Barcelona', time: 'unas 6 h sin cambiar de tren', station: 'Málaga María Zambrano', via: [renfe] },
          bus('la estación de autobuses de Málaga')
        ],
        booking: { region: 766 }, airbnb: 'Provincia-de-Málaga--Spain',
        car: { discovercars: 'spain/malaga', localrent: 'malaga' }
      },
      cadiz: {
        name: 'Cádiz', airports: [{ name: 'Jerez', code: 'XRY' }, { name: 'Sevilla, a 1 h 30 min en coche', code: 'SVQ' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 4 h', station: 'Cádiz o Jerez', via: [renfe] },
          { origin: 'Desde Sevilla', time: 'algo menos de 2 h', station: 'Cádiz, con parada en Jerez', via: [renfe] },
          bus('Cádiz, Tarifa y los pueblos de la sierra')
        ],
        booking: { region: 747 }, airbnb: 'Provincia-de-Cádiz--Spain',
        car: { discovercars: 'spain/cadiz', localrent: 'cadiz' }
      },
      almeria: {
        name: 'Almería', airports: [{ name: 'Almería', code: 'LEI' }],
        train: [
          { origin: 'Desde Madrid', time: 'más de 6 h, sin alta velocidad', station: 'Almería', via: [renfe] },
          bus('la estación intermodal de Almería')
        ],
        booking: { region: 1363 }, airbnb: 'Provincia-de-Almería--Spain',
        car: { discovercars: 'spain/almeria', localrent: 'almeria' }
      },
      huelva: {
        name: 'Huelva', noAirport: true, flightVia: 'Sevilla',
        intro: 'Huelva no tiene aeropuerto: se vuela a Sevilla, a una hora en coche, o a Faro, en Portugal, también a una hora.',
        airports: [{ name: 'Sevilla, a 1 h en coche', code: 'SVQ' }, { name: 'Faro (Portugal), a 1 h en coche', code: 'FAO' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 3 h 45 min', station: 'Huelva', via: [renfe] },
          { origin: 'Desde Sevilla', time: 'algo más de 1 h 30 min', station: 'Huelva', via: [renfe] },
          bus('Huelva, la costa y la sierra de Aracena')
        ],
        booking: { region: 758 }, airbnb: 'Provincia-de-Huelva--Spain',
        car: { discovercars: 'spain/huelva' }
      },
      jaen: {
        name: 'Jaén', flightVia: 'Granada',
        intro: 'Jaén comparte aeropuerto con Granada, a una hora de la capital. En tren se llega a Jaén o a Linares-Baeza, la estación de Úbeda y Baeza.',
        airports: [{ name: 'Federico García Lorca Granada-Jaén', code: 'GRX' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 4 h', station: 'Jaén', via: [renfe] },
          { origin: 'Desde Madrid, para Úbeda y Baeza', time: 'unas 3 h', station: 'Linares-Baeza', via: [renfe] },
          bus('Jaén, Úbeda, Baeza y Cazorla')
        ],
        booking: { region: 759 }, airbnb: 'Provincia-de-Jaén--Spain',
        car: { discovercars: 'spain/jaen' }
      }
    }
  };
})();
