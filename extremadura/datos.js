// Datos de Extremadura: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'En autobús desde muchas ciudades', station, via: [alsa] });

  (window.DESTINOS ??= {}).extremadura = {
    name: 'Extremadura',
    zone: 'provincia',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      caceres: { all: 'caceres-l1691', list: [
        ['Trujillo', 'Castillo y plaza Mayor de la villa de Pizarro.', 'trujillo-caceres-l1690'],
        ['Monfragüe', 'Miradores sobre el Tajo para ver buitres.', 'parque-nacional-de-monfrague-l161134'],
        ['Valle del Jerte', 'Cerezos en flor en primavera.', 'valle-del-jerte-l208983'],
        ['Catedrales de Plasencia', 'Dos catedrales pegadas, una románica y otra gótica.', 'catedral-nueva-de-plasencia-l215526']
      ] },
      badajoz: { all: 'badajoz-l98463', list: [
        ['Teatro romano de Mérida', 'Visita de día o funciones del festival.', 'teatro-romano-de-merida-l88369'],
        ['Mérida', 'Rutas por la Emerita Augusta romana.', 'merida-espana-l146194'],
        ['Alcazaba de Mérida', 'Fortaleza árabe junto al puente romano.', 'alcazaba-de-merida-l189484'],
        ['Jerez de los Caballeros', 'Torres barrocas entre encinas.', 'jerez-de-los-caballeros-l278370']
      ] }
    },
    islands: {
      caceres: {
        name: 'Cáceres', noAirport: true, flightVia: 'Badajoz',
        intro: 'Cáceres no tiene aeropuerto: se vuela a Badajoz, a 1 h en coche, o a Madrid, y se sigue en tren o en coche.',
        airports: [{ name: 'Badajoz, a 1 h en coche', code: 'BJZ' }, { name: 'Madrid, a 3 h en coche', code: 'MAD' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 3 h 45 min', station: 'Cáceres', via: [renfe] },
          bus('la estación de autobuses de Cáceres')
        ],
        booking: { region: 1521 }, airbnb: 'Provincia-de-Cáceres--Spain',
        car: { discovercars: 'spain/caceres' }
      },
      badajoz: {
        name: 'Badajoz',
        airports: [{ name: 'Badajoz', code: 'BJZ' }, { name: 'Sevilla, a 2 h 15 min en coche', code: 'SVQ' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 4 h 30 min', station: 'Mérida o Badajoz', via: [renfe] },
          bus('Badajoz y Mérida')
        ],
        booking: { region: 1518 }, airbnb: 'Provincia-de-Badajoz--Spain',
        car: { discovercars: 'spain/badajoz', localrent: 'badajoz' }
      }
    }
  };
})();
