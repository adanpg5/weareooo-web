// Datos de el norte de España: provincias, aeropuertos, trenes, alojamiento, coche y planes.
// Lo usa ../script.js, con el mismo formato que andalucia/datos.js (ver docs/destinos.md).
// Identificadores de Booking, Discover Cars, Localrent y GetYourGuide sacados de cada web (diciembre de 2026).
(() => {
  const renfe = { operator: 'Renfe', url: 'https://www.renfe.com/es/es' };
  const alsa = { operator: 'ALSA', url: 'https://www.alsa.es/' };
  const bus = (station) => ({ origin: 'En autobús desde muchas ciudades', station, via: [alsa] });

  (window.DESTINOS ??= {}).norte = {
    name: 'El norte',
    zone: 'provincia',
    // Planes de cada provincia en GetYourGuide. all es la página de la provincia o de su capital.
    plans: {
      asturias: { all: 'principado-de-asturias-l2196', list: [
        ['Lagos de Covadonga', 'Enol y Ercina, y el santuario de Covadonga.', 'lagos-de-covadonga-l161131'],
        ['Descenso del Sella', 'En canoa por el río, desde Arriondas.', 'rio-sella-l164714'],
        ['Catedral de Oviedo', 'Y el casco antiguo de la capital.', 'catedral-de-oviedo-l144001'],
        ['Cudillero', 'Casas de colores en anfiteatro sobre el puerto.', 'cudillero-l100716']
      ] },
      cantabria: { all: 'cantabria-l2195', list: [
        ['Museo de Altamira', 'La réplica de la cueva y sus pinturas.', 'museo-nacional-y-centro-de-investigaciones-de-altamira-l143778'],
        ['Teleférico de Fuente Dé', 'Subida a 1.800 m y rutas por arriba.', 'teleferico-fuente-de-l167948'],
        ['El Capricho de Gaudí', 'La casa de verano que Gaudí diseñó en Comillas.', 'el-capricho-de-gaudi-l139556'],
        ['Cabárceno', 'Animales en semilibertad en una antigua mina.', 'parque-de-la-naturaleza-de-cabarceno-l87391']
      ] },
      bizkaia: { all: 'bilbao-l93', list: [
        ['Guggenheim', 'Entrada al museo y visitas guiadas.', 'museo-guggenheim-bilbao-l4720'],
        ['San Juan de Gaztelugatxe', 'La ermita sobre el mar, en excursión desde Bilbao.', 'san-juan-de-gaztelugatxe-l7937'],
        ['Puente de Bizkaia', 'El puente transbordador más antiguo del mundo, de 1893.', 'puente-de-vizcaya-l147791'],
        ['Urdaibai', 'La ría de Mundaka, marismas y playas.', 'reserva-de-la-biosfera-de-urdaibai-l87237']
      ] },
      gipuzkoa: { all: 'san-sebastian-l94', list: [
        ['La Concha', 'Paseos, kayak y paddle surf en la bahía.', 'playa-de-la-concha-l36983'],
        ['Monte Igueldo', 'El funicular de 1912 y la vista de la bahía.', 'monte-igueldo-l237666'],
        ['Hondarribia', 'Murallas y casas de pescadores junto al Bidasoa.', 'fuenterrabia-l85023'],
        ['Costa de Gipuzkoa', 'Getaria, Zarautz y la costa del flysch.', 'guipuzcoa-l188353']
      ] },
      araba: { all: 'alava-l144322', list: [
        ['Vitoria-Gasteiz', 'El casco medieval y la catedral de Santa María.', 'vitoria-l96'],
        ['Rioja Alavesa', 'Bodegas, algunas de arquitectos famosos.', 'rioja-alavesa-l149498'],
        ['Laguardia', 'Villa amurallada con bodegas bajo las calles.', 'laguardia-l96838'],
        ['Valle Salado de Añana', 'Las eras de sal, con visita guiada.', 'valle-salado-de-anana-l147623']
      ] },
      navarra: { all: 'navarra-l2306', list: [
        ['Pamplona', 'El recorrido del encierro y el casco viejo.', 'pamplona-espana-l2307'],
        ['Bardenas Reales', 'En 4x4, en bici o en coche por las pistas.', 'bardenas-reales-l96715'],
        ['Palacio Real de Olite', 'El palacio de los reyes de Navarra.', 'palacio-real-de-oliteerriberri-l143987'],
        ['Estella', 'Románico en el Camino de Santiago.', 'estella-l143985']
      ] },
      rioja: { all: 'la-rioja-l2629', list: [
        ['Logroño', 'El casco antiguo y el Camino de Santiago.', 'logrono-l2630'],
        ['Calle Laurel', 'Ruta de pinchos con guía.', 'calle-laurel-l173467'],
        ['Haro', 'El barrio de la Estación, con bodegas centenarias.', 'haro-l103188']
      ] }
    },
    islands: {
      asturias: {
        name: 'Asturias',
        airports: [{ name: 'Asturias', code: 'OVD' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 3 h 15 min en alta velocidad', station: 'Oviedo o Gijón', via: [renfe] },
          bus('Oviedo, Gijón y los pueblos de la costa')
        ],
        booking: { region: 727 }, airbnb: 'Asturias--Spain',
        car: { discovercars: 'spain/asturias', localrent: 'asturias' }
      },
      cantabria: {
        name: 'Cantabria',
        airports: [{ name: 'Santander', code: 'SDR' }, { name: 'Bilbao, a 1 h 15 min en coche', code: 'BIO' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 4 h', station: 'Santander', via: [renfe] },
          bus('la estación de autobuses de Santander')
        ],
        booking: { region: 731 }, airbnb: 'Cantabria--Spain',
        car: { discovercars: 'spain/santander', localrent: 'santander' }
      },
      bizkaia: {
        name: 'Bizkaia',
        airports: [{ name: 'Bilbao', code: 'BIO' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 4 h 45 min', station: 'Bilbao Abando', via: [renfe] },
          bus('la estación intermodal de Bilbao')
        ],
        booking: { region: 781 }, airbnb: 'Bizkaia--Spain',
        car: { discovercars: 'spain/bilbao', localrent: 'bilbao' }
      },
      gipuzkoa: {
        name: 'Gipuzkoa',
        airports: [{ name: 'San Sebastián', code: 'EAS' }, { name: 'Bilbao, a 1 h 15 min en coche', code: 'BIO' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 5 h', station: 'Donostia/San Sebastián', via: [renfe] },
          bus('la estación de autobuses de Donostia')
        ],
        booking: { region: 757 }, airbnb: 'Gipuzkoa--Spain',
        car: { discovercars: 'spain/san-sebastian' }
      },
      araba: {
        name: 'Álava',
        airports: [{ name: 'Vitoria', code: 'VIT' }, { name: 'Bilbao, a 50 min en coche', code: 'BIO' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 4 h', station: 'Vitoria-Gasteiz', via: [renfe] },
          bus('la estación de autobuses de Vitoria')
        ],
        booking: { region: 741 }, airbnb: 'Álava--Spain',
        car: { discovercars: 'spain/vitoria' }
      },
      navarra: {
        name: 'Navarra',
        airports: [{ name: 'Pamplona', code: 'PNA' }, { name: 'Bilbao, a 1 h 45 min en coche', code: 'BIO' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 3 h', station: 'Pamplona', via: [renfe] },
          { origin: 'Desde Barcelona', time: 'unas 3 h 45 min', station: 'Pamplona', via: [renfe] },
          bus('la estación de autobuses de Pamplona')
        ],
        booking: { region: 769 }, airbnb: 'Navarra--Spain',
        car: { discovercars: 'spain/pamplona', localrent: 'pamplona' }
      },
      rioja: {
        name: 'La Rioja',
        airports: [{ name: 'Logroño', code: 'RJL' }, { name: 'Bilbao, a 1 h 30 min en coche', code: 'BIO' }],
        train: [
          { origin: 'Desde Madrid', time: 'unas 3 h 15 min', station: 'Logroño', via: [renfe] },
          bus('la estación de autobuses de Logroño')
        ],
        booking: { region: 761 }, airbnb: 'La-Rioja--Spain',
        car: { discovercars: 'spain/logrono' }
      }
    }
  };
})();
