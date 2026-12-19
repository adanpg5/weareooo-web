// Datos de la Región de Murcia: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'By coach from many cities', station, via: [alsa] });

  (window.DESTINOS ??= {}).murcia = {
    name: 'Region of Murcia',
    zone: 'province',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      murcia: { all: 'region-de-murcia-l1113', list: [
        ['Roman theatre of Cartagena', 'The museum and the theatre, in central Cartagena.', 'teatro-romano-de-cartagena-l146842'],
        ['Mar Menor', 'Boat, kayak and calm-water beaches.', 'mar-menor-l199128'],
        ['Calblanque', 'Coves and dunes with no buildings.', 'parque-regional-de-calblanque-l161125'],
        ['Caravaca de la Cruz', 'A holy city, with its castle-sanctuary.', 'caravaca-de-la-cruz-l3483']
      ] }
    },
    islands: {
      murcia: {
        name: 'Murcia',
        airports: [{ name: 'Region of Murcia', code: 'RMU' }, { name: 'Alicante, 1 hour by car', code: 'ALC' }],
        train: [
          { origin: 'From Madrid', time: 'about 3 hours by high-speed train', station: 'Murcia del Carmen', via: [renfe] },
          bus('Murcia and Cartagena')
        ],
        booking: { region: 768 }, airbnb: 'Región-de-Murcia--Spain',
        car: { discovercars: 'spain/murcia', localrent: 'murcia' }
      }
    }
  };
})();
