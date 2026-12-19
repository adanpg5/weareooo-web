// Datos de Galicia: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'By coach from many cities', station, via: [alsa] });

  (window.DESTINOS ??= {}).galicia = {
    name: 'Galicia',
    zone: 'province',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      coruna: { all: 'a-coruna-l1634', list: [
        ['Santiago Cathedral', 'The cathedral and old town, with rooftop tours.', 'santiago-de-compostela-l153'],
        ['Tower of Hercules', 'The Roman lighthouse, with a climb to the top.', 'torre-de-hercules-l144022'],
        ['Finisterre', 'The cape where many finish the Camino.', 'cabo-finisterre-l82120'],
        ['Costa da Morte', 'Lighthouses, wild beaches and fishing villages.', 'costa-da-morte-l122765']
      ] },
      lugo: { all: 'lugo-l1633', list: [
        ['Lugo\'s Roman walls', 'The walk along the top and the old town.', 'murallas-de-lugo-l144023'],
        ['As Catedrais beach', 'Rock arches at low tide.', 'playa-de-las-catedrales-l97111'],
        ['Ribeira Sacra', 'Monasteries and vineyards on the slopes of the Miño and Sil.', 'ribeira-sacra-l175159'],
        ['Ribadeo', 'Seafaring town on the estuary that separates Galicia from Asturias.', 'ribadeo-l169902']
      ] },
      ourense: { all: 'ourense-l97102', list: [
        ['Sil Canyon', 'By catamaran on the river, between terraced vineyards.', 'rio-sil-galicia-l174650'],
        ['Santo Estevo', 'Benedictine monastery above the canyon, now a parador.', 'monasterio-de-santo-estevo-de-ribas-de-sil-l170018'],
        ['Ribeira Sacra', 'Wineries and viewpoints in the Ribeira Sacra.', 'ribeira-sacra-l175159'],
        ['Allariz', 'Medieval town by the Arnoia river.', 'allariz-l188346']
      ] },
      pontevedra: { all: 'rias-baixas-l1635', list: [
        ['Cíes Islands', 'Boat and beach day in the national park. Authorisation needed.', 'islas-cies-l92186'],
        ['Combarro', 'Hórreos over the water and granite streets.', 'combarro-l144017'],
        ['Cambados', 'Albariño wineries in the wine capital.', 'cambados-l115297'],
        ['Vigo', 'The city, the estuary and the O Castro viewpoint.', 'vigo-l1636']
      ] }
    },
    islands: {
      coruna: {
        name: 'A Coruña',
        airports: [{ name: 'Santiago-Rosalía de Castro', code: 'SCQ' }, { name: 'A Coruña', code: 'LCG' }],
        train: [
          { origin: 'From Madrid', time: 'about 3 hours by high-speed train', station: 'Santiago or A Coruña', via: [renfe] },
          bus('Santiago and A Coruña')
        ],
        booking: { region: 1364 }, airbnb: 'Provincia-de-A-Coruña--Spain',
        car: { discovercars: 'spain/la-coruna', localrent: 'a-coruna' }
      },
      lugo: {
        name: 'Lugo', noAirport: true, flightVia: 'Santiago',
        intro: 'Lugo has no airport: fly to Santiago or A Coruña, just over 1 hour away by car. There\'s also a train from Madrid.',
        airports: [{ name: 'Santiago, 1 hr 15 min by car', code: 'SCQ' }, { name: 'A Coruña, 1 hour by car', code: 'LCG' }],
        train: [
          { origin: 'From Madrid', time: 'about 5 hours', station: 'Lugo', via: [renfe] },
          bus('Lugo and the A Mariña coast')
        ],
        booking: { region: 764 }, airbnb: 'Provincia-de-Lugo--Spain',
        car: { discovercars: 'spain/lugo' }
      },
      ourense: {
        name: 'Ourense', noAirport: true, flightVia: 'Vigo',
        intro: 'Ourense has no airport, but the fast train from Madrid takes just over 2 hours. If you\'re flying, Vigo and Santiago are 1 hour away.',
        airports: [{ name: 'Vigo, 1 hour by car', code: 'VGO' }, { name: 'Santiago, 40 min by train', code: 'SCQ' }],
        train: [
          { origin: 'From Madrid', time: 'about 2 hr 15 min by high-speed train', station: 'Ourense', via: [renfe] },
          { origin: 'From Santiago', time: 'about 40 min', station: 'Ourense', via: [renfe] },
          bus('Ourense bus station')
        ],
        booking: { region: 770 }, airbnb: 'Provincia-de-Ourense--Spain',
        car: { discovercars: 'spain/ourense' }
      },
      pontevedra: {
        name: 'Pontevedra',
        airports: [{ name: 'Vigo', code: 'VGO' }, { name: 'Santiago, 1 hour by car', code: 'SCQ' }],
        train: [
          { origin: 'From Madrid', time: 'about 4 hours', station: 'Vigo or Pontevedra', via: [renfe] },
          { origin: 'From Santiago', time: 'about 30 min', station: 'Pontevedra and Vigo', via: [renfe] },
          bus('Vigo, Pontevedra and the estuary villages')
        ],
        booking: { region: 772 }, airbnb: 'Provincia-de-Pontevedra--Spain',
        car: { discovercars: 'spain/vigo', localrent: 'vigo' }
      }
    }
  };
})();
