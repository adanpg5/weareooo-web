// Datos de la Región de Murcia: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'En autobús desde muchas ciudades', station, via: [alsa] });

  (window.DESTINOS ??= {}).murcia = {
    name: 'Región de Murcia',
    zone: 'provincia',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      murcia: { all: 'region-de-murcia-l1113', list: [
        ['Teatro romano de Cartagena', 'El museo y el teatro, en el centro de Cartagena.', 'teatro-romano-de-cartagena-l146842'],
        ['Mar Menor', 'Barco, kayak y playas de agua tranquila.', 'mar-menor-l199128'],
        ['Calblanque', 'Calas y dunas sin edificios.', 'parque-regional-de-calblanque-l161125'],
        ['Caravaca de la Cruz', 'Ciudad santa, con su castillo-santuario.', 'caravaca-de-la-cruz-l3483']
      ] }
    },
    islands: {
      murcia: {
        name: 'Murcia',
        airports: [{ name: 'Región de Murcia', code: 'RMU' }, { name: 'Alicante, a 1 h en coche', code: 'ALC' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 3 h en alta velocidad', station: 'Murcia del Carmen', via: [renfe] },
          bus('Murcia y Cartagena')
        ],
        booking: { region: 768 }, airbnb: 'Región-de-Murcia--Spain',
        car: { discovercars: 'spain/murcia', localrent: 'murcia' }
      }
    }
  };
})();
