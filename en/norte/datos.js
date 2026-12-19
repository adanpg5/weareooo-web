// Datos de el norte de España: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'By coach from many cities', station, via: [alsa] });

  (window.DESTINOS ??= {}).norte = {
    name: 'The north',
    zone: 'province',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      asturias: { all: 'principado-de-asturias-l2196', list: [
        ['Covadonga Lakes', 'Enol and Ercina, and the Covadonga sanctuary.', 'lagos-de-covadonga-l161131'],
        ['Sella descent', 'By canoe down the river, from Arriondas.', 'rio-sella-l164714'],
        ['Oviedo Cathedral', 'And the capital\'s old town.', 'catedral-de-oviedo-l144001'],
        ['Cudillero', 'Colourful houses in an amphitheatre above the harbour.', 'cudillero-l100716']
      ] },
      cantabria: { all: 'cantabria-l2195', list: [
        ['Altamira Museum', 'The cave replica and its paintings.', 'museo-nacional-y-centro-de-investigaciones-de-altamira-l143778'],
        ['Fuente Dé cable car', 'Up to 1,800 m and trails at the top.', 'teleferico-fuente-de-l167948'],
        ['Gaudí\'s El Capricho', 'The summer house Gaudí designed in Comillas.', 'el-capricho-de-gaudi-l139556'],
        ['Cabárceno', 'Animals in semi-freedom in an old mine.', 'parque-de-la-naturaleza-de-cabarceno-l87391']
      ] },
      bizkaia: { all: 'bilbao-l93', list: [
        ['Guggenheim', 'Museum tickets and guided tours.', 'museo-guggenheim-bilbao-l4720'],
        ['San Juan de Gaztelugatxe', 'The hermitage over the sea, on a trip from Bilbao.', 'san-juan-de-gaztelugatxe-l7937'],
        ['Bizkaia Bridge', 'The oldest transporter bridge in the world, from 1893.', 'puente-de-vizcaya-l147791'],
        ['Urdaibai', 'The Mundaka estuary, marshes and beaches.', 'reserva-de-la-biosfera-de-urdaibai-l87237']
      ] },
      gipuzkoa: { all: 'san-sebastian-l94', list: [
        ['La Concha', 'Walks, kayaking and paddle boarding in the bay.', 'playa-de-la-concha-l36983'],
        ['Monte Igueldo', 'The 1912 funicular and the view over the bay.', 'monte-igueldo-l237666'],
        ['Hondarribia', 'Walls and fishermen\'s houses by the Bidasoa.', 'fuenterrabia-l85023'],
        ['Gipuzkoa coast', 'Getaria, Zarautz and the flysch coast.', 'guipuzcoa-l188353']
      ] },
      araba: { all: 'alava-l144322', list: [
        ['Vitoria-Gasteiz', 'The medieval quarter and Santa María cathedral.', 'vitoria-l96'],
        ['Rioja Alavesa', 'Wineries, some by famous architects.', 'rioja-alavesa-l149498'],
        ['Laguardia', 'Walled town with wine cellars under the streets.', 'laguardia-l96838'],
        ['Salt Valley of Añana', 'The salt pans, with a guided tour.', 'valle-salado-de-anana-l147623']
      ] },
      navarra: { all: 'navarra-l2306', list: [
        ['Pamplona', 'The bull-run route and the old town.', 'pamplona-espana-l2307'],
        ['Bardenas Reales', 'By 4x4, bike or car along the tracks.', 'bardenas-reales-l96715'],
        ['Royal Palace of Olite', 'The palace of the kings of Navarre.', 'palacio-real-de-oliteerriberri-l143987'],
        ['Estella', 'Romanesque on the Camino de Santiago.', 'estella-l143985']
      ] },
      rioja: { all: 'la-rioja-l2629', list: [
        ['Logroño', 'The old town and the Camino de Santiago.', 'logrono-l2630'],
        ['Calle Laurel', 'Guided pintxo crawl.', 'calle-laurel-l173467'],
        ['Haro', 'The Station quarter, with century-old wineries.', 'haro-l103188']
      ] }
    },
    islands: {
      asturias: {
        name: 'Asturias',
        airports: [{ name: 'Asturias', code: 'OVD' }],
        train: [
          { origin: 'From Madrid', time: 'about 3 hr 15 min by high-speed train', station: 'Oviedo or Gijón', via: [renfe] },
          bus('Oviedo, Gijón and the coastal towns')
        ],
        booking: { region: 727 }, airbnb: 'Asturias--Spain',
        car: { discovercars: 'spain/asturias', localrent: 'asturias' }
      },
      cantabria: {
        name: 'Cantabria',
        airports: [{ name: 'Santander', code: 'SDR' }, { name: 'Bilbao, 1 hr 15 min by car', code: 'BIO' }],
        train: [
          { origin: 'From Madrid', time: 'about 4 hours', station: 'Santander', via: [renfe] },
          bus('Santander bus station')
        ],
        booking: { region: 731 }, airbnb: 'Cantabria--Spain',
        car: { discovercars: 'spain/santander', localrent: 'santander' }
      },
      bizkaia: {
        name: 'Bizkaia',
        airports: [{ name: 'Bilbao', code: 'BIO' }],
        train: [
          { origin: 'From Madrid', time: 'about 4 hr 45 min', station: 'Bilbao Abando', via: [renfe] },
          bus('Bilbao intermodal station')
        ],
        booking: { region: 781 }, airbnb: 'Bizkaia--Spain',
        car: { discovercars: 'spain/bilbao', localrent: 'bilbao' }
      },
      gipuzkoa: {
        name: 'Gipuzkoa',
        airports: [{ name: 'San Sebastián', code: 'EAS' }, { name: 'Bilbao, 1 hr 15 min by car', code: 'BIO' }],
        train: [
          { origin: 'From Madrid', time: 'about 5 hours', station: 'Donostia/San Sebastián', via: [renfe] },
          bus('Donostia bus station')
        ],
        booking: { region: 757 }, airbnb: 'Gipuzkoa--Spain',
        car: { discovercars: 'spain/san-sebastian' }
      },
      araba: {
        name: 'Álava',
        airports: [{ name: 'Vitoria', code: 'VIT' }, { name: 'Bilbao, 50 min by car', code: 'BIO' }],
        train: [
          { origin: 'From Madrid', time: 'about 4 hours', station: 'Vitoria-Gasteiz', via: [renfe] },
          bus('Vitoria bus station')
        ],
        booking: { region: 741 }, airbnb: 'Álava--Spain',
        car: { discovercars: 'spain/vitoria' }
      },
      navarra: {
        name: 'Navarre',
        airports: [{ name: 'Pamplona', code: 'PNA' }, { name: 'Bilbao, 1 hr 45 min by car', code: 'BIO' }],
        train: [
          { origin: 'From Madrid', time: 'about 3 hours', station: 'Pamplona', via: [renfe] },
          { origin: 'From Barcelona', time: 'about 3 hr 45 min', station: 'Pamplona', via: [renfe] },
          bus('Pamplona bus station')
        ],
        booking: { region: 769 }, airbnb: 'Navarra--Spain',
        car: { discovercars: 'spain/pamplona', localrent: 'pamplona' }
      },
      rioja: {
        name: 'La Rioja',
        airports: [{ name: 'Logroño', code: 'RJL' }, { name: 'Bilbao, 1 hr 30 min by car', code: 'BIO' }],
        train: [
          { origin: 'From Madrid', time: 'about 3 hr 15 min', station: 'Logroño', via: [renfe] },
          bus('Logroño bus station')
        ],
        booking: { region: 761 }, airbnb: 'La-Rioja--Spain',
        car: { discovercars: 'spain/logrono' }
      }
    }
  };
})();
