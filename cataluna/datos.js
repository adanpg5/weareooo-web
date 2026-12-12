// Datos de Cataluña: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const iryo = { operator: 'Iryo', url: 'https://iryo.eu/es' };
  const ouigo = { operator: 'Ouigo', url: 'https://www.ouigo.com/es/' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'En autobús desde muchas ciudades', station, via: [alsa] });

  (window.DESTINOS ??= {}).cataluna = {
    name: 'Cataluña',
    zone: 'provincia',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      barcelona: { all: 'barcelona-l45', list: [
        ['Sagrada Família', 'Entrada con hora, con o sin subida a las torres.', 'sagrada-familia-l2699'],
        ['Park Güell', 'La zona monumental se visita con entrada.', 'parque-guell-l3032'],
        ['Montserrat', 'Excursiones con tren cremallera o teleférico.', 'monasterio-de-montserrat-l3030'],
        ['Sitges', 'Playas y casco antiguo, a 40 min.', 'sitges-l1769']
      ] },
      girona: { all: 'costa-brava-l473', list: [
        ['Teatro-Museo Dalí', 'Entrada al museo de Figueres.', 'teatro-y-museo-dali-l4724'],
        ['Girona', 'El barrio judío, la catedral y las casas del Onyar.', 'girona-l550'],
        ['Camí de Ronda', 'Rutas a pie y en kayak entre calas.', 'camino-de-ronda-l173725'],
        ['Besalú', 'Puente románico y villa medieval.', 'besalu-l5026']
      ] },
      tarragona: { all: 'tarragona-l1293', list: [
        ['Anfiteatro de Tarragona', 'Y el resto de Tarraco: murallas, circo y pretorio.', 'anfiteatro-de-tarragona-l121865'],
        ['PortAventura', 'El parque de atracciones de Salou.', 'portaventura-world-l280192'],
        ['Delta del Ebro', 'En barco, en bici o mirando aves.', 'delta-del-ebro-l149411'],
        ['Monasterio de Poblet', 'Monasterio cisterciense, Patrimonio Mundial.', 'monasterio-de-santa-maria-de-poblet-l206952']
      ] },
      lleida: { all: 'lerida-l100032', list: [
        ['Aigüestortes', 'Rutas a pie y en taxi 4x4 entre lagos.', 'parque-nacional-de-aiguestortes-i-estany-de-saint-maurici-l161123'],
        ['Vall de Boí', 'Las iglesias románicas de Taüll y Boí.', 'la-vall-de-boi-l213175'],
        ['Mont-rebei', 'Pasarelas colgadas en un desfiladero, y kayak.', 'garganta-del-mont-rebei-l148128']
      ] }
    },
    islands: {
      barcelona: {
        name: 'Barcelona',
        airports: [{ name: 'Barcelona-El Prat', code: 'BCN' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 2 h 30 min en alta velocidad', station: 'Barcelona Sants', via: [renfe, iryo, ouigo] },
          { origin: 'Desde Valencia', time: 'unas 3 h', station: 'Barcelona Sants', via: [renfe] },
          bus('Barcelona Nord')
        ],
        booking: { region: 745 }, airbnb: 'Provincia-de-Barcelona--Spain',
        car: { discovercars: 'spain/barcelona', localrent: 'barcelona' }
      },
      girona: {
        name: 'Girona',
        airports: [{ name: 'Girona-Costa Brava', code: 'GRO' }, { name: 'Barcelona, a 1 h 15 min en coche', code: 'BCN' }],
        train: [
          { origin: 'Desde Barcelona', time: 'unos 40 min en alta velocidad', station: 'Girona o Figueres', via: [renfe] },
          { origin: 'Desde Madrid', time: 'unas 3 h 30 min', station: 'Girona', via: [renfe] },
          bus('Girona y los pueblos de la Costa Brava')
        ],
        booking: { region: 753 }, airbnb: 'Provincia-de-Girona--Spain',
        car: { discovercars: 'spain/girona', localrent: 'girona' }
      },
      tarragona: {
        name: 'Tarragona',
        airports: [{ name: 'Reus', code: 'REU' }, { name: 'Barcelona, a 1 h 15 min en coche', code: 'BCN' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 2 h 30 min en alta velocidad', station: 'Camp de Tarragona', via: [renfe, ouigo] },
          { origin: 'Desde Barcelona', time: 'algo más de 1 h por la costa', station: 'Tarragona', via: [renfe] },
          bus('Tarragona, Reus y Salou')
        ],
        booking: { region: 776 }, airbnb: 'Provincia-de-Tarragona--Spain',
        car: { discovercars: 'spain/tarragona', localrent: 'tarragona' }
      },
      lleida: {
        name: 'Lleida', noAirport: true, flightVia: 'Barcelona',
        intro: 'Lleida casi no tiene vuelos: se vuela a Barcelona y se sigue en tren rápido, 1 h. Para el Pirineo, coche.',
        airports: [{ name: 'Barcelona, y luego tren a Lleida', code: 'BCN' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 2 h en alta velocidad', station: 'Lleida Pirineus', via: [renfe] },
          { origin: 'Desde Barcelona', time: 'aproximadamente 1 h', station: 'Lleida Pirineus', via: [renfe] },
          bus('Lleida y los valles del Pirineo')
        ],
        booking: { region: 763 }, airbnb: 'Provincia-de-Lleida--Spain',
        car: { discovercars: 'spain/lleida' }
      }
    }
  };
})();
