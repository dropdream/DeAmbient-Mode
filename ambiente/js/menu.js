// Menú lateral: se abre con ▶ y se navega con la cruceta.
(function () {
  'use strict';

  var App = window.App;
  var S = window.AMBIENTE || {};
  var TECLA = window.TECLA;
  var IME_LISTO = 65376, IME_CANCELAR = 65385; // teclas del teclado en pantalla de Tizen

  var $ = function (id) { return document.getElementById(id); };
  var menu = $('menu'), lista = $('menu-lista'), titulo = $('menu-titulo');

  var abierto = false;
  var modo = 'menu';         // 'menu' (izquierda, ▶) o 'panel' (derecha, ◀: ajustes de la obra)
  var pila = ['raiz'];       // niveles abiertos; el último es el visible
  var foco = 0;
  var items = [];
  // Buscadores del menú (ciudades y radios). estado: '', 'buscando', 'vacio', 'error'
  var busquedas = {
    url: { texto: 'https://', estado: '', resultados: [], nivel: 'descargar', pista: 'direccionWeb', ayuda: 'pistaDireccion' },
    ciudad: { texto: '', estado: '', resultados: [], nivel: 'ubicacion', pista: 'buscarCiudad' },
    radio: { texto: '', estado: '', resultados: [], nivel: 'musica', pista: 'buscarRadio' },
    nombre: { texto: '', estado: '', resultados: [], nivel: 'album:nombre', pista: 'nombre', ayuda: 'pistaNombre' } // de un álbum
  };
  var medios = { estado: '', carpetas: [] };                // fotos y videos del USB; estado: '', 'buscando', 'listo'
  var nuevo = null;     // ambiente que se está creando: { carpeta, elegidos: [bool], modo, paspartu }
  var editando = null;  // id del ambiente propio que se está editando
  var foto0 = [];       // sus fotos al entrar a «Fotos del álbum» o «Agregar fotos»: las quitadas siguen en la lista y vuelven a su sitio
  var origenElegido = null;  // de dónde se están agregando fotos: 'fav', 'dl' o la carpeta
  var quitarFijada = null;   // la foto del primer OK en «Quitar esta foto» ({ uri })
  var usb = null;            // ¿hay memoria USB puesta? true, false o null (no se sabe)
  var confirmarBorrado = false; // borrar pide un segundo OK (un OK de más con el control no debe borrar)
  var claves = [null];  // junto a `pila`: qué elemento abrió cada nivel (para volver a él con Atrás)
  var COLOR_PASPARTU = { blanco: '#f2efe8', crema: '#e7dcc5', negro: '#161616', gris: '#8e9096', verde: '#6f8a76', azul: '#2f4468' };
  var COLOR_MARCO = { ninguno: 'transparent', negro: '#15120f', blanco: '#f5f3ee', madera: '#8b5a2b', dorado: '#c9a64d' };
  var COLOR_PARED = { ninguna: 'transparent', yeso: '#ddd7ca', hormigon: '#8c8d8a', ladrillo: '#e4e0d8', madera: '#94693f', lino: '#a3a893', papel: '#34443f', oscura: '#2a2724' };
  var musicaUsb = { estado: '', carpetas: [] };
  var listaFotos = null;     // lista de "Mis fotos" que se ve: { tipo: 'dl' | 'fav' } o { carpeta }
  var objeto = null;         // foto o archivo descargado cuyas opciones se ven: { uri, titulo, dl, foto }
  var fuenteElegida = null;  // id de la fuente cuyas opciones se ven
  var indiceElegido = null;  // id del índice de colecciones cuya lista se ve
  var coleccionElegida = null; // colección elegida de un índice: { url, titulo, descripcion, orientacion, n }
  var libreTv = null;        // espacio libre de la TV (se mide al elegir una colección); null si no se sabe
  var huboTrabajo = false;   // para avisar cuando termina una descarga con el menú cerrado
  var radioElegida = null;  // radio cuyas opciones (favorita, mover) se están viendo
  var temporizadorCierre = null;
  var temporizadorPrevia = null;   // vista previa del fondo al detenerse el foco en un ambiente
  var PREVIA_MS = 700;
  var listaConIconos = false;
  var conIconos = false;
  var GRACIAS = [
    { usuario: 'PatrickSt1991', clave: 'graciasApps2Samsung' },
    { usuario: 'konqueror81', clave: 'graciasItaliano' },
    { usuario: 'raby', clave: 'graciasCodigo' }
  ];

  function nivel() { return pila[pila.length - 1]; }
  function claveActual() { return claves[claves.length - 1]; }

  // ---------- Iconos (SVG de línea, toman el color del texto) ----------
  var ICONOS = {
    ambientes: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
    crear: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',
    musica: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ubicacion: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    idioma: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
    paisajes: '<path d="M2.5 19.5l6.5-10 4.5 6.5 3-4 5 7.5z"/><circle cx="16.5" cy="6" r="2"/>',
    animados: '<path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9z"/><path d="M18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9z"/>',
    arte: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.8 1.7-1.7 0-.9-.7-1.3-.7-2.1 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4C21 6.7 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1.2"/><circle cx="10" cy="7.3" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
    espacio: '<circle cx="12" cy="12" r="5"/><path d="M7.6 14.6C4.3 16.9 2.6 19 3.3 19.8c1.1 1.2 6.4-1.4 11.4-6.4s7.6-10.3 6.4-11.4c-.7-.7-2.8.9-5.1 4.2"/>',
    mios: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-10 9"/>',
    tipo: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6l1-3h4l1 3M9 18l1 3h4l1-3M12 9.5V12l1.5 1.5"/>',
    fuente: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
    tamano: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
    posicion: '<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="6" y="12.5" width="7" height="4.5" rx="1"/>',
    fecha: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clima: '<path d="M7 19h10a4 4 0 0 0 .6-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 19z"/>',
    silencio: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9.5l4 5M21 9.5l-4 5"/>',
    usb: '<path d="M12 3v13"/><path d="M9.5 5.5L12 3l2.5 2.5"/><circle cx="12" cy="19" r="2"/><path d="M12 14l-4-2.5V9M12 12l4-2V7.5"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    borrar: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    carpeta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    logo: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 14.5c3-2.4 6-2.4 9 0s6 2.4 9 0"/><circle cx="15.5" cy="8.5" r="1.8"/><path d="M9 21h6"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    atras: '<path d="M15 5l-7 7 7 7"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    foto: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-10 9"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10.5l5-3v9l-5-3z"/>',
    pantalla: '<rect x="2.5" y="4.5" width="19" height="13" rx="1.5"/><path d="M8 21h8"/>',
    cuadro: '<rect x="4" y="3" width="16" height="18" rx="1"/><rect x="7.5" y="6.5" width="9" height="11"/>',
    galeria: '<rect x="2" y="6" width="6" height="9" rx=".5"/><rect x="9.5" y="4" width="5" height="13" rx=".5"/><rect x="16" y="7" width="6" height="8" rx=".5"/><path d="M2 20.5h20"/>',
    paspartu: '<rect x="3" y="3" width="18" height="18" rx="1"/><rect x="8" y="8" width="8" height="8"/>',
    grosor: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 8h18M3 16h18"/><rect x="8" y="8" width="8" height="8"/>',
    pared: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9.5h18M3 14.5h18M9 4v5.5M15 9.5v5M9 14.5V20"/>',
    marco: '<rect x="2" y="2" width="20" height="20"/><path d="M2 2l4.5 4.5M22 2l-4.5 4.5M2 22l4.5-4.5M22 22l-4.5-4.5"/><rect x="6.5" y="6.5" width="11" height="11"/>',
    editar: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    atenuacion: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
    luna: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    brillo: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    inactivo: '<path d="M6 3h12M6 21h12M7 3v3.5L12 12l-5 5.5V21M17 3v3.5L12 12l5 5.5V21"/>',
    amanecer: '<path d="M3 19h18M7 19a5 5 0 0 1 10 0M12 4v6M9.5 6.5L12 4l2.5 2.5"/>',
    anochecer: '<path d="M3 19h18M7 19a5 5 0 0 1 10 0M12 4v6M9.5 7.5L12 10l2.5-2.5"/>',
    brilloReposo: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path fill="currentColor" d="M12 7a3 3 0 0 0 0 6z"/>',
    formato: '<path d="M3 17l4-10 4 10M4.6 13h4.8M14 9h7M14 13h7M14 17h4"/>',
    tarjetas: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="14" width="5" height="6" rx="1.5"/><rect x="10" y="14" width="5" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    orden: '<path d="M16 3h5v5M21 3l-6.5 6.5M3 6h5l7 12h6M16 21h5v-5M21 21l-5-5M3 18h5l2.2-3.8"/>',
    intervalo: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
    estrella: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    estrellaLlena: '<path fill="currentColor" d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    arriba: '<path d="M5 15l7-7 7 7"/>',
    abajo: '<path d="M5 9l7 7 7-7"/>',
    descarga: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 20h16"/>',
    misvideos: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10.5l5-3v9l-5-3z"/>',
    fuenteWeb: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
    album: '<rect x="3" y="5" width="14" height="14" rx="2"/><path d="M7 5V3h14v14h-2"/><circle cx="8" cy="10" r="1.6"/><path d="M17 15l-4-4-7 8"/>'
  };

  function svg(nombre) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + (ICONOS[nombre] || '') + '</svg>';
  }

  function span(clase, html) {
    var el = document.createElement('span');
    el.className = clase;
    if (html) el.innerHTML = html;
    return el;
  }

  // ---------- Grupos de ambientes ----------
  var GRUPOS = ['paisajes', 'animados', 'arte', 'espacio', 'misvideos', 'mios'];

  function grupoDe(e) {
    if (e.auto === 'descargadas') return 'arte'; // "Mis fotos" (las fotos descargadas)
    if (e.propio || e.id === 'fotos') return 'mios';
    if (e.galeria) return e.galeria.grupo === 'espacio' ? 'espacio' : 'arte';
    if (e.tipo === 'video') return e.grupo || 'paisajes';
    return 'animados'; // aurora y minimal
  }

  function nombreGrupo(t, g) { return g === 'misvideos' ? t.grupoMisVideos : t.grupos[g]; }

  function escenasDe(grupo) {
    return App.escenas().filter(function (e) { return grupoDe(e) === grupo; });
  }

  // ---------- Contenido de cada nivel ----------
  function escenaActual() {
    var l = App.escenas();
    for (var i = 0; i < l.length; i++) if (l[i].id === App.escena()) return l[i];
    return null;
  }

  function nombreEscenaActual() {
    var e = escenaActual();
    return e ? e.nombre : '';
  }

  // Lista de opciones con ✓ para un ajuste del reloj (tipo, fuente, tamaño, posición).
  function opcionesReloj(clave) {
    var t = App.t();
    App.OPCIONES_RELOJ[clave].forEach(function (op) {
      items.push({
        texto: t.opciones[clave][op],
        fuente: clave === 'fuente' ? op : null,
        marcado: App.reloj()[clave] === op,
        previa: function () { App.previewReloj(clave, op); },
        accion: function () { App.setReloj(clave, op); }
      });
    });
  }

  function interruptor(t, clave, texto, icono) {
    var on = !!App.reloj()[clave];
    items.push({ texto: texto, icono: icono, interruptor: on,
      accion: function () { App.setReloj(clave, !App.reloj()[clave]); } });
  }

  // ---------- Atenuación ----------
  // Hora en el formato del reloj: 23.5 → "23:30" (24 h) o "11:30 p. m." (12 h).
  function textoHora(t, h) {
    var hh = Math.floor(h), mm = (h - hh) ? '30' : '00';
    if (App.reloj().tipo !== 'digital12') return (hh < 10 ? '0' : '') + hh + ':' + mm;
    var hora = (hh % 12 || 12) + ':' + mm, marca = hh < 12 ? t.am : t.pm, l = App.idioma();
    // En japonés, coreano y chino la marca va antes de la hora ("午後11:30", "오후 11:30").
    if (l === 'ja' || l === 'zh') return marca + hora;
    if (l === 'ko') return marca + ' ' + hora;
    return hora + ' ' + marca;
  }

  function textoAtenuacion(t, clave, v) {
    if (clave === 'desde' || clave === 'hasta') return textoHora(t, v);
    if (clave === 'minutos') return v ? t.minutos(v) : t.desactivada;
    return t.porcentaje(v);
  }

  // Lista de opciones con ✓ para un ajuste de atenuación; los niveles se ven en vivo al recorrerlos.
  function opcionesAtenuacion(clave) {
    var t = App.t(), esNivel = clave === 'nivelNoche' || clave === 'nivelInactivo';
    App.OPCIONES_ATENUACION[clave].forEach(function (op) {
      items.push({
        texto: textoAtenuacion(t, clave, op),
        detalle: clave === 'nivelInactivo' && op === 0 ? t.pantallaNegra : null,
        marcado: App.atenuacion()[clave] === op,
        previa: esNivel ? function () { App.previewAtenuacion(clave, op); } : null,
        accion: function () { App.setAtenuacion(clave, op); }
      });
    });
  }

  // "Versión 1.9.0 · Hay una versión nueva: 1.9.1"
  function textoVersion(t) {
    var nueva = window.Novedades ? window.Novedades.nueva() : null;
    return t.version + ' ' + App.VERSION + (nueva ? ' · ' + t.versionNueva(nueva) : '');
  }

  // Paspartú (color y grosor), pared y marco del panel de la obra. galeria: varias obras (siempre con pared).
  function filasEnmarcado(t, a, galeria) {
    var pared = galeria && a.pared === 'ninguna' ? 'oscura' : a.pared;
    items.push({ texto: t.paspartu, color: COLOR_PASPARTU[a.paspartu], valor: t.paspartus[a.paspartu], sub: 'p:paspartu' });
    items.push({ texto: t.grosorPaspartu, icono: 'grosor', valor: t.grosores[a.grosor], sub: 'p:grosor' });
    items.push({ texto: t.pared, icono: 'pared', valor: t.paredes[pared], sub: 'p:pared' });
    // Sin pared no hay marco: la TV es el marco.
    if (pared !== 'ninguna') items.push({ texto: t.marco, icono: 'marco', valor: t.marcos[a.marco], sub: 'p:marco' });
  }

  // Panel ◀ con un álbum en pantalla: quitar la foto que se ve (en Galería se ven varias: no) y editarlo.
  function filasEditarPanel(t, a) {
    items.push({ separador: true });
    if (a.modo !== 'galeria') {
      var fv = App.fotoVisible();
      if (quitarFijada && (!fv || fv.uri !== quitarFijada.uri)) quitarFijada = null; // la presentación avanzó
      var sustituible = quitarFijada && renovables(ambientePorId(a.id), quitarFijada.uri);
      items.push({ texto: quitarFijada ? t.confirmarQuitar : t.quitarEstaFoto, icono: 'borrar', peligro: !!quitarFijada,
        detalle: sustituible ? t.renovables(sustituible) : null,
        accion: function () { quitarEstaFoto(a.id); } });
    }
    items.push({ texto: t.editarAlbum, icono: 'editar', sub: 'editar', clave: a.id, alEntrar: editar(a.id) });
  }

  // Resumen para la raíz: "Noche · 10 min", o "Desactivada" si no hay nada activo.
  function resumenAtenuacion(t) {
    var a = App.atenuacion(), partes = [];
    if (a.noche) partes.push(t.noche);
    if (a.minutos) partes.push(t.minutos(a.minutos));
    return partes.join(' · ') || t.desactivada;
  }

  function ambientePorId(id) {
    var l = App.misAmbientes();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }

  // Foto o video que está en la memoria USB (por la carpeta que se encontró o, si no está puesta, por la dirección). El
  // mapa se arma una vez por búsqueda: en una lista larga esto se pregunta por cada fila y en cada tecla.
  var mapaOrigen = null, mapaDe = null;
  function esDeUsb(uri) {
    if (mapaDe !== medios.carpetas) {
      mapaDe = medios.carpetas;
      mapaOrigen = Object.create(null);
      mapaDe.forEach(function (c) {
        c.archivos.forEach(function (a) { if (mapaOrigen[a.uri] === undefined) mapaOrigen[a.uri] = c.origen; });
      });
    }
    var origen = mapaOrigen[uri];
    return origen !== undefined ? origen === 'usb' : window.Fotos.esDeUsb(uri);
  }

  // ¿Falta el archivo de una obra que el registro de descargas no conoce? (Puede seguir en la TV: entonces se ve.) Se
  // comprueba una vez al entrar; mientras no se sabe, no se da por perdida.
  var archivos = {}, repintado = null;   // dirección -> true (sigue), false (no está) o null (mirando)
  function sinArchivo(uri) {
    if (archivos[uri] === undefined) {
      var enElActo = true, mapa = archivos;
      mapa[uri] = null;
      window.Descargas.comprobarArchivo(uri.replace(/^.*\//, ''), function (si) {
        mapa[uri] = si;
        if (enElActo) return;
        clearTimeout(repintado);
        repintado = setTimeout(function () { if (abierto && nivel() === 'album:fotos') pintar(); }, 100);
      });
      enElActo = false;
    }
    return archivos[uri] === false;
  }

  // ¿Le faltan fotos porque no hay USB puesto?
  function faltaUsb(a) {
    return usb === false && !!a && !a.auto && a.items.some(function (i) { return !i.dl && window.Fotos.esDeUsb(i.uri); });
  }

  function mirarUsb() {
    window.Fotos.hayUsb(function (hay) {
      if (hay === usb) return;
      if (hay && window.Miniaturas) window.Miniaturas.reintentar(); // las que no se pudieron hacer sin él
      usb = hay;
      if (abierto && !escribiendo()) pintar();
    });
  }

  // Miniatura 16:9 de un ambiente: fotograma de thumbs/<id>.jpg (videos y galerías), degradado (Aurora),
  // negro (Minimal) o, en los propios, su primera foto (js/miniaturas.js); sin ella, el icono de su presentación.
  function miniDe(e) {
    if (e.propio) {
      var a = ambientePorId(e.id), src = a && !a.auto && window.Miniaturas ? window.Miniaturas.de(a) : null;
      return src ? { src: src, clase: faltaUsb(a) ? 'sin-usb' : '' } : { icono: e.modo };
    }
    if (e.tipo === 'aurora') return { clase: 'mini-aurora' };
    if (e.tipo === 'minimal') return { clase: 'mini-minimal' };
    if (e.tipo === 'video' || e.galeria) return { src: 'thumbs/' + e.id + '.jpg' };
    return { icono: 'foto' };
  }

  function editar(id) {
    return function () { editando = id; nuevo = null; };
  }

  // Lista de un grupo de ambientes.
  function nivelGrupo(grupo) {
    return function (t) {
      if (grupo === 'mios') {
        items.push({ texto: t.crearAmbiente, mini: { icono: 'crear' }, sub: 'crear' });
        items.push({ texto: t.crearAlbum, detalle: t.albumDetalle, mini: { icono: 'album' }, sub: 'crear:elegir', clave: 'album',
          alEntrar: function () { albumNuevo(); } });
        items.push({ texto: t.administrarFotos, detalle: t.misFotosDetalle, mini: { icono: 'foto' }, sub: 'fotos' });
      }
      var l = escenasDe(grupo);
      if (grupo === 'mios' && l.length) {
        var propios = l.some(function (e) { return e.propio && !e.auto; });
        items.push(propios ? { seccion: t.pistaEditar } : { separador: true });
      }
      l.forEach(function (e) {
        var detalle = null;
        if (e.propio) {
          var a = ambientePorId(e.id);
          detalle = faltaUsb(a) ? resumenArchivos(t, a.items) + ' · ' + t.sinUsb : e.detalle;
        }
        else if (e.fotos) detalle = t.nFotos(e.fotos.length);
        if (e.descargado) detalle = t.nombreFormato[e.dl.formato] || e.dl.procedencia;
        if (e.galeria) detalle = window.Galerias ? window.Galerias.nombreFuente(e.galeria.fuente) : e.galeria.fuente;
        if (e.tipo === 'video' && window.Videos) {
          var ev = window.Videos.estado(e.id);
          if (ev) detalle = ev.descargando !== undefined ? t.descargandoVideo(ev.descargando) : ev.soloEnLinea ? t.videoSoloEnLinea : t.videoEnLinea;
        }
        items.push({
          texto: e.descargado ? corto(e.nombre) : e.nombre,
          detalle: detalle,
          mini: miniDe(e),
          escenaPrevia: e.id,
          marcado: e.id === App.escena(),
          // ▶ sobre "Mis fotos": favoritas, álbumes y descargadas; sobre un álbum o ambiente propio: editarlo
          opciones: e.auto ? { sub: 'fotos' } : e.propio ? { sub: 'editar', clave: e.id, alEntrar: editar(e.id) } : null,
          accion: function () { App.setEscena(e.id); }
        });
      });
      return nombreGrupo(t, grupo);
    };
  }

  var NIVELES = {
    // Raíz: etiqueta y valor a la derecha (si no cabe, baja a una segunda línea).
    raiz: function (t) {
      var r = App.reloj();
      items.push({ texto: t.ambientes, icono: 'ambientes', valor: nombreEscenaActual(), sub: 'ambientes' });
      items.push({ texto: t.musica, icono: 'musica', valor: nombreMusica(t), sub: 'musica' });
      items.push({ separador: true });
      items.push({ texto: t.relojClima, icono: 'reloj', valor: t.opciones.tipo[r.tipo], sub: 'reloj' });
      items.push({ texto: t.atenuacion, icono: 'atenuacion', valor: resumenAtenuacion(t), sub: 'atenuacion' });
      items.push({ texto: t.ubicacion, icono: 'ubicacion', valor: App.ubicacion().nombre, sub: 'ubicacion' });
      if (window.Equipos) items.push({ texto: t.misEquipos, icono: 'equipos', valor: window.Equipos.resumen(), sub: 'equipos' });
      items.push({ texto: t.idioma, icono: 'idioma', valor: t.nombreIdioma, sub: 'idioma' });
      items.push({ texto: t.acercaDe, icono: 'info', valor: textoVersion(t), sub: 'acerca' });
      return t.menu;
    },

    // ---- Panel de la obra (◀): ajustes y datos de lo que se ve ----
    p: function (t) {
      var a = App.ajustesEscena();
      if (a.clase === 'propio') {
        items.push({ texto: t.presentacion, icono: a.modo, valor: t.modos[a.modo], sub: 'p:modo' });
        if (a.modo !== 'pantalla') filasEnmarcado(t, a, a.modo === 'galeria');
        items.push({ texto: t.orden, icono: 'orden', valor: t.ordenes[a.orden], sub: 'p:orden' });
        items.push({ texto: t.cambiarCada, icono: 'intervalo', valor: t.intervalo(a.cadaSeg), sub: 'p:intervalo' });
        if (a.conInfo) items.push({ texto: t.infoObra, icono: 'info', sub: 'p:info' }); // fotos descargadas: autor y licencia
        if (!a.auto) filasEditarPanel(t, a);
      } else if (a.clase === 'arte') {
        var enmarcada = a.presentacion === 'enmarcada';
        items.push({ texto: t.presentacion, icono: enmarcada ? 'cuadro' : 'pantalla', valor: t.modosArte[a.presentacion], sub: 'p:modo' });
        if (enmarcada) filasEnmarcado(t, a);
        items.push({ texto: t.cambiarCada, icono: 'intervalo', valor: t.intervalo(a.cadaSeg), sub: 'p:intervalo' });
        items.push({ texto: t.infoObra, icono: 'info', sub: 'p:info' });
      } else if (a.clase === 'video') {
        items.push({ texto: t.infoObra, icono: 'info', sub: 'p:info' });
      } else {
        items.push({ texto: t.sinAjustes, lectura: true });
      }
      return a.nombre;
    },
    'p:modo': function (t) {
      var a = App.ajustesEscena();
      if (a.clase === 'arte') {
        App.PRESENTACIONES_ARTE.forEach(function (m) {
          items.push({ texto: t.modosArte[m], icono: m === 'enmarcada' ? 'cuadro' : 'pantalla', marcado: a.presentacion === m,
            previa: function () { App.previewAjustes({ presentacion: m }); },
            accion: function () { App.setAjustes({ presentacion: m }); } });
        });
      } else {
        App.MODOS.forEach(function (m) {
          items.push({ texto: t.modos[m], icono: m, detalle: t.modosDetalle[m], marcado: a.modo === m,
            previa: function () { App.previewAjustes({ modo: m }); },
            accion: function () { App.setAjustes({ modo: m }); } });
        });
      }
      return t.presentacion;
    },
    'p:paspartu': function (t) {
      var a = App.ajustesEscena();
      App.PASPARTUS.forEach(function (p) {
        items.push({ texto: t.paspartus[p], color: COLOR_PASPARTU[p], marcado: a.paspartu === p,
          previa: function () { App.previewAjustes({ paspartu: p }); },
          accion: function () { App.setAjustes({ paspartu: p }); } });
      });
      return t.paspartu;
    },
    'p:grosor': function (t) {
      var a = App.ajustesEscena();
      App.GROSORES.forEach(function (g) {
        items.push({ texto: t.grosores[g], marcado: a.grosor === g,
          previa: function () { App.previewAjustes({ grosor: g }); },
          accion: function () { App.setAjustes({ grosor: g }); } });
      });
      return t.grosorPaspartu;
    },
    'p:pared': function (t) {
      var a = App.ajustesEscena(), galeria = a.modo === 'galeria';
      var actual = galeria && a.pared === 'ninguna' ? 'oscura' : a.pared;
      App.PAREDES.forEach(function (p) {
        if (galeria && p === 'ninguna') return;
        items.push({ texto: t.paredes[p], color: COLOR_PARED[p], marcado: actual === p,
          previa: function () { App.previewAjustes({ pared: p }); },
          accion: function () { App.setAjustes({ pared: p }); } });
      });
      return t.pared;
    },
    'p:marco': function (t) {
      var a = App.ajustesEscena();
      App.MARCOS.forEach(function (m) {
        items.push({ texto: t.marcos[m], color: COLOR_MARCO[m], marcado: a.marco === m,
          previa: function () { App.previewAjustes({ marco: m }); },
          accion: function () { App.setAjustes({ marco: m }); } });
      });
      return t.marco;
    },
    'p:orden': function (t) {
      var a = App.ajustesEscena();
      App.ORDENES.forEach(function (o) {
        items.push({ texto: t.ordenes[o], marcado: a.orden === o, accion: function () { App.setAjustes({ orden: o }); } });
      });
      return t.orden;
    },
    'p:intervalo': function (t) {
      var a = App.ajustesEscena();
      App.INTERVALOS.forEach(function (s) {
        items.push({ texto: t.intervalo(s), marcado: a.cadaSeg === s, accion: function () { App.setAjustes({ cadaSeg: s }); } });
      });
      return t.cambiarCada;
    },
    // Información de la obra: cada dato en grande y su rótulo debajo.
    'p:info': function (t) {
      var i = App.infoObra();
      if (!i) { items.push({ texto: t.sinInfo, lectura: true }); return t.infoObra; }
      items.push({ texto: i.titulo, lectura: true, dato: true, detalle: null });
      [[i.autor, t.infoAutor], [i.fecha, t.infoFecha], [i.museo, t.infoMuseo], [i.procedencia, t.infoProcedencia], [i.licencia, t.infoLicencia]].forEach(function (f) {
        if (f[0]) items.push({ texto: f[0], detalle: f[1], lectura: true, dato: true });
      });
      // De una colección con caché rotativa: se renovará, salvo que se conserve como favorita
      if (i.rotativa) {
        items.push({ texto: t.rotativaObra, detalle: t.rotativaObraDetalle, lectura: true, dato: true });
        items.push({ texto: t.conservarObra, icono: 'estrella', accion: function () {
          window.Descargas.alternarFavorita(i.uri);
          App.aviso(t.favoritaAnadida(corto(i.titulo, 60)));
        } });
      } else if (i.favorita) {
        items.push({ texto: t.obraConservada, detalle: t.obraConservadaDetalle, lectura: true, dato: true });
      }
      return t.infoObra;
    },

    // Versión, creador, agradecimientos y aviso de versión nueva.
    acerca: function (t) {
      var nueva = window.Novedades ? window.Novedades.nueva() : null;
      items.push({ texto: t.version, lectura: true, valor: App.VERSION });
      if (nueva) items.push({ texto: t.versionNueva(nueva), detalle: t.comoActualizar, lectura: true, aviso: true });
      items.push({ texto: t.creador, lectura: true, valor: App.CREADOR });
      items.push({ texto: 'Wallside', detalle: t.creditoWallside, lectura: true });
      items.push({ seccion: t.agradecimientos });
      GRACIAS.forEach(function (g) { items.push({ texto: g.usuario, detalle: t[g.clave], lectura: true }); });
      return t.acercaDe;
    },

    // Grupos como submenús: listas cortas, fáciles de recorrer con la cruceta.
    ambientes: function (t) {
      var actual = escenaActual();
      var grupoActual = actual ? grupoDe(actual) : '';
      GRUPOS.forEach(function (g) {
        var n = escenasDe(g).length;
        if (!n && g !== 'mios') return; // un grupo vacío no se muestra (Mis fotos sí: ahí se crea)
        items.push({
          texto: nombreGrupo(t, g),
          icono: g,
          detalle: g === grupoActual ? actual.nombre : (!n ? t.crearAmbiente : null),
          activo: g === grupoActual,
          contador: n ? String(n) : null,
          sub: 'ambientes:' + g
        });
      });
      items.push({ seccion: t.seccionDescargas });
      items.push({ texto: t.descargarContenido, icono: 'descarga', detalle: resumenDescargas(t), sub: 'descargar' });
      // Guardar los videos en la TV o verlos siempre en línea (para TVs con poco espacio). Va aquí y
      // no en la raíz para que el menú principal siga cabiendo en pantalla sin desplazarse.
      items.push({ seccion: t.seccionVideos });
      items.push({ texto: t.guardarVideos, icono: 'descarga', detalle: App.guardarVideos() ? null : t.detalleGuardarVideos, interruptor: App.guardarVideos(),
        accion: function () { App.setGuardarVideos(!App.guardarVideos()); } });
      return t.ambientes;
    },

    // 1) Carpetas del USB con fotos y videos (los ya creados se editan con ▶ desde la lista de Mis ambientes).
    crear: function (t) {
      if (medios.estado === 'buscando') items.push({ texto: t.buscandoFotos, info: true });
      if (medios.estado === 'listo' && !medios.carpetas.length) {
        items.push({ texto: t.sinFotos, info: true });
        items.push({ texto: typeof tizen === 'undefined' ? t.soloEnTv : t.conectaUsb, info: true });
        items.push({ texto: t.buscarDeNuevo, icono: 'buscar', accion: function () { buscarFotos(); } });
      }
      medios.carpetas.forEach(function (c) {
        items.push({
          texto: c.nombre,
          icono: 'carpeta',
          detalle: t.origen[c.origen] + ' · ' + resumenArchivos(t, c.archivos),
          sub: 'crear:elegir',
          clave: c.uri,
          alEntrar: function () {
            nuevo = { carpeta: c, elegidos: c.archivos.map(function () { return true; }), modo: 'pantalla', paspartu: 'blanco' };
          }
        });
      });
      return t.crearAmbiente;
    },

    // 2) Qué fotos y videos de la carpeta se usan (todos, de entrada).
    'crear:elegir': function (t) {
      if (!nuevo) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      if (nuevo.album) return filasAlbum(t);
      var c = nuevo.carpeta, n = elegidos().length, todos = n === c.archivos.length;
      items.push({
        texto: t.continuar,
        icono: 'crear',
        inicio: true,
        valor: t.nSeleccionados(n),
        sub: n ? 'crear:modo' : null,
        accion: n ? null : function () { App.aviso(t.nadaElegido); }
      });
      items.push({
        texto: todos ? t.quitarTodo : t.marcarTodo,
        icono: 'check',
        accion: function () {
          var valor = !todos;
          nuevo.elegidos = c.archivos.map(function () { return valor; });
        }
      });
      items.push({ seccion: t.elegirArchivos });
      c.archivos.forEach(function (a, i) {
        items.push({
          texto: a.titulo,
          icono: a.tipo === 'video' ? 'video' : 'foto',
          detalle: t.tipoArchivo[a.tipo] || '',
          marcado: nuevo.elegidos[i],
          accion: function () { nuevo.elegidos[i] = !nuevo.elegidos[i]; }
        });
      });
      return c.nombre;
    },

    // 3) Cómo se muestra: pantalla completa (se crea ya) o enmarcado (falta elegir el paspartú).
    'crear:modo': function (t) {
      if (!nuevo) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      App.MODOS.forEach(function (m) {
        var enmarcado = m !== 'pantalla';
        items.push({
          texto: t.modos[m],
          icono: m,
          detalle: t.modosDetalle[m],
          sub: enmarcado ? 'crear:paspartu' : null,
          clave: m,
          alEntrar: function () { nuevo.modo = m; },
          accion: enmarcado ? null : function () { nuevo.modo = m; crearNuevo(t); }
        });
      });
      return t.presentacion;
    },

    // 4) Color del paspartú: al elegirlo se crea el ambiente.
    'crear:paspartu': function (t) {
      if (!nuevo) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      App.PASPARTUS.forEach(function (p) {
        items.push({
          texto: t.paspartus[p],
          color: COLOR_PASPARTU[p],
          accion: function () { nuevo.paspartu = p; crearNuevo(t); }
        });
      });
      return t.paspartu;
    },

    // Editar un álbum o ambiente propio (▶ en la lista o «Editar álbum» en el panel ◀). Cada cambio se guarda al momento.
    editar: function (t) {
      var a = ambienteEditado();
      if (!a) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      var deFotos = function () { foto0 = a.items.slice(); };
      items.push({ texto: t.fotosAlbum, valor: String(a.items.length), sub: 'album:fotos', alEntrar: deFotos });
      items.push({ texto: t.agregarFotos, sub: 'album:agregar', alEntrar: deFotos });
      items.push({ texto: t.cambiarNombre, sub: 'album:nombre' });
      if (modo === 'menu') { // en el panel ◀ estos ajustes ya están en la pantalla anterior
        items.push({ separador: true });
        items.push({ texto: t.presentacion, icono: a.modo, valor: t.modos[a.modo], sub: 'editar:modo' });
        if (a.modo !== 'pantalla') {
          items.push({ texto: t.paspartu, color: COLOR_PASPARTU[a.paspartu], valor: t.paspartus[a.paspartu], sub: 'editar:paspartu' });
        }
        items.push({ texto: t.orden, icono: 'orden', valor: t.ordenes[a.orden], sub: 'editar:orden' });
        items.push({ texto: t.cambiarCada, icono: 'intervalo', valor: t.intervalo(a.cadaSeg), sub: 'editar:intervalo' });
      }
      items.push({ separador: true });
      var r = confirmarBorrado ? renovables(a) : 0;
      items.push({
        texto: confirmarBorrado ? t.confirmarEliminar : a.uri ? t.eliminarAmbiente : t.eliminarAlbum,
        detalle: r ? t.renovables(r) : t.noBorraFotos,
        icono: 'borrar',
        peligro: true,
        accion: function () {
          if (!confirmarBorrado) { confirmarBorrado = true; return; }
          confirmarBorrado = false;
          App.borrarAmbiente(a.id);
          if (App.guardadoOk()) App.aviso(t.eliminado(a.nombre));
          editando = null;
          atras();
        }
      });
      return a.nombre;
    },
    // Las fotos que tenía al entrar: OK quita una (el ✓ desaparece, la fila se queda) u otro OK la devuelve.
    'album:fotos': function (t) {
      var a = ambienteEditado();
      if (!a) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      var dentro = enAlbum();
      items.push({ seccion: t.pistaQuitar });
      foto0.forEach(function (it) {
        var d = it.dl ? window.Descargas.buscar(it.dl) : null, puesta = !!dentro[it.uri], detalle;
        var perdida = !!it.dl && !d && sinArchivo(it.uri);
        if (it.dl) {
          var r = d && !puesta ? renovables(a, it.uri) : 0;
          detalle = perdida ? t.yaNoEsta : r ? t.renovables(r) : it.autor || it.procedencia || t.fotosDescargadas;
        } else if (esDeUsb(it.uri)) {
          detalle = usb === false ? t.sinUsb : t.origen.usb + ' · ' + t.tipoArchivo[it.tipo];
        } else {
          detalle = t.tipoArchivo[it.tipo];
        }
        items.push({ texto: corto(it.titulo || nombreDeArchivo(it.uri)), detalle: detalle, marcado: puesta,
          fotoPrevia: perdida ? null : it,
          accion: function () { ponerEnAlbum([it], !puesta); } });
      });
      return t.fotosAlbum;
    },
    // Primero de dónde (cuántas están / cuántas hay); luego cuáles.
    'album:agregar': function (t) {
      if (!ambienteEditado()) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      filasOrigenes(t);
      return t.agregarFotos;
    },
    'album:origen': function (t) {
      var o = origenes(t).filter(function (x) { return x.id === origenElegido; })[0];
      if (!o || (!ambienteEditado() && !(nuevo && nuevo.album))) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      var dentro = enAlbum(), D = window.Descargas;
      var n = o.fotos.filter(function (f) { return dentro[f.uri]; }).length, todas = n === o.fotos.length;
      items.push({ texto: todas ? t.quitarTodo : t.marcarTodo, valor: n + ' / ' + o.fotos.length,
        accion: function () { ponerEnAlbum(o.fotos, !todas); } });
      items.push({ separador: true });
      o.fotos.forEach(function (f) {
        var puesta = !!dentro[f.uri];
        items.push({ texto: corto(f.titulo), detalle: (f.meta && f.meta.autor) || t.tipoArchivo[f.tipo] || '', marcado: puesta,
          favorito: D.esFavorita(f.uri), fotoPrevia: f, accion: function () { ponerEnAlbum([f], !puesta); } });
      });
      return o.texto;
    },
    // El teclado de la TV, con el nombre actual ya escrito.
    'album:nombre': function (t) {
      if (!ambienteEditado() && !(nuevo && nuevo.album)) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      items.push({ buscar: 'nombre' });
      return t.nombre;
    },
    'editar:modo': function (t) {
      var a = ambienteEditado();
      if (!a) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      App.MODOS.forEach(function (m) {
        items.push({
          texto: t.modos[m],
          icono: m,
          detalle: t.modosDetalle[m],
          marcado: a.modo === m,
          accion: function () { App.actualizarAmbiente(a.id, { modo: m }); App.setEscena(a.id); }
        });
      });
      return t.presentacion;
    },
    'editar:orden': function (t) {
      var a = ambienteEditado();
      if (!a) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      App.ORDENES.forEach(function (o) {
        items.push({
          texto: t.ordenes[o],
          marcado: a.orden === o,
          accion: function () { App.actualizarAmbiente(a.id, { orden: o }); App.setEscena(a.id); }
        });
      });
      return t.orden;
    },
    'editar:intervalo': function (t) {
      var a = ambienteEditado();
      if (!a) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      App.INTERVALOS.forEach(function (s) {
        items.push({
          texto: t.intervalo(s),
          marcado: a.cadaSeg === s,
          accion: function () { App.actualizarAmbiente(a.id, { cadaSeg: s }); App.setEscena(a.id); }
        });
      });
      return t.cambiarCada;
    },
    'editar:paspartu': function (t) {
      var a = ambienteEditado();
      if (!a) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      App.PASPARTUS.forEach(function (p) {
        items.push({
          texto: t.paspartus[p],
          color: COLOR_PASPARTU[p],
          marcado: a.paspartu === p,
          accion: function () { App.actualizarAmbiente(a.id, { paspartu: p }); App.setEscena(a.id); }
        });
      });
      return t.paspartu;
    },


    // ---- Descargar contenido ----
    descargar: function (t) {
      var D = window.Descargas, j = D.trabajo(), b = busquedas.url;
      items.push({ buscar: 'url' });
      if (j) {
        var lbl = t.fases[j.fase] || t.fases.conectando;
        items.push({ texto: lbl + (j.fase === 'descargando' ? ' ' + t.porcentaje(j.pct) : ''), detalle: j.actual || null, barra: j.pct, info: true });
        if (j.n > 1) items.push({ texto: t.archivoDe(j.i + 1, j.n), detalle: t.total + ' ' + t.porcentaje(j.pctTotal), barra: j.pctTotal, info: true });
        items.push({ id: 'cancelar', texto: j.cancelando ? t.cancelando : t.cancelarDescarga, icono: 'atras',
          accion: function () { D.cancelar(); } });
      } else {
        filasResultado(t);
      }
      items.push({ separador: true });
      items.push({ texto: t.queDescargar, icono: 'info', sub: 'descargar:ayuda' });
      var n = D.lista().length;
      items.push({ texto: t.loDescargado, icono: 'descarga', detalle: n ? t.nElementos(n) + ' · ' + tam(D.bytes()) : t.nada, sub: 'descargado' });
      var fs = D.fuentes();
      if (fs.length) {
        items.push({ seccion: t.misFuentes });
        fs.forEach(function (f) {
          var alElegir = function () { fuenteElegida = f.id; confirmarBorrado = false; };
          var e = f.rot ? D.estadoRotativa(f.id) : null;
          var detalle = f.indice ? t.indiceDetalle(f.indice.colecciones.length) : e ? t.rotativaDetalle(e.enTv, e.total) : f.url.replace(/^https?:\/\//, '');
          if (f.indice) {   // abre la lista de colecciones (ahí están «Actualizar» y «Olvidar»)
            items.push({ texto: corto(f.titulo), detalle: detalle, icono: 'fuenteWeb', sub: 'descargar:indice', clave: f.id,
              alEntrar: function () { indiceElegido = f.id; } });
          } else {
            items.push({ texto: corto(f.titulo), detalle: detalle, icono: 'fuenteWeb', sub: 'descargar:fuente', clave: f.id, alEntrar: alElegir });
          }
        });
      }
      return t.descargarContenido;
    },
    'descargar:ayuda': function (t) {
      var A = t.ayuda;
      items.push({ seccion: A.fuentes });
      A.listaFuentes.forEach(function (f) { items.push({ texto: f[0], detalle: f[1], lectura: true, dato: true }); });
      items.push({ seccion: A.formatos });
      A.listaFormatos.forEach(function (f) { items.push({ texto: f[0], detalle: f[1], lectura: true, dato: true }); });
      items.push({ seccion: A.enlaces });
      items.push({ texto: A.drive, detalle: A.driveDetalle, lectura: true, dato: true });
      items.push({ texto: A.seguridad, detalle: A.seguridadDetalle, lectura: true, dato: true });
      return t.queDescargar;
    },
    // Opciones de una dirección recordada
    'descargar:fuente': function (t) {
      var D = window.Descargas, f = null;
      D.fuentes().forEach(function (x) { if (x.id === fuenteElegida) f = x; });
      if (!f) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      var n = D.lista().filter(function (x) { return x.fuente === f.id; }).length;
      if (f.rot) return filasRotativa(t, f, n);
      items.push({ texto: t.descargarDeNuevo, icono: 'descarga', accion: function () {
        if (D.trabajo()) { App.aviso(t.errDescarga.ocupado); return; }
        busquedas.url.texto = f.url;
        D.iniciar(f.url);
        pila.pop(); claves.pop();
        construir();
        foco = indiceDe('cancelar');
      } });
      if (n) {
        var k = D.conservadas(f.id);
        items.push({ texto: confirmarBorrado ? t.confirmarEliminar : t.borrarLoDescargado, detalle: detalleBorrado(t, n, k), icono: 'borrar', peligro: true,
          accion: function () {
            if (!confirmarBorrado) { confirmarBorrado = true; return; }
            confirmarBorrado = false;
            D.borrarDeFuente(f.id);
            App.aviso(k ? t.seConservan(k) : t.eliminado(corto(f.titulo, 60)));
          } });
      }
      items.push({ texto: t.olvidarDireccion, icono: 'borrar', accion: function () {
        var id = f.id;
        atras();
        D.olvidarFuente(id);
      } });
      return corto(f.titulo, 28);
    },
    // Cuántas obras de una colección rotativa se guardan
    'descargar:obras': function (t) {
      var D = window.Descargas, e = D.estadoRotativa(claveActual());
      if (!e) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      D.ROTATIVA.OBRAS.forEach(function (n) {
        var ef = D.obrasEfectivas(n, claveActual());   // lo que cabe en su parte del cupo (con varias colecciones rotando es menos)
        items.push({ texto: t.nObrasGuardadas(n), detalle: '≈ ' + tam(ef * D.ROTATIVA.EST_OBRA) + (ef < n ? ' · ' + t.obrasLimitadas(ef) : ''), marcado: e.n === n,
          accion: function () { D.ajustarRotativa(claveActual(), n); } });
      });
      items.push({ texto: t.obrasGuardadasAyuda, lectura: true, dato: true });
      return t.obrasGuardadas;
    },
    // Las colecciones de un índice
    'descargar:indice': function (t) {
      var D = window.Descargas, ind = D.indice(indiceElegido);
      if (!ind) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      var meta = [ind.fuente, ind.sitio.replace(/^https?:\/\//, '')].filter(Boolean).join(' · ');
      items.push({ texto: t.nColecciones(ind.colecciones.length), detalle: meta || null, lectura: true, dato: true });
      ind.colecciones.forEach(function (c) {
        var datos = [c.n ? t.nObras(c.n) : '', c.orientacion ? t.orientaciones[c.orientacion] : '', c.descripcion].filter(Boolean).join(' · ');
        items.push({ texto: corto(c.titulo), detalle: datos || null, icono: 'foto', sub: 'descargar:coleccion', clave: c.url,
          alEntrar: function () { coleccionElegida = c; confirmarBorrado = false; } });
      });
      items.push({ separador: true });
      var f = null;
      D.fuentes().forEach(function (x) { if (x.id === indiceElegido) f = x; });
      items.push({ texto: t.actualizarLista, icono: 'descarga', accion: function () {
        if (D.trabajo()) { App.aviso(t.errDescarga.ocupado); return; }
        empezarDeIndice(f.url, {});
      } });
      items.push({ texto: t.olvidarDireccion, icono: 'borrar', accion: function () {
        var id = indiceElegido;
        atras();
        D.olvidarFuente(id);
      } });
      return corto(ind.titulo || ind.fuente || t.indiceTitulo, 28);
    },
    // Una colección elegida de un índice: guardar solo unas pocas y renovarlas, o guardarlas todas
    'descargar:coleccion': function (t) {
      var D = window.Descargas, c = coleccionElegida, R = D.ROTATIVA;
      if (!c) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      if (c.descripcion) items.push({ texto: c.descripcion, lectura: true, dato: true });
      var datos = [c.n ? t.nObras(c.n) : '', c.orientacion ? t.orientaciones[c.orientacion] : ''].filter(Boolean).join(' · ');
      if (datos) items.push({ texto: datos, lectura: true, dato: true });
      var N = R.OBRAS_DEF, previa = null;
      D.fuentes().forEach(function (f) { if (f.url === c.url) previa = f; });
      var llena = !(previa && previa.rot) && D.rotativas().length >= R.MAX;
      if (!c.n || c.n > N) {
        var NR = D.obrasEfectivas(N, previa && previa.rot ? previa.id : null);   // con otras colecciones rotando caben menos
        var sobran = D.sobrantes(c.url, N), confirmando = confirmarBorrado && sobran > 0;   // ya guardada entera: pasar a rotativa borra lo que sobra
        var tamRot = NR * R.EST_OBRA, sobra = libreTv === null ? null : libreTv - tamRot - D.RESERVA - R.MARGEN;
        if (llena) {
          items.push({ texto: t.rotativaMaxima(R.MAX), lectura: true, dato: true, aviso: true });
        } else {
          items.push({ texto: confirmando ? t.rotarBorrara(sobran) : t.guardarRotativa(NR), icono: confirmando ? 'borrar' : 'descarga', peligro: confirmando,
            detalle: confirmando ? t.rotarBorraraDetalle(sobran) : t.rotativaCoste(tam(tamRot)) + (sobra !== null && sobra < 0 ? ' · ' + t.faltaEspacio : ''),
            accion: function () {
              if (D.trabajo()) { App.aviso(t.errDescarga.ocupado); return; }
              if (sobra !== null && sobra < 0) { App.aviso(t.faltaEspacio); return; }
              if (sobran > 0 && !confirmarBorrado) { confirmarBorrado = true; return; }   // primer OK: avisa cuántas se borrarán
              confirmarBorrado = false;
              // lo que se confirmó (sobran) es el tope de lo que se borra: la operación no borra más
              empezarDeIndice(c.url, { rotativa: R.OBRAS_DEF, desdeIndice: true, borrarMax: sobran });
            } });
        }
      }
      var tamTodas = c.n ? c.n * R.EST_OBRA : 0, libreDespues = libreTv === null || !tamTodas ? null : libreTv - tamTodas - D.RESERVA;
      var aviso = libreDespues !== null && libreDespues < 0 ? t.faltaEspacio : libreDespues !== null && libreDespues < R.MARGEN ? t.pocoEspacio : '';
      items.push({ texto: c.n ? t.guardarTodas(c.n) : t.guardarTodo, icono: 'descarga',
        detalle: [tamTodas ? '≈ ' + tam(tamTodas) : '', aviso].filter(Boolean).join(' · ') || null,
        accion: function () {
          if (D.trabajo()) { App.aviso(t.errDescarga.ocupado); return; }
          if (libreDespues !== null && libreDespues < 0) { App.aviso(t.faltaEspacio); return; }
          confirmarBorrado = false;
          empezarDeIndice(c.url, { desdeIndice: true });
        } });
      if (!c.n || c.n > N) items.push({ texto: t.rotativaExplica, lectura: true, dato: true });
      return corto(c.titulo, 28);
    },
    // Todo lo descargado, con su destino
    descargado: function (t) {
      var D = window.Descargas, l = D.lista();
      if (!l.length) { items.push({ texto: t.nadaDescargado, info: true }); return t.loDescargado; }
      l.sort(function (a, b) { return b.fecha - a.fecha; }).forEach(function (d) {
        items.push({ texto: corto(d.titulo), icono: ICONO_CLASE[d.clase], detalle: t.destinoCorto[d.clase] + (D.esRotativa(d) ? ' · ' + t.rotativaCorta : '') + ' · ' + tam(d.bytes),
          favorito: d.clase === 'foto' && D.esFavorita(d.uri), sub: 'objeto', clave: d.id,
          alEntrar: function () { objeto = { uri: d.uri, titulo: d.titulo, dl: d, foto: d.clase === 'foto' }; confirmarBorrado = false; } });
      });
      items.push({ separador: true });
      var k = D.conservadas();
      items.push({ texto: confirmarBorrado ? t.confirmarEliminar : t.borrarTodoDescargado, detalle: k ? t.seConservan(k) : null,
        icono: 'borrar', peligro: true, accion: function () {
        if (!confirmarBorrado) { confirmarBorrado = true; return; }
        confirmarBorrado = false;
        D.borrarTodo();
        App.aviso(k ? t.seConservan(k) : t.todoBorrado);
      } });
      return t.loDescargado;
    },
    // Una foto (descargada o del USB) o un archivo descargado: datos y opciones
    objeto: function (t) {
      var D = window.Descargas, o = objeto, d = o && o.dl && D.buscar(o.dl.id);
      if (!o || (o.dl && !d)) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      if (o.foto) {
        var fav = D.esFavorita(o.uri);
        items.push({ texto: fav ? t.quitarFavorita : t.anadirFavorita, icono: fav ? 'estrellaLlena' : 'estrella',
          accion: function () { D.alternarFavorita(o.uri); } });
      }
      if (d) {
        items.push({ seccion: t.infoObra });
        // una foto reducida al guardarse muestra «antes → después» (peso y medidas)
        [[d.autor, t.infoAutor], [d.museo, t.infoMuseo], [d.licencia, t.infoLicencia], [d.procedencia, t.infoProcedencia], [t.destino[d.clase], t.infoDestino],
          [d.antes ? tam(d.antes.bytes) + ' → ' + tam(d.bytes) : tam(d.bytes), t.infoTamano],
          [d.antes ? d.antes.w + '×' + d.antes.h + ' → ' + d.w + '×' + d.h : '', d.antes ? t.infoReducida : '']].forEach(function (f) {
          if (f[0]) items.push({ texto: f[0], detalle: f[1], lectura: true, dato: true });
        });
        items.push({ separador: true });
        // Si está en algún álbum, la confirmación lo dice; al eliminarla sale de ellos
        var enAlbumes = App.misAmbientes().filter(function (a) { return !a.auto && a.items.some(function (i) { return i.uri === d.uri; }); }).length;
        items.push({ texto: confirmarBorrado ? t.confirmarEliminar : t.eliminarDescargado, detalle: confirmarBorrado && enAlbumes ? t.estaEnAlbumes(enAlbumes) : null,
          icono: 'borrar', peligro: true, accion: function () {
          if (!confirmarBorrado) { confirmarBorrado = true; return; }
          confirmarBorrado = false;
          App.quitarDeAmbientes(d.uri);
          D.borrar(d.id);
          App.aviso(t.eliminado(corto(d.titulo, 60)));
          objeto = null;
          atras();
        } });
      }
      return corto(o.titulo, 28);
    },

    // ---- Mis fotos: descargadas y del USB; favoritas y álbumes ----
    fotos: function (t) {
      var D = window.Descargas, nf = D.favoritas().length, nd = D.lista('foto').length;
      items.push({ texto: t.crearAlbum, detalle: t.albumDetalle, icono: 'album', sub: 'crear:elegir', clave: 'album', alEntrar: function () { albumNuevo(); } });
      items.push({ texto: t.favoritas, icono: 'estrella', valor: String(nf), sub: 'fotos:lista', clave: 'fav', alEntrar: function () { listaFotos = { tipo: 'fav' }; } });
      items.push({ texto: t.fotosDescargadas, icono: 'descarga', valor: String(nd), sub: 'fotos:lista', clave: 'dl', alEntrar: function () { listaFotos = { tipo: 'dl' }; } });
      items.push({ seccion: t.fotosUsb });
      if (medios.estado === 'buscando') items.push({ texto: t.buscandoFotos, info: true });
      if (medios.estado === 'listo' && !fotosUsb().length) {
        items.push({ texto: typeof tizen === 'undefined' ? t.soloEnTv : t.conectaUsb, info: true });
        items.push({ texto: t.buscarDeNuevo, icono: 'buscar', accion: function () { buscarFotos(); } });
      }
      fotosUsb().forEach(function (c) {
        items.push({ texto: c.nombre, icono: 'carpeta', detalle: t.origen[c.origen] + ' · ' + t.nFotos(c.fotos.length), sub: 'fotos:lista', clave: c.uri,
          alEntrar: function () { listaFotos = { carpeta: c }; } });
      });
      return t.administrarFotos;
    },
    'fotos:lista': function (t) {
      var D = window.Descargas, l = listaFotos, filas = [];
      if (!l) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      if (l.carpeta) {
        var c = l.carpeta;
        c.fotos.forEach(function (a) { filas.push({ uri: a.uri, titulo: a.titulo, detalle: t.origen[c.origen], dl: null }); });
      } else {
        D.lista('foto').forEach(function (d) { filas.push({ uri: d.uri, titulo: d.titulo, detalle: d.autor || d.procedencia, dl: d }); });
        if (l.tipo === 'fav') {
          filas = filas.filter(function (f) { return D.esFavorita(f.uri); });
          fotosUsb().forEach(function (c2) {
            c2.fotos.forEach(function (a) { if (D.esFavorita(a.uri)) filas.push({ uri: a.uri, titulo: a.titulo, detalle: t.origen[c2.origen] + ' · ' + c2.nombre, dl: null }); });
          });
        }
      }
      if (!filas.length) items.push({ texto: l.tipo === 'fav' ? t.sinFavoritas : t.sinFotosLista, info: true });
      else items.push({ seccion: t.pistaFavoritas });
      filas.forEach(function (f) {
        items.push({ texto: corto(f.titulo), detalle: f.detalle || null, icono: 'foto', favorito: D.esFavorita(f.uri),
          opciones: { sub: 'objeto', clave: f.uri, alEntrar: function () { objeto = { uri: f.uri, titulo: f.titulo, dl: f.dl, foto: true }; confirmarBorrado = false; } },
          accion: function () { App.aviso(D.alternarFavorita(f.uri) ? t.favoritaAnadida(corto(f.titulo, 60)) : t.favoritaQuitada(corto(f.titulo, 60))); } });
      });
      return l.carpeta ? l.carpeta.nombre : (l.tipo === 'fav' ? t.favoritas : t.fotosDescargadas);
    },

    // Álbum: fotos descargadas y del USB juntas (las del USB solo se ven con el USB puesto)

    reloj: function (t) {
      var r = App.reloj();
      items.push({ texto: t.tipoReloj, icono: 'tipo', valor: t.opciones.tipo[r.tipo], sub: 'reloj:tipo' });
      items.push({ texto: t.fuente, icono: 'fuente', valor: t.opciones.fuente[r.fuente], sub: 'reloj:fuente' });
      items.push({ texto: t.tamano, icono: 'tamano', valor: t.opciones.tamano[r.tamano], sub: 'reloj:tamano' });
      items.push({ texto: t.posicion, icono: 'posicion', valor: t.opciones.posicion[r.posicion], sub: 'reloj:posicion' });
      items.push({ texto: t.formatoFecha, icono: 'formato', valor: t.opciones.formatoFecha[r.formatoFecha], sub: 'reloj:formatoFecha' });
      items.push({ seccion: t.enPantalla });
      interruptor(t, 'fecha', t.mostrarFecha, 'fecha');
      interruptor(t, 'clima', t.mostrarClima, 'clima');
      if (r.clima) items.push({ texto: t.disenoClima, icono: 'tarjetas', valor: t.opciones.diseno[r.diseno], sub: 'reloj:diseno' });
      interruptor(t, 'musica', t.mostrarMusica, 'musica');
      items.push({ texto: t.ocultarSinUsar, icono: 'inactivo', valor: textoAtenuacion(t, 'minutos', App.ocultarInactivo()), sub: 'reloj:ocultar' });
      return t.relojClima;
    },
    'reloj:ocultar': function (t) {
      App.OPCIONES_OCULTAR.forEach(function (min) {
        items.push({ texto: textoAtenuacion(t, 'minutos', min), marcado: App.ocultarInactivo() === min,
          accion: function () { App.setOcultarInactivo(min); } });
      });
      return t.ocultarSinUsar;
    },
    'reloj:tipo': function (t) { opcionesReloj('tipo'); return t.tipoReloj; },
    'reloj:fuente': function (t) { opcionesReloj('fuente'); return t.fuente; },
    'reloj:tamano': function (t) { opcionesReloj('tamano'); return t.tamano; },
    'reloj:posicion': function (t) { opcionesReloj('posicion'); return t.posicion; },
    'reloj:formatoFecha': function (t) { opcionesReloj('formatoFecha'); return t.formatoFecha; },
    'reloj:diseno': function (t) {
      opcionesReloj('diseno');
      items.forEach(function (it, i) { it.detalle = t.detalleDiseno[App.OPCIONES_RELOJ.diseno[i]]; });
      return t.disenoClima;
    },

    atenuacion: function (t) {
      var a = App.atenuacion();
      items.push({ seccion: t.noche });
      items.push({ texto: t.atenuarDeNoche, icono: 'luna', interruptor: a.noche,
        accion: function () { App.setAtenuacion('noche', !App.atenuacion().noche); } });
      if (a.noche) {
        [['desde', t.desde, 'anochecer'], ['hasta', t.hasta, 'amanecer'], ['nivelNoche', t.nivelNoche, 'brillo']].forEach(function (f) {
          items.push({ texto: f[1], icono: f[2], valor: textoAtenuacion(t, f[0], a[f[0]]), sub: 'atenuacion:' + f[0] });
        });
      }
      items.push({ seccion: t.sinUsarMando });
      items.push({ texto: t.despuesDe, icono: 'inactivo', valor: textoAtenuacion(t, 'minutos', a.minutos), sub: 'atenuacion:minutos' });
      if (a.minutos) {
        items.push({ texto: t.nivelInactivo, icono: 'brilloReposo', valor: textoAtenuacion(t, 'nivelInactivo', a.nivelInactivo), sub: 'atenuacion:nivelInactivo' });
      }
      return t.atenuacion;
    },
    'atenuacion:desde': function (t) { opcionesAtenuacion('desde'); return t.desde; },
    'atenuacion:hasta': function (t) { opcionesAtenuacion('hasta'); return t.hasta; },
    'atenuacion:nivelNoche': function (t) { opcionesAtenuacion('nivelNoche'); return t.nivelNoche; },
    'atenuacion:minutos': function (t) { opcionesAtenuacion('minutos'); return t.despuesDe; },
    'atenuacion:nivelInactivo': function (t) { opcionesAtenuacion('nivelInactivo'); return t.nivelInactivo; },

    ubicacion: function (t) {
      itemsBusqueda('ciudad', t, itemCiudad);
      (S.ciudades || []).forEach(function (c) { items.push(itemCiudad(c)); });
      return t.ubicacion;
    },

    musica: function (t) {
      var M = window.Musica, actual = M.actual();
      var favoritas = M.favoritas();
      if (favoritas.length) {
        items.push({ seccion: t.favoritas });
        favoritas.forEach(function (r) { items.push(itemRadio(r, true)); });
        items.push({ separador: true });
      }
      items.push({
        texto: t.sinMusica,
        icono: 'silencio',
        marcado: !actual,
        accion: function () { M.detener(); }
      });
      items.push({ texto: t.miMusica, icono: 'usb', sub: 'musica:usb',
        valor: actual && actual.tipo === 'usb' ? actual.nombre : '' });
      if (actual && actual.tipo === 'radio') {
        // La emisora que suena: se marca o desmarca como favorita sin buscarla en la lista.
        var sonando = { nombre: actual.nombre, detalle: actual.detalle, url: actual.url };
        var esFav = M.esFavorita(actual.url);
        items.push({
          texto: esFav ? t.quitarFavorita : t.anadirFavorita,
          icono: esFav ? 'estrellaLlena' : 'estrella',
          accion: function () { alternarFavorita(sonando); }
        });
      }
      items.push({ seccion: t.radios });
      itemsBusqueda('radio', t, itemRadio);
      M.radios().forEach(function (r) { items.push(itemRadio(r)); });
      return t.musica;
    },

    // Opciones de una emisora (▶ sobre ella en la lista, en los resultados o en Favoritas).
    'musica:radio': function (t) {
      var M = window.Musica, r = radioElegida;
      if (!r) { pila.pop(); claves.pop(); return NIVELES[nivel()](t); }
      var esFav = M.esFavorita(r.url), pos = M.posicionFavorita(r.url), n = M.favoritas().length;
      items.push({ texto: t.reproducir, icono: 'musica', accion: function () { M.reproducirRadio(r); } });
      items.push({
        texto: esFav ? t.quitarFavorita : t.anadirFavorita,
        icono: esFav ? 'estrellaLlena' : 'estrella',
        accion: function () { alternarFavorita(r); }
      });
      if (esFav && pos > 0) items.push({ id: 'subir', texto: t.subir, icono: 'arriba', accion: function () { moverFavorita(r, -1); } });
      if (esFav && pos < n - 1) items.push({ id: 'bajar', texto: t.bajar, icono: 'abajo', accion: function () { moverFavorita(r, 1); } });
      return r.nombre;
    },

    'musica:usb': function (t) {
      var M = window.Musica, actual = M.actual();
      if (musicaUsb.estado === 'buscando') items.push({ texto: t.buscandoMusica, info: true });
      if (musicaUsb.estado === 'listo' && !musicaUsb.carpetas.length) {
        items.push({ texto: t.noHayMusica, info: true });
        items.push({ texto: typeof tizen === 'undefined' ? t.soloEnTv : t.conectaUsbMusica, info: true });
        items.push({ texto: t.buscarDeNuevo, icono: 'buscar', accion: function () { buscarMusicaUsb(); } });
      }
      musicaUsb.carpetas.forEach(function (c) {
        items.push({
          texto: c.nombre,
          icono: 'carpeta',
          detalle: t.origen[c.origen] + ' · ' + t.nCanciones(c.archivos.length),
          marcado: !!actual && actual.tipo === 'usb' && actual.uri === c.uri,
          accion: function () { M.reproducirCarpeta(c); }
        });
      });
      return t.miMusica;
    },

    idioma: function (t) {
      // Cada idioma con su propio nombre (Español, English, Italiano), sea cual sea el idioma actual.
      // Japonés, coreano y chino se ocultan si la TV no tiene fuentes para dibujarlos (salvo el ya elegido).
      App.IDIOMAS.filter(function (l) { return App.cjkDisponible(l) || App.idioma() === l; }).forEach(function (l) {
        items.push({
          texto: window.TEXTOS[l].nombreIdioma,
          marcado: App.idioma() === l,
          accion: function () { App.setIdioma(l); }
        });
      });
      return t.idioma;
    }
  };
  GRUPOS.forEach(function (g) { NIVELES['ambientes:' + g] = nivelGrupo(g); });

  // Mis equipos (js/equipos-menu.js): sus niveles y lo que necesitan del menú.
  if (window.EquiposMenu && window.Equipos) {
    window.EquiposMenu.registrar(NIVELES, ICONOS, {
      items: function () { return items; },
      nivel: nivel,
      subir: function () { pila.pop(); claves.pop(); },
      irA: function (niveles) {
        pila = niveles.slice();
        claves = niveles.map(function () { return null; });
        construir();
        foco = primerEnfocable();
      },
      enfocar: function (ids) {   // el foco pasa a la primera de estas filas que exista
        construir();
        for (var n = 0; n < ids.length; n++) {
          for (var i = 0; i < items.length; i++) if (items[i].id === ids[n]) { foco = i; return; }
        }
        foco = primerEnfocable();
      },
      refrescar: function () { if (abierto && !escribiendo()) pintar(); },
      aviso: function (texto) { App.aviso(texto); }
    });
  }

  // ---------- Asistente de ambientes propios ----------
  function resumenArchivos(t, archivos) {
    var f = 0, v = 0;
    archivos.forEach(function (a) { if (a.tipo === 'video') v++; else f++; });
    return [f ? t.nFotos(f) : '', v ? t.nVideos(v) : ''].filter(Boolean).join(' · ');
  }

  function elegidos() {
    if (nuevo.album) return poolAlbum().filter(function (a) { return nuevo.sel[a.uri]; });
    return nuevo.carpeta.archivos.filter(function (a, i) { return nuevo.elegidos[i]; });
  }

  // ---------- Álbum: fotos descargadas + fotos y videos del USB ----------
  var ICONO_CLASE = { foto: 'foto', animado: 'animados', lottie: 'animados', video: 'video' };

  // Los títulos de lo descargado los pone quien publica el archivo: se acortan para que quepan en dos líneas.
  function corto(s, n) { s = String(s || ''); return s.length > (n || 38) ? s.slice(0, (n || 38) - 1) + '…' : s; }

  // Tamaño de un archivo en el idioma de la app: unidades (Ko/Mo en francés) y coma decimal donde se usa («1,5 Mo»).
  function tam(b) {
    var u = App.t().tamanoUnidades || { kb: 'KB', mb: 'MB', coma: false, sep: ' ' };
    var n = b < 1048576 ? Math.max(1, Math.round(b / 1024)) : Math.round(b / 104857.6) / 10, s = String(n);
    if (u.coma) s = s.replace('.', ',');
    return s + u.sep + (b < 1048576 ? u.kb : u.mb);
  }

  function resumenDescargas(t) {
    var D = window.Descargas, n = D.lista().length;
    return n ? t.nElementos(n) + ' · ' + tam(D.bytes()) : null;
  }

  // Carpetas del USB con solo sus fotos (para Mis fotos).
  function fotosUsb() {
    return medios.carpetas.map(function (c) {
      return { nombre: c.nombre, origen: c.origen, uri: c.uri, fotos: c.archivos.filter(function (a) { return a.tipo === 'imagen'; }) };
    }).filter(function (c) { return c.fotos.length; });
  }

  // Todo lo que puede entrar en un álbum, con el grupo (descargadas o carpeta) al que pertenece.
  function poolAlbum() {
    var t = App.t(), r = [];
    window.Descargas.lista('foto').forEach(function (d) {
      r.push({ uri: d.uri, titulo: d.titulo, tipo: 'imagen', grupo: t.fotosDescargadas,
        meta: { titulo: d.titulo, autor: d.autor, licencia: d.licencia, museo: d.museo, procedencia: d.procedencia, dl: d.id, url: d.url } });
    });
    medios.carpetas.forEach(function (c) {
      c.archivos.forEach(function (a) { r.push({ uri: a.uri, titulo: a.titulo, tipo: a.tipo, grupo: t.origen[c.origen] + ' · ' + c.nombre, meta: null }); });
    });
    return r;
  }

  // «Álbum N» con el primer número libre.
  function nombreLibre() {
    var usados = {}, n = 1, base = App.t().album + ' ';
    App.misAmbientes().forEach(function (a) { usados[a.nombre] = true; });
    while (usados[base + n]) n++;
    return base + n;
  }

  // Viene marcado lo que hay en favoritas o, sin favoritas, nada.
  function albumNuevo() {
    var sel = {};
    window.Descargas.favoritas().forEach(function (u) { sel[u] = true; });
    buscarFotos();
    nuevo = { album: true, nombre: nombreLibre(), sel: sel, modo: 'pantalla', paspartu: 'blanco' };
  }

  function filasAlbum(t) {
    var n = elegidos().length;
    items.push({ texto: t.continuar, icono: 'crear', inicio: true, valor: t.nSeleccionados(n), sub: n ? 'crear:modo' : null,
      accion: n ? null : function () { App.aviso(t.nadaElegido); } });
    items.push({ texto: t.nombre, valor: nuevo.nombre, sub: 'album:nombre' });
    items.push({ seccion: t.agregarFotos });
    filasOrigenes(t);
    return t.crearAlbum;
  }

  // ---------- Álbumes: agregar y quitar ----------
  // De dónde pueden salir fotos: favoritas, descargadas y cada carpeta (del USB o de la TV). Se calculan al entrar (y
  // cuando cambia lo encontrado o lo descargado), no en cada tecla.
  var grupos = null;   // { carpetas, firma, lista }
  function origenes(t) {
    var firma = window.Descargas.lista('foto').map(function (d) { return d.id; }).join();
    if (grupos && grupos.carpetas === medios.carpetas && grupos.firma === firma) return grupos.lista;
    var pool = poolAlbum(), D = window.Descargas, r = [];
    var favs = pool.filter(function (f) { return D.esFavorita(f.uri); }), dl = pool.filter(function (f) { return f.meta; });
    if (favs.length) r.push({ id: 'fav', texto: t.favoritas, fotos: favs });
    if (dl.length) r.push({ id: 'dl', texto: t.fotosDescargadas, fotos: dl });
    medios.carpetas.forEach(function (c) {
      var suyas = {};
      c.archivos.forEach(function (a) { suyas[a.uri] = true; });
      r.push({ id: c.uri, texto: c.nombre, detalle: t.origen[c.origen], fotos: pool.filter(function (f) { return !f.meta && suyas[f.uri]; }) });
    });
    grupos = { carpetas: medios.carpetas, firma: firma, lista: r };
    return r;
  }

  function filasOrigenes(t) {
    var dentro = enAlbum(), lista = origenes(t);
    lista.forEach(function (o) {
      var n = o.fotos.filter(function (f) { return dentro[f.uri]; }).length;
      items.push({ texto: o.texto, detalle: o.detalle || null, valor: n + ' / ' + o.fotos.length, sub: 'album:origen', clave: o.id,
        alEntrar: function () { origenElegido = o.id; } });
    });
    if (medios.estado === 'buscando') items.push({ texto: t.buscandoFotos, info: true });
    if (medios.estado === 'listo' && !medios.carpetas.length) {
      if (!lista.length) items.push({ texto: t.sinFotosAlbum, info: true });
      items.push({ texto: typeof tizen === 'undefined' ? t.soloEnTv : t.conectaUsb, info: true });
      items.push({ texto: t.buscarDeNuevo, icono: 'buscar', accion: function () { buscarFotos(); } });
    }
  }

  // { uri: true } de lo que está en el álbum que se edita (o marcado en el que se crea).
  function enAlbum() {
    if (nuevo && nuevo.album) return nuevo.sel;
    var r = {}, a = ambienteEditado();
    if (a) a.items.forEach(function (i) { r[i.uri] = true; });
    return r;
  }

  // Pone o quita fotos (de la lista del álbum o de un origen) y guarda al momento. Un álbum no puede quedar vacío.
  function ponerEnAlbum(fotos, poner) {
    if (nuevo && nuevo.album) {
      fotos.forEach(function (f) { if (poner) nuevo.sel[f.uri] = true; else delete nuevo.sel[f.uri]; });
      return;
    }
    var a = ambienteEditado();
    if (!a) return;
    var lista, dentro = enAlbum();
    if (poner) {
      lista = a.items.slice();
      fotos.forEach(function (f) {
        if (dentro[f.uri]) return;
        dentro[f.uri] = true;
        lista.push(itemDe(f));
      });
      // Las que estaban al entrar vuelven a su sitio; las nuevas quedan al final, en el orden en que se agregaron
      var sitio = {};
      foto0.forEach(function (i, n) { sitio[i.uri] = n; });
      lista = lista.filter(function (i) { return sitio[i.uri] !== undefined; })
        .sort(function (x, y) { return sitio[x.uri] - sitio[y.uri]; })
        .concat(lista.filter(function (i) { return sitio[i.uri] === undefined; }));
    } else {
      var fuera = {};
      fotos.forEach(function (f) { fuera[f.uri] = true; });
      lista = a.items.filter(function (i) { return !fuera[i.uri]; });
      if (!lista.length) { App.aviso(App.t().unaMinimo); return; }
    }
    App.cambiarFotos(a.id, lista);
  }

  // El elemento de un álbum: el que ya lo era, o uno nuevo a partir de una foto o video de un origen.
  function itemDe(f) {
    if (f.grupo === undefined) return f;
    var it = { uri: f.uri, tipo: f.tipo };
    if (f.meta) for (var k in f.meta) it[k] = f.meta[k];   // fotos descargadas: título, autor y licencia
    return it;
  }

  // Detalle de «borrar lo descargado»: cuántos se borran y cuántas obras se quedan (en un ambiente o favoritas).
  function detalleBorrado(t, n, k) { return [n - k ? t.nElementos(n - k) : '', k ? t.seConservan(k) : ''].filter(Boolean).join(' · '); }

  // Cuántas obras de colecciones que se renuevan quedan sustituibles si salen de este álbum (las ★ y las que están en
  // otro se quedan). soloUri: solo esa foto.
  function renovables(a, soloUri) {
    var D = window.Descargas, otros = {};
    if (!a) return 0;
    App.misAmbientes().forEach(function (b) { if (b.id !== a.id && !b.auto) b.items.forEach(function (i) { otros[i.uri] = true; }); });
    var lista = soloUri ? foto0.concat(a.items).filter(function (i) { return i.uri === soloUri; }).slice(0, 1) : a.items;
    return lista.filter(function (i) {
      var d = i.dl ? D.buscar(i.dl) : null;
      return !!d && !!d.rotativa && !D.esFavorita(d.uri) && !otros[i.uri];
    }).length;
  }

  function nombreDeArchivo(uri) {
    var n = String(uri).split('?')[0].split('/').pop();
    try { n = decodeURIComponent(n); } catch (e) { /* se deja como está */ }
    return n.replace(/\.[^.]+$/, '');
  }

  // Panel ◀: el primer OK fija la foto que se ve; el segundo la quita, si sigue ahí.
  function quitarEstaFoto(id) {
    var fv = App.fotoVisible(), a = ambientePorId(id);
    if (!a || !fv) { quitarFijada = null; return; }
    if (!quitarFijada) { quitarFijada = fv; return; }
    var uri = quitarFijada.uri;
    quitarFijada = null;
    if (fv.uri !== uri) return;
    var lista = a.items.filter(function (i) { return i.uri !== uri; });
    if (!lista.length) { App.aviso(App.t().unaMinimo); return; }
    App.cambiarFotos(id, lista);
  }

  function ambienteEditado() { return ambientePorId(editando); }

  function crearNuevo(t) {
    var c = nuevo.album ? { nombre: nuevo.nombre, uri: '' } : nuevo.carpeta;
    var lista = elegidos().map(function (a) { return itemDe({ uri: a.uri, tipo: a.tipo, meta: a.meta, grupo: '' }); });
    var id = App.crearAmbiente({ nombre: c.nombre, uri: c.uri, items: lista, modo: nuevo.modo, paspartu: nuevo.paspartu });
    nuevo = null;
    App.setEscena(id);
    if (App.guardadoOk()) App.aviso(t.creado(c.nombre));
    // Muestra el ambiente nuevo dentro de "Mis ambientes", ya marcado.
    pila = ['raiz', 'ambientes', 'ambientes:mios'];
    claves = [null, null, null];
    mirarUsb();
    construir();
    foco = indiceInicial();
  }

  function construir() {
    items = [];
    var t = App.t();
    var f = NIVELES[nivel()];
    if (!f) { pila = ['raiz']; claves = [null]; f = NIVELES.raiz; }
    var texto = f(t);
    var raiz = pila.length === 1;
    var ficha = raiz && modo === 'panel';
    titulo.innerHTML = raiz ? '' : svg('atras');
    titulo.className = ficha ? 'ficha' : '';
    titulo.appendChild(span('tit', '')).textContent = texto;
    if (ficha) pintarFicha(texto);
    menu.classList.toggle('en-raiz', raiz && modo === 'menu'); // la marca solo en la raíz del menú
  }

  // Cabecera del panel ◀: bajo el nombre del ambiente, la obra que se ve (título y «autor · año»).
  function pintarFicha(nombre) {
    var i = App.infoObra();
    if (!i) return;
    if (i.titulo && i.titulo !== nombre) titulo.appendChild(span('obra', '')).textContent = i.titulo;
    var autor = [i.autor, i.fecha].filter(Boolean).join(' · ');
    if (autor) titulo.appendChild(span('autor', '')).textContent = autor;
  }

  // Cabecera de la raíz (logo + nombre).
  function pintarMarco() {
    $('menu-logo').innerHTML = svg('logo');
    $('menu-app').textContent = App.t().nombreApp;
  }

  // Campo de búsqueda + estado + resultados de un buscador.
  function itemsBusqueda(tipo, t, crearItem) {
    var b = busquedas[tipo];
    items.push({ buscar: tipo });
    if (b.estado === 'buscando') items.push({ texto: t.buscando, info: true });
    if (b.estado === 'vacio') items.push({ texto: t.sinResultados, info: true });
    if (b.estado === 'error') items.push({ texto: t.sinConexion, info: true });
    b.resultados.forEach(function (r) {
      var it = crearItem(r);
      it.resultado = true;
      items.push(it);
    });
    items.push({ separador: true });
  }

  // Qué pasó con la última descarga (o por qué no empezó).
  function textoError(t, e) {
    e = e || {};
    if (e.error === 'espacio') return t.errEspacio(Math.ceil((e.necesita || 0) / 1048576), Math.max(0, Math.floor((e.libre || 0) / 1048576)));
    if (e.error === 'grande') return t.errGrande(e.bytes ? Math.ceil(e.bytes / 1048576) : 0);
    return t.errDescarga[e.error] || t.errDescarga.red;
  }
  function filasResultado(t) {
    var D = window.Descargas, r = D.resultado();
    if (!r || r.indice) return;
    if (r.ok) {
      items.push({ texto: t.descargadoOk(r.n), lectura: true, dato: true, aviso: true,
        detalle: r.clases.map(function (c) { return t.destino[c]; }).join(' · ') });
      if (r.reducidas && r.reducidas.n) items.push({ texto: t.reducidas(r.reducidas.n), lectura: true, dato: true, detalle: tam(r.reducidas.antes) + ' → ' + tam(r.reducidas.despues) });
      if (r.fallos) items.push({ texto: t.algunosFallaron(r.fallos), lectura: true, dato: true, detalle: textoError(t, r.error) });
      return;
    }
    if (r.error && r.error.error === 'cancelada') { items.push({ texto: t.errDescarga.cancelada, lectura: true, dato: true }); return; }
    var drive = /drive\.google\.com/.test(r.url || '') && r.error && r.error.error === 'html';
    items.push({ texto: drive ? t.errDescarga.drive : textoError(t, r.error), lectura: true, dato: true, aviso: true });
  }

  function iniciarDescarga(texto, op) {
    var D = window.Descargas;
    if (D.trabajo()) return;
    D.iniciar(texto, op);
    construir();
    foco = D.trabajo() ? indiceDe('cancelar') : primerEnfocable();
    pintar();
  }

  // Vuelve al nivel «Descargar contenido» (donde se ve el avance) y empieza desde ahí.
  function empezarDeIndice(url, op) {
    while (pila.length > 1 && nivel() !== 'descargar') { pila.pop(); claves.pop(); }
    iniciarDescarga(url, op);
  }

  // Cuándo fue la última renovación: «Hoy 09:10», «Ayer 09:10» o el día y el mes.
  function cuandoFue(ts, t) {
    if (!ts) return t.nunca;
    var d = new Date(ts), h = new Date(), dos = function (n) { return n < 10 ? '0' + n : '' + n; };
    var hora = dos(d.getHours()) + ':' + dos(d.getMinutes());
    var dias = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    if (dias <= 0) return t.hoy + ' ' + hora;
    if (dias === 1) return t.ayer + ' ' + hora;
    return d.getDate() + ' ' + t.mesesCortos[d.getMonth()] + ' ' + hora;
  }

  // Opciones de una dirección con caché rotativa
  function filasRotativa(t, f, n) {
    var D = window.Descargas, e = D.estadoRotativa(f.id);
    items.push({ texto: t.rotativa, detalle: t.rotativaDetalle(e.enTv, e.total) + ' · ≈ ' + tam(e.bytes), lectura: true, dato: true });
    items.push({ texto: t.ultimaRenovacion, detalle: cuandoFue(e.ultima, t), lectura: true, dato: true });
    if (e.estado === 'red') items.push({ texto: t.rotativaSinRed, lectura: true, dato: true, aviso: true });
    if (e.estado === 'espacio') items.push({ texto: t.rotativaPausada, lectura: true, dato: true, aviso: true });
    items.push({ id: 'renovar', texto: t.renovarAhora, icono: 'descarga', accion: function () {
      if (D.trabajo()) { App.aviso(t.errDescarga.ocupado); return; }
      var r = D.renovar(f.id, { visible: true });
      if (r) { App.aviso(t.errDescarga[r.error] || t.errDescarga.ocupado); return; }
      while (pila.length > 1 && nivel() !== 'descargar') { pila.pop(); claves.pop(); }
      construir();
      foco = indiceDe('cancelar');
    } });
    items.push({ texto: t.obrasGuardadas, icono: 'foto', valor: String(e.efectivas), sub: 'descargar:obras', clave: f.id });
    items.push({ texto: t.dejarDeRotar, detalle: t.dejarDeRotarDetalle, icono: 'atras', accion: function () {
      D.dejarDeRotar(f.id);
      App.aviso(t.rotativaDetenida);
    } });
    if (n) {
      var k = D.conservadas(f.id);
      items.push({ texto: confirmarBorrado ? t.confirmarEliminar : t.borrarYDejarDeRotar, detalle: detalleBorrado(t, n, k), icono: 'borrar', peligro: true,
        accion: function () {
          if (!confirmarBorrado) { confirmarBorrado = true; return; }
          confirmarBorrado = false;
          D.borrarDeFuente(f.id);
          App.aviso(k ? t.seConservan(k) : t.eliminado(corto(f.titulo, 60)));
        } });
    }
    items.push({ texto: t.olvidarDireccion, icono: 'borrar', accion: function () {
      var id = f.id;
      atras();
      D.olvidarFuente(id);
    } });
    return corto(f.titulo, 28);
  }

  function nombreMusica(t) {
    var M = window.Musica;
    if (!M || !M.actual()) return t.musicaApagada;
    return M.actual().nombre + (M.pausada() ? ' · ' + t.pausada : '');
  }

  // OK reproduce; ▶ abre sus opciones (favorita, mover). En Favoritas no hace falta la ★ en cada una.
  function itemRadio(r, enFavoritas) {
    var actual = window.Musica.actual(), suena = !!actual && actual.tipo === 'radio' && actual.url === r.url;
    return {
      texto: r.nombre,
      detalle: suena ? [App.t().sonando, r.detalle].filter(Boolean).join(' · ') : r.detalle,
      activo: suena,
      favorito: !enFavoritas && window.Musica.esFavorita(r.url),
      opciones: { sub: 'musica:radio', clave: r.url, alEntrar: function () { radioElegida = r; } },
      accion: function () { window.Musica.reproducirRadio(r); }
    };
  }

  function alternarFavorita(r) {
    var t = App.t();
    App.aviso(window.Musica.alternarFavorita(r) ? t.favoritaAnadida(r.nombre) : t.favoritaQuitada(r.nombre));
  }

  // Sube o baja una favorita; el foco la sigue (o pasa a la otra flecha si llegó al extremo).
  function moverFavorita(r, paso) {
    window.Musica.moverFavorita(r.url, paso);
    construir();
    foco = indiceDe(paso < 0 ? 'subir' : 'bajar') || indiceDe(paso < 0 ? 'bajar' : 'subir') || primerEnfocable();
  }
  function indiceDe(id) {
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return i;
    return 0;
  }

  function itemCiudad(c) {
    var u = App.ubicacion();
    var marcado = u && Math.abs(u.lat - c.lat) < 0.01 && Math.abs(u.lon - c.lon) < 0.01;
    return {
      texto: c.nombre,
      detalle: c.detalle,
      marcado: marcado,
      accion: function () {
        App.setUbicacion({ nombre: c.nombre, lat: c.lat, lon: c.lon });
        App.aviso(App.t().ubicacion + ': ' + c.nombre);
      }
    };
  }

  // ---------- Dibujo ----------
  function enfocable(i) { var it = items[i]; return it && !it.info && !it.lectura && !it.separador && !it.seccion; }

  function primerEnfocable() {
    for (var i = 0; i < items.length; i++) if (enfocable(i)) return i;
    return 0;
  }

  // Al entrar a un nivel: la opción marcada (✓) o el grupo que contiene el ambiente activo.
  function indiceInicial() {
    for (var j = 0; j < items.length; j++) if (items[j].inicio) return j; // p. ej. "Continuar"
    for (var i = 0; i < items.length; i++) if (items[i].marcado || items[i].activo) return i;
    return primerEnfocable();
  }

  // El texto va en un <span class="m">: con el foco, si no cabe, se desplaza (marquesina).
  function conMarquesina(texto) {
    var m = document.createElement('span');
    m.className = 'm';
    m.textContent = texto;
    return m;
  }

  function pintarItem(it, i) {
    var li = document.createElement('li');
    var clases = [];
    if (it.escenaPrevia) li.setAttribute('data-previa-escena', '1'); // (la autoprueba no recorre estas listas con el foco)
    if (it.separador) { li.className = 'separador'; return li; }
    if (it.seccion) { li.className = 'seccion'; li.textContent = it.seccion; return li; }
    if (it.info) clases.push('info');
    if (it.lectura) clases.push('lectura');
    if (it.dato) clases.push('dato');
    if (it.aviso) clases.push('aviso');
    if (i === foco && enfocable(i)) clases.push('foco');

    if (it.buscar) {
      clases.push('buscar');
      var campo = span('campo');
      var input = document.createElement('input');
      input.type = 'text';
      if (it.buscar === 'url') { input.setAttribute('autocapitalize', 'off'); input.setAttribute('autocorrect', 'off'); input.spellcheck = false; }
      input.id = 'buscar';
      if (it.buscar === 'nombre') input.maxLength = 40;
      input.setAttribute('data-tipo', it.buscar);
      input.placeholder = App.t()[busquedas[it.buscar].pista];
      input.value = busquedas[it.buscar].texto;
      input.setAttribute('autocomplete', 'off');
      input.addEventListener('input', programarCierre); // el teclado de la TV puede no enviar keydown
      campo.appendChild(input);
      var pista = document.createElement('small');
      pista.className = 'pista';
      pista.textContent = App.t()[busquedas[it.buscar].ayuda || 'pistaEspacio']; // el teclado de la TV no tiene barra espaciadora
      campo.appendChild(pista);
      li.appendChild(campo);
      li.className = clases.join(' ');
      return li;
    }

    if (it.mini) {
      var mini = span('mini' + (it.mini.clase ? ' ' + it.mini.clase : ''), it.mini.icono ? svg(it.mini.icono) : '');
      if (it.mini.src) {
        var img = document.createElement('img');
        img.alt = '';
        img.onerror = function () { img.style.display = 'none'; }; // ambiente nuevo del catálogo, aún sin miniatura
        img.src = it.mini.src;
        mini.appendChild(img);
      }
      if (it.marcado || it.activo) mini.appendChild(span('insignia', svg('check')));
      li.appendChild(mini);
      clases.push('con-mini');
    } else if (it.color) {
      var muestra = span('muestra-color'); // en el sitio del icono
      muestra.style.backgroundColor = it.color;
      li.appendChild(muestra);
    } else if (conIconos && it.icono) {
      li.appendChild(span('icono', svg(it.icono)));
    } else if (conIconos && listaConIconos && !it.info && !it.lectura) {
      li.appendChild(span('icono hueco')); // reserva la columna del icono: el texto queda alineado
    }
    var texto = span('texto');
    texto.appendChild(document.createTextNode(it.texto));
    if (it.fuente) texto.className += ' muestra-' + it.fuente;
    if (it.detalle) {
      var det = document.createElement('small');
      det.appendChild(conMarquesina(it.detalle));
      if (it.activo) det.className = 'activo';
      texto.appendChild(det);
    }
    if (typeof it.barra === 'number') {
      var barra = span('barra');
      var relleno = document.createElement('i');
      relleno.style.width = Math.max(0, Math.min(100, it.barra)) + '%';
      barra.appendChild(relleno);
      texto.appendChild(barra);
    }
    li.appendChild(texto);
    if (it.valor) {
      var valor = span('valor');
      valor.appendChild(conMarquesina(it.valor));
      li.appendChild(valor);
    } else {
      clases.push('sin-valor');
    }
    if (it.contador) {
      var cont = span('contador');
      cont.textContent = it.contador;
      li.appendChild(cont);
    }
    if (typeof it.interruptor === 'boolean') {
      clases.push(it.interruptor ? 'encendido' : 'apagado');
      li.appendChild(span('interruptor'));
    }
    if (it.favorito) li.appendChild(span('estrella', svg('estrellaLlena')));
    if (it.marcado) { clases.push('marcado'); if (!it.mini) li.appendChild(span('check', svg('check'))); }
    if (it.sub) { clases.push('con-sub'); li.appendChild(span('chev', svg('chev'))); }
    if (it.opciones) clases.push('con-opciones'); // se abre con ▶ (la autoprueba y check-menu también entran por ahí)
    if (it.activo) clases.push('activo');
    if (it.peligro) clases.push('peligro');
    li.className = clases.join(' ');
    return li;
  }

  // Dentro de «Reloj y clima» y «Mis equipos» los widgets siguen a la vista aunque haya cuadros (vista previa).
  function vistaWidgets() {
    var ver = abierto && modo === 'menu' && pila.some(function (l) { return l === 'reloj' || l === 'equipos'; });
    if (document.body.classList.contains('vista-widgets') === ver) return;
    document.body.classList.toggle('vista-widgets', ver);
    if (window.Capa) window.Capa.pintar();
  }

  function pintar() {
    vistaWidgets();
    construir();
    pintarMarco();
    if (!enfocable(foco)) foco = primerEnfocable();
    conIconos = pila.length === 1; // iconos solo en la raíz y en el primer nivel del panel ◀
    listaConIconos = items.some(function (it) { return it.icono || it.color; });
    lista.innerHTML = '';
    var frag = document.createDocumentFragment();
    items.forEach(function (it, i) { frag.appendChild(pintarItem(it, i)); });
    lista.appendChild(frag);
    bajarValores();
    // Desplaza solo la lista (scrollIntoView podía mover la página entera y descuadrar el fondo).
    var el = lista.children[foco];
    if (el) {
      // Si justo encima hay un título de sección, también se deja a la vista. El foco deja siempre una fila
      // de anticipo arriba y abajo: así se sabe que la lista sigue.
      var prev = el.previousSibling, next = el.nextSibling;
      var tope = prev && prev.className === 'seccion' ? prev : el;
      var ant = tope.previousSibling;
      if (next && (next.className === 'seccion' || next.className === 'separador')) next = next.nextSibling || next;
      var arriba = ant ? ant.offsetTop : 0;
      var abajo = next ? next.offsetTop + next.offsetHeight : el.offsetTop + el.offsetHeight + 2;
      if (arriba < lista.scrollTop) lista.scrollTop = Math.max(0, arriba);
      else if (abajo > lista.scrollTop + lista.clientHeight) lista.scrollTop = abajo - lista.clientHeight;
      iniciarMarquesina(el);
    }
    menu.classList.toggle('hay-arriba', lista.scrollTop > 4);
    menu.classList.toggle('hay-abajo', lista.scrollTop + lista.clientHeight < lista.scrollHeight - 4);
    pintarCuenta();
  }

  // Si al valor le quedan menos de 90 px junto a la etiqueta (o no cabe), baja a una segunda línea.
  function bajarValores() {
    var largos = [].filter.call(lista.querySelectorAll('li > .valor'), function (v) {
      return v.clientWidth < 90 || v.scrollWidth > v.clientWidth + 1;
    });
    largos.forEach(function (v) {
      var li = v.parentNode;
      li.querySelector('.texto').appendChild(v);
      li.classList.add('valor-abajo');
    });
  }

  // «3 / 12» junto al título en las listas largas (ambientes, emisoras, opciones).
  function pintarCuenta() {
    if (pila.length === 1) return;
    var total = 0, pos = 0;
    items.forEach(function (it, i) { if (enfocable(i)) { total++; if (i === foco) pos = total; } });
    var larga = lista.scrollHeight > lista.clientHeight + 4 || (total >= 8 && !items.some(function (it) { return it.sub; }));
    if (larga && pos) titulo.appendChild(span('cuenta', '')).textContent = pos + ' / ' + total;
  }

  // En la fila enfocada, el valor o detalle que no cabe se desplaza de punta a punta.
  function iniciarMarquesina(li) {
    [].slice.call(li.querySelectorAll('.valor, small')).forEach(function (el) {
      var m = el.firstChild, sobra = el.scrollWidth - el.clientWidth;
      if (!m || m.className !== 'm' || sobra < 3) return;
      m.style.setProperty('--desp', '-' + sobra + 'px');
      m.style.animationDuration = (3 + sobra / 45).toFixed(1) + 's';
      el.classList.add('marquesina');
    });
  }

  // Vista previa del fondo: espera a que el foco se quede quieto (700 ms) para no cargar un video por
  // cada fila que se cruza (la TV decodifica uno solo a la vez). Atrás o cerrar el menú la deshacen.
  function programarPreviaEscena(id) {
    clearTimeout(temporizadorPrevia);
    if (id === undefined) { App.restaurarEscena(); return; } // una fila sin ambiente (p. ej. "Crear ambiente")
    temporizadorPrevia = setTimeout(function () { App.previewEscena(id); }, PREVIA_MS);
  }

  // La foto enfocada se ve en grande detrás (como la vista previa de un ambiente, al quedarse el foco quieto).
  function programarPreviaFoto(f) {
    clearTimeout(temporizadorPrevia);
    temporizadorPrevia = setTimeout(function () { App.previewFoto(f); }, PREVIA_MS);
  }

  function sinConfirmar() {
    confirmarBorrado = false;
    quitarFijada = null;
  }

  function mover(paso) {
    sinConfirmar();
    var i = foco;
    for (var n = 0; n < items.length; n++) {
      i += paso;
      if (i < 0 || i >= items.length) return; // sin vuelta: se queda en el borde
      if (enfocable(i)) {
        foco = i;
        if (items[i].previa) items[i].previa(); // vista previa al pasar por la opción
        if (items[i].fotoPrevia) programarPreviaFoto(items[i].fotoPrevia);
        else programarPreviaEscena(items[i].escenaPrevia);
        pintar();
        return;
      }
    }
  }

  // ---------- Buscadores ----------
  function buscarCiudades(texto, listo) {
    var url = 'https://geocoding-api.open-meteo.com/v1/search?count=6&format=json&language=' +
      App.idioma() + '&name=' + encodeURIComponent(texto);
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url);
    xhr.timeout = 15000;
    xhr.onload = function () {
      try {
        listo(null, (JSON.parse(xhr.responseText).results || []).map(function (c) {
          return {
            nombre: c.name,
            detalle: [c.admin1, c.country].filter(Boolean).join(', '),
            lat: c.latitude, lon: c.longitude
          };
        }));
      } catch (e) { listo(e); }
    };
    xhr.onerror = xhr.ontimeout = function () { listo(new Error('red')); };
    xhr.send();
  }

  var BUSCADORES = {
    ciudad: buscarCiudades,
    radio: function (texto, listo) { window.Musica.buscarRadios(texto, listo); }
  };

  function primerResultado() {
    for (var i = 0; i < items.length; i++) if (items[i].resultado) return i;
    return primerEnfocable();
  }

  // El teclado de la TV no tiene espacio: _ + . y - (o varios seguidos) cuentan como un espacio.
  function normalizar(texto) {
    return (texto || '').replace(/[_+.\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // Nombre de un álbum: solo _ cuenta como espacio; hasta 40 caracteres; vacío = se queda el que tenía.
  var nombreAlEntrar = '';   // el que se escribió en el teclado al entrar
  function guardarNombre(escrito) {
    var n = escrito.replace(/_+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40).trim();
    // «Listo» sin tocar nada no cambia el nombre (uno largo o con _ puesto por una carpeta se queda como está)
    if (n && escrito !== nombreAlEntrar.trim()) {
      if (nuevo && nuevo.album) nuevo.nombre = n;
      else App.renombrarAmbiente(editando, n);
    }
    atras();
  }

  function buscar(tipo, escrito) {
    var b = busquedas[tipo];
    escrito = (escrito || '').trim();
    b.texto = escrito; // el campo sigue mostrando lo que se escribió
    if (tipo === 'url') { iniciarDescarga(escrito); return; } // una dirección no se normaliza como una búsqueda
    if (tipo === 'nombre') { guardarNombre(escrito); return; }
    var consulta = normalizar(escrito);
    if (consulta.length < 2) return;
    b.estado = 'buscando';
    b.resultados = [];
    foco = 0;
    pintar();
    BUSCADORES[tipo](consulta, function (err, resultados) {
      if (b.texto !== escrito) return; // llegó tarde: ya se buscó otra cosa
      b.resultados = resultados || [];
      b.estado = err ? 'error' : (b.resultados.length ? '' : 'vacio');
      if (abierto && nivel() === b.nivel) {
        construir();
        foco = primerResultado(); // primer resultado (o lo que sigue al buscador)
        pintar();
      }
    });
  }

  // ---------- Búsqueda de fotos y videos para "Crear ambiente" ----------
  function buscarFotos() {
    medios.estado = 'buscando';
    medios.carpetas = [];
    window.Fotos.buscarMedios(function (carpetas) {
      medios.estado = 'listo';
      medios.carpetas = carpetas;
      var n = nivel();
      if (abierto && (n === 'crear' || n === 'fotos')) { foco = primerEnfocable(); pintar(); }
      else if (abierto && /^(crear:elegir|fotos:lista|album:(fotos|agregar|origen))$/.test(n)) pintar();
    });
  }

  // ---------- Búsqueda de música en USB ----------
  function buscarMusicaUsb() {
    musicaUsb.estado = 'buscando';
    musicaUsb.carpetas = [];
    window.Fotos.buscarMusica(function (carpetas) {
      musicaUsb.estado = 'listo';
      musicaUsb.carpetas = carpetas;
      if (abierto && nivel() === 'musica:usb') {
        construir();
        foco = indiceInicial();
        pintar();
      }
    });
  }

  // ---------- Abrir, cerrar y navegar ----------
  function programarCierre() {
    clearTimeout(temporizadorCierre);
    temporizadorCierre = setTimeout(function () {
      if (escribiendo()) { programarCierre(); return; } // no cierra mientras se escribe
      cerrar();
    }, 30000);
  }

  function escribiendo() {
    var input = $('buscar');
    return !!input && document.activeElement === input;
  }

  // El menú entra por la izquierda y el panel por la derecha: se cambia de lado sin animar (cerrado).
  function colocarLado(derecha) {
    if (menu.classList.contains('derecha') === derecha) return;
    menu.style.transition = 'none';
    menu.classList.toggle('derecha', derecha);
    void menu.offsetWidth;
    menu.style.transition = '';
  }

  // ◀ con el menú cerrado: ajustes de la obra o del ambiente que se ve.
  function abrirPanel() {
    if (abierto) return;
    colocarLado(true);
    modo = 'panel';
    abierto = true;
    nuevo = null;
    sinConfirmar();
    mirarUsb();
    pila = ['p'];
    claves = [null];
    foco = 0;
    pintar();
    lista.scrollTop = 0;
    $('aviso').classList.remove('visible');
    menu.classList.add('abierto');
    menu.setAttribute('aria-hidden', 'false');
    document.body.classList.add('panel-abierto');
    App.encuadrar('rapido');
    programarCierre();
  }

  function abrir() {
    colocarLado(false);
    modo = 'menu';
    abierto = true;
    nuevo = null;
    sinConfirmar();
    pila = ['raiz'];
    claves = [null];
    foco = 0;
    pintar();
    lista.scrollTop = 0;
    $('aviso').classList.remove('visible');
    menu.classList.add('abierto');
    menu.setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-abierto');
    App.encuadrar('rapido');
    programarCierre();
  }

  function restaurarPrevias() {
    clearTimeout(temporizadorPrevia);
    App.restaurarReloj();
    App.restaurarAtenuacion();
    App.restaurarEscena();
    App.restaurarAjustes();
  }

  function cerrar() {
    if (!abierto) return;
    abierto = false;
    restaurarPrevias();
    var input = $('buscar');
    if (input) input.blur();
    menu.classList.remove('abierto');
    menu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-abierto');
    document.body.classList.remove('panel-abierto');
    vistaWidgets();
    App.encuadrar('rapido');
    clearTimeout(temporizadorCierre);
  }

  // El espacio libre de la TV se mide al elegir una colección para avisar a tiempo si no cabe.
  function medirEspacio() {
    libreTv = null;
    window.Descargas.espacioLibre(function (libre) {
      libreTv = libre;
      if (abierto && nivel() === 'descargar:coleccion') pintar();
    });
  }

  function entrarEn(it) {
    if (it.alEntrar) it.alEntrar();
    entrar(it.sub, it.clave);
  }

  function entrar(sub, clave) {
    sinConfirmar();
    pila.push(sub);
    claves.push(clave === undefined ? null : clave);
    foco = 0;
    lista.scrollTop = 0;
    if (sub !== 'album:origen') grupos = null;
    if (sub === 'album:fotos') archivos = {};
    if (sub === 'crear' || sub === 'fotos' || sub === 'album:agregar' || sub === 'album:fotos') buscarFotos();
    if (sub === 'ambientes:mios' || sub === 'album:fotos') mirarUsb();
    if (sub === 'album:nombre') {
      var a = ambienteEditado();
      busquedas.nombre.texto = nombreAlEntrar = nuevo && nuevo.album ? nuevo.nombre : a ? a.nombre : '';
    }
    if (sub === 'descargar') window.Descargas.limpiarResultado();
    if (sub === 'descargar:coleccion') medirEspacio();
    if (sub === 'musica:usb') buscarMusicaUsb();
    if (sub === 'acerca' && window.Novedades) {
      window.Novedades.comprobar(function () { if (abierto && nivel() === 'acerca') pintar(); });
    }
    // Empieza sobre la opción activa, si la hay.
    construir();
    foco = indiceInicial();
    pintar();
    if (items[foco] && items[foco].fotoPrevia) programarPreviaFoto(items[foco].fotoPrevia);
    // El teclado se abre solo, con el cursor al final del nombre
    var campo = sub === 'album:nombre' ? $('buscar') : null;
    if (campo) {
      campo.focus({ preventScroll: true });
      campo.setSelectionRange(campo.value.length, campo.value.length);
    }
  }

  function atras() {
    sinConfirmar();
    if (pila.length === 1) { cerrar(); return; }
    var origen = pila.pop();
    var claveOrigen = claves.pop();
    restaurarPrevias(); // descarta una vista previa que no se confirmó con OK
    construir();
    foco = 0;
    lista.scrollTop = 0;
    for (var i = 0; i < items.length; i++) {
      var d = items[i].sub ? items[i] : items[i].opciones; // la fila que abrió este nivel (con OK o con ▶)
      if (d && d.sub === origen && (claveOrigen === null || d.clave === claveOrigen)) { foco = i; break; }
    }
    pintar();
  }

  function activar() {
    var it = items[foco];
    if (!it) return;
    if (it.sub) { entrarEn(it); return; }
    if (it.buscar) { var input = $('buscar'); if (input) input.focus({ preventScroll: true }); return; }
    if (it.accion) { it.accion(); pintar(); }
  }

  function teclaEnBuscador(ev, input) {
    var k = ev.keyCode;
    if (k === TECLA.OK || k === IME_LISTO) {
      input.blur();
      buscar(input.getAttribute('data-tipo'), input.value);
    } else if (k === IME_CANCELAR || k === TECLA.ESC || k === TECLA.RETURN) {
      input.blur();
      if (k === IME_CANCELAR) sinAtrasHasta = Date.now() + 400;
      if (input.getAttribute('data-tipo') === 'nombre') atras(); // Atrás cancela: se queda el nombre que tenía
    } else if (k === TECLA.ABAJO || k === TECLA.ARRIBA) {
      busquedas[input.getAttribute('data-tipo')].texto = input.value;
      input.blur();
      mover(k === TECLA.ABAJO ? 1 : -1);
    } else if (k === TECLA.DER && input.getAttribute('data-tipo') !== 'url' && input.value && input.selectionStart === input.value.length &&
        input.selectionEnd === input.value.length && input.value.charAt(input.value.length - 1) !== ' ') {
      // ▶ con el cursor al final agrega un espacio (el teclado de la TV no lo tiene).
      input.value += ' ';
      input.setSelectionRange(input.value.length, input.value.length);
      programarCierre();
    } else {
      return; // deja escribir normalmente
    }
    ev.preventDefault();
  }

  var sinAtrasHasta = 0;   // justo después de cancelar el teclado, Atrás no cuenta otra vez
  function tecla(ev) {
    programarCierre();
    if ((ev.keyCode === TECLA.RETURN || ev.keyCode === TECLA.ESC) && Date.now() < sinAtrasHasta) { ev.preventDefault(); return; }
    var input = $('buscar');
    if (input && document.activeElement === input) { teclaEnBuscador(ev, input); return; }

    // En el panel de la derecha todo va al revés: ◀ entra y ▶ vuelve.
    var dentro = modo === 'panel' ? TECLA.IZQ : TECLA.DER, fuera = modo === 'panel' ? TECLA.DER : TECLA.IZQ;
    switch (ev.keyCode) {
      case TECLA.ARRIBA: mover(-1); break;
      case TECLA.ABAJO: mover(1); break;
      case dentro:
        if (items[foco] && items[foco].sub) entrarEn(items[foco]);
        else if (items[foco] && items[foco].opciones) entrarEn(items[foco].opciones);
        break;
      case TECLA.OK: activar(); break;
      case fuera: case TECLA.RETURN: case TECLA.ESC: atras(); break;
      default: return;
    }
    ev.preventDefault();
  }

  // El avance de una descarga repinta el nivel; al terminar con el menú cerrado se avisa en pantalla.
  window.Descargas.alCambiar(function () {
    var D = window.Descargas, j = D.trabajo();
    if (huboTrabajo && !j) {
      var r = D.resultado(), t = App.t();
      if (r && r.indice) {
        // Un índice no descarga nada: se abre su lista de colecciones.
        indiceElegido = r.fuenteId;
        if (abierto && nivel() === 'descargar') { huboTrabajo = false; entrar('descargar:indice', r.fuenteId); return; }
        if (!abierto) App.aviso(t.indiceLeido(r.indice), 6000);
      } else if (!abierto && r) {
        App.aviso(r.ok ? t.descargadoOk(r.n) : (r.error && r.error.error === 'cancelada' ? t.errDescarga.cancelada : textoError(t, r.error)), 6000);
      }
      if (abierto && nivel() === 'descargar') { construir(); foco = primerEnfocable(); pintar(); }
    }
    huboTrabajo = !!j;
    // Con una descarga en curso solo se repinta lo que la muestra (no hace falta rehacer la lista de música cada 250 ms).
    if (abierto && !escribiendo() && (!j || /^(descargar|descargado|objeto|fotos|crear:elegir|album:(fotos|agregar|origen))/.test(nivel()))) pintar();
  });

  window.Menu = {
    abrir: abrir,
    abrirPanel: abrirPanel,
    cerrar: cerrar,
    tecla: tecla,
    abierto: function () { return abierto; },
    // Cambió la obra que se ve: el panel ◀ muestra la nueva y, si había una fijada para quitar, se cancela.
    obraCambio: function () { if (abierto && modo === 'panel' && nivel() === 'p') pintar(); },
    // No repinta mientras se escribe: rehacer la lista destruiría el buscador y su teclado.
    refrescar: function () { if (abierto && !escribiendo()) pintar(); }
  };
})();
