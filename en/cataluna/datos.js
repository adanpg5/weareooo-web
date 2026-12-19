// Datos de Cataluña: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const iryo = { operator: 'Iryo', url: 'https://iryo.eu/es' };
  const ouigo = { operator: 'Ouigo', url: 'https://www.ouigo.com/es/' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'By coach from many cities', station, via: [alsa] });

  (window.DESTINOS ??= {}).cataluna = {
    name: 'Catalonia',
    zone: 'province',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      barcelona: { all: 'barcelona-l45', list: [
        ['Sagrada Família', 'Timed entry, with or without the towers.', 'sagrada-familia-l2699'],
        ['Park Güell', 'The monumental zone needs a ticket.', 'parque-guell-l3032'],
        ['Montserrat', 'Trips by rack railway or cable car.', 'monasterio-de-montserrat-l3030'],
        ['Sitges', 'Beaches and old town, 40 min away.', 'sitges-l1769']
      ] },
      girona: { all: 'costa-brava-l473', list: [
        ['Dalí Theatre-Museum', 'Tickets to the museum in Figueres.', 'teatro-y-museo-dali-l4724'],
        ['Girona', 'The Jewish quarter, the cathedral and the houses on the Onyar.', 'girona-l550'],
        ['Camí de Ronda', 'Walking and kayak routes between coves.', 'camino-de-ronda-l173725'],
        ['Besalú', 'Romanesque bridge and medieval town.', 'besalu-l5026']
      ] },
      tarragona: { all: 'tarragona-l1293', list: [
        ['Tarragona Amphitheatre', 'And the rest of Tarraco: walls, circus and praetorium.', 'anfiteatro-de-tarragona-l121865'],
        ['PortAventura', 'The theme park in Salou.', 'portaventura-world-l280192'],
        ['Ebro Delta', 'By boat, by bike or birdwatching.', 'delta-del-ebro-l149411'],
        ['Poblet Monastery', 'Cistercian monastery, World Heritage.', 'monasterio-de-santa-maria-de-poblet-l206952']
      ] },
      lleida: { all: 'lerida-l100032', list: [
        ['Aigüestortes', 'Walks and 4x4 taxi rides between lakes.', 'parque-nacional-de-aiguestortes-i-estany-de-saint-maurici-l161123'],
        ['Vall de Boí', 'The Romanesque churches of Taüll and Boí.', 'la-vall-de-boi-l213175'],
        ['Mont-rebei', 'Walkways hanging in a gorge, and kayaking.', 'garganta-del-mont-rebei-l148128']
      ] }
    },
    islands: {
      barcelona: {
        name: 'Barcelona',
        airports: [{ name: 'Barcelona-El Prat', code: 'BCN' }],
        train: [
          { origin: 'From Madrid', time: 'about 2 hr 30 min by high-speed train', station: 'Barcelona Sants', via: [renfe, iryo, ouigo] },
          { origin: 'From Valencia', time: 'about 3 hours', station: 'Barcelona Sants', via: [renfe] },
          bus('Barcelona Nord')
        ],
        booking: { region: 745 }, airbnb: 'Provincia-de-Barcelona--Spain',
        car: { discovercars: 'spain/barcelona', localrent: 'barcelona' }
      },
      girona: {
        name: 'Girona',
        airports: [{ name: 'Girona-Costa Brava', code: 'GRO' }, { name: 'Barcelona, 1 hr 15 min by car', code: 'BCN' }],
        train: [
          { origin: 'From Barcelona', time: 'about 40 min by high-speed train', station: 'Girona or Figueres', via: [renfe] },
          { origin: 'From Madrid', time: 'about 3 hr 30 min', station: 'Girona', via: [renfe] },
          bus('Girona and the Costa Brava towns')
        ],
        booking: { region: 753 }, airbnb: 'Provincia-de-Girona--Spain',
        car: { discovercars: 'spain/girona', localrent: 'girona' }
      },
      tarragona: {
        name: 'Tarragona',
        airports: [{ name: 'Reus', code: 'REU' }, { name: 'Barcelona, 1 hr 15 min by car', code: 'BCN' }],
        train: [
          { origin: 'From Madrid', time: 'about 2 hr 30 min by high-speed train', station: 'Camp de Tarragona', via: [renfe, ouigo] },
          { origin: 'From Barcelona', time: 'just over 1 hour along the coast', station: 'Tarragona', via: [renfe] },
          bus('Tarragona, Reus and Salou')
        ],
        booking: { region: 776 }, airbnb: 'Provincia-de-Tarragona--Spain',
        car: { discovercars: 'spain/tarragona', localrent: 'tarragona' }
      },
      lleida: {
        name: 'Lleida', noAirport: true, flightVia: 'Barcelona',
        intro: 'Lleida has hardly any flights: fly to Barcelona and continue by fast train, 1 hour. For the Pyrenees, a car.',
        airports: [{ name: 'Barcelona, then the train to Lleida', code: 'BCN' }],
        train: [
          { origin: 'From Madrid', time: 'about 2 hours by high-speed train', station: 'Lleida Pirineus', via: [renfe] },
          { origin: 'From Barcelona', time: 'about 1 hour', station: 'Lleida Pirineus', via: [renfe] },
          bus('Lleida and the Pyrenean valleys')
        ],
        booking: { region: 763 }, airbnb: 'Provincia-de-Lleida--Spain',
        car: { discovercars: 'spain/lleida' }
      }
    }
  };
})();
