// Valores por defecto del modo ambiente. Lo que se cambia desde el menú de la TV
// (ambiente, ubicación, idioma, brillo) se guarda en la TV y tiene prioridad.
window.AMBIENTE = {
  // Ubicación inicial para el clima (Open-Meteo, sin API key).
  ciudad: 'Santiago de Chile',
  latitud: -33.4489,
  longitud: -70.6693,

  // Idioma inicial: 'es', 'en', 'it', 'fr', 'de', 'ja', 'ko' o 'zh'. Con 'auto' se usa el de la TV si es
  // uno de esos y, si no, inglés. Lo que se elige en el menú se guarda y tiene prioridad.
  idioma: 'auto',

  // Formato de hora: true = 24 h, false = 12 h
  formato24h: true,

  // Ambiente inicial: 'aurora', 'minimal', 'fotos' o el id de un video de la lista de abajo
  escenaInicial: 'cascada',

  // Horario nocturno: entre estas horas se baja el brillo automáticamente.
  nocheDesde: 23,
  nocheHasta: 7,
  brilloNoche: 0.35,

  // Atenuación por inactividad: si no se toca el control en estos minutos, la pantalla
  // se oscurece hasta brilloInactivo. Cualquier tecla la devuelve al brillo normal.
  minutosInactividad: 30,
  brilloInactivo: 0.15,

  // Ocultar por inactividad: tras estos minutos sin tocar el control se ocultan los widgets y el crédito y
  // queda solo la obra, la foto o el video (0 = nunca). Cualquier tecla los devuelve.
  minutosOcultar: 10,

  // Los videos de los ambientes están en data/catalogo.js (la app busca la versión más nueva en
  // GitHub) y se descargan en la TV la primera vez que hay internet (js/videos.js).
  // Guardarlos en la TV (true) o verlos siempre en línea sin guardar nada (false), para TVs con
  // poco espacio. Es el valor inicial: se cambia en el menú, Ambientes → Guardar videos en la TV.
  descargarVideos: true,


  // Galerías sin API key (js/galerias.js). fuente: 'nga', 'cleveland' o 'nasa'.
  //   nga:       coleccion de data/nga.js (paisajes, impresionismo, marinas, naturalezas, ciudades);
  //              se regenera con tools/build-galleries.js
  //   cleveland: tipo ('Painting', 'Print'…), consulta, destacadas
  //   nasa:      consulta, paginas (de 100 resultados, se elige una al azar), filtro (regex que debe
  //              aparecer en título, palabras clave o descripción; descarta fotos fuera de tema)
  // Nombres en otros idiomas (it, fr, de, ja, ko, zh): revisados por hablantes nativos (it: pendiente de konqueror81).
  galerias: [
    { id: 'nga-paisajes',      grupo: 'arte',    fuente: 'nga', coleccion: 'paisajes',
      es: 'Paisajes',                    en: 'Landscapes', it: 'Paesaggi',
      fr: 'Paysages', de: 'Landschaften', ja: '風景画', ko: '풍경화', zh: '风景画' },
    { id: 'nga-impresionismo', grupo: 'arte',    fuente: 'nga', coleccion: 'impresionismo',
      es: 'Impresionismo',               en: 'Impressionism', it: 'Impressionismo',
      fr: 'Impressionnisme', de: 'Impressionismus', ja: '印象派', ko: '인상주의', zh: '印象派' },
    { id: 'nga-marinas',       grupo: 'arte',    fuente: 'nga', coleccion: 'marinas',
      es: 'Mar y ríos',                  en: 'Sea and rivers', it: 'Mare e fiumi',
      fr: 'Mers et rivières', de: 'Meer und Flüsse', ja: '海と川', ko: '바다와 강', zh: '海与河' },
    { id: 'nga-naturalezas',   grupo: 'arte',    fuente: 'nga', coleccion: 'naturalezas',
      es: 'Naturalezas muertas y flores', en: 'Still lifes and flowers', it: 'Nature morte e fiori',
      fr: 'Natures mortes et fleurs', de: 'Stillleben und Blumen', ja: '静物画と花', ko: '정물화와 꽃', zh: '静物与花卉' },
    { id: 'nga-ciudades',      grupo: 'arte',    fuente: 'nga', coleccion: 'ciudades',
      es: 'Ciudades y arquitectura',     en: 'Cities and architecture', it: 'Città e architettura',
      fr: 'Villes et architecture', de: 'Städte und Architektur', ja: '都市と建築', ko: '도시와 건축', zh: '城市与建筑' },
    { id: 'cma-hokusai',       grupo: 'arte',    fuente: 'cleveland', tipo: 'Print', consulta: 'Hokusai',
      es: 'Grabados de Hokusai',         en: 'Hokusai woodblock prints', it: 'Xilografie di Hokusai',
      fr: 'Estampes de Hokusai', de: 'Hokusai-Holzschnitte', ja: '北斎の浮世絵', ko: '호쿠사이 판화', zh: '北斋版画' },
    { id: 'cma-destacadas',    grupo: 'arte',    fuente: 'cleveland', tipo: 'Painting', destacadas: true,
      es: 'Pinturas destacadas',         en: 'Highlighted paintings', it: 'Dipinti in evidenza',
      fr: 'Peintures à l’honneur', de: 'Ausgewählte Gemälde', ja: '注目の絵画', ko: '추천 회화', zh: '精选绘画' },
    { id: 'nasa-nebulosas',    grupo: 'espacio', fuente: 'nasa', consulta: 'nebula', filtro: 'nebula', paginas: 3,
      es: 'Nebulosas',                   en: 'Nebulae', it: 'Nebulose',
      fr: 'Nébuleuses', de: 'Nebel', ja: '星雲', ko: '성운', zh: '星云' },
    { id: 'nasa-galaxias',     grupo: 'espacio', fuente: 'nasa', consulta: 'hubble galaxy', filtro: 'galax', paginas: 6,
      es: 'Galaxias',                    en: 'Galaxies', it: 'Galassie',
      fr: 'Galaxies', de: 'Galaxien', ja: '銀河', ko: '은하', zh: '星系' },
    { id: 'nasa-tierra',       grupo: 'espacio', fuente: 'nasa', consulta: 'earth observation', filtro: 'earth|island|ocean|river|coast|lake|desert|mountain|volcano|glacier|aurora|cloud|storm|city lights', paginas: 20,
      es: 'La Tierra desde el espacio',  en: 'Earth from space', it: 'La Terra dallo spazio',
      fr: 'La Terre vue de l’espace', de: 'Die Erde aus dem All', ja: '宇宙から見た地球', ko: '우주에서 본 지구', zh: '从太空看地球' }
  ],
  segundosPorObra: 90,

  // Ciudades de acceso rápido en el menú Ubicación (además del buscador).
  ciudades: [
    { nombre: 'Santiago de Chile', lat: -33.4489, lon: -70.6693 },
    { nombre: 'Valparaíso',        lat: -33.0472, lon: -71.6127 },
    { nombre: 'Concepción',        lat: -36.8270, lon: -73.0503 },
    { nombre: 'La Serena',         lat: -29.9027, lon: -71.2519 },
    { nombre: 'Puerto Montt',      lat: -41.4693, lon: -72.9424 },
    { nombre: 'Buenos Aires',      lat: -34.6037, lon: -58.3816 },
    { nombre: 'Lima',              lat: -12.0464, lon: -77.0428 },
    { nombre: 'Madrid',            lat: 40.4168,  lon: -3.7038 }
  ],

  // Radios por internet de acceso rápido en el menú Música (además del buscador).
  // Streams MP3/AAC directos; se pueden agregar más con { nombre, detalle, url }.
  radios: [
    { nombre: 'Groove Salad',          detalle: 'SomaFM · Chill',         url: 'https://ice2.somafm.com/groovesalad-128-mp3' },
    { nombre: 'Drone Zone',            detalle: 'SomaFM · Ambient',       url: 'https://ice2.somafm.com/dronezone-128-mp3' },
    { nombre: 'Deep Space One',        detalle: 'SomaFM · Ambient',       url: 'https://ice2.somafm.com/deepspaceone-128-mp3' },
    { nombre: 'Lush',                  detalle: 'SomaFM · Vocal chill',   url: 'https://ice2.somafm.com/lush-128-mp3' },
    { nombre: 'Fluid',                 detalle: 'SomaFM · Instrumental',  url: 'https://ice2.somafm.com/fluid-128-mp3' },
    { nombre: 'Radio Paradise Mellow', detalle: 'Radio Paradise',         url: 'https://stream.radioparadise.com/mellow-128' },
    { nombre: 'Radio Paradise',        detalle: 'Radio Paradise · Mix',   url: 'https://stream.radioparadise.com/mp3-128' },
    { nombre: 'LITT Lofi',             detalle: 'Lo-fi',                  url: 'https://das-sa39.cdnstream1.com/5582_128' },
    { nombre: 'Beethoven FM',          detalle: 'Chile · Clásica',        url: 'https://unlimited4-us.dps.live/beethovenfm/aac/icecast.audio' },
    { nombre: 'Radio Swiss Classic',   detalle: 'Suiza · Clásica',        url: 'https://stream.srg-ssr.ch/m/rsc_de/mp3_128' },
    { nombre: 'Radio Swiss Jazz',      detalle: 'Suiza · Jazz',           url: 'https://stream.srg-ssr.ch/m/rsj/mp3_128' },
    { nombre: 'Christmas Lounge',      detalle: 'SomaFM · Navidad',       url: 'https://ice2.somafm.com/christmas-128-mp3' }
  ],
  volumenMusica: 0.8,

  // Fotos para el ambiente 'fotos': ponlas en la carpeta photos/ y lístalas aquí.
  fotos: [
    // 'photos/playa.jpg',
  ],
  segundosPorFoto: 60,   // fotos propias y cuadros (un video dura lo que dure)

  // Solo para desarrollo: URL donde la app envía un informe técnico al arrancar
  // (ver tools/log-server.js). Déjalo vacío para desactivarlo.
  diagnostico: '',

  // Solo para el paquete de prueba (tools/deploy.ps1 -Autoprueba): al arrancar la app recorre sola el menú y
  // el panel ◀, cambia de idioma y previsualiza ambientes, e informa por `diagnostico` (js/autoprueba.js).
  autoprueba: false
};
