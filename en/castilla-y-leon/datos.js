// Datos de Castilla y León: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'By coach from many cities', station, via: [alsa] });

  (window.DESTINOS ??= {})['castilla-y-leon'] = {
    name: 'Castile and León',
    zone: 'province',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      leon: { all: 'leon-espana-l144127', list: [
        ['León Cathedral', 'Visit the cathedral and its stained glass.', 'catedral-de-leon-l144138'],
        ['San Isidoro', 'The royal pantheon, with Romanesque paintings.', 'basilica-de-san-isidoro-l144128'],
        ['Casa Botines', 'Gaudí\'s building in León.', 'casa-botines-l144136'],
        ['Las Médulas', 'Trails among the red mountains.', 'las-medulas-l144130']
      ] },
      burgos: { all: 'burgos-l131338', list: [
        ['Burgos Cathedral', 'Visit the interior with an audio guide.', 'catedral-de-burgos-l87427'],
        ['Covarrubias', 'Medieval town by the Arlanza river.', 'covarrubias-l188313']
      ] },
      salamanca: { all: 'salamanca-l1637', list: [
        ['University of Salamanca', 'The Escuelas Mayores and the old library.', 'universidad-de-salamanca-l87284'],
        ['Plaza Mayor', 'Guided tours of the centre, at night too.', 'plaza-mayor-salamanca-l121145'],
        ['House of Shells', 'A façade covered in stone scallop shells.', 'casa-de-las-conchas-l121115'],
        ['Ciudad Rodrigo', 'Walled town near Portugal.', 'ciudad-rodrigo-l188315']
      ] },
      segovia: { all: 'segovia-espana-l1694', list: [
        ['Aqueduct', 'Guided tours of the old town.', 'acueducto-de-segovia-l115717'],
        ['Alcázar of Segovia', 'Entry to the castle and up the tower.', 'alcazar-de-segovia-l87287'],
        ['La Granja', 'The palace and the garden fountains.', 'real-sitio-de-san-ildefonso-l188314'],
        ['Pedraza', 'Walled village; in July, candlelit concerts.', 'pedraza-l254768']
      ] },
      avila: { all: 'avila-de-los-caballeros-l1628', list: [
        ['Walls of Ávila', 'A walk along the top of the walls.', 'murallas-de-avila-l36163'],
        ['Ávila Cathedral', 'Its apse is one more tower in the walls.', 'catedral-de-avila-l136393'],
        ['Real Monasterio de Santo Tomás', 'The monastery of the Catholic Monarchs.', 'real-monasterio-de-santo-tomas-l231680'],
        ['Saint Teresa\'s Ávila', 'Routes through the places linked to the saint.', 'plaza-de-santa-teresa-de-jesus-l167134']
      ] },
      valladolid: { all: 'valladolid-espana-l95756', list: [
        ['Peñafiel Castle', 'The castle and the Provincial Wine Museum.', 'castillo-de-penafiel-l144201'],
        ['Rueda', 'Rueda white wine cellars.', 'rueda-valladolid-l256847'],
        ['Medina del Campo', 'The castle of La Mota.', 'medina-del-campo-l193984']
      ] },
      zamora: { all: 'zamora-espana-l94221', list: [
        ['Zamora Cathedral', 'The scale-covered dome and the Flemish tapestries.', 'catedral-de-zamora-l144145'],
        ['Toro', 'Romanesque collegiate church and Toro wine cellars.', 'toro-espana-l188295']
      ] },
      palencia: { all: 'palencia-l101289', list: [
        ['Palencia', 'The cathedral and the Cristo del Otero.', 'palencia-l101289']
      ] },
      soria: { all: 'provincia-de-soria-l2460', list: [
        ['Soria', 'San Juan de Duero, San Saturio and the riverside walk.', 'soria-l103086'],
        ['El Burgo de Osma', 'Cathedral and bishop\'s town by the Ucero.', 'burgo-de-osma-l245357']
      ] }
    },
    islands: {
      leon: {
        name: 'León',
        airports: [{ name: 'León', code: 'LEN' }, { name: 'Madrid, then a 2-hour train', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'about 2 hours by high-speed train', station: 'León', via: [renfe] },
          bus('León bus station')
        ],
        booking: { region: 762 }, airbnb: 'Provincia-de-León--Spain',
        car: { discovercars: 'spain/leon' }
      },
      burgos: {
        name: 'Burgos', noAirport: true, flightVia: 'Bilbao',
        intro: 'Burgos has no scheduled flights: Bilbao is 1 hr 45 min away by car, and the fast train from Madrid takes just over 1 hr 30 min.',
        airports: [{ name: 'Bilbao, 1 hr 45 min by car', code: 'BIO' }, { name: 'Madrid, then the train', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'just over 1 hr 30 min by high-speed train', station: 'Burgos Rosa Manzano', via: [renfe] },
          bus('Burgos bus station')
        ],
        booking: { region: 746 }, airbnb: 'Provincia-de-Burgos--Spain',
        car: { discovercars: 'spain/burgos' }
      },
      salamanca: {
        name: 'Salamanca', noAirport: true, flightVia: 'Madrid',
        intro: 'Salamanca has no scheduled flights: fly to Madrid and continue by train, just over 1 hr 30 min.',
        airports: [{ name: 'Madrid, then the train', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'just over 1 hr 30 min', station: 'Salamanca', via: [renfe] },
          bus('Salamanca bus station')
        ],
        booking: { region: 773 }, airbnb: 'Provincia-de-Salamanca--Spain',
        car: { discovercars: 'spain/salamanca' }
      },
      segovia: {
        name: 'Segovia', noAirport: true, flightVia: 'Madrid',
        intro: 'Segovia has no airport: fly to Madrid and continue by fast train, about 30 min, or by bus.',
        airports: [{ name: 'Madrid, then a 30 min train', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'about 30 min by high-speed train', station: 'Segovia-Guiomar', via: [renfe] },
          bus('Segovia bus station, from Madrid Moncloa')
        ],
        booking: { region: 1600 }, airbnb: 'Provincia-de-Segovia--Spain',
        car: { discovercars: 'spain/segovia', localrent: 'segovia' }
      },
      avila: {
        name: 'Ávila', noAirport: true, flightVia: 'Madrid',
        intro: 'Ávila has no airport: fly to Madrid and continue by train or car, just over 1 hour.',
        airports: [{ name: 'Madrid, then the train', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'just over 1 hr 15 min', station: 'Ávila', via: [renfe] },
          bus('Ávila bus station')
        ],
        booking: { region: 744 }, airbnb: 'Provincia-de-Ávila--Spain',
        car: { discovercars: 'spain/avila', localrent: 'avila' }
      },
      valladolid: {
        name: 'Valladolid',
        airports: [{ name: 'Valladolid', code: 'VLL' }, { name: 'Madrid, then a 1-hour train', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'about 1 hour by high-speed train', station: 'Valladolid Campo Grande', via: [renfe] },
          bus('Valladolid bus station')
        ],
        booking: { region: 780 }, airbnb: 'Provincia-de-Valladolid--Spain',
        car: { discovercars: 'spain/valladolid' }
      },
      zamora: {
        name: 'Zamora', noAirport: true, flightVia: 'Madrid',
        intro: 'Zamora has no airport, but the fast train from Madrid takes just over 1 hour.',
        airports: [{ name: 'Madrid, then the train', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'just over 1 hour by high-speed train', station: 'Zamora', via: [renfe] },
          bus('Zamora bus station')
        ],
        booking: { region: 782 }, airbnb: 'Provincia-de-Zamora--Spain',
        car: { discovercars: 'spain/zamora' }
      },
      palencia: {
        name: 'Palencia', noAirport: true, flightVia: 'Valladolid',
        intro: 'Palencia has no airport: Valladolid is 40 min away, and the fast train from Madrid takes 1 hr 20 min.',
        airports: [{ name: 'Valladolid, 40 min by car', code: 'VLL' }, { name: 'Madrid, then the train', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'about 1 hr 20 min by high-speed train', station: 'Palencia', via: [renfe] },
          bus('Palencia bus station')
        ],
        booking: { region: 771 }, airbnb: 'Provincia-de-Palencia--Spain',
        car: { discovercars: 'spain/palencia' }
      },
      soria: {
        name: 'Soria', noAirport: true, flightVia: 'Madrid',
        intro: 'Soria has neither an airport nor a fast train: you get there by car or bus, about 2 hr 30 min from Madrid or Zaragoza.',
        airports: [{ name: 'Madrid, 2 hr 30 min by car', code: 'MAD' }, { name: 'Zaragoza, 2 hours by car', code: 'ZAZ' }],
        train: [
          { origin: 'From Madrid', time: 'about 3 hours, no high-speed line', station: 'Soria', via: [renfe] },
          bus('Soria, from Madrid and Zaragoza')
        ],
        booking: { region: 775 }, airbnb: 'Provincia-de-Soria--Spain',
        car: { discovercars: 'spain/soria' }
      }
    }
  };
})();
