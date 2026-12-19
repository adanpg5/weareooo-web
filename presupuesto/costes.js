// Datos del presupuesto del viaje (presupuesto/). Ver docs/presupuesto.md. Revisado el 2026-12-19.
// Son referencias para calcular un orden de magnitud, no precios de reserva: la página lo dice.
(() => {
  // Hotel: tarifa media diaria (ADR) de 2025 por habitación ocupada, en euros, por comunidad.
  // INE, Coyuntura Turística Hotelera, publicada por Hosteltur (enero de 2026).
  const adr = {
    canarias: 142.4, baleares: 157.8, madrid: 148.2, cataluna: 133.2, andalucia: 122.4, euskadi: 121.6,
    valenciana: 105.4, cantabria: 95, rioja: 83.5, asturias: 83.2, aragon: 79.1, navarra: 78.9,
    galicia: 76.9, murcia: 76.4, clm: 73, cyl: 72.1, extremadura: 68.5
  };

  // Menú del día de 2026 por comunidad (Hostelería de España y Edenred, octubre de 2026). Donde el estudio
  // de 2026 no da la cifra, la de 2025 con la subida media del 3,5 %.
  const menu = {
    canarias: 13.5, baleares: 16, madrid: 15, cataluna: 15.7, andalucia: 14, euskadi: 16.3,
    valenciana: 15.7, cantabria: 14.3, rioja: 14.6, asturias: 14, aragon: 14.4, navarra: 15.4,
    galicia: 14, murcia: 13.5, clm: 14.1, cyl: 14.8, extremadura: 14
  };

  // Cómo cambia el precio del hotel a lo largo del año (enero a diciembre), sobre la media anual.
  // Ajustado con el primer trimestre de 2026 de cada comunidad (Canarias, ×1,09; Baleares, ×0,59;
  // Andalucía y Valencia, ×0,78; Asturias, ×0,76; Madrid, ×0,92).
  const temporada = {
    canarias: [1.15, 1.15, 1.1, 1, .85, .85, .95, 1, .9, 1, 1.05, 1.15],
    baleares: [.55, .55, .6, .8, .95, 1.25, 1.5, 1.55, 1.2, .85, .55, .55],
    costa: [.75, .8, .85, .95, 1, 1.15, 1.35, 1.45, 1.1, .95, .8, .8],
    norte: [.75, .75, .8, .95, 1, 1.15, 1.35, 1.45, 1.15, .95, .8, .8],
    sur: [.85, .95, 1.1, 1.2, 1.15, .9, .75, .75, 1, 1.1, .95, .95],
    interior: [.9, .92, 1, 1.05, 1.1, 1, .95, .9, 1.05, 1.1, 1, 1]
  };

  // Coche de alquiler, el más barato de los comparadores, euros al día (enero a diciembre).
  // CHECK24 (julio de 2025): media de España 30 € en marzo y 41 € en agosto; Palma, 21 y 39; Ibiza, 18 y 41;
  // Tenerife Sur, 28 en agosto. El resto de meses, interpolado.
  const coche = {
    canarias: [28, 28, 28, 28, 25, 26, 32, 34, 28, 28, 28, 32],
    baleares: [20, 20, 21, 26, 30, 38, 46, 48, 34, 25, 20, 22],
    resto: [28, 28, 30, 33, 33, 38, 44, 45, 36, 32, 28, 32]
  };

  // Tasa turística por persona y noche (desde 16 años), según estilo [ahorro, normal, capricho].
  // Baleares: de mayo a octubre 1-4 €, y una cuarta parte el resto del año. Barcelona: tasa catalana
  // más el recargo municipal (hasta 12 € en 5 estrellas en 2026). Resto de Cataluña, la catalana.
  // Santiago y A Coruña, alrededor de 1 €. Fuentes: idealista (julio de 2026), Hosteltur.
  const tasa = {
    baleares: { alta: [2, 3, 4.4], baja: [.5, .75, 1.1] },
    barcelona: [6, 8, 12],
    cataluna: [1, 1.5, 3.5],
    coruna: [1, 1, 1]
  };

  // Cada zona: comunidad, perfil de temporada y un factor sobre la media de su comunidad
  // (estimación nuestra: Ibiza o Donostia son más caras que su comunidad; El Hierro o Jaén, más baratas).
  // extra: barco que hace falta para llegar desde el aeropuerto, ida y vuelta por persona.
  const zonas = {
    tenerife: ['canarias', 'canarias', 1],
    'gran-canaria': ['canarias', 'canarias', .95],
    lanzarote: ['canarias', 'canarias', 1],
    fuerteventura: ['canarias', 'canarias', .95],
    'la-palma': ['canarias', 'canarias', .7],
    'la-gomera': ['canarias', 'canarias', .75],
    'el-hierro': ['canarias', 'canarias', .65],
    'la-graciosa': ['canarias', 'canarias', .75, { extra: 32, barco: 'el ferry de Órzola a La Graciosa' }],
    mallorca: ['baleares', 'baleares', .95],
    menorca: ['baleares', 'baleares', 1],
    ibiza: ['baleares', 'baleares', 1.45],
    formentera: ['baleares', 'baleares', 1.6, { extra: 60, barco: 'el barco de Ibiza a Formentera' }],
    sevilla: ['andalucia', 'sur', 1.05],
    cordoba: ['andalucia', 'sur', .8],
    granada: ['andalucia', 'sur', .9],
    malaga: ['andalucia', 'costa', 1.1],
    cadiz: ['andalucia', 'costa', 1.05],
    almeria: ['andalucia', 'costa', .75],
    huelva: ['andalucia', 'costa', .8],
    jaen: ['andalucia', 'sur', .6],
    valencia: ['valenciana', 'costa', 1.05],
    alicante: ['valenciana', 'costa', 1],
    castellon: ['valenciana', 'costa', .8],
    coruna: ['galicia', 'norte', 1.05],
    lugo: ['galicia', 'norte', .85],
    ourense: ['galicia', 'norte', .8],
    pontevedra: ['galicia', 'norte', 1.05],
    asturias: ['asturias', 'norte', 1],
    cantabria: ['cantabria', 'norte', 1],
    bizkaia: ['euskadi', 'norte', 1],
    gipuzkoa: ['euskadi', 'norte', 1.3],
    araba: ['euskadi', 'norte', .7],
    navarra: ['navarra', 'norte', 1],
    rioja: ['rioja', 'interior', 1],
    zaragoza: ['aragon', 'interior', 1],
    huesca: ['aragon', 'interior', 1],
    teruel: ['aragon', 'interior', .9],
    barcelona: ['cataluna', 'interior', 1.15],
    girona: ['cataluna', 'costa', .9],
    tarragona: ['cataluna', 'costa', .85],
    lleida: ['cataluna', 'interior', .65],
    madrid: ['madrid', 'interior', 1],
    toledo: ['clm', 'interior', 1.1],
    cuenca: ['clm', 'interior', 1],
    guadalajara: ['clm', 'interior', .9],
    ciudadreal: ['clm', 'interior', .9],
    albacete: ['clm', 'interior', .9],
    leon: ['cyl', 'interior', 1],
    burgos: ['cyl', 'interior', 1],
    salamanca: ['cyl', 'interior', 1.05],
    segovia: ['cyl', 'interior', 1.1],
    avila: ['cyl', 'interior', .95],
    valladolid: ['cyl', 'interior', 1],
    zamora: ['cyl', 'interior', .9],
    palencia: ['cyl', 'interior', .9],
    soria: ['cyl', 'interior', .95],
    caceres: ['extremadura', 'interior', 1],
    badajoz: ['extremadura', 'interior', .95],
    murcia: ['murcia', 'costa', 1],
    // Ceuta y Melilla: sin ADR propio en la tabla, se usa el de Andalucía con un factor más bajo; el barco va aparte
    ceuta: ['andalucia', 'costa', .75, { extra: 90, barco: 'el ferry de Algeciras a Ceuta' }],
    melilla: ['andalucia', 'costa', .75]
  };

  window.PRESUPUESTO = { adr, menu, temporada, coche, tasa, zonas };
})();
