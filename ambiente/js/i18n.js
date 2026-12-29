// Textos en español, inglés, italiano, francés, alemán, japonés, coreano y chino simplificado.
window.TEXTOS = {
  es: {
    dias: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
    meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
      'septiembre', 'octubre', 'noviembre', 'diciembre'],
    fecha: function (dia, n, mes) { return dia + ', ' + n + ' de ' + mes; },
    diasCortos: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
    mesesCortos: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'],
    fechaCorta: function (dia, n, mes) { return dia + ' ' + n + ' ' + mes; },
    fechaSemana: function (dia, n, mes, sem) { return dia + ' ' + n + ' ' + mes + ' · sem. ' + sem; },
    diasAbrev: ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'],
    am: 'a. m.', pm: 'p. m.',
    clima: {
      despejado: 'Despejado', nocheDespejada: 'Noche despejada', parcial: 'Parcialmente nublado',
      nublado: 'Nublado', niebla: 'Niebla', llovizna: 'Llovizna', lluvia: 'Lluvia', nieve: 'Nieve',
      chubascos: 'Chubascos', nevadas: 'Nevadas', tormenta: 'Tormenta'
    },
    menu: 'Menú',
    ambientes: 'Ambientes',
    ubicacion: 'Ubicación',
    idioma: 'Idioma',
    version: 'Versión',
    creador: 'Creador',
    buscarCiudad: 'Buscar ciudad…',
    escribeCiudad: 'Escribe una ciudad',
    buscando: 'Buscando…',
    sinResultados: 'Sin resultados',
    sinConexion: 'Sin conexión',
    brillo: 'Brillo',
    pistaMenu: 'Presiona ▶ para abrir el menú',
    escenas: { aurora: 'Aurora', minimal: 'Minimal', fotos: 'Fotos' },
    nombreIdioma: 'Español',
    relojClima: 'Reloj y clima',
    tipoReloj: 'Tipo de reloj',
    fuente: 'Fuente',
    tamano: 'Tamaño',
    posicion: 'Posición',
    mostrarFecha: 'Fecha',
    mostrarClima: 'Clima',
    formatoFecha: 'Formato de fecha',
    disenoClima: 'Diseño del clima',
    si: 'Sí', no: 'No',
    opciones: {
      tipo: { digital: 'Digital 24 h', digital12: 'Digital 12 h', porcelana: 'Porcelana', pronostico: 'Pronóstico',
        anillo: 'Anillo', cronografo: 'Cronógrafo', sector: 'Sector', orbital: 'Orbital', numeros: 'Números',
        contorno: 'Contorno', neumorfico: 'Relieve claro', 'neumorfico-oscuro': 'Relieve oscuro' },
      fuente: { sistema: 'Samsung', josefin: 'Geométrica', cormorant: 'Elegante', playfair: 'Clásica',
        quicksand: 'Redondeada', bebas: 'Condensada', spacemono: 'Máquina de escribir' },
      tamano: { pequeno: 'Pequeño', mediano: 'Mediano', grande: 'Grande' },
      posicion: { 'abajo-izq': 'Abajo a la izquierda', 'abajo-der': 'Abajo a la derecha',
        'arriba-izq': 'Arriba a la izquierda', 'arriba-der': 'Arriba a la derecha', centro: 'Centro' },
      formatoFecha: { larga: 'Larga', corta: 'Corta', semana: 'Con número de semana' },
      diseno: { linea: 'Bajo el reloj', tarjeta: 'Tarjeta · 3 días', barra: 'Barra · 5 días', columna: 'Columna · 5 días' }
    },
    detalleDiseno: { linea: 'Clima de ahora, en una línea', tarjeta: 'Junto al reloj',
      barra: 'Arriba o abajo, opuesta al reloj', columna: 'A un costado, opuesta al reloj' },
    crearAmbiente: 'Crear ambiente',
    buscandoFotos: 'Buscando fotos y videos…',
    sinFotos: 'No se encontraron fotos ni videos',
    conectaUsb: 'Conecta una memoria USB con fotos o videos',
    soloEnTv: 'Disponible solo en la TV',
    origen: { usb: 'USB', tv: 'TV' },
    nFotos: function (n) { return n + (n === 1 ? ' foto' : ' fotos'); },
    nVideos: function (n) { return n + (n === 1 ? ' video' : ' videos'); },
    eliminar: function (n) { return 'Eliminar «' + n + '»'; },
    // Crear y editar ambientes propios
    elegirArchivos: 'Elige qué mostrar',
    continuar: 'Continuar',
    nSeleccionados: function (n) { return n + (n === 1 ? ' elegido' : ' elegidos'); },
    nadaElegido: 'Elige al menos una foto o video',
    marcarTodo: 'Elegir todo',
    quitarTodo: 'Quitar todo',
    tipoArchivo: { imagen: 'Foto', video: 'Video' },
    presentacion: 'Presentación',
    modos: { pantalla: 'Pantalla completa', cuadro: 'Cuadro', galeria: 'Galería' },
    modosDetalle: {
      pantalla: 'Fotos y videos a pantalla completa',
      cuadro: 'Una obra enmarcada con paspartú',
      galeria: 'Varias obras enmarcadas en la pared'
    },
    paspartu: 'Paspartú',
    paspartus: { blanco: 'Blanco', crema: 'Crema', negro: 'Negro', gris: 'Gris', verde: 'Verde', azul: 'Azul' },
    misAmbientes: 'Mis ambientes',
    editar: 'Editar',
    eliminarAmbiente: 'Eliminar ambiente',
    confirmarEliminar: 'Pulsa OK otra vez para eliminar',
    creado: function (n) { return 'Ambiente creado: ' + n; },
    eliminado: function (n) { return 'Eliminado: ' + n; },
    misAmbientes: 'Mis ambientes',
    musica: 'Música',
    musicaApagada: 'Apagada',
    sinMusica: 'Sin música',
    pausada: 'En pausa',
    miMusica: 'Mi música (USB)',
    buscandoMusica: 'Buscando música…',
    noHayMusica: 'No se encontró música',
    conectaUsbMusica: 'Conecta una memoria USB con MP3',
    buscarRadio: 'Buscar radio…',
    radios: 'Radios',
    nCanciones: function (n) { return n + (n === 1 ? ' canción' : ' canciones'); },
    errorRadio: function (n) { return 'No se pudo reproducir ' + n; },
    mostrarMusica: 'Música en pantalla',
    grupos: { paisajes: 'Paisajes', animados: 'Fondos animados', arte: 'Arte', espacio: 'Espacio', mios: 'Mis ambientes' },
    nombreApp: 'DeAmbient Mode',
    enPantalla: 'En pantalla',
    pistaEspacio: 'Usa _ o . como espacio · ▶ al final agrega uno',
    cargandoGaleria: 'Cargando galería…',
    sinGaleria: 'No se pudo cargar la galería (sin conexión). Se reintentará.',
    sinVideo: 'No se encontró el video de este ambiente',
    descargandoVideo: function (p) { return 'Descargando a la TV… ' + p + ' %'; },
    videoEnLinea: 'En línea (se descargará a la TV)',
    videoSoloEnLinea: 'En línea',
    seccionVideos: 'Videos',
    guardarVideos: 'Guardar videos en la TV',
    detalleGuardarVideos: 'Apagado: en línea, más espacio',
    // Atenuación
    atenuacion: 'Atenuación',
    noche: 'Noche',
    atenuarDeNoche: 'Atenuar de noche',
    desde: 'Desde',
    hasta: 'Hasta',
    nivel: 'Nivel',
    nivelNoche: 'Brillo de noche',
    nivelInactivo: 'Brillo en reposo',
    sinUsarMando: 'Sin usar el mando',
    despuesDe: 'Atenuar después de',
    desactivada: 'Desactivada',
    pantallaNegra: 'Pantalla negra',
    minutos: function (n) { return n === 60 ? '1 h' : n + ' min'; },
    porcentaje: function (p) { return p + ' %'; },
    // Aviso de brillo: "Brillo 100 % · noche 35 %" y cómo quitar la atenuación nocturna
    brilloNoche: 'noche',
    quitarAtenuacionNoche: 'Pulsa ▲ otra vez para quitar la atenuación esta noche',
    // Orden e intervalo de los ambientes propios
    orden: 'Orden',
    ordenes: { ordenado: 'En orden', aleatorio: 'Aleatorio' },
    cambiarCada: 'Cambiar cada',
    intervalo: function (s) { return s % 60 ? s + ' s' : (s / 60) + ' min'; },
    // Radios favoritas
    favoritas: 'Favoritas',
    anadirFavorita: 'Añadir a favoritas',
    quitarFavorita: 'Quitar de favoritas',
    favoritaAnadida: function (n) { return 'Añadida a favoritas: ' + n; },
    favoritaQuitada: function (n) { return 'Quitada de favoritas: ' + n; },
    reproducir: 'Reproducir',
    subir: 'Mover arriba',
    bajar: 'Mover abajo',
    // Acerca de, agradecimientos y versión nueva
    acercaDe: 'Acerca de',
    agradecimientos: 'Agradecimientos',
    graciasApps2Samsung: 'Añadió DeAmbient Mode al catálogo comunitario de Apps2Samsung',
    graciasItaliano: 'Traducción al italiano',
    graciasCodigo: 'Aportes de código',
    versionNueva: function (v) { return 'Hay una versión nueva: ' + v; },
    comoActualizar: 'Se actualiza con Apps2Samsung o desde el PC',
    buscarDeNuevo: 'Buscar de nuevo',
    // Panel de la obra (◀): ajustes del paspartú, marco e información
    modosArte: { completa: 'Entera', enmarcada: 'Enmarcada' },
    grosorPaspartu: 'Grosor del paspartú',
    grosores: { fino: 'Fino', medio: 'Medio', grueso: 'Grueso' },
    marco: 'Marco',
    marcos: { ninguno: 'Sin marco', negro: 'Negro', blanco: 'Blanco', madera: 'Madera', dorado: 'Dorado' },
    infoObra: 'Información de la obra',
    infoAutor: 'Autor',
    infoFecha: 'Fecha',
    infoLicencia: 'Licencia',
    infoProcedencia: 'Procedencia',
    sinInfo: 'Sin información de esta obra',
    sinAjustes: 'Este ambiente no tiene ajustes',
    licencias: { cc0: 'Dominio público (CC0)', nasa: 'Dominio público (NASA)', pixabay: 'Licencia de contenido de Pixabay' },
    // Aviso de fondo-quieto.js (1.8.2) cuando la TV no puede con video y radio a la vez
    sinDecodificador: 'Esta TV no puede reproducir el video y esta emisora a la vez: se muestra la aurora mientras suene',
    // ---- 1.10.0: descargar contenido, Mis fotos y álbumes ----
    misFotos: 'Mis fotos',
    misFotosDetalle: 'Favoritas, álbumes y descargadas',
    administrarFotos: 'Administrar fotos',
    infoMuseo: 'Museo',
    reducidas: function (n) { return n === 1 ? '1 foto reducida al tamaño de la pantalla' : n + ' fotos reducidas al tamaño de la pantalla'; },
    infoReducida: 'Reducida al guardar',
    via: function (s) { return 'vía ' + s; },
    crearAlbum: 'Crear álbum',
    albumDetalle: 'Fotos del USB y descargadas',
    album: 'Álbum',
    albumSinArchivos: 'No se pudo abrir ninguna foto de este álbum (¿falta el USB?)',
    errorAnimacion: 'No se pudo abrir esta animación',
    seccionDescargas: 'Descargas',
    descargarContenido: 'Descargar contenido',
    direccionWeb: 'Dirección web…',
    pistaDireccion: 'Escribe la dirección y pulsa OK para descargar',
    fases: { conectando: 'Conectando…', descargando: 'Descargando…', validando: 'Comprobando…', reduciendo: 'Reduciendo…' },
    archivoDe: function (i, n) { return 'Archivo ' + i + ' de ' + n; },
    total: 'Total',
    cancelarDescarga: 'Cancelar descarga',
    cancelando: 'Cancelando…',
    queDescargar: '¿Qué puedo descargar?',
    loDescargado: 'Lo descargado',
    nada: 'Nada',
    nElementos: function (n) { return n + (n === 1 ? ' elemento' : ' elementos'); },
    nadaDescargado: 'Aún no hay nada descargado',
    misFuentes: 'Mis direcciones',
    descargarDeNuevo: 'Descargar de nuevo',
    borrarLoDescargado: 'Borrar lo descargado',
    olvidarDireccion: 'Olvidar esta dirección',
    borrarTodoDescargado: 'Borrar todo lo descargado',
    todoBorrado: 'Se borró todo lo descargado',
    eliminarDescargado: 'Eliminar de la TV',
    destino: { foto: 'Arte → Mis fotos', animado: 'Fondos animados', lottie: 'Fondos animados', video: 'Ambientes → Mis videos' },
    destinoCorto: { foto: 'Foto', animado: 'Animación', lottie: 'Animación', video: 'Video' },
    infoDestino: 'Dónde se ve',
    infoTamano: 'Tamaño',
    nombreFormato: { jpg: 'JPG', png: 'PNG', webp: 'WebP', 'webp-anim': 'WebP animado', json: 'Lottie', mp4: 'MP4' },
    fotosDescargadas: 'Descargadas',
    fotosUsb: 'Del USB',
    sinFavoritas: 'Aún no hay favoritas',
    sinFotosLista: 'No hay fotos',
    pistaFavoritas: 'OK pone o quita ★ · ▶ opciones',
    soloFavoritas: 'Elegir solo favoritas',
    sinFotosAlbum: 'No hay fotos para el álbum',
    grupoMisVideos: 'Mis videos',
    descargadoOk: function (n) { return 'Descargado: ' + n + (n === 1 ? ' elemento' : ' elementos'); },
    algunosFallaron: function (n) { return n + (n === 1 ? ' no se pudo descargar' : ' no se pudieron descargar'); },
    errDescarga: {
      ocupado: 'Ya hay una descarga en curso', cancelada: 'Descarga cancelada',
      drive: 'Google Drive devolvió una página en vez del archivo: suele pasar con archivos grandes',
      vacia: 'Escribe una dirección', url: 'La dirección no es válida', https: 'La dirección debe empezar por https://',
      pagina: 'Eso es una página web: usa el enlace directo al archivo', html: 'Esa dirección es una página web, no un archivo',
      tipo: 'Tipo de archivo no admitido', pixeles: 'La foto es demasiado grande para la TV',
      noH264: 'El video debe ser MP4 con H.264', videoGrande: 'El video supera 1920×1080', videoNoSoporta: 'Esta TV no puede reproducir ese video',
      lottie: 'Animación Lottie no válida', coleccion: 'Archivo de colección no válido', guardar: 'No se pudo guardar en la TV',
      red: 'No se pudo descargar: sin conexión o dirección caída'
    },
    errEspacio: function (n, l) { return 'Poco espacio en la TV: el archivo pesa ' + n + ' MB y quedan ' + l + ' MB'; },
    errGrande: function (mb) { return 'Archivo demasiado grande' + (mb ? ' (' + mb + ' MB)' : ''); },
    ayuda: {
      fuentes: 'Fuentes recomendadas',
      listaFuentes: [['GitHub y jsDelivr', 'Colecciones y archivos pequeños'], ['Internet Archive', 'Archivos grandes de dominio público'], ['Cloudflare R2', 'Tu propio almacenamiento']],
      formatos: 'Formatos',
      listaFormatos: [['Fotos', 'JPG, PNG y WebP'], ['Animaciones', 'WebP animado y Lottie (JSON)'], ['Video', 'MP4 H.264 hasta 1920×1080'], ['Colección', 'Archivo .json con varios elementos']],
      enlaces: 'Enlaces de compartir',
      drive: 'Google Drive y Dropbox', driveDetalle: 'Se convierten solos. Drive falla con archivos grandes',
      seguridad: 'Solo archivos', seguridadDetalle: 'Nunca se guarda ni se ejecuta código (HTML o JavaScript)'
    },
    // Mis equipos (1.10.0): tarjeta con el próximo partido y el marcador en vivo
    misEquipos: 'Mis equipos',
    anadirEquipo: 'Añadir equipo',
    mostrarTarjeta: 'Mostrar tarjeta',
    maximoEquipos: 'Máximo 3 equipos',
    quitarEquipo: 'Quitar equipo',
    deporte: 'Deporte',
    deportes: { futbol: 'Fútbol', baloncesto: 'Baloncesto', americano: 'Fútbol americano', beisbol: 'Béisbol', hockey: 'Hockey sobre hielo' },
    nEquipos: function (n) { return n + (n === 1 ? ' equipo' : ' equipos'); },
    ninguno: 'Ninguno',
    pistaEquipos: 'Próximo partido y marcador en vivo',
    datosEspn: 'Datos de ESPN (no oficial)',
    equipoAnadido: function (n) { return 'Equipo añadido: ' + n; },
    equipoQuitado: function (n) { return 'Equipo quitado: ' + n; },
    reintentar: 'Reintentar',
    hoy: 'Hoy',
    manana: 'Mañana',
    vs: 'vs',
    enVivo: 'EN VIVO',
    finalPartido: 'Final',
    aplazado: 'Aplazado',
    descanso: 'Descanso',
    prorroga: 'Prórroga',
    cuarto: function (n) { return 'C' + n; },
    tercio: function (n) { return 'T' + n; }
  },
  en: {
    dias: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    meses: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
      'September', 'October', 'November', 'December'],
    fecha: function (dia, n, mes) { return dia + ', ' + mes + ' ' + n; },
    diasCortos: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    mesesCortos: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    fechaCorta: function (dia, n, mes) { return dia + ', ' + mes + ' ' + n; },
    fechaSemana: function (dia, n, mes, sem) { return dia + ', ' + mes + ' ' + n + ' · wk ' + sem; },
    diasAbrev: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
    am: 'AM', pm: 'PM',
    clima: {
      despejado: 'Clear', nocheDespejada: 'Clear night', parcial: 'Partly cloudy',
      nublado: 'Cloudy', niebla: 'Fog', llovizna: 'Drizzle', lluvia: 'Rain', nieve: 'Snow',
      chubascos: 'Showers', nevadas: 'Snow showers', tormenta: 'Thunderstorm'
    },
    menu: 'Menu',
    ambientes: 'Ambiences',
    ubicacion: 'Location',
    idioma: 'Language',
    version: 'Version',
    creador: 'Creator',
    buscarCiudad: 'Search city…',
    escribeCiudad: 'Type a city',
    buscando: 'Searching…',
    sinResultados: 'No results',
    sinConexion: 'No connection',
    brillo: 'Brightness',
    pistaMenu: 'Press ▶ to open the menu',
    escenas: { aurora: 'Aurora', minimal: 'Minimal', fotos: 'Photos' },
    nombreIdioma: 'English',
    relojClima: 'Clock & weather',
    tipoReloj: 'Clock style',
    fuente: 'Font',
    tamano: 'Size',
    posicion: 'Position',
    mostrarFecha: 'Date',
    mostrarClima: 'Weather',
    formatoFecha: 'Date format',
    disenoClima: 'Weather layout',
    si: 'On', no: 'Off',
    opciones: {
      tipo: { digital: 'Digital 24 h', digital12: 'Digital 12 h', porcelana: 'Porcelain', pronostico: 'Forecast',
        anillo: 'Ring', cronografo: 'Chronograph', sector: 'Sector', orbital: 'Orbital', numeros: 'Numerals',
        contorno: 'Outline', neumorfico: 'Soft light', 'neumorfico-oscuro': 'Soft dark' },
      fuente: { sistema: 'Samsung', josefin: 'Geometric', cormorant: 'Elegant', playfair: 'Classic',
        quicksand: 'Rounded', bebas: 'Condensed', spacemono: 'Typewriter' },
      tamano: { pequeno: 'Small', mediano: 'Medium', grande: 'Large' },
      posicion: { 'abajo-izq': 'Bottom left', 'abajo-der': 'Bottom right',
        'arriba-izq': 'Top left', 'arriba-der': 'Top right', centro: 'Center' },
      formatoFecha: { larga: 'Long', corta: 'Short', semana: 'With week number' },
      diseno: { linea: 'Under the clock', tarjeta: 'Card · 3 days', barra: 'Bar · 5 days', columna: 'Column · 5 days' }
    },
    detalleDiseno: { linea: 'Current weather, one line', tarjeta: 'Next to the clock',
      barra: 'Top or bottom, opposite the clock', columna: 'On one side, opposite the clock' },
    crearAmbiente: 'Create ambience',
    buscandoFotos: 'Looking for photos and videos…',
    sinFotos: 'No photos or videos found',
    conectaUsb: 'Plug in a USB drive with photos or videos',
    soloEnTv: 'Only available on the TV',
    origen: { usb: 'USB', tv: 'TV' },
    nFotos: function (n) { return n + (n === 1 ? ' photo' : ' photos'); },
    nVideos: function (n) { return n + (n === 1 ? ' video' : ' videos'); },
    eliminar: function (n) { return 'Delete “' + n + '”'; },
    // Create and edit your own ambiences
    elegirArchivos: 'Choose what to show',
    continuar: 'Continue',
    nSeleccionados: function (n) { return n + ' selected'; },
    nadaElegido: 'Choose at least one photo or video',
    marcarTodo: 'Select all',
    quitarTodo: 'Clear all',
    tipoArchivo: { imagen: 'Photo', video: 'Video' },
    presentacion: 'Presentation',
    modos: { pantalla: 'Full screen', cuadro: 'Framed', galeria: 'Gallery wall' },
    modosDetalle: {
      pantalla: 'Photos and videos full screen',
      cuadro: 'One framed piece with a mat',
      galeria: 'Several framed pieces on the wall'
    },
    paspartu: 'Mat',
    paspartus: { blanco: 'White', crema: 'Cream', negro: 'Black', gris: 'Grey', verde: 'Green', azul: 'Blue' },
    misAmbientes: 'My ambiences',
    editar: 'Edit',
    eliminarAmbiente: 'Delete ambience',
    confirmarEliminar: 'Press OK again to delete',
    creado: function (n) { return 'Ambience created: ' + n; },
    eliminado: function (n) { return 'Deleted: ' + n; },
    misAmbientes: 'My ambiences',
    musica: 'Music',
    musicaApagada: 'Off',
    sinMusica: 'No music',
    pausada: 'Paused',
    miMusica: 'My music (USB)',
    buscandoMusica: 'Looking for music…',
    noHayMusica: 'No music found',
    conectaUsbMusica: 'Plug in a USB drive with MP3s',
    buscarRadio: 'Search radio…',
    radios: 'Radio stations',
    nCanciones: function (n) { return n + (n === 1 ? ' song' : ' songs'); },
    errorRadio: function (n) { return 'Could not play ' + n; },
    mostrarMusica: 'Music on screen',
    grupos: { paisajes: 'Landscapes', animados: 'Animated backgrounds', arte: 'Art', espacio: 'Space', mios: 'My ambiences' },
    nombreApp: 'DeAmbient Mode',
    enPantalla: 'On screen',
    pistaEspacio: 'Use _ or . for a space · ▶ at the end adds one',
    cargandoGaleria: 'Loading gallery…',
    sinGaleria: 'Could not load the gallery (no connection). Retrying.',
    sinVideo: 'The video for this ambience was not found',
    descargandoVideo: function (p) { return 'Downloading to the TV… ' + p + '%'; },
    videoEnLinea: 'Streaming (will be saved to the TV)',
    videoSoloEnLinea: 'Streaming',
    seccionVideos: 'Videos',
    guardarVideos: 'Save videos to the TV',
    detalleGuardarVideos: 'Off: streams, frees up space',
    // Dimming
    atenuacion: 'Dimming',
    noche: 'Night',
    atenuarDeNoche: 'Dim at night',
    desde: 'From',
    hasta: 'Until',
    nivel: 'Level',
    nivelNoche: 'Night brightness',
    nivelInactivo: 'Idle brightness',
    sinUsarMando: 'Without using the remote',
    despuesDe: 'Dim after',
    desactivada: 'Off',
    pantallaNegra: 'Black screen',
    minutos: function (n) { return n === 60 ? '1 h' : n + ' min'; },
    porcentaje: function (p) { return p + '%'; },
    // Brightness notice: "Brightness 100% · night 35%" and how to lift night dimming
    brilloNoche: 'night',
    quitarAtenuacionNoche: 'Press ▲ again to remove dimming for tonight',
    // Order and interval of your own ambiences
    orden: 'Order',
    ordenes: { ordenado: 'In order', aleatorio: 'Random' },
    cambiarCada: 'Change every',
    intervalo: function (s) { return s % 60 ? s + ' s' : (s / 60) + ' min'; },
    // Favourite radio stations
    favoritas: 'Favourites',
    anadirFavorita: 'Add to favourites',
    quitarFavorita: 'Remove from favourites',
    favoritaAnadida: function (n) { return 'Added to favourites: ' + n; },
    favoritaQuitada: function (n) { return 'Removed from favourites: ' + n; },
    reproducir: 'Play',
    subir: 'Move up',
    bajar: 'Move down',
    // Acerca de, agradecimientos y versión nueva
    acercaDe: 'About',
    agradecimientos: 'Thanks',
    graciasApps2Samsung: 'Added DeAmbient Mode to the Apps2Samsung community catalogue',
    graciasItaliano: 'Italian translation',
    graciasCodigo: 'Code contributions',
    versionNueva: function (v) { return 'A new version is available: ' + v; },
    comoActualizar: 'Update with Apps2Samsung or from your PC',
    buscarDeNuevo: 'Search again',
    // Panel de la obra (◀): ajustes del paspartú, marco e información
    modosArte: { completa: 'Whole', enmarcada: 'Framed' },
    grosorPaspartu: 'Mat width',
    grosores: { fino: 'Thin', medio: 'Medium', grueso: 'Thick' },
    marco: 'Frame',
    marcos: { ninguno: 'No frame', negro: 'Black', blanco: 'White', madera: 'Wood', dorado: 'Gold' },
    infoObra: 'About this work',
    infoAutor: 'Artist',
    infoFecha: 'Date',
    infoLicencia: 'License',
    infoProcedencia: 'Source',
    sinInfo: 'No information for this work',
    sinAjustes: 'This ambience has no settings',
    licencias: { cc0: 'Public domain (CC0)', nasa: 'Public domain (NASA)', pixabay: 'Pixabay Content License' },
    // Aviso de fondo-quieto.js (1.8.2) cuando la TV no puede con video y radio a la vez
    sinDecodificador: 'This TV cannot play the video and this station at the same time: showing the aurora while it plays',
    // ---- 1.10.0: descargar contenido, Mis fotos y álbumes ----
    misFotos: 'My photos',
    misFotosDetalle: 'Favourites, albums and downloaded',
    administrarFotos: 'Manage photos',
    infoMuseo: 'Museum',
    reducidas: function (n) { return n === 1 ? '1 photo resized to the screen size' : n + ' photos resized to the screen size'; },
    infoReducida: 'Resized when saved',
    via: function (s) { return 'via ' + s; },
    crearAlbum: 'Create album',
    albumDetalle: 'Mixes USB and downloaded photos',
    album: 'Album',
    albumSinArchivos: 'No photo in this album could be opened (is the USB missing?)',
    errorAnimacion: 'This animation could not be opened',
    seccionDescargas: 'Downloads',
    descargarContenido: 'Download content',
    direccionWeb: 'Web address…',
    pistaDireccion: 'Type the address and press OK to download',
    fases: { conectando: 'Connecting…', descargando: 'Downloading…', validando: 'Checking…', reduciendo: 'Resizing…' },
    archivoDe: function (i, n) { return 'File ' + i + ' of ' + n; },
    total: 'Total',
    cancelarDescarga: 'Cancel download',
    cancelando: 'Cancelling…',
    queDescargar: 'What can I download?',
    loDescargado: 'Downloaded',
    nada: 'Nothing',
    nElementos: function (n) { return n + (n === 1 ? ' item' : ' items'); },
    nadaDescargado: 'Nothing downloaded yet',
    misFuentes: 'My addresses',
    descargarDeNuevo: 'Download again',
    borrarLoDescargado: 'Delete what was downloaded',
    olvidarDireccion: 'Forget this address',
    borrarTodoDescargado: 'Delete everything downloaded',
    todoBorrado: 'Everything downloaded was deleted',
    eliminarDescargado: 'Delete from the TV',
    destino: { foto: 'Art → My photos', animado: 'Animated backgrounds', lottie: 'Animated backgrounds', video: 'Ambiences → My videos' },
    destinoCorto: { foto: 'Photo', animado: 'Animation', lottie: 'Animation', video: 'Video' },
    infoDestino: 'Where to see it',
    infoTamano: 'Size',
    nombreFormato: { jpg: 'JPG', png: 'PNG', webp: 'WebP', 'webp-anim': 'Animated WebP', json: 'Lottie', mp4: 'MP4' },
    fotosDescargadas: 'Downloaded',
    fotosUsb: 'From the USB',
    sinFavoritas: 'No favourites yet',
    sinFotosLista: 'No photos',
    pistaFavoritas: 'OK adds or removes ★ · ▶ options',
    soloFavoritas: 'Choose favourites only',
    sinFotosAlbum: 'No photos for the album',
    grupoMisVideos: 'My videos',
    descargadoOk: function (n) { return 'Downloaded: ' + n + (n === 1 ? ' item' : ' items'); },
    algunosFallaron: function (n) { return n + (n === 1 ? ' could not be downloaded' : ' could not be downloaded'); },
    errDescarga: {
      ocupado: 'A download is already running', cancelada: 'Download cancelled',
      drive: 'Google Drive returned a page instead of the file: it often happens with big files',
      vacia: 'Type an address', url: 'The address is not valid', https: 'The address must start with https://',
      pagina: 'That is a web page: use the direct link to the file', html: 'That address is a web page, not a file',
      tipo: 'File type not supported', pixeles: 'The photo is too big for the TV',
      noH264: 'The video must be MP4 with H.264', videoGrande: 'The video is larger than 1920×1080', videoNoSoporta: 'This TV cannot play that video',
      lottie: 'Not a valid Lottie animation', coleccion: 'Not a valid collection file', guardar: 'Could not save to the TV',
      red: 'Could not download: no connection or the address is down'
    },
    errEspacio: function (n, l) { return 'Not enough space on the TV: the file is ' + n + ' MB and ' + l + ' MB are left'; },
    errGrande: function (mb) { return 'File too big' + (mb ? ' (' + mb + ' MB)' : ''); },
    ayuda: {
      fuentes: 'Recommended sources',
      listaFuentes: [['GitHub and jsDelivr', 'Collections and small files'], ['Internet Archive', 'Big public-domain files'], ['Cloudflare R2', 'Your own storage']],
      formatos: 'Formats',
      listaFormatos: [['Photos', 'JPG, PNG and WebP'], ['Animations', 'Animated WebP and Lottie (JSON)'], ['Video', 'MP4 H.264 up to 1920×1080'], ['Collection', '.json file with several items']],
      enlaces: 'Share links',
      drive: 'Google Drive and Dropbox', driveDetalle: 'Converted automatically. Drive fails with big files',
      seguridad: 'Files only', seguridadDetalle: 'Code (HTML or JavaScript) is never saved or run'
    },
    // Mis equipos (1.10.0): tarjeta con el próximo partido y el marcador en vivo
    misEquipos: 'My teams',
    anadirEquipo: 'Add team',
    mostrarTarjeta: 'Show card',
    maximoEquipos: 'Up to 3 teams',
    quitarEquipo: 'Remove team',
    deporte: 'Sport',
    deportes: { futbol: 'Football', baloncesto: 'Basketball', americano: 'American football', beisbol: 'Baseball', hockey: 'Ice hockey' },
    nEquipos: function (n) { return n + (n === 1 ? ' team' : ' teams'); },
    ninguno: 'None',
    pistaEquipos: 'Next match and live score',
    datosEspn: 'Data from ESPN (unofficial)',
    equipoAnadido: function (n) { return 'Team added: ' + n; },
    equipoQuitado: function (n) { return 'Team removed: ' + n; },
    reintentar: 'Retry',
    hoy: 'Today',
    manana: 'Tomorrow',
    vs: 'vs',
    enVivo: 'LIVE',
    finalPartido: 'Final',
    aplazado: 'Postponed',
    descanso: 'Half-time',
    prorroga: 'OT',
    cuarto: function (n) { return 'Q' + n; },
    tercio: function (n) { return 'P' + n; }
  },
  // Italiano: traducción de konqueror81 (issue #1). Las claves marcadas «TODO revisión de konqueror81»
  // las añadió después Claude (atenuación, brillo, orden/intervalo y favoritas): pendientes de revisión.
  it: {
    dias: ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'],
    meses: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto',
      'settembre', 'ottobre', 'novembre', 'dicembre'],
    fecha: function (dia, n, mes) { return dia + ' ' + (n === 1 ? '1°' : n) + ' ' + mes; },
    diasCortos: ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'],
    mesesCortos: ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'],
    fechaCorta: function (dia, n, mes) { return dia + ' ' + (n === 1 ? '1°' : n) + ' ' + mes; },
    fechaSemana: function (dia, n, mes, sem) { return dia + ' ' + (n === 1 ? '1°' : n) + ' ' + mes + ' · sett. ' + sem; },
    diasAbrev: ['DOM', 'LUN', 'MAR', 'MER', 'GIO', 'VEN', 'SAB'],
    am: 'AM', pm: 'PM',
    clima: {
      despejado: 'Sereno', nocheDespejada: 'Notte serena', parcial: 'Parzialmente nuvoloso',
      nublado: 'Nuvoloso', niebla: 'Nebbia', llovizna: 'Pioviggine', lluvia: 'Pioggia', nieve: 'Neve',
      chubascos: 'Rovesci', nevadas: 'Rovesci di neve', tormenta: 'Temporale'
    },
    menu: 'Menu',
    ambientes: 'Ambienti',
    ubicacion: 'Località',
    idioma: 'Lingua',
    version: 'Versione',
    creador: 'Autore',
    buscarCiudad: 'Cerca città…',
    escribeCiudad: 'Scrivi una città',
    buscando: 'Ricerca in corso…',
    sinResultados: 'Nessun risultato',
    sinConexion: 'Nessuna connessione',
    brillo: 'Luminosità',
    pistaMenu: 'Premi ▶ per aprire il menu',
    escenas: { aurora: 'Aurora', minimal: 'Minimal', fotos: 'Foto' },
    nombreIdioma: 'Italiano',
    relojClima: 'Orologio e meteo',
    tipoReloj: 'Tipo di orologio',
    fuente: 'Carattere',
    tamano: 'Dimensione',
    posicion: 'Posizione',
    mostrarFecha: 'Data',
    mostrarClima: 'Meteo',
    formatoFecha: 'Formato data',
    disenoClima: 'Layout del meteo',
    si: 'Sì', no: 'No',
    opciones: {
      tipo: { digital: 'Digitale 24 h', digital12: 'Digitale 12 h', porcelana: 'Porcellana', pronostico: 'Previsioni',
        anillo: 'Anello', cronografo: 'Cronografo', sector: 'Settore', orbital: 'Orbitale', numeros: 'Numeri',
        contorno: 'Contorno', neumorfico: 'Rilievo chiaro', 'neumorfico-oscuro': 'Rilievo scuro' },
      fuente: { sistema: 'Samsung', josefin: 'Geometrico', cormorant: 'Elegante', playfair: 'Classico',
        quicksand: 'Arrotondato', bebas: 'Condensato', spacemono: 'Macchina da scrivere' },
      tamano: { pequeno: 'Piccolo', mediano: 'Medio', grande: 'Grande' },
      posicion: { 'abajo-izq': 'In basso a sinistra', 'abajo-der': 'In basso a destra',
        'arriba-izq': 'In alto a sinistra', 'arriba-der': 'In alto a destra', centro: 'Centro' },
      formatoFecha: { larga: 'Estesa', corta: 'Breve', semana: 'Con settimana' },
      diseno: { linea: "Sotto l'orologio", tarjeta: 'Card · 3 giorni', barra: 'Barra · 5 giorni', columna: 'Colonna · 5 giorni' }
    },
    detalleDiseno: { linea: 'Meteo attuale, su una riga', tarjeta: "Accanto all'orologio",
      barra: "In alto o in basso, opposta all'orologio", columna: "Su un lato, opposta all'orologio" },
    crearAmbiente: 'Crea ambiente',
    buscandoFotos: 'Ricerca di foto e video…',
    sinFotos: 'Nessuna foto o video trovato',
    conectaUsb: 'Collega una USB con foto o video',
    soloEnTv: 'Disponibile solo sulla TV',
    origen: { usb: 'USB', tv: 'TV' },
    nFotos: function (n) { return n + ' foto'; },
    nVideos: function (n) { return n + ' video'; },
    eliminar: function (n) { return 'Elimina «' + n + '»'; },
    // Crea e modifica i tuoi ambienti
    elegirArchivos: 'Scegli cosa mostrare',
    continuar: 'Continua',
    nSeleccionados: function (n) { return n + (n === 1 ? ' selezionato' : ' selezionati'); },
    nadaElegido: 'Scegli almeno una foto o un video',
    marcarTodo: 'Seleziona tutto',
    quitarTodo: 'Deseleziona tutto',
    tipoArchivo: { imagen: 'Foto', video: 'Video' },
    presentacion: 'Presentazione',
    modos: { pantalla: 'Schermo intero', cuadro: 'Quadro', galeria: 'Galleria' },
    modosDetalle: {
      pantalla: 'Foto e video a schermo intero',
      cuadro: "Un'opera incorniciata con passepartout",
      galeria: 'Più opere incorniciate alla parete'
    },
    paspartu: 'Passepartout',
    paspartus: { blanco: 'Bianco', crema: 'Crema', negro: 'Nero', gris: 'Grigio', verde: 'Verde', azul: 'Blu' },
    misAmbientes: 'I miei ambienti',
    editar: 'Modifica',
    eliminarAmbiente: 'Elimina ambiente',
    confirmarEliminar: 'Premi ancora OK per eliminare',
    creado: function (n) { return 'Ambiente creato: ' + n; },
    eliminado: function (n) { return 'Eliminato: ' + n; },
    musica: 'Musica',
    musicaApagada: 'Spenta',
    sinMusica: 'Nessuna musica',
    pausada: 'In pausa',
    miMusica: 'La mia musica (USB)',
    buscandoMusica: 'Ricerca della musica…',
    noHayMusica: 'Nessuna musica trovata',
    conectaUsbMusica: 'Collega una chiavetta USB con MP3',
    buscarRadio: 'Cerca radio…',
    radios: 'Radio',
    nCanciones: function (n) { return n + (n === 1 ? ' brano' : ' brani'); },
    errorRadio: function (n) { return 'Impossibile riprodurre ' + n; },
    mostrarMusica: 'Musica sullo schermo',
    grupos: { paisajes: 'Paesaggi', animados: 'Sfondi animati', arte: 'Arte', espacio: 'Spazio', mios: 'I miei ambienti' },
    nombreApp: 'DeAmbient Mode',
    enPantalla: 'Sullo schermo',
    pistaEspacio: 'Usa _ o . come spazio · ▶ alla fine ne aggiunge uno',
    cargandoGaleria: 'Caricamento della galleria…',
    sinGaleria: 'Impossibile caricare la galleria (nessuna connessione). Nuovo tentativo a breve.',
    sinVideo: 'Il video di questo ambiente non è stato trovato',
    descargandoVideo: function (p) { return 'Download sulla TV… ' + p + '%'; },
    videoEnLinea: 'In streaming (verrà salvato sulla TV)',
    // TODO revisión de konqueror81: guardar videos en la TV (1.8.3)
    videoSoloEnLinea: 'In streaming',
    seccionVideos: 'Video',
    guardarVideos: 'Salva i video sulla TV',
    detalleGuardarVideos: 'Off: in streaming, più spazio',
    // TODO revisión de konqueror81: atenuación
    atenuacion: 'Attenuazione',
    noche: 'Notte',
    atenuarDeNoche: 'Attenua di notte',
    desde: 'Dalle',
    hasta: 'Alle',
    nivel: 'Livello',
    nivelNoche: 'Luminosità notturna',
    nivelInactivo: 'Luminosità a riposo',
    sinUsarMando: 'Senza usare il telecomando',
    despuesDe: 'Attenua dopo',
    desactivada: 'Disattivata',
    pantallaNegra: 'Schermo nero',
    minutos: function (n) { return n === 60 ? '1 h' : n + ' min'; },
    porcentaje: function (p) { return p + '%'; },
    // TODO revisión de konqueror81: aviso de luminosità
    brilloNoche: 'notte',
    quitarAtenuacionNoche: "Premi ancora ▲ per disattivare l'attenuazione per stanotte",
    // TODO revisión de konqueror81: ordine e intervallo degli ambienti personali
    orden: 'Ordine',
    ordenes: { ordenado: 'In ordine', aleatorio: 'Casuale' },
    cambiarCada: 'Cambia ogni',
    intervalo: function (s) { return s % 60 ? s + ' s' : (s / 60) + ' min'; },
    // TODO revisión de konqueror81: radio preferite
    favoritas: 'Preferite',
    anadirFavorita: 'Aggiungi ai preferiti',
    quitarFavorita: 'Rimuovi dai preferiti',
    favoritaAnadida: function (n) { return 'Aggiunta ai preferiti: ' + n; },
    favoritaQuitada: function (n) { return 'Rimossa dai preferiti: ' + n; },
    reproducir: 'Riproduci',
    subir: 'Sposta su',
    bajar: 'Sposta giù',
    // TODO revisión de konqueror81: Acerca de, agradecimientos y versión nueva
    acercaDe: 'Informazioni',
    agradecimientos: 'Ringraziamenti',
    graciasApps2Samsung: 'Ha aggiunto DeAmbient Mode al catalogo della community di Apps2Samsung',
    graciasItaliano: 'Traduzione in italiano',
    graciasCodigo: 'Contributi al codice',
    versionNueva: function (v) { return 'È disponibile una nuova versione: ' + v; },
    comoActualizar: 'Aggiorna con Apps2Samsung o dal PC',
    buscarDeNuevo: 'Cerca di nuovo',
    // TODO revisión de konqueror81: panel de la obra (◀), marco e información
    modosArte: { completa: 'Intera', enmarcada: 'Incorniciata' },
    grosorPaspartu: 'Spessore del passepartout',
    grosores: { fino: 'Sottile', medio: 'Medio', grueso: 'Spesso' },
    marco: 'Cornice',
    marcos: { ninguno: 'Senza cornice', negro: 'Nera', blanco: 'Bianca', madera: 'Legno', dorado: 'Dorata' },
    infoObra: 'Informazioni sull\'opera',
    infoAutor: 'Autore',
    infoFecha: 'Data',
    infoLicencia: 'Licenza',
    infoProcedencia: 'Fonte',
    sinInfo: 'Nessuna informazione su quest\'opera',
    sinAjustes: 'Questo ambiente non ha impostazioni',
    licencias: { cc0: 'Pubblico dominio (CC0)', nasa: 'Pubblico dominio (NASA)', pixabay: 'Licenza dei contenuti Pixabay' },
    // TODO revisión de konqueror81: aviso de fondo-quieto.js (1.8.2)
    sinDecodificador: 'La TV non può riprodurre insieme il video e la stazione: finché suona, si vede l\'aurora',
    // ---- 1.10.0: descargar contenido, Mis fotos y álbumes ---- // TODO revisión
    misFotos: 'Le mie foto', // TODO revisión
    misFotosDetalle: 'Preferite, album e scaricate', // TODO revisión
    administrarFotos: 'Gestisci foto', // TODO revisión
    infoMuseo: 'Museo', // TODO revisión
    reducidas: function (n) { return n === 1 ? '1 foto ridotta alle dimensioni dello schermo' : n + ' foto ridotte alle dimensioni dello schermo'; }, // TODO revisión
    infoReducida: 'Ridotta al salvataggio', // TODO revisión
    via: function (s) { return 'tramite ' + s; }, // TODO revisión
    crearAlbum: 'Crea album', // TODO revisión
    albumDetalle: 'Unisce foto della USB e scaricate', // TODO revisión
    album: 'Album', // TODO revisión
    albumSinArchivos: 'Nessuna foto di questo album si apre (manca la USB?)', // TODO revisión
    errorAnimacion: 'Impossibile aprire questa animazione', // TODO revisión
    seccionDescargas: 'Download', // TODO revisión
    descargarContenido: 'Scarica contenuti', // TODO revisión
    direccionWeb: 'Indirizzo web…', // TODO revisión
    pistaDireccion: 'Scrivi l\'indirizzo e premi OK per scaricare', // TODO revisión
    fases: { conectando: 'Connessione…', descargando: 'Download in corso…', validando: 'Verifica…', reduciendo: 'Riduzione…' }, // TODO revisión
    archivoDe: function (i, n) { return 'File ' + i + ' di ' + n; }, // TODO revisión
    total: 'Totale', // TODO revisión
    cancelarDescarga: 'Annulla download', // TODO revisión
    cancelando: 'Annullamento…', // TODO revisión
    queDescargar: 'Cosa posso scaricare?', // TODO revisión
    loDescargado: 'Scaricati', // TODO revisión
    nada: 'Niente', // TODO revisión
    nElementos: function (n) { return n + (n === 1 ? ' elemento' : ' elementi'); }, // TODO revisión
    nadaDescargado: 'Non hai ancora scaricato nulla', // TODO revisión
    misFuentes: 'I miei indirizzi', // TODO revisión
    descargarDeNuevo: 'Scarica di nuovo', // TODO revisión
    borrarLoDescargado: 'Elimina i file scaricati', // TODO revisión
    olvidarDireccion: 'Dimentica questo indirizzo', // TODO revisión
    borrarTodoDescargado: 'Elimina tutto ciò che è scaricato', // TODO revisión
    todoBorrado: 'Tutto ciò che era scaricato è stato eliminato', // TODO revisión
    eliminarDescargado: 'Elimina dalla TV', // TODO revisión
    destino: { foto: 'Arte → Le mie foto', animado: 'Sfondi animati', lottie: 'Sfondi animati', video: 'Ambienti → I miei video' }, // TODO revisión
    destinoCorto: { foto: 'Foto', animado: 'Animazione', lottie: 'Animazione', video: 'Video' }, // TODO revisión
    infoDestino: 'Dove si vede', // TODO revisión
    infoTamano: 'Dimensione', // TODO revisión
    nombreFormato: { jpg: 'JPG', png: 'PNG', webp: 'WebP', 'webp-anim': 'WebP animato', json: 'Lottie', mp4: 'MP4' }, // TODO revisión
    fotosDescargadas: 'Scaricate', // TODO revisión
    fotosUsb: 'Dalla USB', // TODO revisión
    sinFavoritas: 'Nessuna preferita', // TODO revisión
    sinFotosLista: 'Nessuna foto', // TODO revisión
    pistaFavoritas: 'OK aggiunge o toglie ★ · ▶ opzioni', // TODO revisión
    soloFavoritas: 'Scegli solo le preferite', // TODO revisión
    sinFotosAlbum: 'Nessuna foto per l\'album', // TODO revisión
    grupoMisVideos: 'I miei video', // TODO revisión
    descargadoOk: function (n) { return 'Scaricato: ' + n + (n === 1 ? ' elemento' : ' elementi'); }, // TODO revisión
    algunosFallaron: function (n) { return n + (n === 1 ? ' non scaricato' : ' non scaricati'); }, // TODO revisión
    errDescarga: { // TODO revisión
      ocupado: 'Un download è già in corso', cancelada: 'Download annullato',
      drive: 'Google Drive ha restituito una pagina invece del file: succede con i file grandi',
      vacia: 'Scrivi un indirizzo', url: 'Indirizzo non valido', https: 'L\'indirizzo deve iniziare con https://',
      pagina: 'Questa è una pagina web: usa il link diretto al file', html: 'Questo indirizzo è una pagina web, non un file',
      tipo: 'Tipo di file non supportato', pixeles: 'La foto è troppo grande per la TV',
      noH264: 'Il video deve essere MP4 con H.264', videoGrande: 'Il video supera 1920×1080', videoNoSoporta: 'Questa TV non può riprodurre il video',
      lottie: 'Animazione Lottie non valida', coleccion: 'File di raccolta non valido', guardar: 'Impossibile salvare sulla TV',
      red: 'Download non riuscito: nessuna connessione o indirizzo non raggiungibile'
    },
    errEspacio: function (n, l) { return 'Poco spazio sulla TV: il file pesa ' + n + ' MB e ne restano ' + l + ' MB'; }, // TODO revisión
    errGrande: function (mb) { return 'File troppo grande' + (mb ? ' (' + mb + ' MB)' : ''); }, // TODO revisión
    ayuda: { // TODO revisión
      fuentes: 'Fonti consigliate',
      listaFuentes: [['GitHub e jsDelivr', 'Raccolte e file piccoli'], ['Internet Archive', 'File grandi di pubblico dominio'], ['Cloudflare R2', 'Il tuo spazio di archiviazione']],
      formatos: 'Formati',
      listaFormatos: [['Foto', 'JPG, PNG e WebP'], ['Animazioni', 'WebP animato e Lottie (JSON)'], ['Video', 'MP4 H.264 fino a 1920×1080'], ['Raccolta', 'File .json con più elementi']],
      enlaces: 'Link di condivisione',
      drive: 'Google Drive e Dropbox', driveDetalle: 'Convertiti in automatico. Drive non funziona con i file grandi',
      seguridad: 'Solo file', seguridadDetalle: 'Il codice (HTML o JavaScript) non viene mai salvato né eseguito'
    },
    // TODO revisión: Mis equipos (1.10.0)
    misEquipos: 'Le mie squadre',
    anadirEquipo: 'Aggiungi squadra',
    mostrarTarjeta: 'Mostra la card',
    maximoEquipos: 'Massimo 3 squadre',
    quitarEquipo: 'Rimuovi squadra',
    deporte: 'Sport',
    deportes: { futbol: 'Calcio', baloncesto: 'Basket', americano: 'Football americano', beisbol: 'Baseball', hockey: 'Hockey su ghiaccio' },
    nEquipos: function (n) { return n + (n === 1 ? ' squadra' : ' squadre'); },
    ninguno: 'Nessuna',
    pistaEquipos: 'Prossima partita e risultato in diretta',
    datosEspn: 'Dati ESPN (non ufficiali)',
    equipoAnadido: function (n) { return 'Squadra aggiunta: ' + n; },
    equipoQuitado: function (n) { return 'Squadra rimossa: ' + n; },
    reintentar: 'Riprova',
    hoy: 'Oggi',
    manana: 'Domani',
    vs: 'vs',
    enVivo: 'LIVE',
    finalPartido: 'Finale',
    aplazado: 'Rinviata',
    descanso: 'Intervallo',
    prorroga: 'Suppl.',
    cuarto: function (n) { return 'Q' + n; },
    tercio: function (n) { return 'T' + n; }
  },
  fr: {
    // Fechas: "Lundi 5 janvier" (la app pone la primera en mayúscula); 1er para el día 1; sin Intl
    dias: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
    meses: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août',
      'septembre', 'octobre', 'novembre', 'décembre'],
    fecha: function (dia, n, mes) { return dia + ' ' + (n === 1 ? '1er' : n) + ' ' + mes; },
    diasCortos: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'],
    mesesCortos: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
    fechaCorta: function (dia, n, mes) { return dia + ' ' + n + ' ' + mes; },
    fechaSemana: function (dia, n, mes, sem) { return dia + ' ' + (n === 1 ? '1er' : n) + ' ' + mes + ' · sem. ' + sem; },
    diasAbrev: ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'],
    // En francés se usa el formato 24 h; AM/PM solo en el modo 12 h
    am: 'AM', pm: 'PM',
    // Clima: "Dégagé" de día y "Nuit claire" de noche (pareja habitual en las apps de météo)
    clima: {
      despejado: 'Dégagé', nocheDespejada: 'Nuit claire', parcial: 'Partiellement nuageux',
      nublado: 'Nuageux', niebla: 'Brouillard', llovizna: 'Bruine', lluvia: 'Pluie', nieve: 'Neige',
      chubascos: 'Averses', nevadas: 'Averses de neige', tormenta: 'Orage'
    },
    menu: 'Menu',
    // "Ambiance" para ambiente (ambiente = atmósfera decorativa)
    ambientes: 'Ambiances',
    ubicacion: 'Lieu',
    idioma: 'Langue',
    version: 'Version',
    creador: 'Créateur',
    buscarCiudad: 'Rechercher une ville…',
    escribeCiudad: 'Saisir une ville',
    buscando: 'Recherche…',
    sinResultados: 'Aucun résultat',
    sinConexion: 'Pas de connexion',
    brillo: 'Luminosité',
    pistaMenu: 'Appuyez sur ▶ pour ouvrir le menu',
    escenas: { aurora: 'Aurore', minimal: 'Minimal', fotos: 'Photos' },
    nombreIdioma: 'Français',
    relojClima: 'Horloge et météo',
    tipoReloj: 'Type d’horloge',
    fuente: 'Police',
    tamano: 'Taille',
    posicion: 'Position',
    mostrarFecha: 'Date',
    mostrarClima: 'Météo',
    formatoFecha: 'Format de date',
    disenoClima: 'Affichage météo',
    // Sí/No (como en español); en inglés es On/Off
    si: 'Oui', no: 'Non',
    opciones: {
      tipo: { digital: 'Numérique 24 h', digital12: 'Numérique 12 h', porcelana: 'Porcelaine', pronostico: 'Prévisions',
        anillo: 'Anneau', cronografo: 'Chronographe', sector: 'Secteur', orbital: 'Orbital', numeros: 'Chiffres',
        contorno: 'Contour', neumorfico: 'Relief clair', 'neumorfico-oscuro': 'Relief sombre' },
      fuente: { sistema: 'Samsung', josefin: 'Géométrique', cormorant: 'Élégante', playfair: 'Classique',
        quicksand: 'Arrondie', bebas: 'Condensée', spacemono: 'Machine à écrire' },
      tamano: { pequeno: 'Petite', mediano: 'Moyenne', grande: 'Grande' },
      posicion: { 'abajo-izq': 'En bas à gauche', 'abajo-der': 'En bas à droite',
        'arriba-izq': 'En haut à gauche', 'arriba-der': 'En haut à droite', centro: 'Centre' },
      formatoFecha: { larga: 'Longue', corta: 'Courte', semana: 'Avec numéro de semaine' },
      diseno: { linea: 'Sous l’horloge', tarjeta: 'Carte · 3 jours', barra: 'Barre · 5 jours', columna: 'Colonne · 5 jours' }
    },
    detalleDiseno: { linea: 'Météo actuelle, sur une ligne', tarjeta: 'À côté de l’horloge',
      barra: 'En haut ou en bas, loin de l’horloge', columna: 'Sur un côté, loin de l’horloge' },
    crearAmbiente: 'Créer une ambiance',
    buscandoFotos: 'Recherche de photos et vidéos…',
    sinFotos: 'Aucune photo ni vidéo trouvée',
    conectaUsb: 'Branchez une clé USB avec des photos ou vidéos',
    soloEnTv: 'Disponible uniquement sur la TV',
    origen: { usb: 'USB', tv: 'TV' },
    // En francés 0 y 1 son singular
    nFotos: function (n) { return n + (n < 2 ? ' photo' : ' photos'); },
    nVideos: function (n) { return n + (n < 2 ? ' vidéo' : ' vidéos'); },
    // Comillas francesas con espacio insecable
    eliminar: function (n) { return 'Supprimer « ' + n + ' »'; },
    // Créer et modifier ses propres ambiances
    elegirArchivos: 'Éléments à afficher',
    continuar: 'Continuer',
    nSeleccionados: function (n) { return n + (n < 2 ? ' sélectionné' : ' sélectionnés'); },
    nadaElegido: 'Choisissez au moins une photo ou vidéo',
    marcarTodo: 'Tout sélectionner',
    quitarTodo: 'Tout désélectionner',
    tipoArchivo: { imagen: 'Photo', video: 'Vidéo' },
    presentacion: 'Présentation',
    modos: { pantalla: 'Plein écran', cuadro: 'Tableau', galeria: 'Galerie' },
    modosDetalle: {
      pantalla: 'Photos et vidéos en plein écran',
      cuadro: 'Une œuvre encadrée avec passe-partout',
      galeria: 'Plusieurs œuvres encadrées au mur'
    },
    paspartu: 'Passe-partout',
    paspartus: { blanco: 'Blanc', crema: 'Crème', negro: 'Noir', gris: 'Gris', verde: 'Vert', azul: 'Bleu' },
    misAmbientes: 'Mes ambiances',
    editar: 'Modifier',
    eliminarAmbiente: 'Supprimer l’ambiance',
    confirmarEliminar: 'Appuyez encore sur OK pour supprimer',
    creado: function (n) { return 'Ambiance créée : ' + n; },
    eliminado: function (n) { return 'Ambiance supprimée : ' + n; },
    musica: 'Musique',
    musicaApagada: 'Désactivée',
    sinMusica: 'Pas de musique',
    pausada: 'En pause',
    miMusica: 'Ma musique (USB)',
    buscandoMusica: 'Recherche de musique…',
    noHayMusica: 'Aucune musique trouvée',
    conectaUsbMusica: 'Branchez une clé USB avec des MP3',
    buscarRadio: 'Rechercher une radio…',
    radios: 'Radios',
    // "morceau" (más habitual que "titre" para archivos de música)
    nCanciones: function (n) { return n + (n < 2 ? ' morceau' : ' morceaux'); },
    errorRadio: function (n) { return 'Impossible de lire ' + n; },
    mostrarMusica: 'Musique à l’écran',
    grupos: { paisajes: 'Paysages', animados: 'Fonds animés', arte: 'Art', espacio: 'Espace', mios: 'Mes ambiances' },
    nombreApp: 'DeAmbient Mode',
    enPantalla: 'À l’écran',
    pistaEspacio: 'Utilisez _ ou . comme espace · ▶ à la fin en ajoute un',
    cargandoGaleria: 'Chargement de la galerie…',
    sinGaleria: 'Impossible de charger la galerie (pas de connexion). Nouvelle tentative.',
    sinVideo: 'La vidéo de cette ambiance est introuvable',
    descargandoVideo: function (p) { return 'Téléchargement sur la TV… ' + p + ' %'; },
    videoEnLinea: 'En streaming (sera téléchargée sur la TV)',
    videoSoloEnLinea: 'En streaming',
    seccionVideos: 'Vidéos',
    guardarVideos: 'Enregistrer les vidéos sur la TV',
    detalleGuardarVideos: 'Désactivé : streaming, plus de place',
    // Atténuation
    atenuacion: 'Atténuation',
    noche: 'Nuit',
    atenuarDeNoche: 'Atténuer la nuit',
    // "De" / "À" como horas (de 23:00 à 07:00)
    desde: 'De',
    hasta: 'À',
    nivel: 'Niveau',
    nivelNoche: 'Luminosité de nuit',
    nivelInactivo: 'Luminosité au repos',
    // Forma corta: "En cas d’inactivité" (la sección habla de no tocar el mando un rato)
    sinUsarMando: 'En cas d’inactivité',
    despuesDe: 'Atténuer après',
    desactivada: 'Désactivée',
    pantallaNegra: 'Écran noir',
    minutos: function (n) { return n === 60 ? '1 h' : n + ' min'; },
    // Espacio insecable antes de % (norma francesa)
    porcentaje: function (p) { return p + ' %'; },
    // Aviso de luminosité : "Luminosité 100 % · nuit 35 %"
    brilloNoche: 'nuit',
    quitarAtenuacionNoche: 'Appuyez encore sur ▲ pour retirer l’atténuation cette nuit',
    // Ordre et intervalle des ambiances personnelles
    orden: 'Ordre',
    ordenes: { ordenado: 'Dans l’ordre', aleatorio: 'Aléatoire' },
    // "Intervalle" en lugar de "Changer toutes les" (el valor se muestra a la derecha)
    cambiarCada: 'Intervalle',
    intervalo: function (s) { return s % 60 ? s + ' s' : (s / 60) + ' min'; },
    // Radios favorites
    favoritas: 'Favoris',
    anadirFavorita: 'Ajouter aux favoris',
    quitarFavorita: 'Retirer des favoris',
    favoritaAnadida: function (n) { return 'Ajouté aux favoris : ' + n; },
    favoritaQuitada: function (n) { return 'Retiré des favoris : ' + n; },
    reproducir: 'Lire',
    subir: 'Monter',
    bajar: 'Descendre',
    // Acerca de, agradecimientos y versión nueva
    acercaDe: 'À propos',
    agradecimientos: 'Remerciements',
    graciasApps2Samsung: 'A ajouté DeAmbient Mode au catalogue communautaire d’Apps2Samsung',
    graciasItaliano: 'Traduction italienne',
    graciasCodigo: 'Contributions au code',
    versionNueva: function (v) { return 'Une nouvelle version est disponible : ' + v; },
    comoActualizar: 'Mise à jour via Apps2Samsung ou depuis le PC',
    buscarDeNuevo: 'Rechercher à nouveau',
    // Panel de la obra (◀): ajustes del paspartú, marco e información
    modosArte: { completa: 'Entière', enmarcada: 'Encadrée' },
    grosorPaspartu: 'Largeur du passe-partout',
    grosores: { fino: 'Fin', medio: 'Moyen', grueso: 'Épais' },
    marco: 'Cadre',
    marcos: { ninguno: 'Sans cadre', negro: 'Noir', blanco: 'Blanc', madera: 'Bois', dorado: 'Doré' },
    infoObra: 'Informations sur l’œuvre',
    infoAutor: 'Artiste',
    infoFecha: 'Date',
    infoLicencia: 'Licence',
    infoProcedencia: 'Source',
    sinInfo: 'Aucune information sur cette œuvre',
    sinAjustes: 'Cette ambiance n’a pas de réglages',
    licencias: { cc0: 'Domaine public (CC0)', nasa: 'Domaine public (NASA)', pixabay: 'Licence de contenu Pixabay' },
    // Aviso de fondo-quieto.js (1.8.2) cuando la TV no puede con video y radio a la vez
    sinDecodificador: 'Cette TV ne peut pas lire vidéo et radio à la fois : l’aurore s’affiche pendant l’écoute',
    // ---- 1.10.0: descargar contenido, Mis fotos y álbumes ---- // TODO revisión
    misFotos: 'Mes photos', // TODO revisión
    misFotosDetalle: 'Favoris, albums et téléchargées', // TODO revisión
    administrarFotos: 'Gérer les photos', // TODO revisión
    infoMuseo: 'Musée', // TODO revisión
    reducidas: function (n) { return n === 1 ? '1 photo réduite à la taille de l’écran' : n + ' photos réduites à la taille de l’écran'; }, // TODO revisión
    infoReducida: 'Réduite à l’enregistrement', // TODO revisión
    via: function (s) { return 'via ' + s; }, // TODO revisión
    crearAlbum: 'Créer un album', // TODO revisión
    albumDetalle: 'Mêle photos de la clé USB et téléchargées', // TODO revisión
    album: 'Album', // TODO revisión
    albumSinArchivos: 'Aucune photo de cet album ne s’ouvre (clé USB absente ?)', // TODO revisión
    errorAnimacion: 'Impossible d’ouvrir cette animation', // TODO revisión
    seccionDescargas: 'Téléchargements', // TODO revisión
    descargarContenido: 'Télécharger du contenu', // TODO revisión
    direccionWeb: 'Adresse web…', // TODO revisión
    pistaDireccion: 'Saisissez l’adresse puis appuyez sur OK', // TODO revisión
    fases: { conectando: 'Connexion…', descargando: 'Téléchargement…', validando: 'Vérification…', reduciendo: 'Réduction…' }, // TODO revisión
    archivoDe: function (i, n) { return 'Fichier ' + i + ' sur ' + n; }, // TODO revisión
    total: 'Total', // TODO revisión
    cancelarDescarga: 'Annuler le téléchargement', // TODO revisión
    cancelando: 'Annulation…', // TODO revisión
    queDescargar: 'Que puis-je télécharger ?', // TODO revisión
    loDescargado: 'Téléchargé', // TODO revisión
    nada: 'Rien', // TODO revisión
    nElementos: function (n) { return n + (n < 2 ? ' élément' : ' éléments'); }, // TODO revisión
    nadaDescargado: 'Rien de téléchargé pour l’instant', // TODO revisión
    misFuentes: 'Mes adresses', // TODO revisión
    descargarDeNuevo: 'Télécharger à nouveau', // TODO revisión
    borrarLoDescargado: 'Supprimer ce qui a été téléchargé', // TODO revisión
    olvidarDireccion: 'Oublier cette adresse', // TODO revisión
    borrarTodoDescargado: 'Tout supprimer', // TODO revisión
    todoBorrado: 'Tout ce qui était téléchargé a été supprimé', // TODO revisión
    eliminarDescargado: 'Supprimer de la TV', // TODO revisión
    destino: { foto: 'Art → Mes photos', animado: 'Fonds animés', lottie: 'Fonds animés', video: 'Ambiances → Mes vidéos' }, // TODO revisión
    destinoCorto: { foto: 'Photo', animado: 'Animation', lottie: 'Animation', video: 'Vidéo' }, // TODO revisión
    infoDestino: 'Où la voir', // TODO revisión
    infoTamano: 'Taille', // TODO revisión
    nombreFormato: { jpg: 'JPG', png: 'PNG', webp: 'WebP', 'webp-anim': 'WebP animé', json: 'Lottie', mp4: 'MP4' }, // TODO revisión
    fotosDescargadas: 'Téléchargées', // TODO revisión
    fotosUsb: 'De la clé USB', // TODO revisión
    sinFavoritas: 'Aucun favori pour l’instant', // TODO revisión
    sinFotosLista: 'Aucune photo', // TODO revisión
    pistaFavoritas: 'OK ajoute ou retire ★ · ▶ options', // TODO revisión
    soloFavoritas: 'Choisir seulement les favoris', // TODO revisión
    sinFotosAlbum: 'Aucune photo pour l’album', // TODO revisión
    grupoMisVideos: 'Mes vidéos', // TODO revisión
    descargadoOk: function (n) { return 'Téléchargé : ' + n + (n < 2 ? ' élément' : ' éléments'); }, // TODO revisión
    algunosFallaron: function (n) { return n + (n < 2 ? ' non téléchargé' : ' non téléchargés'); }, // TODO revisión
    errDescarga: { // TODO revisión
      ocupado: 'Un téléchargement est déjà en cours', cancelada: 'Téléchargement annulé',
      drive: 'Google Drive a renvoyé une page au lieu du fichier : fréquent avec les gros fichiers',
      vacia: 'Saisissez une adresse', url: 'L’adresse n’est pas valide', https: 'L’adresse doit commencer par https://',
      pagina: 'C’est une page web : utilisez le lien direct vers le fichier', html: 'Cette adresse est une page web, pas un fichier',
      tipo: 'Type de fichier non pris en charge', pixeles: 'La photo est trop grande pour la TV',
      noH264: 'La vidéo doit être un MP4 en H.264', videoGrande: 'La vidéo dépasse 1920×1080', videoNoSoporta: 'Cette TV ne peut pas lire cette vidéo',
      lottie: 'Animation Lottie non valide', coleccion: 'Fichier de collection non valide', guardar: 'Impossible d’enregistrer sur la TV',
      red: 'Échec du téléchargement : pas de connexion ou adresse indisponible'
    },
    errEspacio: function (n, l) { return 'Pas assez d’espace sur la TV : le fichier fait ' + n + ' Mo et il reste ' + l + ' Mo'; }, // TODO revisión
    errGrande: function (mb) { return 'Fichier trop volumineux' + (mb ? ' (' + mb + ' Mo)' : ''); }, // TODO revisión
    ayuda: { // TODO revisión
      fuentes: 'Sources recommandées',
      listaFuentes: [['GitHub et jsDelivr', 'Collections et petits fichiers'], ['Internet Archive', 'Gros fichiers du domaine public'], ['Cloudflare R2', 'Votre propre stockage']],
      formatos: 'Formats',
      listaFormatos: [['Photos', 'JPG, PNG et WebP'], ['Animations', 'WebP animé et Lottie (JSON)'], ['Vidéo', 'MP4 H.264 jusqu’à 1920×1080'], ['Collection', 'Fichier .json avec plusieurs éléments']],
      enlaces: 'Liens de partage',
      drive: 'Google Drive et Dropbox', driveDetalle: 'Convertis automatiquement. Drive échoue avec les gros fichiers',
      seguridad: 'Fichiers uniquement', seguridadDetalle: 'Aucun code (HTML ou JavaScript) n’est enregistré ni exécuté'
    },
    // TODO revisión: Mis equipos (1.10.0)
    misEquipos: 'Mes équipes',
    anadirEquipo: 'Ajouter une équipe',
    mostrarTarjeta: 'Afficher la carte',
    maximoEquipos: 'Maximum 3 équipes',
    quitarEquipo: 'Retirer l’équipe',
    deporte: 'Sport',
    deportes: { futbol: 'Football', baloncesto: 'Basket-ball', americano: 'Football américain', beisbol: 'Baseball', hockey: 'Hockey sur glace' },
    nEquipos: function (n) { return n + (n < 2 ? ' équipe' : ' équipes'); },
    ninguno: 'Aucune',
    pistaEquipos: 'Prochain match et score en direct',
    datosEspn: 'Données ESPN (non officielles)',
    equipoAnadido: function (n) { return 'Équipe ajoutée : ' + n; },
    equipoQuitado: function (n) { return 'Équipe retirée : ' + n; },
    reintentar: 'Réessayer',
    hoy: 'Aujourd’hui',
    manana: 'Demain',
    vs: 'vs',
    enVivo: 'EN DIRECT',
    finalPartido: 'Terminé',
    aplazado: 'Reporté',
    descanso: 'Mi-temps',
    prorroga: 'Prol.',
    cuarto: function (n) { return 'QT' + n; },
    tercio: function (n) { return 'P' + n; }
  },
  de: {
    dias: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
    meses: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August',
      'September', 'Oktober', 'November', 'Dezember'],
    fecha: function (dia, n, mes) { return dia + ', ' + n + '. ' + mes; },
    diasCortos: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
    mesesCortos: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
    fechaCorta: function (dia, n, mes) { return dia + ', ' + n + '. ' + mes; },
    // KW = Kalenderwoche (abreviatura habitual en alemán)
    fechaSemana: function (dia, n, mes, sem) { return dia + ', ' + n + '. ' + mes + ' · KW ' + sem; },
    diasAbrev: ['SO', 'MO', 'DI', 'MI', 'DO', 'FR', 'SA'],
    am: 'AM', pm: 'PM',
    clima: {
      despejado: 'Klar', nocheDespejada: 'Klare Nacht', parcial: 'Teils bewölkt',
      nublado: 'Bewölkt', niebla: 'Nebel', llovizna: 'Nieselregen', lluvia: 'Regen', nieve: 'Schnee',
      chubascos: 'Regenschauer', nevadas: 'Schneeschauer', tormenta: 'Gewitter'
    },
    menu: 'Menü',
    // "ambiente" = fondo/escena de la pantalla. En alemán "Ambiente" suena a decoración; se usa "Szene" (corto, como en Philips Hue y domótica)
    ambientes: 'Szenen',
    ubicacion: 'Standort',
    idioma: 'Sprache',
    version: 'Version',
    creador: 'Entwickler',
    buscarCiudad: 'Stadt suchen…',
    escribeCiudad: 'Stadt eingeben',
    buscando: 'Suche…',
    sinResultados: 'Keine Treffer',
    sinConexion: 'Keine Verbindung',
    brillo: 'Helligkeit',
    pistaMenu: 'Mit ▶ das Menü öffnen',
    escenas: { aurora: 'Aurora', minimal: 'Minimal', fotos: 'Fotos' },
    nombreIdioma: 'Deutsch',
    relojClima: 'Uhr & Wetter',
    tipoReloj: 'Uhrenstil',
    fuente: 'Schriftart',
    tamano: 'Größe',
    posicion: 'Position',
    mostrarFecha: 'Datum',
    mostrarClima: 'Wetter',
    formatoFecha: 'Datumsformat',
    disenoClima: 'Wetteranzeige',
    // en usa On/Off; en alemán Ein/Aus es lo natural en menús de TV
    si: 'Ein', no: 'Aus',
    opciones: {
      // neumorfico = estilo "soft UI": "Relief hell/dunkel"
      tipo: { digital: 'Digital 24 h', digital12: 'Digital 12 h', porcelana: 'Porzellan', pronostico: 'Vorhersage',
        anillo: 'Ring', cronografo: 'Chronograph', sector: 'Sektor', orbital: 'Orbital', numeros: 'Ziffern',
        contorno: 'Kontur', neumorfico: 'Relief hell', 'neumorfico-oscuro': 'Relief dunkel' },
      fuente: { sistema: 'Samsung', josefin: 'Geometrisch', cormorant: 'Elegant', playfair: 'Klassisch',
        quicksand: 'Rund', bebas: 'Schmal', spacemono: 'Schreibmaschine' },
      tamano: { pequeno: 'Klein', mediano: 'Mittel', grande: 'Groß' },
      posicion: { 'abajo-izq': 'Unten links', 'abajo-der': 'Unten rechts',
        'arriba-izq': 'Oben links', 'arriba-der': 'Oben rechts', centro: 'Mitte' },
      formatoFecha: { larga: 'Lang', corta: 'Kurz', semana: 'Mit Kalenderwoche' },
      diseno: { linea: 'Unter der Uhr', tarjeta: 'Karte · 3 Tage', barra: 'Leiste · 5 Tage', columna: 'Spalte · 5 Tage' }
    },
    detalleDiseno: { linea: 'Aktuelles Wetter, eine Zeile', tarjeta: 'Neben der Uhr',
      barra: 'Oben/unten, gegenüber der Uhr', columna: 'Seitlich, gegenüber der Uhr' },
    crearAmbiente: 'Szene erstellen',
    buscandoFotos: 'Suche nach Fotos und Videos…',
    sinFotos: 'Keine Fotos oder Videos gefunden',
    conectaUsb: 'USB-Stick mit Fotos oder Videos anschließen',
    soloEnTv: 'Nur auf dem TV verfügbar',
    origen: { usb: 'USB', tv: 'TV' },
    nFotos: function (n) { return n + (n === 1 ? ' Foto' : ' Fotos'); },
    nVideos: function (n) { return n + (n === 1 ? ' Video' : ' Videos'); },
    eliminar: function (n) { return '„' + n + '“ löschen'; },
    // Eigene Szenen erstellen und bearbeiten
    elegirArchivos: 'Inhalte auswählen',
    continuar: 'Weiter',
    // "ausgewählt" es invariable en alemán
    nSeleccionados: function (n) { return n + ' ausgewählt'; },
    nadaElegido: 'Mindestens ein Foto oder Video auswählen',
    marcarTodo: 'Alle auswählen',
    quitarTodo: 'Alle abwählen',
    tipoArchivo: { imagen: 'Foto', video: 'Video' },
    // presentacion = cómo se muestra el contenido (Darstellung; "Anzeige" queda para Wetteranzeige)
    presentacion: 'Darstellung',
    // cuadro = una obra enmarcada: "Gerahmt" ("Rahmen" queda para el marco)
    modos: { pantalla: 'Vollbild', cuadro: 'Gerahmt', galeria: 'Galerie' },
    modosDetalle: {
      pantalla: 'Fotos und Videos im Vollbild',
      cuadro: 'Ein Werk mit Passepartout',
      galeria: 'Mehrere Werke an der Wand'
    },
    paspartu: 'Passepartout',
    paspartus: { blanco: 'Weiß', crema: 'Creme', negro: 'Schwarz', gris: 'Grau', verde: 'Grün', azul: 'Blau' },
    misAmbientes: 'Meine Szenen',
    editar: 'Bearbeiten',
    eliminarAmbiente: 'Szene löschen',
    confirmarEliminar: 'Zum Löschen erneut OK drücken',
    creado: function (n) { return 'Szene erstellt: ' + n; },
    eliminado: function (n) { return 'Gelöscht: ' + n; },
    musica: 'Musik',
    musicaApagada: 'Aus',
    sinMusica: 'Keine Musik',
    pausada: 'Pausiert',
    miMusica: 'Meine Musik (USB)',
    buscandoMusica: 'Suche nach Musik…',
    noHayMusica: 'Keine Musik gefunden',
    conectaUsbMusica: 'USB-Stick mit MP3-Dateien anschließen',
    buscarRadio: 'Radio suchen…',
    radios: 'Radiosender',
    // "Titel" es invariable en plural
    nCanciones: function (n) { return n + ' Titel'; },
    errorRadio: function (n) { return n + ' konnte nicht abgespielt werden'; },
    mostrarMusica: 'Musik auf dem Bildschirm',
    grupos: { paisajes: 'Landschaften', animados: 'Animierte Hintergründe', arte: 'Kunst', espacio: 'Weltraum', mios: 'Meine Szenen' },
    nombreApp: 'DeAmbient Mode',
    enPantalla: 'Auf dem Bildschirm',
    pistaEspacio: '_ oder . = Leerzeichen · ▶ am Ende fügt eins hinzu',
    cargandoGaleria: 'Galerie wird geladen…',
    sinGaleria: 'Galerie konnte nicht geladen werden (offline). Neuer Versuch folgt.',
    sinVideo: 'Video für diese Szene nicht gefunden',
    descargandoVideo: function (p) { return 'Wird gespeichert… ' + p + ' %'; },
    videoEnLinea: 'Streaming (wird gespeichert)',
    videoSoloEnLinea: 'Streaming',
    seccionVideos: 'Videos',
    guardarVideos: 'Videos auf dem TV speichern',
    detalleGuardarVideos: 'Aus: Streaming, mehr Platz',
    // Dimmen
    atenuacion: 'Dimmen',
    noche: 'Nacht',
    atenuarDeNoche: 'Nachts dimmen',
    desde: 'Von',
    hasta: 'Bis',
    nivel: 'Stufe',
    nivelNoche: 'Helligkeit nachts',
    nivelInactivo: 'Helligkeit bei Inaktivität',
    sinUsarMando: 'Ohne Fernbedienung',
    despuesDe: 'Dimmen nach',
    desactivada: 'Aus',
    pantallaNegra: 'Schwarzer Bildschirm',
    minutos: function (n) { return n === 60 ? '1 h' : n + ' min'; },
    porcentaje: function (p) { return p + ' %'; },
    // Aviso de brillo: "Helligkeit 100 % · Nacht 35 %" (sustantivo con mayúscula)
    brilloNoche: 'Nacht',
    quitarAtenuacionNoche: 'Erneut ▲ drücken, um das Dimmen für diese Nacht auszuschalten',
    // Reihenfolge und Intervall eigener Szenen
    orden: 'Reihenfolge',
    ordenes: { ordenado: 'Nacheinander', aleatorio: 'Zufällig' },
    // cambiarCada: "Wechselintervall" (el valor "30 s" aparece a la derecha)
    cambiarCada: 'Wechselintervall',
    intervalo: function (s) { return s % 60 ? s + ' s' : (s / 60) + ' min'; },
    // Favoriten
    favoritas: 'Favoriten',
    anadirFavorita: 'Zu Favoriten hinzufügen',
    quitarFavorita: 'Aus Favoriten entfernen',
    favoritaAnadida: function (n) { return 'Zu Favoriten hinzugefügt: ' + n; },
    favoritaQuitada: function (n) { return 'Aus Favoriten entfernt: ' + n; },
    reproducir: 'Abspielen',
    subir: 'Nach oben verschieben',
    bajar: 'Nach unten verschieben',
    // Acerca de, agradecimientos y versión nueva
    acercaDe: 'Info',
    agradecimientos: 'Danksagung',
    graciasApps2Samsung: 'Hat DeAmbient Mode zum Community-Katalog von Apps2Samsung hinzugefügt',
    graciasItaliano: 'Italienische Übersetzung',
    graciasCodigo: 'Beiträge zum Code',
    versionNueva: function (v) { return 'Neue Version verfügbar: ' + v; },
    comoActualizar: 'Update über Apps2Samsung oder vom PC',
    buscarDeNuevo: 'Erneut suchen',
    // Panel de la obra (◀): ajustes del paspartú, marco e información
    modosArte: { completa: 'Vollständig', enmarcada: 'Gerahmt' },
    grosorPaspartu: 'Passepartout-Breite',
    grosores: { fino: 'Schmal', medio: 'Mittel', grueso: 'Breit' },
    marco: 'Rahmen',
    marcos: { ninguno: 'Kein Rahmen', negro: 'Schwarz', blanco: 'Weiß', madera: 'Holz', dorado: 'Gold' },
    infoObra: 'Infos zum Werk',
    infoAutor: 'Künstler',
    infoFecha: 'Datum',
    infoLicencia: 'Lizenz',
    infoProcedencia: 'Quelle',
    sinInfo: 'Keine Infos zu diesem Werk',
    sinAjustes: 'Diese Szene hat keine Einstellungen',
    licencias: { cc0: 'Gemeinfrei (CC0)', nasa: 'Gemeinfrei (NASA)', pixabay: 'Pixabay-Inhaltslizenz' },
    // Aviso de fondo-quieto.js (1.8.2) cuando la TV no puede con video y radio a la vez
    sinDecodificador: 'Dieser TV kann Video und Radio nicht gleichzeitig wiedergeben: Es wird die Aurora gezeigt',
    // ---- 1.10.0: descargar contenido, Mis fotos y álbumes ---- // TODO revisión
    misFotos: 'Meine Fotos', // TODO revisión
    misFotosDetalle: 'Favoriten, Alben und Heruntergeladenes', // TODO revisión
    administrarFotos: 'Fotos verwalten', // TODO revisión
    infoMuseo: 'Museum', // TODO revisión
    reducidas: function (n) { return n === 1 ? '1 Foto auf Bildschirmgröße verkleinert' : n + ' Fotos auf Bildschirmgröße verkleinert'; }, // TODO revisión
    infoReducida: 'Beim Speichern verkleinert', // TODO revisión
    via: function (s) { return 'über ' + s; }, // TODO revisión
    crearAlbum: 'Album erstellen', // TODO revisión
    albumDetalle: 'Fotos vom USB-Stick und heruntergeladene mischen', // TODO revisión
    album: 'Album', // TODO revisión
    albumSinArchivos: 'Kein Foto dieses Albums lässt sich öffnen (USB-Stick fehlt?)', // TODO revisión
    errorAnimacion: 'Animation konnte nicht geöffnet werden', // TODO revisión
    seccionDescargas: 'Downloads', // TODO revisión
    descargarContenido: 'Inhalte herunterladen', // TODO revisión
    direccionWeb: 'Webadresse…', // TODO revisión
    pistaDireccion: 'Adresse eingeben und mit OK herunterladen', // TODO revisión
    fases: { conectando: 'Verbinden…', descargando: 'Herunterladen…', validando: 'Prüfen…', reduciendo: 'Verkleinern…' }, // TODO revisión
    archivoDe: function (i, n) { return 'Datei ' + i + ' von ' + n; }, // TODO revisión
    total: 'Gesamt', // TODO revisión
    cancelarDescarga: 'Download abbrechen', // TODO revisión
    cancelando: 'Wird abgebrochen…', // TODO revisión
    queDescargar: 'Was kann ich herunterladen?', // TODO revisión
    loDescargado: 'Heruntergeladen', // TODO revisión
    nada: 'Nichts', // TODO revisión
    nElementos: function (n) { return n + (n === 1 ? ' Element' : ' Elemente'); }, // TODO revisión
    nadaDescargado: 'Noch nichts heruntergeladen', // TODO revisión
    misFuentes: 'Meine Adressen', // TODO revisión
    descargarDeNuevo: 'Erneut herunterladen', // TODO revisión
    borrarLoDescargado: 'Heruntergeladenes löschen', // TODO revisión
    olvidarDireccion: 'Adresse vergessen', // TODO revisión
    borrarTodoDescargado: 'Alles Heruntergeladene löschen', // TODO revisión
    todoBorrado: 'Alles Heruntergeladene wurde gelöscht', // TODO revisión
    eliminarDescargado: 'Vom TV löschen', // TODO revisión
    destino: { foto: 'Kunst → Meine Fotos', animado: 'Animierte Hintergründe', lottie: 'Animierte Hintergründe', video: 'Szenen → Meine Videos' }, // TODO revisión
    destinoCorto: { foto: 'Foto', animado: 'Animation', lottie: 'Animation', video: 'Video' }, // TODO revisión
    infoDestino: 'Zu sehen unter', // TODO revisión
    infoTamano: 'Größe', // TODO revisión
    nombreFormato: { jpg: 'JPG', png: 'PNG', webp: 'WebP', 'webp-anim': 'Animiertes WebP', json: 'Lottie', mp4: 'MP4' }, // TODO revisión
    fotosDescargadas: 'Heruntergeladen', // TODO revisión
    fotosUsb: 'Vom USB-Stick', // TODO revisión
    sinFavoritas: 'Noch keine Favoriten', // TODO revisión
    sinFotosLista: 'Keine Fotos', // TODO revisión
    pistaFavoritas: 'OK setzt oder entfernt ★ · ▶ Optionen', // TODO revisión
    soloFavoritas: 'Nur Favoriten wählen', // TODO revisión
    sinFotosAlbum: 'Keine Fotos für das Album', // TODO revisión
    grupoMisVideos: 'Meine Videos', // TODO revisión
    descargadoOk: function (n) { return 'Heruntergeladen: ' + n + (n === 1 ? ' Element' : ' Elemente'); }, // TODO revisión
    algunosFallaron: function (n) { return n + ' nicht heruntergeladen'; }, // TODO revisión
    errDescarga: { // TODO revisión
      ocupado: 'Es läuft bereits ein Download', cancelada: 'Download abgebrochen',
      drive: 'Google Drive hat eine Seite statt der Datei geliefert: passiert oft bei großen Dateien',
      vacia: 'Adresse eingeben', url: 'Ungültige Adresse', https: 'Die Adresse muss mit https:// beginnen',
      pagina: 'Das ist eine Webseite: den direkten Link zur Datei verwenden', html: 'Diese Adresse ist eine Webseite, keine Datei',
      tipo: 'Dateityp nicht unterstützt', pixeles: 'Das Foto ist für den TV zu groß',
      noH264: 'Das Video muss ein MP4 mit H.264 sein', videoGrande: 'Das Video ist größer als 1920×1080', videoNoSoporta: 'Dieser TV kann das Video nicht abspielen',
      lottie: 'Ungültige Lottie-Animation', coleccion: 'Ungültige Sammlungsdatei', guardar: 'Speichern auf dem TV fehlgeschlagen',
      red: 'Download fehlgeschlagen: keine Verbindung oder Adresse nicht erreichbar'
    },
    errEspacio: function (n, l) { return 'Zu wenig Speicher auf dem TV: Datei ' + n + ' MB, frei ' + l + ' MB'; }, // TODO revisión
    errGrande: function (mb) { return 'Datei zu groß' + (mb ? ' (' + mb + ' MB)' : ''); }, // TODO revisión
    ayuda: { // TODO revisión
      fuentes: 'Empfohlene Quellen',
      listaFuentes: [['GitHub und jsDelivr', 'Sammlungen und kleine Dateien'], ['Internet Archive', 'Große gemeinfreie Dateien'], ['Cloudflare R2', 'Dein eigener Speicher']],
      formatos: 'Formate',
      listaFormatos: [['Fotos', 'JPG, PNG und WebP'], ['Animationen', 'Animiertes WebP und Lottie (JSON)'], ['Video', 'MP4 H.264 bis 1920×1080'], ['Sammlung', '.json-Datei mit mehreren Elementen']],
      enlaces: 'Freigabelinks',
      drive: 'Google Drive und Dropbox', driveDetalle: 'Werden automatisch umgewandelt. Drive scheitert bei großen Dateien',
      seguridad: 'Nur Dateien', seguridadDetalle: 'Code (HTML oder JavaScript) wird nie gespeichert oder ausgeführt'
    },
    // TODO revisión: Mis equipos (1.10.0)
    misEquipos: 'Meine Teams',
    anadirEquipo: 'Team hinzufügen',
    mostrarTarjeta: 'Karte anzeigen',
    maximoEquipos: 'Maximal 3 Teams',
    quitarEquipo: 'Team entfernen',
    deporte: 'Sportart',
    deportes: { futbol: 'Fußball', baloncesto: 'Basketball', americano: 'American Football', beisbol: 'Baseball', hockey: 'Eishockey' },
    nEquipos: function (n) { return n + (n === 1 ? ' Team' : ' Teams'); },
    ninguno: 'Keine',
    pistaEquipos: 'Nächstes Spiel und Live-Ergebnis',
    datosEspn: 'Daten von ESPN (inoffiziell)',
    equipoAnadido: function (n) { return 'Team hinzugefügt: ' + n; },
    equipoQuitado: function (n) { return 'Team entfernt: ' + n; },
    reintentar: 'Erneut versuchen',
    hoy: 'Heute',
    manana: 'Morgen',
    vs: 'vs',
    enVivo: 'LIVE',
    finalPartido: 'Endstand',
    aplazado: 'Verlegt',
    descanso: 'Halbzeit',
    prorroga: 'OT',
    cuarto: function (n) { return 'V' + n; },
    tercio: function (n) { return 'D' + n; }
  },
  ja: {
    // Fechas: "1月5日 月曜日"; corta "1月5日(月)"; semana "1月5日(月) · 第2週"
    dias: ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'],
    meses: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    fecha: function (dia, n, mes) { return mes + n + '日 ' + dia; },
    diasCortos: ['日', '月', '火', '水', '木', '金', '土'],
    mesesCortos: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    fechaCorta: function (dia, n, mes) { return mes + n + '日(' + dia + ')'; },
    fechaSemana: function (dia, n, mes, sem) { return mes + n + '日(' + dia.charAt(0) + ') · 第' + sem + '週'; },
    diasAbrev: ['日', '月', '火', '水', '木', '金', '土'],
    am: '午前', pm: '午後',
    // Clima: "parcial" = 晴れ時々くもり; "nevadas" = にわか雪; "nocheDespejada" = 晴れ (la luna la distingue el icono)
    clima: {
      despejado: '晴れ', nocheDespejada: '晴れ', parcial: '晴れ時々くもり',
      nublado: 'くもり', niebla: '霧', llovizna: '霧雨', lluvia: '雨', nieve: '雪',
      chubascos: 'にわか雨', nevadas: 'にわか雪', tormenta: '雷雨'
    },
    menu: 'メニュー',
    // "Ambiente" (escena de ambiente) se traduce como シーン para no confundir con el nombre de la app (アンビエントモード)
    ambientes: 'シーン',
    ubicacion: '地域',
    idioma: '言語',
    version: 'バージョン',
    creador: '制作者',
    buscarCiudad: '都市を検索…',
    escribeCiudad: '都市名を入力',
    buscando: '検索中…',
    sinResultados: '該当なし',
    sinConexion: '接続できません',
    brillo: '明るさ',
    pistaMenu: '▶を押すとメニューを開きます',
    escenas: { aurora: 'オーロラ', minimal: 'ミニマル', fotos: '写真' },
    nombreIdioma: '日本語',
    relojClima: '時計と天気',
    tipoReloj: '時計のスタイル',
    fuente: 'フォント',
    tamano: 'サイズ',
    posicion: '位置',
    mostrarFecha: '日付',
    mostrarClima: '天気',
    formatoFecha: '日付の形式',
    disenoClima: '天気のレイアウト',
    si: 'オン', no: 'オフ',
    // Estilos de reloj: nombres de diseño; porcelana = 白磁, neumórfico = ソフト（明/暗）
    opciones: {
      tipo: { digital: 'デジタル24時間', digital12: 'デジタル12時間', porcelana: '白磁', pronostico: '予報',
        anillo: 'リング', cronografo: 'クロノグラフ', sector: 'セクター', orbital: 'オービタル', numeros: '数字',
        contorno: 'アウトライン', neumorfico: 'ソフト（明）', 'neumorfico-oscuro': 'ソフト（暗）' },
      fuente: { sistema: 'Samsung', josefin: 'ジオメトリック', cormorant: 'エレガント', playfair: 'クラシック',
        quicksand: '丸ゴシック', bebas: 'コンデンスド', spacemono: 'タイプライター' },
      tamano: { pequeno: '小', mediano: '中', grande: '大' },
      posicion: { 'abajo-izq': '左下', 'abajo-der': '右下',
        'arriba-izq': '左上', 'arriba-der': '右上', centro: '中央' },
      formatoFecha: { larga: '長い形式', corta: '短い形式', semana: '週番号つき' },
      // Valores largos (9 caracteres) frente al límite de ~6
      diseno: { linea: '時計の下', tarjeta: 'カード · 3日間', barra: 'バー · 5日間', columna: '縦並び · 5日間' }
    },
    detalleDiseno: { linea: '現在の天気を1行で', tarjeta: '時計の横に表示',
      barra: '画面の上か下、時計の反対側', columna: '画面の横、時計の反対側' },
    crearAmbiente: 'シーンを作成',
    buscandoFotos: '写真と動画を検索中…',
    sinFotos: '写真も動画も見つかりません',
    conectaUsb: '写真か動画の入ったUSBメモリを接続',
    soloEnTv: 'テレビでのみ利用できます',
    origen: { usb: 'USB', tv: 'TV' },
    nFotos: function (n) { return '写真' + n + '枚'; },
    nVideos: function (n) { return '動画' + n + '本'; },
    eliminar: function (n) { return '「' + n + '」を削除'; },
    // Crear y editar ambientes propios
    elegirArchivos: '表示するものを選択',
    continuar: '次へ',
    nSeleccionados: function (n) { return n + '件選択中'; },
    nadaElegido: '写真か動画を1つ以上選んでください',
    marcarTodo: 'すべて選択',
    quitarTodo: 'すべて解除',
    tipoArchivo: { imagen: '写真', video: '動画' },
    presentacion: '表示方法',
    // cuadro = 額装 (obra enmarcada con paspartú; 額縁 sería el objeto marco); galeria = 壁面ギャラリー (ギャラリー a secas = galerías de arte)
    modos: { pantalla: '全画面', cuadro: '額装', galeria: '壁面ギャラリー' },
    modosDetalle: {
      pantalla: '写真と動画を全画面で表示',
      cuadro: 'マット付きの額に作品を1点',
      galeria: '壁に複数の額を並べて表示'
    },
    paspartu: 'マット',
    paspartus: { blanco: 'ホワイト', crema: 'クリーム', negro: 'ブラック', gris: 'グレー', verde: 'グリーン', azul: 'ブルー' },
    misAmbientes: 'マイシーン',
    editar: '編集',
    eliminarAmbiente: 'シーンを削除',
    confirmarEliminar: 'もう一度OKを押すと削除',
    creado: function (n) { return 'シーン「' + n + '」を作成しました'; },
    eliminado: function (n) { return '「' + n + '」を削除しました'; },
    musica: '音楽',
    musicaApagada: 'オフ',
    sinMusica: '音楽なし',
    pausada: '一時停止中',
    miMusica: 'USBの音楽',
    buscandoMusica: '音楽を検索中…',
    noHayMusica: '音楽が見つかりません',
    conectaUsbMusica: 'MP3の入ったUSBメモリを接続',
    buscarRadio: 'ラジオを検索…',
    radios: 'ラジオ局',
    nCanciones: function (n) { return n + '曲'; },
    errorRadio: function (n) { return '「' + n + '」を再生できません'; },
    mostrarMusica: '再生中の曲',
    grupos: { paisajes: '風景', animados: '動く背景', arte: 'アート', espacio: '宇宙', mios: 'マイシーン' },
    nombreApp: 'DeAmbient Mode',
    enPantalla: '画面表示',
    pistaEspacio: 'スペースは _ か . で入力 · 末尾で▶を押すと追加',
    cargandoGaleria: 'ギャラリーを読み込み中…',
    sinGaleria: 'ネットワークに接続できないため、ギャラリーを読み込めません。あとで再試行します。',
    sinVideo: 'このシーンの動画が見つかりません',
    descargandoVideo: function (p) { return 'テレビにダウンロード中… ' + p + '%'; },
    videoEnLinea: 'ストリーミング（保存予定）',
    videoSoloEnLinea: 'ストリーミング',
    seccionVideos: '動画',
    guardarVideos: '動画をテレビに保存',
    detalleGuardarVideos: 'オフ：ストリーミング、容量を節約',
    // Atenuación = 減光 (Samsung Japan usa 「明るさ」; 減光 es habitual en iluminación/pantallas)
    atenuacion: '減光',
    noche: '夜間',
    atenuarDeNoche: '夜間に減光',
    desde: '開始',
    hasta: '終了',
    nivel: 'レベル',
    nivelNoche: '夜間の明るさ',
    nivelInactivo: '待機時の明るさ',
    sinUsarMando: 'リモコン無操作時',
    despuesDe: '減光までの時間',
    desactivada: 'オフ',
    pantallaNegra: '黒い画面',
    minutos: function (n) { return n === 60 ? '1時間' : n + '分'; },
    porcentaje: function (p) { return p + '%'; },
    // Aviso de brillo: "明るさ 100% · 夜間 35%" y cómo quitar la atenuación nocturna
    brilloNoche: '夜間',
    quitarAtenuacionNoche: '▲をもう一度押すと、今夜は減光を解除します',
    // Orden e intervalo de los ambientes propios
    orden: '順序',
    ordenes: { ordenado: '順番どおり', aleatorio: 'ランダム' },
    cambiarCada: '切り替え間隔',
    intervalo: function (s) { return s % 60 ? s + '秒' : (s / 60) + '分'; },
    // Radios favoritas
    favoritas: 'お気に入り',
    anadirFavorita: 'お気に入りに追加',
    quitarFavorita: 'お気に入りから削除',
    favoritaAnadida: function (n) { return '「' + n + '」をお気に入りに追加しました'; },
    favoritaQuitada: function (n) { return '「' + n + '」をお気に入りから削除しました'; },
    reproducir: '再生',
    subir: '上へ移動',
    bajar: '下へ移動',
    // Acerca de, agradecimientos y versión nueva
    acercaDe: 'このアプリについて',
    agradecimientos: 'スペシャルサンクス',
    graciasApps2Samsung: 'Apps2SamsungのコミュニティカタログにDeAmbient Modeを追加',
    graciasItaliano: 'イタリア語翻訳',
    graciasCodigo: 'コードへの貢献',
    versionNueva: function (v) { return '新しいバージョンがあります：' + v; },
    comoActualizar: 'Apps2Samsungまたはパソコンから更新できます',
    buscarDeNuevo: '再検索',
    // Panel de la obra (◀): ajustes del paspartú, marco e información
    modosArte: { completa: '全体表示', enmarcada: '額装' },
    grosorPaspartu: 'マットの幅',
    grosores: { fino: '狭い', medio: '標準', grueso: '広い' },
    marco: 'フレーム',
    marcos: { ninguno: 'なし', negro: 'ブラック', blanco: 'ホワイト', madera: '木目', dorado: 'ゴールド' },
    infoObra: '作品情報',
    infoAutor: '作者',
    infoFecha: '制作年',
    infoLicencia: 'ライセンス',
    infoProcedencia: '出典',
    sinInfo: 'この作品の情報はありません',
    sinAjustes: 'このシーンに設定はありません',
    licencias: { cc0: 'パブリックドメイン（CC0）', nasa: 'パブリックドメイン（NASA）', pixabay: 'Pixabayコンテンツライセンス' },
    // Aviso de fondo-quieto.js (1.8.2) cuando la TV no puede con video y radio a la vez
    sinDecodificador: 'このテレビでは動画とこのラジオ局を同時に再生できません。再生中はオーロラを表示します',
    // ---- 1.10.0: descargar contenido, Mis fotos y álbumes ---- // TODO revisión
    misFotos: 'マイ写真', // TODO revisión
    misFotosDetalle: 'お気に入り・アルバム・ダウンロード済み', // TODO revisión
    administrarFotos: '写真の管理', // TODO revisión
    infoMuseo: '美術館', // TODO revisión
    reducidas: function (n) { return '画面サイズに縮小した写真：' + n + '枚'; }, // TODO revisión
    infoReducida: '保存時に縮小', // TODO revisión
    via: function (s) { return s + ' 経由'; }, // TODO revisión
    crearAlbum: 'アルバムを作成', // TODO revisión
    albumDetalle: 'USBとダウンロードした写真をまとめる', // TODO revisión
    album: 'アルバム', // TODO revisión
    albumSinArchivos: 'このアルバムの写真を開けません（USBが未接続？）', // TODO revisión
    errorAnimacion: 'このアニメーションを開けません', // TODO revisión
    seccionDescargas: 'ダウンロード', // TODO revisión
    descargarContenido: 'コンテンツをダウンロード', // TODO revisión
    direccionWeb: 'Webアドレス…', // TODO revisión
    pistaDireccion: 'アドレスを入力してOKでダウンロード', // TODO revisión
    fases: { conectando: '接続中…', descargando: 'ダウンロード中…', validando: '確認中…', reduciendo: '縮小中…' }, // TODO revisión
    archivoDe: function (i, n) { return 'ファイル ' + i + ' / ' + n; }, // TODO revisión
    total: '合計', // TODO revisión
    cancelarDescarga: 'ダウンロードを中止', // TODO revisión
    cancelando: '中止中…', // TODO revisión
    queDescargar: 'ダウンロードできるもの', // TODO revisión
    loDescargado: 'ダウンロード済み', // TODO revisión
    nada: 'なし', // TODO revisión
    nElementos: function (n) { return n + '件'; }, // TODO revisión
    nadaDescargado: 'まだダウンロードしたものはありません', // TODO revisión
    misFuentes: 'マイアドレス', // TODO revisión
    descargarDeNuevo: '再ダウンロード', // TODO revisión
    borrarLoDescargado: 'ダウンロードしたものを削除', // TODO revisión
    olvidarDireccion: 'このアドレスを削除', // TODO revisión
    borrarTodoDescargado: 'ダウンロード済みをすべて削除', // TODO revisión
    todoBorrado: 'ダウンロード済みをすべて削除しました', // TODO revisión
    eliminarDescargado: 'テレビから削除', // TODO revisión
    destino: { foto: 'アート → マイ写真', animado: '動く背景', lottie: '動く背景', video: 'シーン → マイ動画' }, // TODO revisión
    destinoCorto: { foto: '写真', animado: 'アニメーション', lottie: 'アニメーション', video: '動画' }, // TODO revisión
    infoDestino: '表示場所', // TODO revisión
    infoTamano: 'サイズ', // TODO revisión
    nombreFormato: { jpg: 'JPG', png: 'PNG', webp: 'WebP', 'webp-anim': 'アニメーションWebP', json: 'Lottie', mp4: 'MP4' }, // TODO revisión
    fotosDescargadas: 'ダウンロード済み', // TODO revisión
    fotosUsb: 'USBの写真', // TODO revisión
    sinFavoritas: 'お気に入りはまだありません', // TODO revisión
    sinFotosLista: '写真がありません', // TODO revisión
    pistaFavoritas: 'OKで★を付ける/外す ・ ▶でオプション', // TODO revisión
    soloFavoritas: 'お気に入りだけ選択', // TODO revisión
    sinFotosAlbum: 'アルバムにする写真がありません', // TODO revisión
    grupoMisVideos: 'マイ動画', // TODO revisión
    descargadoOk: function (n) { return n + '件をダウンロードしました'; }, // TODO revisión
    algunosFallaron: function (n) { return n + '件はダウンロードできませんでした'; }, // TODO revisión
    errDescarga: { // TODO revisión
      ocupado: 'すでにダウンロード中です', cancelada: 'ダウンロードを中止しました',
      drive: 'Google Driveがファイルではなくページを返しました（大きなファイルでよくあります）',
      vacia: 'アドレスを入力してください', url: 'アドレスが正しくありません', https: 'アドレスはhttps://で始めてください',
      pagina: 'これはWebページです。ファイルへの直接リンクを使ってください', html: 'このアドレスはファイルではなくWebページです',
      tipo: '対応していないファイル形式です', pixeles: '写真がテレビには大きすぎます',
      noH264: '動画はH.264のMP4にしてください', videoGrande: '動画が1920×1080を超えています', videoNoSoporta: 'このテレビではその動画を再生できません',
      lottie: 'Lottieアニメーションが正しくありません', coleccion: 'コレクションファイルが正しくありません', guardar: 'テレビに保存できませんでした',
      red: 'ダウンロードできませんでした（接続がないか、アドレスが無効）'
    },
    errEspacio: function (n, l) { return 'テレビの空き容量が足りません（ファイル' + n + ' MB・空き' + l + ' MB）'; }, // TODO revisión
    errGrande: function (mb) { return 'ファイルが大きすぎます' + (mb ? '（' + mb + ' MB）' : ''); }, // TODO revisión
    ayuda: { // TODO revisión
      fuentes: 'おすすめの入手先',
      listaFuentes: [['GitHubとjsDelivr', 'コレクションと小さなファイル'], ['Internet Archive', 'パブリックドメインの大きなファイル'], ['Cloudflare R2', '自分のストレージ']],
      formatos: '対応形式',
      listaFormatos: [['写真', 'JPG・PNG・WebP'], ['アニメーション', 'アニメーションWebPとLottie（JSON）'], ['動画', 'MP4 H.264（1920×1080まで）'], ['コレクション', '複数の項目をまとめた.jsonファイル']],
      enlaces: '共有リンク',
      drive: 'Google DriveとDropbox', driveDetalle: '自動で変換します。Driveは大きなファイルだと失敗します',
      seguridad: 'ファイルのみ', seguridadDetalle: 'コード（HTMLやJavaScript）は保存も実行もしません'
    },
    // TODO revisión: Mis equipos (1.10.0)
    misEquipos: 'マイチーム',
    anadirEquipo: 'チームを追加',
    mostrarTarjeta: 'カードを表示',
    maximoEquipos: '最大3チーム',
    quitarEquipo: 'チームを削除',
    deporte: 'スポーツ',
    deportes: { futbol: 'サッカー', baloncesto: 'バスケットボール', americano: 'アメリカンフットボール', beisbol: '野球', hockey: 'アイスホッケー' },
    nEquipos: function (n) { return n + 'チーム'; },
    ninguno: 'なし',
    pistaEquipos: '次の試合とライブスコア',
    datosEspn: 'ESPNのデータ（非公式）',
    equipoAnadido: function (n) { return 'チームを追加しました: ' + n; },
    equipoQuitado: function (n) { return 'チームを削除しました: ' + n; },
    reintentar: '再試行',
    hoy: '今日',
    manana: '明日',
    vs: 'vs',
    enVivo: 'ライブ',
    finalPartido: '試合終了',
    aplazado: '延期',
    descanso: 'ハーフタイム',
    prorroga: '延長',
    cuarto: function (n) { return n + 'Q'; },
    tercio: function (n) { return n + 'P'; }
  },
  ko: {
    // Fechas: "1월 5일 월요일"; semana: "1월 5일 월요일 · 2주차"
    dias: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
    meses: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
    fecha: function (dia, n, mes) { return mes + ' ' + n + '일 ' + dia; },
    diasCortos: ['일', '월', '화', '수', '목', '금', '토'],
    mesesCortos: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
    fechaCorta: function (dia, n, mes) { return mes + ' ' + n + '일 (' + dia + ')'; },
    fechaSemana: function (dia, n, mes, sem) { return mes + ' ' + n + '일 ' + dia + ' · ' + sem + '주차'; },
    diasAbrev: ['일', '월', '화', '수', '목', '금', '토'],
    am: '오전', pm: '오후',
    // parcial: 구름 조금; nevadas (aguanieve/nevadas fuertes): 한때 눈
    clima: {
      despejado: '맑음', nocheDespejada: '맑은 밤', parcial: '구름 조금',
      nublado: '흐림', niebla: '안개', llovizna: '이슬비', lluvia: '비', nieve: '눈',
      chubascos: '소나기', nevadas: '한때 눈', tormenta: '뇌우'
    },
    menu: '메뉴',
    // "ambiente" = escena/ambiente: se usa 앰비언트 (como en Samsung "앰비언트 모드")
    ambientes: '앰비언트',
    ubicacion: '지역',
    idioma: '언어',
    version: '버전',
    creador: '제작자',
    buscarCiudad: '도시 검색…',
    escribeCiudad: '도시를 입력하세요',
    buscando: '검색 중…',
    sinResultados: '결과 없음',
    sinConexion: '인터넷 연결 안 됨',
    brillo: '밝기',
    pistaMenu: '▶ 버튼을 눌러 메뉴를 여세요',
    escenas: { aurora: '오로라', minimal: '미니멀', fotos: '사진' },
    nombreIdioma: '한국어',
    relojClima: '시계 및 날씨',
    tipoReloj: '시계 스타일',
    fuente: '글꼴',
    tamano: '크기',
    posicion: '위치',
    mostrarFecha: '날짜',
    mostrarClima: '날씨',
    formatoFecha: '날짜 형식',
    disenoClima: '날씨 레이아웃',
    si: '켜짐', no: '꺼짐',
    // Fuentes por estilo, no por nombre
    opciones: {
      tipo: { digital: '디지털 24시간', digital12: '디지털 12시간', porcelana: '도자기', pronostico: '예보',
        anillo: '링', cronografo: '크로노그래프', sector: '부채꼴', orbital: '궤도', numeros: '숫자',
        contorno: '윤곽선', neumorfico: '밝은 입체', 'neumorfico-oscuro': '어두운 입체' },
      fuente: { sistema: 'Samsung', josefin: '기하학체', cormorant: '엘레강트', playfair: '클래식체',
        quicksand: '둥근체', bebas: '좁은체', spacemono: '타자기체' },
      tamano: { pequeno: '작게', mediano: '보통', grande: '크게' },
      posicion: { 'abajo-izq': '왼쪽 아래', 'abajo-der': '오른쪽 아래',
        'arriba-izq': '왼쪽 위', 'arriba-der': '오른쪽 위', centro: '가운데' },
      formatoFecha: { larga: '길게', corta: '짧게', semana: '주차 포함' },
      diseno: { linea: '시계 아래', tarjeta: '카드 · 3일', barra: '가로 · 5일', columna: '세로 · 5일' }
    },
    detalleDiseno: { linea: '현재 날씨를 한 줄로', tarjeta: '시계 옆에',
      barra: '시계 반대편 위 또는 아래', columna: '시계 반대편 측면' },
    crearAmbiente: '앰비언트 만들기',
    buscandoFotos: '사진과 동영상 찾는 중…',
    sinFotos: '사진이나 동영상을 찾지 못했어요',
    conectaUsb: '사진·동영상 USB를 연결하세요',
    soloEnTv: 'TV에서만 사용할 수 있어요',
    origen: { usb: 'USB', tv: 'TV' },
    nFotos: function (n) { return '사진 ' + n + '장'; },
    nVideos: function (n) { return '동영상 ' + n + '개'; },
    eliminar: function (n) { return '“' + n + '” 삭제'; },
    // Crear y editar ambientes propios
    elegirArchivos: '표시할 항목 선택',
    continuar: '다음',
    nSeleccionados: function (n) { return n + '개 선택됨'; },
    nadaElegido: '사진이나 동영상을 1개 이상 선택해 주세요',
    marcarTodo: '모두 선택',
    quitarTodo: '모두 해제',
    tipoArchivo: { imagen: '사진', video: '동영상' },
    // presentacion: modo de mostrar (pantalla completa / cuadro / galería)
    presentacion: '표시 방식',
    modos: { pantalla: '전체 화면', cuadro: '액자', galeria: '갤러리 월' },
    modosDetalle: {
      pantalla: '사진과 동영상을 전체 화면으로',
      cuadro: '매트를 두른 액자 작품 1점',
      galeria: '벽에 걸린 여러 액자 작품'
    },
    // paspartú = 매트 (mat de enmarcado)
    paspartu: '매트',
    paspartus: { blanco: '흰색', crema: '크림색', negro: '검은색', gris: '회색', verde: '초록색', azul: '파란색' },
    misAmbientes: '내 앰비언트',
    editar: '편집',
    eliminarAmbiente: '앰비언트 삭제',
    confirmarEliminar: 'OK를 다시 누르면 삭제돼요',
    creado: function (n) { return '앰비언트를 만들었어요: ' + n; },
    eliminado: function (n) { return '삭제됨: ' + n; },
    musica: '음악',
    musicaApagada: '꺼짐',
    sinMusica: '음악 끄기',
    pausada: '일시정지',
    miMusica: '내 음악 (USB)',
    buscandoMusica: '음악 찾는 중…',
    noHayMusica: '음악을 찾지 못했어요',
    conectaUsbMusica: 'MP3가 있는 USB를 연결해 주세요',
    buscarRadio: '라디오 검색…',
    radios: '라디오',
    nCanciones: function (n) { return n + '곡'; },
    errorRadio: function (n) { return '재생할 수 없어요: ' + n; },
    mostrarMusica: '음악 정보',
    grupos: { paisajes: '풍경', animados: '움직이는 배경', arte: '아트', espacio: '우주', mios: '내 앰비언트' },
    nombreApp: 'DeAmbient Mode',
    enPantalla: '화면 표시',
    pistaEspacio: '띄어쓰기는 _ 또는 . · 끝에서 ▶로도 추가',
    cargandoGaleria: '갤러리 불러오는 중…',
    sinGaleria: '갤러리를 불러오지 못했어요(인터넷 연결 없음). 다시 시도할게요.',
    sinVideo: '이 앰비언트의 동영상을 찾을 수 없어요',
    descargandoVideo: function (p) { return 'TV에 저장 중… ' + p + '%'; },
    videoEnLinea: '스트리밍 중 (TV에 저장 예정)',
    videoSoloEnLinea: '스트리밍',
    seccionVideos: '동영상',
    guardarVideos: '동영상을 TV에 저장',
    detalleGuardarVideos: '꺼짐: 스트리밍, 저장 공간 절약',
    // Atenuación (dimming): 어둡게 하기
    atenuacion: '어둡게 하기',
    noche: '야간',
    atenuarDeNoche: '밤에 어둡게',
    desde: '시작 시간',
    hasta: '종료 시간',
    nivel: '단계',
    nivelNoche: '야간 밝기',
    nivelInactivo: '대기 시 밝기',
    sinUsarMando: '리모컨을 쓰지 않을 때',
    despuesDe: '어둡게 하기까지',
    desactivada: '사용 안 함',
    pantallaNegra: '검은 화면',
    minutos: function (n) { return n === 60 ? '1시간' : n + '분'; },
    porcentaje: function (p) { return p + '%'; },
    // Aviso de brillo: "밝기 100% · 야간 35%" y cómo quitar la atenuación nocturna
    brilloNoche: '야간',
    quitarAtenuacionNoche: '▲를 한 번 더 누르면 오늘 밤에는 어둡게 하지 않아요',
    // Orden e intervalo de los ambientes propios
    orden: '순서',
    ordenes: { ordenado: '순서대로', aleatorio: '무작위' },
    cambiarCada: '전환 간격',
    intervalo: function (s) { return s % 60 ? s + '초' : (s / 60) + '분'; },
    // Radios favoritas
    favoritas: '즐겨찾기',
    anadirFavorita: '즐겨찾기에 추가',
    quitarFavorita: '즐겨찾기에서 삭제',
    favoritaAnadida: function (n) { return '즐겨찾기에 추가됨: ' + n; },
    favoritaQuitada: function (n) { return '즐겨찾기에서 삭제됨: ' + n; },
    reproducir: '재생',
    subir: '위로 이동',
    bajar: '아래로 이동',
    // Acerca de, agradecimientos y versión nueva
    acercaDe: '정보',
    agradecimientos: '감사의 말',
    graciasApps2Samsung: 'Apps2Samsung 커뮤니티 카탈로그에 DeAmbient Mode를 추가했어요',
    graciasItaliano: '이탈리아어 번역',
    graciasCodigo: '코드 기여',
    versionNueva: function (v) { return '새 버전이 있어요: ' + v; },
    comoActualizar: 'Apps2Samsung 또는 PC에서 업데이트하세요',
    buscarDeNuevo: '다시 검색',
    // Panel de la obra (◀): ajustes del paspartú, marco e información
    modosArte: { completa: '전체 보기', enmarcada: '액자' },
    grosorPaspartu: '매트 두께',
    grosores: { fino: '얇게', medio: '보통', grueso: '두껍게' },
    marco: '프레임',
    marcos: { ninguno: '없음', negro: '검은색', blanco: '흰색', madera: '나무', dorado: '금색' },
    infoObra: '작품 정보',
    infoAutor: '작가',
    infoFecha: '제작 연도',
    infoLicencia: '라이선스',
    infoProcedencia: '출처',
    sinInfo: '이 작품의 정보가 없어요',
    sinAjustes: '이 앰비언트에는 설정이 없어요',
    licencias: { cc0: '퍼블릭 도메인(CC0)', nasa: '퍼블릭 도메인(NASA)', pixabay: 'Pixabay 콘텐츠 라이선스' },
    // Aviso de fondo-quieto.js (1.8.2) cuando la TV no puede con video y radio a la vez
    sinDecodificador: '이 TV에서는 동영상과 이 방송국을 함께 재생할 수 없어요. 재생 중에는 오로라를 보여 드려요',
    // ---- 1.10.0: descargar contenido, Mis fotos y álbumes ---- // TODO revisión
    misFotos: '내 사진', // TODO revisión
    misFotosDetalle: '즐겨찾기, 앨범, 다운로드한 사진', // TODO revisión
    administrarFotos: '사진 관리', // TODO revisión
    infoMuseo: '박물관', // TODO revisión
    reducidas: function (n) { return '화면 크기로 줄인 사진 ' + n + '장'; }, // TODO revisión
    infoReducida: '저장할 때 줄임', // TODO revisión
    via: function (s) { return s + ' 제공'; }, // TODO revisión
    crearAlbum: '앨범 만들기', // TODO revisión
    albumDetalle: 'USB 사진과 다운로드한 사진을 함께', // TODO revisión
    album: '앨범', // TODO revisión
    albumSinArchivos: '이 앨범의 사진을 열 수 없어요 (USB가 없나요?)', // TODO revisión
    errorAnimacion: '이 애니메이션을 열 수 없어요', // TODO revisión
    seccionDescargas: '다운로드', // TODO revisión
    descargarContenido: '콘텐츠 다운로드', // TODO revisión
    direccionWeb: '웹 주소…', // TODO revisión
    pistaDireccion: '주소를 입력하고 OK를 누르세요', // TODO revisión
    fases: { conectando: '연결 중…', descargando: '다운로드 중…', validando: '확인 중…', reduciendo: '줄이는 중…' }, // TODO revisión
    archivoDe: function (i, n) { return '파일 ' + i + ' / ' + n; }, // TODO revisión
    total: '전체', // TODO revisión
    cancelarDescarga: '다운로드 취소', // TODO revisión
    cancelando: '취소 중…', // TODO revisión
    queDescargar: '무엇을 받을 수 있나요?', // TODO revisión
    loDescargado: '다운로드한 항목', // TODO revisión
    nada: '없음', // TODO revisión
    nElementos: function (n) { return n + '개'; }, // TODO revisión
    nadaDescargado: '아직 다운로드한 항목이 없어요', // TODO revisión
    misFuentes: '내 주소', // TODO revisión
    descargarDeNuevo: '다시 다운로드', // TODO revisión
    borrarLoDescargado: '다운로드한 항목 삭제', // TODO revisión
    olvidarDireccion: '이 주소 지우기', // TODO revisión
    borrarTodoDescargado: '다운로드한 항목 모두 삭제', // TODO revisión
    todoBorrado: '다운로드한 항목을 모두 삭제했어요', // TODO revisión
    eliminarDescargado: 'TV에서 삭제', // TODO revisión
    destino: { foto: '아트 → 내 사진', animado: '움직이는 배경', lottie: '움직이는 배경', video: '앰비언트 → 내 동영상' }, // TODO revisión
    destinoCorto: { foto: '사진', animado: '애니메이션', lottie: '애니메이션', video: '동영상' }, // TODO revisión
    infoDestino: '표시 위치', // TODO revisión
    infoTamano: '크기', // TODO revisión
    nombreFormato: { jpg: 'JPG', png: 'PNG', webp: 'WebP', 'webp-anim': '움직이는 WebP', json: 'Lottie', mp4: 'MP4' }, // TODO revisión
    fotosDescargadas: '다운로드한 사진', // TODO revisión
    fotosUsb: 'USB 사진', // TODO revisión
    sinFavoritas: '아직 즐겨찾기가 없어요', // TODO revisión
    sinFotosLista: '사진이 없어요', // TODO revisión
    pistaFavoritas: 'OK로 ★ 추가/해제 · ▶ 옵션', // TODO revisión
    soloFavoritas: '즐겨찾기만 선택', // TODO revisión
    sinFotosAlbum: '앨범에 넣을 사진이 없어요', // TODO revisión
    grupoMisVideos: '내 동영상', // TODO revisión
    descargadoOk: function (n) { return n + '개를 다운로드했어요'; }, // TODO revisión
    algunosFallaron: function (n) { return n + '개는 다운로드하지 못했어요'; }, // TODO revisión
    errDescarga: { // TODO revisión
      ocupado: '이미 다운로드 중이에요', cancelada: '다운로드를 취소했어요',
      drive: 'Google Drive가 파일 대신 페이지를 보냈어요 (큰 파일에서 자주 생겨요)',
      vacia: '주소를 입력해 주세요', url: '올바르지 않은 주소예요', https: '주소는 https://로 시작해야 해요',
      pagina: '웹 페이지예요. 파일로 바로 연결되는 링크를 사용하세요', html: '이 주소는 파일이 아니라 웹 페이지예요',
      tipo: '지원하지 않는 파일 형식이에요', pixeles: '사진이 TV에 비해 너무 커요',
      noH264: '동영상은 H.264 MP4여야 해요', videoGrande: '동영상이 1920×1080보다 커요', videoNoSoporta: '이 TV에서는 해당 동영상을 재생할 수 없어요',
      lottie: '올바른 Lottie 애니메이션이 아니에요', coleccion: '올바른 컬렉션 파일이 아니에요', guardar: 'TV에 저장하지 못했어요',
      red: '다운로드하지 못했어요 (연결이 없거나 주소가 닫혀 있어요)'
    },
    errEspacio: function (n, l) { return 'TV 저장 공간이 부족해요 (파일 ' + n + ' MB, 남은 공간 ' + l + ' MB)'; }, // TODO revisión
    errGrande: function (mb) { return '파일이 너무 커요' + (mb ? ' (' + mb + ' MB)' : ''); }, // TODO revisión
    ayuda: { // TODO revisión
      fuentes: '추천 출처',
      listaFuentes: [['GitHub와 jsDelivr', '컬렉션과 작은 파일'], ['Internet Archive', '퍼블릭 도메인의 큰 파일'], ['Cloudflare R2', '내 저장소']],
      formatos: '형식',
      listaFormatos: [['사진', 'JPG, PNG, WebP'], ['애니메이션', '움직이는 WebP와 Lottie (JSON)'], ['동영상', 'MP4 H.264 (1920×1080까지)'], ['컬렉션', '여러 항목이 든 .json 파일']],
      enlaces: '공유 링크',
      drive: 'Google Drive와 Dropbox', driveDetalle: '자동으로 변환돼요. Drive는 큰 파일에서 실패해요',
      seguridad: '파일만', seguridadDetalle: '코드(HTML, JavaScript)는 저장하거나 실행하지 않아요'
    },
    // TODO revisión: Mis equipos (1.10.0)
    misEquipos: '내 팀',
    anadirEquipo: '팀 추가',
    mostrarTarjeta: '카드 표시',
    maximoEquipos: '최대 3팀',
    quitarEquipo: '팀 제거',
    deporte: '종목',
    deportes: { futbol: '축구', baloncesto: '농구', americano: '미식축구', beisbol: '야구', hockey: '아이스하키' },
    nEquipos: function (n) { return n + '팀'; },
    ninguno: '없음',
    pistaEquipos: '다음 경기와 실시간 점수',
    datosEspn: 'ESPN 데이터(비공식)',
    equipoAnadido: function (n) { return '팀을 추가했습니다: ' + n; },
    equipoQuitado: function (n) { return '팀을 제거했습니다: ' + n; },
    reintentar: '다시 시도',
    hoy: '오늘',
    manana: '내일',
    vs: 'vs',
    enVivo: '생중계',
    finalPartido: '경기 종료',
    aplazado: '연기',
    descanso: '하프타임',
    prorroga: '연장',
    cuarto: function (n) { return n + '쿼터'; },
    tercio: function (n) { return n + '피리어드'; }
  },
  zh: {
    // Fechas: main.js pasa nombres completos a fecha/fechaSemana y cortos a fechaCorta.
    // diasAbrev usa 周X (2 caracteres) en el pronóstico.
    dias: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
    meses: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    fecha: function (dia, n, mes) { return mes + n + '日 ' + dia; },
    diasCortos: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
    mesesCortos: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    fechaCorta: function (dia, n, mes) { return mes + n + '日 ' + dia; },
    fechaSemana: function (dia, n, mes, sem) { return mes + n + '日 ' + dia + ' · 第' + sem + '周'; },
    diasAbrev: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
    am: '上午', pm: '下午',
    clima: {
      // parcial = 多云 (parcialmente nublado), nublado = 阴 (cubierto); tormenta: 雷阵雨 (también 雷暴)
      despejado: '晴', nocheDespejada: '晴', parcial: '多云',
      nublado: '阴', niebla: '雾', llovizna: '毛毛雨', lluvia: '雨', nieve: '雪',
      chubascos: '阵雨', nevadas: '阵雪', tormenta: '雷阵雨'
    },
    menu: '菜单',
    // "Ambiente" = 氛围 (Samsung usa 氛围模式 para Ambient Mode)
    // Glosario: docs/glosario-zh.md (画框 = marco físico; 单幅装框 = modo Cuadro; 画廊墙 = modo Galería; 画廊 = galerías de arte/espacio)
    ambientes: '氛围',
    ubicacion: '位置',
    idioma: '语言',
    version: '版本',
    creador: '开发者',
    buscarCiudad: '搜索城市…',
    escribeCiudad: '输入城市名称',
    buscando: '搜索中…',
    sinResultados: '未找到结果',
    sinConexion: '无网络连接',
    brillo: '亮度',
    pistaMenu: '按 ▶ 打开菜单',
    escenas: { aurora: '极光', minimal: '极简', fotos: '照片' },
    nombreIdioma: '简体中文',
    relojClima: '时钟与天气',
    tipoReloj: '时钟样式',
    fuente: '字体',
    tamano: '大小',
    posicion: '屏幕位置',
    mostrarFecha: '日期',
    mostrarClima: '天气',
    formatoFecha: '日期格式',
    disenoClima: '天气布局',
    si: '开', no: '关',
    opciones: {
      // digital = 电子 (reloj digital) para no chocar con numeros = 数字刻度; porcelana = 白瓷 (esfera de porcelana)
      tipo: { digital: '电子 24h', digital12: '电子 12h', porcelana: '白瓷', pronostico: '天气预报',
        anillo: '圆环', cronografo: '计时码表', sector: '扇形', orbital: '轨道', numeros: '数字刻度',
        contorno: '轮廓', neumorfico: '浅色浮雕', 'neumorfico-oscuro': '深色浮雕' },
      fuente: { sistema: 'Samsung', josefin: '几何', cormorant: '优雅', playfair: '经典',
        quicksand: '圆润', bebas: '窄体', spacemono: '打字机' },
      tamano: { pequeno: '小', mediano: '中', grande: '大' },
      posicion: { 'abajo-izq': '左下', 'abajo-der': '右下',
        'arriba-izq': '左上', 'arriba-der': '右上', centro: '居中' },
      formatoFecha: { larga: '完整', corta: '简短', semana: '含周数' },
      diseno: { linea: '时钟下方', tarjeta: '卡片 · 3 天', barra: '横条 · 5 天', columna: '竖列 · 5 天' }
    },
    detalleDiseno: { linea: '当前天气，单行显示', tarjeta: '显示在时钟旁边',
      barra: '位于顶部或底部，与时钟相对', columna: '位于一侧，与时钟相对' },
    crearAmbiente: '创建氛围',
    buscandoFotos: '正在查找照片和视频…',
    sinFotos: '未找到照片或视频',
    conectaUsb: '请插入存有照片或视频的U盘',
    soloEnTv: '仅在电视上可用',
    origen: { usb: 'USB', tv: '电视' },
    nFotos: function (n) { return n + ' 张照片'; },
    nVideos: function (n) { return n + ' 个视频'; },
    eliminar: function (n) { return '删除“' + n + '”'; },
    // Crear y editar ambientes propios
    elegirArchivos: '选择要显示的内容',
    continuar: '继续',
    nSeleccionados: function (n) { return '已选 ' + n + ' 项'; },
    nadaElegido: '请至少选择一张照片或一个视频',
    marcarTodo: '全选',
    quitarTodo: '取消全选',
    tipoArchivo: { imagen: '照片', video: '视频' },
    presentacion: '展示方式',
    // cuadro = 单幅装框 (una obra enmarcada; 画框 es solo el marco); galeria = 画廊墙 (varias obras en la pared; 画廊 son las galerías de arte)
    modos: { pantalla: '全屏', cuadro: '单幅装框', galeria: '画廊墙' },
    modosDetalle: {
      pantalla: '照片和视频全屏显示',
      cuadro: '单幅装框作品，配卡纸',
      galeria: '墙上悬挂多幅装框作品'
    },
    // paspartú = 卡纸 (término de enmarcado); crema = 米白
    paspartu: '卡纸',
    paspartus: { blanco: '白色', crema: '米白', negro: '黑色', gris: '灰色', verde: '绿色', azul: '蓝色' },
    misAmbientes: '我的氛围',
    editar: '编辑',
    eliminarAmbiente: '删除氛围',
    confirmarEliminar: '再按一次 OK 删除',
    creado: function (n) { return '已创建氛围：' + n; },
    eliminado: function (n) { return '已删除：' + n; },
    musica: '音乐',
    musicaApagada: '已关闭',
    sinMusica: '关闭音乐',
    pausada: '已暂停',
    miMusica: '我的音乐（USB）',
    buscandoMusica: '正在查找音乐…',
    noHayMusica: '未找到音乐',
    conectaUsbMusica: '请插入存有 MP3 的U盘',
    buscarRadio: '搜索电台…',
    radios: '电台',
    nCanciones: function (n) { return n + ' 首歌'; },
    errorRadio: function (n) { return '无法播放：' + n; },
    mostrarMusica: '音乐',
    grupos: { paisajes: '风景', animados: '动态背景', arte: '艺术', espacio: '太空', mios: '我的氛围' },
    nombreApp: 'DeAmbient Mode',
    enPantalla: '屏幕显示',
    pistaEspacio: '用 _ 或 . 代替空格 · 末尾按 ▶ 添加空格',
    cargandoGaleria: '正在加载画廊…',
    sinGaleria: '无网络连接，无法加载画廊，稍后重试',
    sinVideo: '未找到此氛围的视频',
    descargandoVideo: function (p) { return '正在下载到电视… ' + p + '%'; },
    videoEnLinea: '在线播放（将下载到电视）',
    videoSoloEnLinea: '在线播放',
    seccionVideos: '视频',
    guardarVideos: '将视频保存到电视',
    detalleGuardarVideos: '关闭后在线播放，节省空间',
    // Atenuación
    atenuacion: '调暗',
    noche: '夜间',
    atenuarDeNoche: '夜间调暗',
    desde: '开始',
    hasta: '结束',
    nivel: '亮度级别',
    nivelNoche: '夜间亮度',
    nivelInactivo: '闲置亮度',
    sinUsarMando: '未操作遥控器时',
    despuesDe: '调暗等待时间',
    desactivada: '已关闭',
    pantallaNegra: '黑屏',
    minutos: function (n) { return n === 60 ? '1 小时' : n + ' 分钟'; },
    porcentaje: function (p) { return p + '%'; },
    // Aviso de brillo: "亮度 100% · 夜间 35%" y cómo quitar la atenuación nocturna
    brilloNoche: '夜间',
    quitarAtenuacionNoche: '再按一次 ▲ 取消今晚的调暗',
    // Orden e intervalo de los ambientes propios
    orden: '顺序',
    ordenes: { ordenado: '按顺序', aleatorio: '随机' },
    cambiarCada: '切换间隔',
    intervalo: function (s) { return s % 60 ? s + ' 秒' : (s / 60) + ' 分钟'; },
    // Radios favoritas
    favoritas: '收藏',
    anadirFavorita: '添加到收藏',
    quitarFavorita: '取消收藏',
    favoritaAnadida: function (n) { return '已收藏：' + n; },
    favoritaQuitada: function (n) { return '已取消收藏：' + n; },
    reproducir: '播放',
    subir: '上移',
    bajar: '下移',
    // Acerca de, agradecimientos y versión nueva
    acercaDe: '关于',
    agradecimientos: '致谢',
    graciasApps2Samsung: '将 DeAmbient Mode 添加到 Apps2Samsung 社区目录',
    graciasItaliano: '意大利语翻译',
    graciasCodigo: '代码贡献',
    versionNueva: function (v) { return '有新版本：' + v; },
    comoActualizar: '可通过 Apps2Samsung 或在电脑上更新',
    buscarDeNuevo: '重新搜索',
    // Panel de la obra (◀): ajustes del paspartú, marco e información
    modosArte: { completa: '完整显示', enmarcada: '装框' },
    grosorPaspartu: '卡纸宽度',
    grosores: { fino: '窄', medio: '中', grueso: '宽' },
    marco: '画框',
    marcos: { ninguno: '无', negro: '黑色', blanco: '白色', madera: '木纹', dorado: '金色' },
    infoObra: '作品信息',
    infoAutor: '作者',
    infoFecha: '年代',
    infoLicencia: '许可协议',
    infoProcedencia: '来源',
    sinInfo: '暂无该作品的信息',
    sinAjustes: '此氛围无可调设置',
    licencias: { cc0: '公有领域（CC0）', nasa: '公有领域（NASA）', pixabay: 'Pixabay 内容许可' },
    // Aviso de fondo-quieto.js (1.8.2) cuando la TV no puede con video y radio a la vez
    sinDecodificador: '此电视无法同时播放视频和该电台：播放期间将显示极光',
    // ---- 1.10.0: descargar contenido, Mis fotos y álbumes ---- // TODO revisión
    misFotos: '我的照片', // TODO revisión
    misFotosDetalle: '收藏、相册和已下载', // TODO revisión
    administrarFotos: '管理照片', // TODO revisión
    infoMuseo: '博物馆', // TODO revisión
    reducidas: function (n) { return '已缩小为屏幕尺寸的照片：' + n + ' 张'; }, // TODO revisión
    infoReducida: '保存时已缩小', // TODO revisión
    via: function (s) { return '来源：' + s; }, // TODO revisión
    crearAlbum: '创建相册', // TODO revisión
    albumDetalle: '合并U盘和已下载的照片', // TODO revisión
    album: '相册', // TODO revisión
    albumSinArchivos: '无法打开此相册中的照片（U盘未插入？）', // TODO revisión
    errorAnimacion: '无法打开此动画', // TODO revisión
    seccionDescargas: '下载', // TODO revisión
    descargarContenido: '下载内容', // TODO revisión
    direccionWeb: '网址…', // TODO revisión
    pistaDireccion: '输入网址后按 OK 下载', // TODO revisión
    fases: { conectando: '连接中…', descargando: '下载中…', validando: '检查中…', reduciendo: '缩小中…' }, // TODO revisión
    archivoDe: function (i, n) { return '第 ' + i + ' 个，共 ' + n + ' 个'; }, // TODO revisión
    total: '总计', // TODO revisión
    cancelarDescarga: '取消下载', // TODO revisión
    cancelando: '正在取消…', // TODO revisión
    queDescargar: '可以下载什么？', // TODO revisión
    loDescargado: '已下载', // TODO revisión
    nada: '无', // TODO revisión
    nElementos: function (n) { return n + ' 项'; }, // TODO revisión
    nadaDescargado: '还没有下载任何内容', // TODO revisión
    misFuentes: '我的网址', // TODO revisión
    descargarDeNuevo: '重新下载', // TODO revisión
    borrarLoDescargado: '删除已下载内容', // TODO revisión
    olvidarDireccion: '忘记此网址', // TODO revisión
    borrarTodoDescargado: '删除全部已下载内容', // TODO revisión
    todoBorrado: '已删除全部已下载内容', // TODO revisión
    eliminarDescargado: '从电视删除', // TODO revisión
    destino: { foto: '艺术 → 我的照片', animado: '动态背景', lottie: '动态背景', video: '氛围 → 我的视频' }, // TODO revisión
    destinoCorto: { foto: '照片', animado: '动画', lottie: '动画', video: '视频' }, // TODO revisión
    infoDestino: '显示位置', // TODO revisión
    infoTamano: '大小', // TODO revisión
    nombreFormato: { jpg: 'JPG', png: 'PNG', webp: 'WebP', 'webp-anim': '动态 WebP', json: 'Lottie', mp4: 'MP4' }, // TODO revisión
    fotosDescargadas: '已下载', // TODO revisión
    fotosUsb: 'U盘中的照片', // TODO revisión
    sinFavoritas: '还没有收藏', // TODO revisión
    sinFotosLista: '没有照片', // TODO revisión
    pistaFavoritas: '按 OK 添加/取消 ★ · ▶ 选项', // TODO revisión
    soloFavoritas: '只选收藏', // TODO revisión
    sinFotosAlbum: '没有可放入相册的照片', // TODO revisión
    grupoMisVideos: '我的视频', // TODO revisión
    descargadoOk: function (n) { return '已下载 ' + n + ' 项'; }, // TODO revisión
    algunosFallaron: function (n) { return n + ' 项下载失败'; }, // TODO revisión
    errDescarga: { // TODO revisión
      ocupado: '已有下载正在进行', cancelada: '已取消下载',
      drive: 'Google Drive 返回的是网页而不是文件：大文件常出现这种情况',
      vacia: '请输入网址', url: '网址无效', https: '网址必须以 https:// 开头',
      pagina: '这是网页：请使用文件的直接链接', html: '此网址是网页，不是文件',
      tipo: '不支持此文件类型', pixeles: '照片对电视来说太大',
      noH264: '视频必须是 H.264 编码的 MP4', videoGrande: '视频超过 1920×1080', videoNoSoporta: '此电视无法播放该视频',
      lottie: 'Lottie 动画无效', coleccion: '合集文件无效', guardar: '无法保存到电视',
      red: '下载失败：无网络连接或网址无法访问'
    },
    errEspacio: function (n, l) { return '电视存储空间不足：文件 ' + n + ' MB，剩余 ' + l + ' MB'; }, // TODO revisión
    errGrande: function (mb) { return '文件太大' + (mb ? '（' + mb + ' MB）' : ''); }, // TODO revisión
    ayuda: { // TODO revisión
      fuentes: '推荐来源',
      listaFuentes: [['GitHub 和 jsDelivr', '合集和小文件'], ['Internet Archive', '公有领域的大文件'], ['Cloudflare R2', '你自己的存储']],
      formatos: '格式',
      listaFormatos: [['照片', 'JPG、PNG 和 WebP'], ['动画', '动态 WebP 和 Lottie（JSON）'], ['视频', 'MP4 H.264，最高 1920×1080'], ['合集', '包含多个项目的 .json 文件']],
      enlaces: '分享链接',
      drive: 'Google Drive 和 Dropbox', driveDetalle: '自动转换。Drive 对大文件会失败',
      seguridad: '仅限文件', seguridadDetalle: '绝不保存或运行代码（HTML 或 JavaScript）'
    },
    // TODO revisión: Mis equipos (1.10.0)
    misEquipos: '我的球队',
    anadirEquipo: '添加球队',
    mostrarTarjeta: '显示卡片',
    maximoEquipos: '最多 3 支球队',
    quitarEquipo: '移除球队',
    deporte: '运动项目',
    deportes: { futbol: '足球', baloncesto: '篮球', americano: '美式橄榄球', beisbol: '棒球', hockey: '冰球' },
    nEquipos: function (n) { return n + ' 支球队'; },
    ninguno: '无',
    pistaEquipos: '下一场比赛和实时比分',
    datosEspn: 'ESPN 数据（非官方）',
    equipoAnadido: function (n) { return '已添加球队：' + n; },
    equipoQuitado: function (n) { return '已移除球队：' + n; },
    reintentar: '重试',
    hoy: '今天',
    manana: '明天',
    vs: 'vs',
    enVivo: '直播',
    finalPartido: '完赛',
    aplazado: '推迟',
    descanso: '中场休息',
    prorroga: '加时',
    cuarto: function (n) { return '第' + n + '节'; },
    tercio: function (n) { return '第' + n + '节'; }
  }
};
