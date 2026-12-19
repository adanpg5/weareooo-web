// Datos de Galicia: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'En autobús desde muchas ciudades', station, via: [alsa] });

  (window.DESTINOS ??= {}).galicia = {
    name: 'Galicia',
    zone: 'provincia',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      coruna: { all: 'a-coruna-l1634', list: [
        ['Catedral de Santiago', 'La catedral y la ciudad vieja, con visitas a las cubiertas.', 'santiago-de-compostela-l153'],
        ['Torre de Hércules', 'El faro romano, con subida hasta arriba.', 'torre-de-hercules-l144022'],
        ['Finisterre', 'El cabo donde muchos terminan el Camino.', 'cabo-finisterre-l82120'],
        ['Costa da Morte', 'Faros, playas salvajes y pueblos de pescadores.', 'costa-da-morte-l122765']
      ] },
      lugo: { all: 'lugo-l1633', list: [
        ['Muralla de Lugo', 'El paseo por arriba y el casco antiguo.', 'murallas-de-lugo-l144023'],
        ['Playa de As Catedrais', 'Arcos de roca con la marea baja.', 'playa-de-las-catedrales-l97111'],
        ['Ribeira Sacra', 'Monasterios y viñas en las laderas del Miño y el Sil.', 'ribeira-sacra-l175159'],
        ['Ribadeo', 'Villa marinera en la ría que separa Galicia de Asturias.', 'ribadeo-l169902']
      ] },
      ourense: { all: 'ourense-l97102', list: [
        ['Cañón del Sil', 'En catamarán por el río, entre viñas en terrazas.', 'rio-sil-galicia-l174650'],
        ['Santo Estevo', 'Monasterio benedictino sobre el cañón, hoy parador.', 'monasterio-de-santo-estevo-de-ribas-de-sil-l170018'],
        ['Ribeira Sacra', 'Bodegas y miradores de la Ribeira Sacra.', 'ribeira-sacra-l175159'],
        ['Allariz', 'Villa medieval junto al río Arnoia.', 'allariz-l188346']
      ] },
      pontevedra: { all: 'rias-baixas-l1635', list: [
        ['Islas Cíes', 'Barco y día de playa en el parque nacional. Hace falta autorización.', 'islas-cies-l92186'],
        ['Combarro', 'Hórreos sobre el agua y calles de granito.', 'combarro-l144017'],
        ['Cambados', 'Bodegas de albariño en la capital del vino.', 'cambados-l115297'],
        ['Vigo', 'La ciudad, la ría y el mirador de O Castro.', 'vigo-l1636']
      ] }
    },
    islands: {
      coruna: {
        name: 'A Coruña',
        airports: [{ name: 'Santiago-Rosalía de Castro', code: 'SCQ' }, { name: 'A Coruña', code: 'LCG' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 3 h en alta velocidad', station: 'Santiago o A Coruña', via: [renfe] },
          bus('Santiago y A Coruña')
        ],
        booking: { region: 1364 }, airbnb: 'Provincia-de-A-Coruña--Spain',
        car: { discovercars: 'spain/la-coruna', localrent: 'a-coruna' }
      },
      lugo: {
        name: 'Lugo', noAirport: true, flightVia: 'Santiago',
        intro: 'Lugo no tiene aeropuerto: se vuela a Santiago o A Coruña, a algo más de 1 h en coche. También hay tren desde Madrid.',
        airports: [{ name: 'Santiago, a 1 h 15 min en coche', code: 'SCQ' }, { name: 'A Coruña, a 1 h en coche', code: 'LCG' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 5 h', station: 'Lugo', via: [renfe] },
          bus('Lugo y la costa de A Mariña')
        ],
        booking: { region: 764 }, airbnb: 'Provincia-de-Lugo--Spain',
        car: { discovercars: 'spain/lugo' }
      },
      ourense: {
        name: 'Ourense', noAirport: true, flightVia: 'Vigo',
        intro: 'Ourense no tiene aeropuerto, pero el tren rápido llega desde Madrid en algo más de 2 h. Si vienes en avión, Vigo y Santiago están a 1 h.',
        airports: [{ name: 'Vigo, a 1 h en coche', code: 'VGO' }, { name: 'Santiago, a 40 min en tren', code: 'SCQ' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 2 h 15 min en alta velocidad', station: 'Ourense', via: [renfe] },
          { origin: 'Desde Santiago', time: 'unos 40 min', station: 'Ourense', via: [renfe] },
          bus('la estación de autobuses de Ourense')
        ],
        booking: { region: 770 }, airbnb: 'Provincia-de-Ourense--Spain',
        car: { discovercars: 'spain/ourense' }
      },
      pontevedra: {
        name: 'Pontevedra',
        airports: [{ name: 'Vigo', code: 'VGO' }, { name: 'Santiago, a 1 h en coche', code: 'SCQ' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 4 h', station: 'Vigo o Pontevedra', via: [renfe] },
          { origin: 'Desde Santiago', time: 'unos 30 min', station: 'Pontevedra y Vigo', via: [renfe] },
          bus('Vigo, Pontevedra y los pueblos de las rías')
        ],
        booking: { region: 772 }, airbnb: 'Provincia-de-Pontevedra--Spain',
        car: { discovercars: 'spain/vigo', localrent: 'vigo' }
      }
    }
  };
})();
