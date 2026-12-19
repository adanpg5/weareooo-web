// Datos de Extremadura: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'By coach from many cities', station, via: [alsa] });

  (window.DESTINOS ??= {}).extremadura = {
    name: 'Extremadura',
    zone: 'province',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      caceres: { all: 'caceres-l1691', list: [
        ['Trujillo', 'Castle and Plaza Mayor in Pizarro\'s hometown.', 'trujillo-caceres-l1690'],
        ['Monfragüe', 'Viewpoints over the Tagus for watching vultures.', 'parque-nacional-de-monfrague-l161134'],
        ['Jerte Valley', 'Cherry trees in blossom in spring.', 'valle-del-jerte-l208983'],
        ['Plasencia\'s cathedrals', 'Two cathedrals joined together, one Romanesque and one Gothic.', 'catedral-nueva-de-plasencia-l215526']
      ] },
      badajoz: { all: 'badajoz-l98463', list: [
        ['Roman theatre of Mérida', 'Daytime visit or festival performances.', 'teatro-romano-de-merida-l88369'],
        ['Mérida', 'Routes through Roman Emerita Augusta.', 'merida-espana-l146194'],
        ['Alcazaba of Mérida', 'Arab fortress beside the Roman bridge.', 'alcazaba-de-merida-l189484'],
        ['Jerez de los Caballeros', 'Baroque towers among holm oaks.', 'jerez-de-los-caballeros-l278370']
      ] }
    },
    islands: {
      caceres: {
        name: 'Cáceres', noAirport: true, flightVia: 'Badajoz',
        intro: 'Cáceres has no airport: fly to Badajoz, 1 hour away by car, or to Madrid, and continue by train or car.',
        airports: [{ name: 'Badajoz, 1 hour by car', code: 'BJZ' }, { name: 'Madrid, 3 hours by car', code: 'MAD' }],
        train: [
          { origin: 'From Madrid', time: 'about 3 hr 45 min', station: 'Cáceres', via: [renfe] },
          bus('Cáceres bus station')
        ],
        booking: { region: 1521 }, airbnb: 'Provincia-de-Cáceres--Spain',
        car: { discovercars: 'spain/caceres' }
      },
      badajoz: {
        name: 'Badajoz',
        airports: [{ name: 'Badajoz', code: 'BJZ' }, { name: 'Seville, 2 hr 15 min by car', code: 'SVQ' }],
        train: [
          { origin: 'From Madrid', time: 'about 4 hr 30 min', station: 'Mérida or Badajoz', via: [renfe] },
          bus('Badajoz and Mérida')
        ],
        booking: { region: 1518 }, airbnb: 'Provincia-de-Badajoz--Spain',
        car: { discovercars: 'spain/badajoz', localrent: 'badajoz' }
      }
    }
  };
})();
