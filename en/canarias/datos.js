// Datos de Canarias: islas, aeropuertos, ferris, alojamiento, coche y planes.
// Lo usa ../script.js, que vale para cualquier destino. Cada destino deja sus datos en
// window.DESTINOS con el mismo formato (ver docs/destinos.md).
(() => {
  const fredOlsen = { operator: 'Fred. Olsen Express', url: 'https://www.fredolsen.es/es/comprar/rutas' };
  const balearia = { operator: 'Baleària Canarias', url: 'https://www.balearia.com/es/web/baleariacanarias/rutas-horarios' };
  const lineasRomero = { operator: 'Líneas Romero', url: 'https://www.lineasromero.com/es/destinations/la-graciosa' };
  const biosfera = { operator: 'Biosfera Express', url: 'https://www.biosferaexpress.com/' };

  // Precio orientativo de ferry: la tarifa más baja vista para una persona y un trayecto,
  // con 5–10 € de margen y redondeada a 5 €. Se revisan a mano en Ferryhopper.
  const fare = (company, from) => ({ ...company, from });

  (window.DESTINOS ??= {}).canarias = {
    name: 'Canaries',
    faresChecked: 'November 2026',
    // Planes de cada isla: lo que más se pregunta y lo que no hay que perderse. all es la página de la isla.
    plans: {
      tenerife: { all: 'tenerife-l350', list: [
        ['Mount Teide', 'Cable car, hiking to the peak and stargazing in the National Park.', 'parque-nacional-del-teide-l119005'],
        ['Whales and dolphins', 'Pilot whales all year round between Los Gigantes and La Gomera.', 'tenerife-l350/avistar-delfines-y-ballenas-tc49'],
        ['Masca Gorge', 'The island\'s most famous trail, with a boat back.', 'desfiladero-de-masca-tenerife-l189203'],
        ['Diving and try-dives', 'Turtles and volcanic seabeds on the south coast.', 'tenerife-l350/buceo-tc56']
      ] },
      'gran-canaria': { all: 'gran-canaria-l418', list: [
        ['Roque Nublo and the summit', 'Routes around Tejeda and the centre of the island.', 'roque-nublo-l87255'],
        ['Maspalomas Dunes', 'Camel, walk or bike between the sand and the lighthouse.', 'reserva-natural-de-dunas-de-maspalomas-l119890'],
        ['Whales and dolphins', 'Boat trips from Puerto Rico and Mogán.', 'gran-canaria-l418/avistar-delfines-y-ballenas-tc49'],
        ['Diving and try-dives', 'El Cabrón, in Arinaga, and Sardina del Norte, to get started or to dive.', 'gran-canaria-l418/buceo-tc56']
      ] },
      lanzarote: { all: 'lanzarote-l421', list: [
        ['Timanfaya', 'Fire Mountains, park tours and camels.', 'parque-nacional-de-timanfaya-l36127'],
        ['Jameos del Agua', 'The lake beneath the volcano, a work by César Manrique.', 'jameos-del-agua-l135002'],
        ['Museo Atlántico', 'Underwater sculptures, by diving or snorkelling.', 'museo-atlantico-lanzarote-l87262'],
        ['Whales and dolphins', 'Boat and catamaran trips along the south coast.', 'lanzarote-l421/avistar-delfines-y-ballenas-tc49']
      ] },
      fuerteventura: { all: 'fuerteventura-l419', list: [
        ['Corralejo Dunes', 'Buggy, quad or on foot, with Lobos opposite.', 'dunas-de-corralejo-l147604'],
        ['Surf', 'Lessons in El Cotillo, Corralejo and the north coast.', 'fuerteventura-l419/clases-de-surf-tc59'],
        ['Diving and try-dives', 'Rays, angel sharks and calm waters in the south.', 'fuerteventura-l419/buceo-tc56'],
        ['Whales and dolphins', 'Boat and catamaran trips.', 'fuerteventura-l419/avistar-delfines-y-ballenas-tc49']
      ] },
      'la-palma': { all: 'la-palma-l417', list: [
        ['Stargazing', 'One of the best skies in the world, with a guide and telescope.', 'la-palma-l417/observacion-de-estrellas-tc1036'],
        ['Roque de los Muchachos', 'The summit, the observatories and the sea of clouds.', 'roque-de-los-muchachos-l87442'],
        ['Tajogaite volcano', 'Guided walks across the 2021 lava flow.', 'volcan-tajogaite-l187699'],
        ['Whales and dolphins', 'Boat trips from Tazacorte.', 'la-palma-l417/avistar-delfines-y-ballenas-tc49']
      ] },
      'la-gomera': { all: 'la-gomera-l2335', list: [
        ['Garajonay', 'The laurel forest, on foot and with a guide.', 'parque-nacional-de-garajonay-l144208'],
        ['Hiking', 'Ravines, old royal paths and viewpoints.', 'la-gomera-l2335/senderismo-tc71'],
        ['Whales and dolphins', 'Boat trips from Valle Gran Rey.', 'la-gomera-l2335/avistar-delfines-y-ballenas-tc49']
      ] },
      'el-hierro': { all: 'el-hierro-l44931', list: [
        ['Diving in La Restinga', 'Try-dive in the Mar de las Calmas marine reserve.', 'el-hierro-l44931/buceo-tc56']
      ] },
      'la-graciosa': { all: 'la-graciosa-l96088', list: [
        ['Kayak and snorkel', 'Along the island\'s coast, in very clear water.', 'la-graciosa-l96088/tours-en-canoa-y-kayak-tc61'],
        ['Boat from Lanzarote', 'Day trips with swimming stops.', 'la-graciosa-l96088/cruceros-y-tours-en-barco-tc48']
      ] }
    },
    islands: {
      tenerife: {
        name: 'Tenerife', airports: [{ name: 'Tenerife North', code: 'TFN' }, { name: 'Tenerife South', code: 'TFS' }],
        ferry: [
          { origin: 'From Gran Canaria, La Gomera, La Palma or El Hierro', ports: 'Santa Cruz and Los Cristianos', via: [fare(fredOlsen, 50)] },
          { origin: 'From Gran Canaria, La Gomera or La Palma', ports: 'Santa Cruz and Los Cristianos', via: [fare(balearia, 45)] }
        ],
        booking: { region: 777 }, airbnb: 'Tenerife--Canary-Islands--Spain',
        car: { cicar: 'tenerife', discovercars: 'spain-canary-islands/tenerife', localrent: 'tenerife' }
      },
      'gran-canaria': {
        name: 'Gran Canaria', airports: [{ name: 'Gran Canaria', code: 'LPA' }],
        ferry: [{ origin: 'From Tenerife, Lanzarote or Fuerteventura', ports: 'Las Palmas and Agaete', via: [fare(fredOlsen, 55), fare(balearia, 55)] }],
        booking: { region: 754 }, airbnb: 'Gran-Canaria--Canary-Islands--Spain',
        car: { cicar: 'gran-canaria', discovercars: 'spain-canary-islands/gran-canaria', localrent: 'canaries' }
      },
      lanzarote: {
        name: 'Lanzarote', airports: [{ name: 'César Manrique-Lanzarote', code: 'ACE' }],
        ferry: [{ origin: 'From Fuerteventura, Gran Canaria or Tenerife', ports: 'Arrecife and Playa Blanca', via: [fare(fredOlsen, 30), fare(balearia, 40)] }],
        booking: { region: 760 }, airbnb: 'Lanzarote--Canary-Islands--Spain',
        car: { cicar: 'lanzarote', discovercars: 'spain-canary-islands/lanzarote', localrent: 'lanzarote' }
      },
      fuerteventura: {
        name: 'Fuerteventura', airports: [{ name: 'Fuerteventura', code: 'FUE' }],
        ferry: [{ origin: 'From Lanzarote, Gran Canaria or Tenerife', ports: 'Corralejo, Puerto del Rosario and Morro Jable', via: [fare(fredOlsen, 30), fare(balearia, 40)] }],
        booking: { region: 752 }, airbnb: 'Fuerteventura--Canary-Islands--Spain',
        car: { cicar: 'fuerteventura', discovercars: 'spain-canary-islands/fuerteventura', localrent: 'fuerteventura' }
      },
      'la-palma': {
        name: 'La Palma', airports: [{ name: 'La Palma', code: 'SPC' }],
        ferry: [{ origin: 'From Tenerife', ports: 'Santa Cruz de La Palma', via: [fare(fredOlsen, 55), fare(balearia, 55)] }],
        booking: { region: 1405 }, airbnb: 'La-Palma--Canary-Islands--Spain',
        car: { cicar: 'la-palma', discovercars: 'spain-canary-islands/la-palma', localrent: 'la-palma' }
      },
      'la-gomera': {
        name: 'La Gomera', airports: [{ name: 'La Gomera', code: 'GMZ' }],
        ferry: [{ origin: 'From Tenerife, via Los Cristianos', ports: 'San Sebastián de La Gomera', via: [fare(fredOlsen, 50), fare(balearia, 45)] }],
        booking: { region: 1775 }, airbnb: 'La-Gomera--Canary-Islands--Spain',
        car: { cicar: 'la-gomera', discovercars: 'spain-canary-islands/la-gomera', localrent: 'la-gomera' }
      },
      'el-hierro': {
        name: 'El Hierro', airports: [{ name: 'El Hierro', code: 'VDE' }],
        ferry: [{ origin: 'From Tenerife, via Los Cristianos', ports: 'Puerto de La Estaca', via: [fare(fredOlsen, 60)] }],
        booking: { region: 3450 }, airbnb: 'El-Hierro--Canary-Islands--Spain',
        car: { cicar: 'el-hierro', discovercars: 'spain-canary-islands/el-hierro' }
      },
      'la-graciosa': {
        name: 'La Graciosa', noAirport: true, flightVia: 'Lanzarote',
        intro: 'La Graciosa has no airport: fly to Lanzarote and then take the ferry from Órzola.',
        airports: [{ name: 'Lanzarote, then the ferry from Órzola', code: 'ACE' }],
        ferry: [{ origin: 'From Lanzarote, via Órzola', ports: 'Caleta de Sebo', via: [fare(lineasRomero, 20), fare(biosfera, 20)] }],
        booking: { search: 'Caleta de Sebo, La Graciosa' }, airbnb: 'La-Graciosa--Spain',
        car: { cicar: 'lanzarote', discovercars: 'spain-canary-islands/lanzarote', localrent: 'lanzarote', via: 'Lanzarote',
          note: 'You can\'t rent a car on La Graciosa: its streets are sand and you get around on foot, by bike or by 4x4 taxi. Rent the car in Lanzarote, before crossing.' }
      }
    }
  };
})();
