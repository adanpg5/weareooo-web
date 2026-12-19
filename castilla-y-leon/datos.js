// Datos de Castilla y León: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'En autobús desde muchas ciudades', station, via: [alsa] });

  (window.DESTINOS ??= {})['castilla-y-leon'] = {
    name: 'Castilla y León',
    zone: 'provincia',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      leon: { all: 'leon-espana-l144127', list: [
        ['Catedral de León', 'Visita a la catedral y sus vidrieras.', 'catedral-de-leon-l144138'],
        ['San Isidoro', 'El panteón de los reyes, con pinturas románicas.', 'basilica-de-san-isidoro-l144128'],
        ['Casa Botines', 'El edificio de Gaudí en León.', 'casa-botines-l144136'],
        ['Las Médulas', 'Rutas entre las montañas rojas.', 'las-medulas-l144130']
      ] },
      burgos: { all: 'burgos-l131338', list: [
        ['Catedral de Burgos', 'Visita al interior con audioguía.', 'catedral-de-burgos-l87427'],
        ['Covarrubias', 'Villa medieval junto al río Arlanza.', 'covarrubias-l188313']
      ] },
      salamanca: { all: 'salamanca-l1637', list: [
        ['Universidad de Salamanca', 'Las Escuelas Mayores y la biblioteca antigua.', 'universidad-de-salamanca-l87284'],
        ['Plaza Mayor', 'Visitas guiadas por el centro, también de noche.', 'plaza-mayor-salamanca-l121145'],
        ['Casa de las Conchas', 'Una fachada cubierta de conchas de piedra.', 'casa-de-las-conchas-l121115'],
        ['Ciudad Rodrigo', 'Villa amurallada cerca de Portugal.', 'ciudad-rodrigo-l188315']
      ] },
      segovia: { all: 'segovia-espana-l1694', list: [
        ['Acueducto', 'Visitas guiadas por la ciudad vieja.', 'acueducto-de-segovia-l115717'],
        ['Alcázar de Segovia', 'Entrada al castillo y subida a la torre.', 'alcazar-de-segovia-l87287'],
        ['La Granja', 'El palacio y las fuentes de los jardines.', 'real-sitio-de-san-ildefonso-l188314'],
        ['Pedraza', 'Villa amurallada; en julio, conciertos a la luz de las velas.', 'pedraza-l254768']
      ] },
      avila: { all: 'avila-de-los-caballeros-l1628', list: [
        ['Muralla de Ávila', 'Paseo por la parte alta de la muralla.', 'murallas-de-avila-l36163'],
        ['Catedral de Ávila', 'Su ábside es una torre más de la muralla.', 'catedral-de-avila-l136393'],
        ['Real Monasterio de Santo Tomás', 'El monasterio de los Reyes Católicos.', 'real-monasterio-de-santo-tomas-l231680'],
        ['Ávila de Santa Teresa', 'Rutas por los lugares de la santa.', 'plaza-de-santa-teresa-de-jesus-l167134']
      ] },
      valladolid: { all: 'valladolid-espana-l95756', list: [
        ['Castillo de Peñafiel', 'El castillo y el Museo Provincial del Vino.', 'castillo-de-penafiel-l144201'],
        ['Rueda', 'Bodegas del vino blanco de Rueda.', 'rueda-valladolid-l256847'],
        ['Medina del Campo', 'El castillo de la Mota.', 'medina-del-campo-l193984']
      ] },
      zamora: { all: 'zamora-espana-l94221', list: [
        ['Catedral de Zamora', 'La cúpula de escamas y los tapices flamencos.', 'catedral-de-zamora-l144145'],
        ['Toro', 'Colegiata románica y bodegas del vino de Toro.', 'toro-espana-l188295']
      ] },
      palencia: { all: 'palencia-l101289', list: [
        ['Palencia', 'La catedral y el Cristo del Otero.', 'palencia-l101289']
      ] },
      soria: { all: 'provincia-de-soria-l2460', list: [
        ['Soria', 'San Juan de Duero, San Saturio y el paseo junto al río.', 'soria-l103086'],
        ['El Burgo de Osma', 'Catedral y villa episcopal junto al Ucero.', 'burgo-de-osma-l245357']
      ] }
    },
    islands: {
      leon: {
        name: 'León',
        airports: [{ name: 'León', code: 'LEN' }, { name: 'Madrid, y luego tren de 2 h', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 2 h en alta velocidad', station: 'León', via: [renfe] },
          bus('la estación de autobuses de León')
        ],
        booking: { region: 762 }, airbnb: 'Provincia-de-León--Spain',
        car: { discovercars: 'spain/leon' }
      },
      burgos: {
        name: 'Burgos', noAirport: true, flightVia: 'Bilbao',
        intro: 'Burgos no tiene vuelos regulares: Bilbao está a 1 h 45 min en coche, y desde Madrid el tren rápido tarda algo más de 1 h 30 min.',
        airports: [{ name: 'Bilbao, a 1 h 45 min en coche', code: 'BIO' }, { name: 'Madrid, y luego tren', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'algo más de 1 h 30 min en alta velocidad', station: 'Burgos Rosa Manzano', via: [renfe] },
          bus('la estación de autobuses de Burgos')
        ],
        booking: { region: 746 }, airbnb: 'Provincia-de-Burgos--Spain',
        car: { discovercars: 'spain/burgos' }
      },
      salamanca: {
        name: 'Salamanca', noAirport: true, flightVia: 'Madrid',
        intro: 'Salamanca no tiene vuelos regulares: se vuela a Madrid y se sigue en tren, algo más de 1 h 30 min.',
        airports: [{ name: 'Madrid, y luego tren', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'algo más de 1 h 30 min', station: 'Salamanca', via: [renfe] },
          bus('la estación de autobuses de Salamanca')
        ],
        booking: { region: 773 }, airbnb: 'Provincia-de-Salamanca--Spain',
        car: { discovercars: 'spain/salamanca' }
      },
      segovia: {
        name: 'Segovia', noAirport: true, flightVia: 'Madrid',
        intro: 'Segovia no tiene aeropuerto: se vuela a Madrid y se sigue en tren rápido, unos 30 min, o en autobús.',
        airports: [{ name: 'Madrid, y luego tren de 30 min', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'unos 30 min en alta velocidad', station: 'Segovia-Guiomar', via: [renfe] },
          bus('la estación de autobuses de Segovia, desde Madrid Moncloa')
        ],
        booking: { region: 1600 }, airbnb: 'Provincia-de-Segovia--Spain',
        car: { discovercars: 'spain/segovia', localrent: 'segovia' }
      },
      avila: {
        name: 'Ávila', noAirport: true, flightVia: 'Madrid',
        intro: 'Ávila no tiene aeropuerto: se vuela a Madrid y se sigue en tren o en coche, algo más de 1 h.',
        airports: [{ name: 'Madrid, y luego tren', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'algo más de 1 h 15 min', station: 'Ávila', via: [renfe] },
          bus('la estación de autobuses de Ávila')
        ],
        booking: { region: 744 }, airbnb: 'Provincia-de-Ávila--Spain',
        car: { discovercars: 'spain/avila', localrent: 'avila' }
      },
      valladolid: {
        name: 'Valladolid',
        airports: [{ name: 'Valladolid', code: 'VLL' }, { name: 'Madrid, y luego tren de 1 h', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'aproximadamente 1 h en alta velocidad', station: 'Valladolid Campo Grande', via: [renfe] },
          bus('la estación de autobuses de Valladolid')
        ],
        booking: { region: 780 }, airbnb: 'Provincia-de-Valladolid--Spain',
        car: { discovercars: 'spain/valladolid' }
      },
      zamora: {
        name: 'Zamora', noAirport: true, flightVia: 'Madrid',
        intro: 'Zamora no tiene aeropuerto, pero el tren rápido llega desde Madrid en algo más de 1 h.',
        airports: [{ name: 'Madrid, y luego tren', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'algo más de 1 h en alta velocidad', station: 'Zamora', via: [renfe] },
          bus('la estación de autobuses de Zamora')
        ],
        booking: { region: 782 }, airbnb: 'Provincia-de-Zamora--Spain',
        car: { discovercars: 'spain/zamora' }
      },
      palencia: {
        name: 'Palencia', noAirport: true, flightVia: 'Valladolid',
        intro: 'Palencia no tiene aeropuerto: Valladolid está a 40 min, y desde Madrid el tren rápido tarda 1 h 20 min.',
        airports: [{ name: 'Valladolid, a 40 min en coche', code: 'VLL' }, { name: 'Madrid, y luego tren', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 1 h 20 min en alta velocidad', station: 'Palencia', via: [renfe] },
          bus('la estación de autobuses de Palencia')
        ],
        booking: { region: 771 }, airbnb: 'Provincia-de-Palencia--Spain',
        car: { discovercars: 'spain/palencia' }
      },
      soria: {
        name: 'Soria', noAirport: true, flightVia: 'Madrid',
        intro: 'Soria no tiene aeropuerto ni tren rápido: se llega en coche o en autobús, a unas 2 h 30 min de Madrid o de Zaragoza.',
        airports: [{ name: 'Madrid, a 2 h 30 min en coche', code: 'MAD' }, { name: 'Zaragoza, a 2 h en coche', code: 'ZAZ' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 3 h, sin alta velocidad', station: 'Soria', via: [renfe] },
          bus('Soria, desde Madrid y Zaragoza')
        ],
        booking: { region: 775 }, airbnb: 'Provincia-de-Soria--Spain',
        car: { discovercars: 'spain/soria' }
      }
    }
  };
})();
