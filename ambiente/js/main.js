(function () {
  'use strict';

  var VERSION = '1.12.1';
  var S = window.AMBIENTE || {};
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Diagnóstico (settings.diagnostico) ----------
  // Errores de JavaScript: se guardan (los primeros 50) y, con el diagnóstico activo, se envían a la PC.
  var erroresJs = [], diagEnviar = null;
  // Envía un objeto al servidor de diagnóstico (settings.diagnostico), si lo hay.
  function informar(obj) {
    if (!S.diagnostico) return;
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('POST', S.diagnostico);
      xhr.setRequestHeader('Content-Type', 'text/plain');
      xhr.send(JSON.stringify(obj));
    } catch (e) { /* sin red */ }
  }
  var onerrorPrevio = window.onerror;
  window.onerror = function (mensaje, archivo, linea, col) {
    var e = { mensaje: String(mensaje), archivo: String(archivo || '').split('/').pop(), linea: linea, col: col, t: new Date().toISOString() };
    if (erroresJs.length < 50) erroresJs.push(e);
    if (diagEnviar) diagEnviar({ tipo: 'error', version: VERSION, error: e });
    return typeof onerrorPrevio === 'function' ? onerrorPrevio.apply(this, arguments) : false;
  };

  // ---------- Fallos que no se ven en pantalla ----------
  // Una obra que falta se salta sin avisar y una renovación en segundo plano no interrumpe: lo que falló queda aquí
  // (los últimos 50) y, con el diagnóstico activo, se envía a la PC. unaVez: no repetir lo ya anotado (una obra rota
  // vuelve a fallar en cada vuelta). Las claves ya anotadas se guardan aparte: con más de 50 obras rotas la lista da
  // la vuelta y no por eso se vuelve a avisar.
  var fallos = [], anotados = Object.create(null);
  function anotarFallo(f, unaVez) {
    var clave = f.que + '\n' + f.uri + '\n' + f.motivo;
    if (unaVez && anotados[clave]) return;
    anotados[clave] = true;
    f.t = new Date().toISOString();
    fallos.push(f);
    if (fallos.length > 50) fallos.shift();
    informar({ tipo: 'fallo', version: VERSION, fallo: f });
  }
  // Foto o video de la presentación o de los cuadros que no cargó. idDl: su id si es algo descargado.
  function obraFallida(uri, idDl) {
    var D = window.Descargas, d = idDl && D ? D.buscar(idDl) : null;
    function anotar(motivo) { anotarFallo({ que: 'obra', uri: uri, motivo: motivo }, true); }
    if (d && d.nombre) D.comprobarArchivo(d.nombre, function (existe) { anotar(existe ? 'el archivo está pero no se pudo abrir' : 'el archivo ya no está'); });
    else anotar('no se pudo abrir');
  }

  // Qué sensores y APIs de presencia, movimiento o luz ambiente expone la TV a las apps (solo diagnóstico: se
  // listan nombres, no se usa ninguno). Cada parte va en su try/catch: una API ausente o con error no rompe nada.
  function sensoresDeLaTv() {
    var r = { sensorservice: null, tizen: [], webapis: [], ventana: [] };
    var re = /sensor|motion|presence|proxim|human|occupan|ambient|illumin|light|lux|gyro|accel|pir|radar|distance|gesture|orientation/i;
    function nombres(obj) {
      var l = [];
      try { l = Object.getOwnPropertyNames(obj); } catch (e) { try { for (var k in obj) l.push(k); } catch (e2) { /* nada */ } }
      return l;
    }
    try {
      if (typeof tizen === 'undefined') r.sensorservice = 'sin tizen';
      else if (!tizen.sensorservice || typeof tizen.sensorservice.getAvailableSensors !== 'function') r.sensorservice = 'no existe tizen.sensorservice.getAvailableSensors';
      else {
        var lista = tizen.sensorservice.getAvailableSensors();
        r.sensorservice = lista && lista.length !== undefined ? Array.prototype.slice.call(lista) : lista;
      }
    } catch (e) { r.sensorservice = 'error: ' + (e && e.name) + ' ' + (e && e.message); }
    try { if (typeof tizen !== 'undefined') r.tizen = nombres(tizen).filter(function (k) { return re.test(k); }); } catch (e) { /* nada */ }
    try { if (typeof webapis !== 'undefined') r.webapis = nombres(webapis).filter(function (k) { return re.test(k); }); } catch (e) { /* nada */ }
    try { r.ventana = nombres(window).filter(function (k) { return /Sensor$|^Device(Motion|Orientation)|^ondevice/.test(k); }); } catch (e) { /* nada */ }
    return r;
  }

  // ¿Puede esta TV dibujar japonés, coreano y chino? Se compara con un carácter inexistente (U+FFFF): si
  // la fuente no tiene los glifos sale el "cuadro" de siempre, del mismo ancho y con el mismo dibujo.
  var cjkMedido = null;
  function medirCjk() {
    if (cjkMedido) return cjkMedido;
    var r = { ja: true, ko: true, zh: true, detalle: {} };
    try {
      var cv = document.createElement('canvas');
      cv.width = 240; cv.height = 60;
      var x = cv.getContext('2d');
      x.font = '40px ' + getComputedStyle(document.body).fontFamily;
      var tinta = function (txt) {
        x.clearRect(0, 0, 240, 60);
        x.fillText(txt, 4, 45);
        var d = x.getImageData(0, 0, 240, 60).data, h = 0;
        for (var i = 3; i < d.length; i += 4) h = (h * 31 + d[i]) % 1000003;
        return h;
      };
      var muestras = { ja: '日本語', ko: '한국어', zh: '简体中文' };
      for (var l in muestras) {
        var txt = muestras[l], tofu = new Array(txt.length + 1).join('\uFFFF');
        var ancho = x.measureText(txt).width, anchoTofu = x.measureText(tofu).width;
        var otroDibujo = tinta(txt) !== tinta(tofu);
        r.detalle[l] = { ancho: Math.round(ancho * 10) / 10, anchoCuadros: Math.round(anchoTofu * 10) / 10, dibujoDistinto: otroDibujo };
        r[l] = ancho !== anchoTofu || otroDibujo;
      }
    } catch (e) { r.error = String(e); } // sin canvas: se supone que hay fuentes
    cjkMedido = r;
    return r;
  }
  function cjkDisponible(l) { return l === 'ja' || l === 'ko' || l === 'zh' ? !!medirCjk()[l] : true; }

  // ---------- Preferencias guardadas en la TV ----------
  function leer(clave, porDefecto) {
    try {
      var v = localStorage.getItem('ambiente.' + clave);
      return v === null ? porDefecto : JSON.parse(v);
    } catch (e) { return porDefecto; }
  }
  // false si la TV no pudo (sin sitio o sin almacenamiento).
  function guardar(clave, valor) {
    try { localStorage.setItem('ambiente.' + clave, JSON.stringify(valor)); return true; } catch (e) { return false; }
  }
  // Los ambientes propios y álbumes: si no caben, se sueltan las miniaturas (se rehacen solas), nunca un álbum.
  function guardarAmbientes() {
    if (guardar('misAmbientes', estado.misAmbientes)) return true;
    return !!(window.Miniaturas && window.Miniaturas.descartar()) && guardar('misAmbientes', estado.misAmbientes);
  }
  // Tras un cambio de la persona: avisa si no se pudo guardar.
  var ultimoGuardado = true;
  function guardarYAvisar() {
    var ok = ultimoGuardado = guardarAmbientes();
    if (!ok) aviso(T().noSeGuardo, 6000, true);
    return ok;
  }

  // Opciones de reloj, fecha y clima (los nombres visibles están en i18n.js).
  var OPCIONES_RELOJ = {
    tipo: ['digital', 'digital12'].concat(window.Relojes ? window.Relojes.tipos : []),
    fuente: ['sistema', 'josefin', 'cormorant', 'playfair', 'quicksand', 'bebas', 'spacemono'],
    tamano: ['pequeno', 'mediano', 'grande'],
    posicion: ['abajo-izq', 'abajo-der', 'arriba-izq', 'arriba-der', 'centro'],
    formatoFecha: ['larga', 'corta', 'semana'],
    diseno: ['linea', 'tarjeta', 'barra', 'columna']   // cómo se muestra el clima
  };
  var RELOJ_POR_DEFECTO = {
    tipo: S.formato24h === false ? 'digital12' : 'digital',
    fuente: 'sistema',
    tamano: 'mediano',
    posicion: 'abajo-izq',
    formatoFecha: 'larga',
    diseno: 'linea',
    fecha: true,
    clima: true,
    musica: true
  };
  function leerReloj() {
    var r = leer('reloj', {}) || {};
    if (r.tipo === 'clasico') r.tipo = 'porcelana'; // nombre usado en la versión 1.2.0
    var out = {};
    for (var k in RELOJ_POR_DEFECTO) {
      var v = r[k];
      var valido = OPCIONES_RELOJ[k] ? OPCIONES_RELOJ[k].indexOf(v) >= 0 : typeof v === 'boolean';
      out[k] = valido ? v : RELOJ_POR_DEFECTO[k];
    }
    return out;
  }

  // Atenuación de noche y por inactividad. Los valores de settings.js son los predeterminados;
  // lo elegido en el menú se guarda y manda. Horas en múltiplos de 0.5 (23.5 = 23:30), niveles en %.
  var HORAS = [], NIVELES_NOCHE = [], NIVELES_INACTIVO = [];
  for (var hh = 0; hh < 24; hh += 0.5) HORAS.push(hh);
  for (var nn = 10; nn <= 80; nn += 5) NIVELES_NOCHE.push(nn);
  for (var ni = 0; ni <= 50; ni += 5) NIVELES_INACTIVO.push(ni);
  var OPCIONES_ATENUACION = {
    desde: HORAS,
    hasta: HORAS,
    nivelNoche: NIVELES_NOCHE,
    minutos: [0, 5, 10, 15, 30, 60],   // 0 = sin atenuar por inactividad
    nivelInactivo: NIVELES_INACTIVO     // 0 = pantalla negra
  };
  // Los valores de settings.js se ajustan a la opción más cercana del menú (así siempre hay ✓).
  function masCercano(lista, v) {
    var mejor = lista[0];
    lista.forEach(function (op) { if (Math.abs(op - v) < Math.abs(mejor - v)) mejor = op; });
    return mejor;
  }
  function atenuacionPorDefecto() {
    var num = function (v) { return typeof v === 'number' && isFinite(v); };
    var O = OPCIONES_ATENUACION;
    var hora = function (v) { return masCercano(HORAS, ((v % 24) + 24) % 24); };
    var hay = num(S.nocheDesde) && num(S.nocheHasta);
    return {
      noche: hay,
      desde: hay ? hora(S.nocheDesde) : 23,
      hasta: hay ? hora(S.nocheHasta) : 7,
      // 0 o sin definir = 35 %, como antes (`S.brilloNoche || 0.35`)
      nivelNoche: masCercano(O.nivelNoche, S.brilloNoche > 0 && num(S.brilloNoche) ? S.brilloNoche * 100 : 35),
      minutos: num(S.minutosInactividad) && S.minutosInactividad > 0 ? masCercano(O.minutos.slice(1), S.minutosInactividad) : 0,
      nivelInactivo: masCercano(O.nivelInactivo, num(S.brilloInactivo) ? S.brilloInactivo * 100 : 15)
    };
  }
  function leerAtenuacion() {
    var def = atenuacionPorDefecto(), g = leer('atenuacion', {}) || {};
    var out = {};
    for (var k in def) {
      var v = g[k];
      var valido = k === 'noche' ? typeof v === 'boolean' : OPCIONES_ATENUACION[k].indexOf(v) >= 0;
      out[k] = valido ? v : def[k];
    }
    return out;
  }

  // Ocultar widgets y crédito por inactividad: minutos sin tocar el control (0 = nunca).
  var OPCIONES_OCULTAR = [0, 5, 10, 15, 30, 60];
  function leerOcultar() {
    var g = leer('ocultarInactivo');
    if (OPCIONES_OCULTAR.indexOf(g) >= 0) return g;
    var d = S.minutosOcultar;
    // (1 o 2 minutos no son «nunca»: el 0 solo vale si se escribe 0)
    return typeof d === 'number' && d >= 0 ? (d ? masCercano(OPCIONES_OCULTAR.slice(1), d) : 0) : 10;
  }

  // Idiomas de la interfaz (los textos están en i18n.js).
  var IDIOMAS = ['es', 'en', 'it', 'fr', 'de', 'ja', 'ko', 'zh'];
  // Idioma de la TV (navigator.language: "es-CL", "ja-JP", "zh-CN"…) si es uno de los ocho; si no, inglés.
  // Chino: solo el simplificado (zh, zh-CN, zh-Hans…); el tradicional (zh-TW, zh-HK, zh-Hant) no está.
  function idiomaDeLaTv() {
    var lista = [].concat(navigator.languages || [], navigator.language || navigator.userLanguage || []);
    for (var i = 0; i < lista.length; i++) {
      var p = String(lista[i]).toLowerCase().split(/[-_]/), l = p[0];
      if (IDIOMAS.indexOf(l) < 0 || !cjkDisponible(l)) continue; // sin fuentes para ja/ko/zh: no se elige solo
      var tradicional = l === 'zh' && (p.indexOf('hant') >= 0 || ['tw', 'hk', 'mo'].indexOf(p[p.length - 1]) >= 0);
      if (!tradicional) return l;
    }
    return 'en';
  }
  // Lo elegido en el menú se guarda y manda; luego settings.js (idioma: 'es'…) y por último el de la TV.
  var IDIOMA_INICIAL = IDIOMAS.indexOf(S.idioma) >= 0 ? S.idioma : idiomaDeLaTv();
  // El atributo lang ayuda al navegador a elegir la fuente CJK correcta.
  function codigoLang(l) { return l === 'zh' ? 'zh-Hans' : l; }
  var estado = {
    reloj: leerReloj(),
    idioma: (function (l) { return IDIOMAS.indexOf(l) >= 0 && window.TEXTOS[l] ? l : IDIOMA_INICIAL; })(leer('idioma', IDIOMA_INICIAL)),
    escena: leer('escena', S.escenaInicial || 'aurora'),
    ubicacion: leer('ubicacion', { nombre: S.ciudad, lat: S.latitud, lon: S.longitud }),
    brillo: (function (b) { return typeof b === 'number' && b >= 0.2 && b <= 1 ? b : 1; })(leer('brillo', 1)),
    atenuacion: leerAtenuacion(),
    misAmbientes: (function (a) { return Array.isArray(a) ? a : []; })(leer('misAmbientes', [])),
    // Ajustes de cada galería de arte: { id: { presentacion, paspartu, grosor, marco, cadaSeg } }
    ajustesGaleria: (function (o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; })(leer('ajustesGaleria', {})),
    panelVisible: true,   // OK: no se guarda, al encender todo vuelve a verse
    ocultarInactivo: leerOcultar()
  };

  function T() { return window.TEXTOS[estado.idioma] || window.TEXTOS.es; }

  // ---------- Ambientes propios (fotos y videos del USB) ----------
  // { id, nombre, uri, items: [{ uri, tipo: 'imagen'|'video' }], modo, paspartu, orden, cadaSeg }
  //   modo: 'pantalla' (pantalla completa), 'cuadro' (una obra enmarcada) o 'galeria' (varias en la pared)
  //   paspartu: 'blanco', 'crema' o 'negro'
  //   orden: 'ordenado' (como están en la carpeta) o 'aleatorio' (se baraja al arrancar y en cada vuelta)
  //   cadaSeg: segundos que dura cada foto o cuadro (un video dura lo que dure)
  // Los creados con la versión 1.5 o anterior solo tienen `fotos` (lista de URIs); los anteriores a la
  // 1.9 no tienen orden ni cadaSeg y siguen como siempre: en orden y con segundosPorFoto (1 min).
  var MODOS = ['pantalla', 'cuadro', 'galeria'];
  var PASPARTUS = ['blanco', 'crema', 'negro', 'gris', 'verde', 'azul'];
  var GROSORES = ['fino', 'medio', 'grueso'];
  var MARCOS = ['ninguno', 'negro', 'blanco', 'madera', 'dorado'];
  // Pared del modo Cuadro y de la galería. 'ninguna' (sin moldura, el paspartú llena la pantalla) es la de siempre
  // para un cuadro, también para los creados antes de la 1.12; la galería la toma como 'oscura'.
  var PAREDES = ['ninguna', 'yeso', 'hormigon', 'ladrillo', 'madera', 'lino', 'papel', 'oscura'];
  var PRESENTACIONES_ARTE = ['completa', 'enmarcada']; // galerías de arte: entera sobre fondo difuminado, o enmarcada
  var ORDENES = ['ordenado', 'aleatorio'];
  var INTERVALOS = [15, 30, 60, 120, 300, 600, 1800];
  function intervaloPorDefecto() {
    return masCercano(INTERVALOS, typeof S.segundosPorFoto === 'number' && S.segundosPorFoto > 0 ? S.segundosPorFoto : 60);
  }
  function normalizarAmbiente(a) {
    var items = Array.isArray(a.items) ? a.items : (a.fotos || []).map(function (u) { return { uri: u, tipo: 'imagen' }; });
    return {
      id: a.id, nombre: a.nombre, uri: a.uri,
      items: items.filter(function (i) { return i && typeof i.uri === 'string'; }),
      modo: MODOS.indexOf(a.modo) >= 0 ? a.modo : 'pantalla',
      paspartu: PASPARTUS.indexOf(a.paspartu) >= 0 ? a.paspartu : 'blanco',
      orden: ORDENES.indexOf(a.orden) >= 0 ? a.orden : 'ordenado',
      cadaSeg: INTERVALOS.indexOf(a.cadaSeg) >= 0 ? a.cadaSeg : intervaloPorDefecto(),
      grosor: GROSORES.indexOf(a.grosor) >= 0 ? a.grosor : 'medio',
      marco: MARCOS.indexOf(a.marco) >= 0 ? a.marco : 'negro',
      pared: PAREDES.indexOf(a.pared) >= 0 ? a.pared : 'ninguna',
      auto: a.auto === 'descargadas' ? 'descargadas' : undefined   // "Mis fotos": se arma sola con las fotos descargadas
    };
  }
  estado.misAmbientes = estado.misAmbientes.filter(function (a) { return a && a.id; }).map(normalizarAmbiente);

  function resumenAmbiente(a) {
    var t = T(), f = 0, v = 0;
    a.items.forEach(function (i) { if (i.tipo === 'video') v++; else f++; });
    var partes = [t.modos[a.modo]];
    if (f) partes.push(t.nFotos(f));
    if (v) partes.push(t.nVideos(v));
    return partes.join(' · ');
  }

  // Línea de crédito de lo descargado: licencia y procedencia ("CC BY 4.0 · raw.githubusercontent.com").
  function fuenteDe(d) { return [d.licencia, d.procedencia].filter(Boolean).join(' · '); }

  // Crédito en pantalla de lo descargado: «Título» y debajo «Artista · Museo · vía Procedencia» cuando la colección
  // trae museo; sin museo, como siempre: «Artista · Licencia · Procedencia».
  function creditoDe(d) {
    if (!d.museo) return { titulo: d.titulo, autor: d.autor, fuente: fuenteDe(d) };
    return { titulo: d.titulo, autor: [d.autor, d.museo, d.procedencia ? T().via(d.procedencia) : ''].filter(Boolean).join(' · ') };
  }

  function creditoEscena(e) {
    var c = creditoDe(e.dl);
    c.titulo = e.nombre;
    return c;
  }

  function escenaPropia(a) {
    var e = { id: a.id, nombre: a.auto ? T().misFotos : a.nombre, propio: true, auto: a.auto, detalle: resumenAmbiente(a), modo: a.modo,
      aleatorio: a.orden === 'aleatorio', cadaSeg: a.cadaSeg };
    // Lo descargado trae autor y licencia: se muestran como el crédito de las galerías.
    e.alMostrar = function (p) { mostrarCredito(creditoDe(p)); obraCambio(); };
    // Ninguna obra se pudo abrir. Se avisa solo si hay fotos de la TV o del USB (la persona puede conectarlo) y una vez
    // cada vez que se pone el ambiente; con todo descargado no hay nada que hacer y no se interrumpe la pantalla.
    var avisado = false;
    e.alFallar = function () {
      anotarFallo({ que: 'ambiente', uri: a.id, motivo: 'ninguna obra se pudo abrir' }, true);
      if (avisado || a.items.every(function (i) { return i.dl; })) return;
      avisado = true;
      aviso(T().albumSinArchivos, 6000, true);
    };
    if (a.modo === 'pantalla') {
      e.tipo = 'fotos';
      e.fotos = a.items.map(function (i) {
        return { src: i.uri, tipo: i.tipo, titulo: i.titulo, autor: i.autor, licencia: i.licencia, museo: i.museo, procedencia: i.procedencia, fuente: fuenteDe(i), dl: i.dl };
      });
    } else {
      e.tipo = 'cuadros';
      e.piezas = a.items.slice(); // Cuadros puede barajarla: no debe tocar la lista guardada
      e.paspartu = a.paspartu;
      e.grosor = a.grosor;
      e.marco = a.marco;
      e.pared = a.pared;
    }
    return e;
  }

  // ---------- Ajustes de la obra (panel de la derecha, ◀) ----------
  // previaAj: { id, cambios } = ajustes que se ven al recorrer el panel, sin guardarlos.
  var previaAj = null;
  function fusionar(a, b) {
    var c = {}, k;
    for (k in a) c[k] = a[k];
    for (k in b) c[k] = b[k];
    return c;
  }
  function normalizarGaleria(g) {
    g = g || {};
    return {
      presentacion: PRESENTACIONES_ARTE.indexOf(g.presentacion) >= 0 ? g.presentacion : 'completa',
      paspartu: PASPARTUS.indexOf(g.paspartu) >= 0 ? g.paspartu : 'blanco',
      grosor: GROSORES.indexOf(g.grosor) >= 0 ? g.grosor : 'medio',
      marco: MARCOS.indexOf(g.marco) >= 0 ? g.marco : 'negro',
      pared: PAREDES.indexOf(g.pared) >= 0 ? g.pared : 'ninguna',
      cadaSeg: INTERVALOS.indexOf(g.cadaSeg) >= 0 ? g.cadaSeg : (S.segundosPorObra || 90)
    };
  }
  function ajustesGaleria(id, sinPrevia) {
    var g = estado.ajustesGaleria[id];
    if (!sinPrevia && previaAj && previaAj.id === id) g = fusionar(g, previaAj.cambios);
    return normalizarGaleria(g);
  }
  function conPrevia(a) {
    return previaAj && previaAj.id === a.id ? normalizarAmbiente(fusionar(a, previaAj.cambios)) : a;
  }
  var CAMBIOS_DE_ESTILO = ['paspartu', 'grosor', 'marco', 'pared'];
  function soloEstilo(cambios) {
    for (var k in cambios) if (CAMBIOS_DE_ESTILO.indexOf(k) < 0) return false;
    return true;
  }

  // ---------- Catálogo de ambientes ----------
  function escenas() {
    var lista = [];
    estado.misAmbientes.forEach(function (a) { lista.push(escenaPropia(conPrevia(a))); });
    (window.Descargas ? window.Descargas.lista() : []).forEach(function (d) {
      if (d.clase === 'foto') return; // las fotos van juntas en "Mis fotos" y en los álbumes
      var e = { id: 'dl-' + d.id, nombre: d.titulo, descargado: true, dl: d, autor: d.autor };
      if (d.clase === 'video') { e.tipo = 'video'; e.grupo = 'misvideos'; e.src = d.uri; }
      else if (d.clase === 'lottie') e.tipo = 'lottie';
      else {
        // WebP animado: una sola imagen que se queda (el intervalo enorme evita que se reinicie).
        e.tipo = 'fotos';
        e.cadaSeg = 86400;
        e.fotos = [{ src: d.uri, tipo: 'imagen', titulo: d.titulo, autor: d.autor, fuente: fuenteDe(d) }];
      }
      lista.push(e);
    });
    (window.Videos ? window.Videos.lista() : []).forEach(function (v) {
      lista.push({ id: v.id, tipo: 'video', grupo: v.grupo, nombre: v[estado.idioma] || v.en || v.es || v.id, autor: v.autor });
    });
    (S.galerias || []).forEach(function (g) {
      var aj = ajustesGaleria(g.id), enmarcada = aj.presentacion === 'enmarcada';
      var e = { id: g.id, tipo: enmarcada ? 'cuadros' : 'fotos', galeria: g, nombre: g[estado.idioma] || g.en || g.es || g.id,
        detalle: (T().grupos[g.grupo] || '') + ' · ' + (window.Galerias ? window.Galerias.nombreFuente(g.fuente) : g.fuente),
        paspartu: aj.paspartu, grosor: aj.grosor, marco: aj.marco, pared: aj.pared, cadaSeg: aj.cadaSeg };
      if (enmarcada) e.modo = 'cuadro'; // una obra a la vez, con paspartú
      lista.push(e);
    });
    lista.push({ id: 'aurora', tipo: 'aurora', nombre: T().escenas.aurora });
    lista.push({ id: 'minimal', tipo: 'minimal', nombre: T().escenas.minimal });
    if (S.fotos && S.fotos.length) lista.push({ id: 'fotos', tipo: 'fotos', fotos: S.fotos, nombre: T().escenas.fotos });
    return lista;
  }
  function buscarEscena(id) {
    var l = escenas();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return l[0];
  }

  // ---------- Mis fotos (descargadas) ----------
  // Las fotos descargadas forman solas el ambiente "Mis fotos" (Arte → Mis fotos): un ambiente propio más,
  // con presentación, orden e intervalo del panel ◀. Se actualiza cuando se descarga o se borra una foto.
  var firmaDescargas = '';
  // Una obra de un ambiente que el registro de descargas ya no conoce (la colección se bajó otra vez, o se borró y se
  // volvió a bajar) se busca entre lo descargado, primero por su archivo. Si su archivo sigue en la TV no se toca (se
  // ve igual). Si conoce su dirección de origen, solo se busca por ella. Si no (1.12.0 y antes), por título y autor y
  // solo sin dudas: autor conocido y tantas perdidas como candidatas en ese ambiente. Ante la duda se deja como está:
  // cambiar una obra por otra no se podría deshacer. De paso, a las que están bien se les anota la dirección.
  // Comprobar los archivos es asíncrono: si termina después de poner la escena, la vuelve a poner.
  function repararObras() {
    var D = window.Descargas;
    if (!D) return;
    // Solo números para el diagnóstico (ni títulos ni nombres)
    var cuenta = { ambientes: 0, revisadas: 0, reparadas: 0, sinEncontrar: 0, conArchivo: 0, porUri: 0, porUrl: 0, porTitulo: 0 };
    var lista = D.lista('foto'), descargadas = {}, perdidas = {}, existe = {}, cambio = false, tarde = false;
    lista.forEach(function (d) { descargadas[d.uri] = d; });
    estado.misAmbientes.forEach(function (a) {
      if (a.auto) return;
      var n = 0;
      a.items.forEach(function (i) {
        if (!i.dl) return;
        n++;
        var d = D.buscar(i.dl);
        if (!d) perdidas[i.uri] = true;
        else if (!i.url && d.url) { i.url = d.url; cambio = true; }
      });
      if (n) { cuenta.ambientes++; cuenta.revisadas += n; }
    });
    var porMirar = Object.keys(perdidas).filter(function (u) { return !descargadas[u]; }), faltan = porMirar.length;
    porMirar.forEach(function (u) {
      D.comprobarArchivo(u.replace(/^.*\//, ''), function (si) { existe[u] = si; if (!--faltan) reparar(); });
    });
    if (!porMirar.length) reparar();
    tarde = true;

    function reparar() {
      var nuevas = {};   // dirección de archivo perdida -> { d: la obra descargada, como }
      var propios = estado.misAmbientes.filter(function (a) { return !a.auto; });
      function perdida(i) { return !!i.dl && !D.buscar(i.dl); }
      // Las obras que un ambiente ya tiene (también las que se le van a poner)
      function usadasDe(a) {
        var r = {};
        a.items.forEach(function (i) {
          var d = i.dl ? D.buscar(i.dl) || (nuevas[i.uri] && nuevas[i.uri].d) : null;
          if (d) r[d.id] = true;
        });
        return r;
      }
      // 1) Por su archivo o por su dirección de origen: no hay duda posible
      propios.forEach(function (a) {
        a.items.forEach(function (i) {
          if (!perdida(i) || nuevas[i.uri]) return;
          if (descargadas[i.uri]) nuevas[i.uri] = { d: descargadas[i.uri], como: 'porUri' };
          else if (!existe[i.uri] && i.url) {
            var d = lista.filter(function (x) { return x.url === i.url; })[0];
            if (d) nuevas[i.uri] = { d: d, como: 'porUrl' };
          }
        });
      });
      // 2) Por título y autor, ambiente por ambiente
      propios.forEach(function (a) {
        var usadas = usadasDe(a), grupos = {};
        a.items.forEach(function (i) {
          if (!perdida(i) || nuevas[i.uri] || existe[i.uri] || i.url || !i.titulo || !i.autor) return;
          var k = i.titulo + '\n' + i.autor;
          (grupos[k] = grupos[k] || []).push(i);
        });
        Object.keys(grupos).forEach(function (k) {
          var candidatas = lista.filter(function (d) { return !usadas[d.id] && d.titulo + '\n' + d.autor === k; });
          if (candidatas.length !== grupos[k].length) return;
          grupos[k].forEach(function (i, n) { nuevas[i.uri] = { d: candidatas[n], como: 'porTitulo' }; });
        });
      });
      var tocados = {};
      propios.forEach(function (a) {
        var usadas = {};
        a.items.forEach(function (i) { var d = i.dl ? D.buscar(i.dl) : null; if (d) usadas[d.id] = true; });
        a.items.forEach(function (i) {
          if (!perdida(i)) return;
          var m = nuevas[i.uri];
          if (!m || usadas[m.d.id]) { if (existe[i.uri]) cuenta.conArchivo++; else cuenta.sinEncontrar++; return; }
          usadas[m.d.id] = true;
          cuenta.reparadas++;
          cuenta[m.como]++;
          if (D.esFavorita(i.uri) && !D.esFavorita(m.d.uri)) D.alternarFavorita(m.d.uri);
          i.uri = m.d.uri; i.dl = m.d.id; i.url = m.d.url;
          tocados[a.id] = true;
          cambio = true;
        });
      });
      if (cambio) guardarAmbientes();
      informar({ tipo: 'reparacion', version: VERSION, t: new Date().toISOString(), ambientes: cuenta.ambientes, revisadas: cuenta.revisadas,
        reparadas: cuenta.reparadas, sinEncontrar: cuenta.sinEncontrar, conArchivo: cuenta.conArchivo,
        porUri: cuenta.porUri, porUrl: cuenta.porUrl, porTitulo: cuenta.porTitulo });
      if (!tarde || !cuenta.reparadas) return;
      if (escenaActiva && tocados[escenaActiva.id]) aplicarEscena();
      if (window.Miniaturas) window.Miniaturas.revisar();
    }
  }

  function sincronizarDescargas() {
    if (!window.Descargas) return false;
    var lista = window.Descargas.lista();
    var firma = lista.map(function (d) { return d.id; }).join(',');
    if (firma === firmaDescargas) return false;
    firmaDescargas = firma;
    var fotos = lista.filter(function (d) { return d.clase === 'foto'; });
    var pos = -1;
    estado.misAmbientes.forEach(function (a, i) { if (a.auto === 'descargadas') pos = i; });
    var items = fotos.map(function (f) {
      return { uri: f.uri, tipo: 'imagen', titulo: f.titulo, autor: f.autor, licencia: f.licencia, museo: f.museo, procedencia: f.procedencia, dl: f.id, url: f.url };
    });
    if (!items.length) {
      if (pos >= 0) estado.misAmbientes.splice(pos, 1);
    } else if (pos < 0) {
      estado.misAmbientes.push(normalizarAmbiente({ id: 'mis-fotos', nombre: 'Mis fotos', uri: '', items: items, modo: 'pantalla', orden: 'aleatorio', auto: 'descargadas' }));
    } else {
      estado.misAmbientes[pos].items = items;
    }
    guardarAmbientes();
    return true;
  }
  // ¿El ambiente elegido ya no existe (se borró lo descargado)? Vuelve al de siempre.
  function ambienteDescargadoCambio() {
    var id = idPrevia || estado.escena;
    var hay = escenas().some(function (e) { return e.id === id; });
    if (!hay && (id === 'mis-fotos' || id.indexOf('dl-') === 0)) {
      idPrevia = null;
      estado.escena = S.escenaInicial || 'aurora';
      guardar('escena', estado.escena);
      aplicarEscena();
    } else if (id === 'mis-fotos') {
      if (!actualizarFotosEnVivo()) {
        // Enmarcada o galería: la pared se rehace, pero una sola vez cuando terminan de llegar las obras (una renovación trae varias)
        clearTimeout(reinicioMisFotos);
        var rehacer = function () {
          // Cada obra tarda unos 3 s en llegar: mientras haya una descarga en marcha se sigue esperando (una sola vez al terminar)
          if (window.Descargas && window.Descargas.enCurso()) { reinicioMisFotos = setTimeout(rehacer, 2000); return; }
          reinicioMisFotos = null;
          if (escenaActiva && escenaActiva.id === 'mis-fotos') aplicarEscena();
        };
        reinicioMisFotos = setTimeout(rehacer, 4000);
      }
    }
  }
  var reinicioMisFotos = null;
  // «Mis fotos» en pantalla completa: la lista cambia (llegó o salió una obra) sin reiniciar la presentación.
  // false si hay que rehacer la escena (enmarcada, etc.).
  function actualizarFotosEnVivo() {
    var e = escenaActiva;
    if (!e || e.id !== 'mis-fotos' || e.tipo !== 'fotos') return false;
    return actualizarEnVivo('mis-fotos');
  }
  function ambientePropio(id) {
    for (var i = 0; i < estado.misAmbientes.length; i++) if (estado.misAmbientes[i].id === id) return estado.misAmbientes[i];
    return null;
  }
  // La lista de fotos de un ambiente propio cambió y es el que se ve: se sigue sin reiniciar. La obra que se ve se
  // queda donde está; las nuevas van al final (en orden aleatorio) o en su sitio (en orden). yaSigue: si la que se
  // veía ya no está, pasa a la siguiente ahora mismo; si no, cuando toque. false si hay que rehacer la escena.
  function actualizarEnVivo(id, yaSigue) {
    var a = ambientePropio(id), e = escenaActiva;
    if (!a || !e || e.id !== id || previaAj) return false;
    var nueva = escenaPropia(a);
    if (nueva.tipo !== e.tipo) return false;
    e.detalle = nueva.detalle;
    if (e.tipo === 'cuadros') return !!(window.Cuadros && window.Cuadros.cambiar(nueva.piezas));
    if (!e.fotos || !e.fotos.length || !nueva.fotos.length) return false;
    var porSrc = {}, viejas = {}, actual = e.ultimaFoto || null, antes = actual ? e.fotos.indexOf(actual) : -1;
    nueva.fotos.forEach(function (f) { porSrc[f.src] = f; });
    e.fotos.forEach(function (f) { viejas[f.src] = 1; });
    var lista = e.aleatorio ?
      e.fotos.filter(function (f) { return porSrc[f.src]; }).map(function (f) { return porSrc[f.src]; })
        .concat(nueva.fotos.filter(function (f) { return !viejas[f.src]; })) :
      nueva.fotos;
    var lugar = function (src) { for (var i = 0; i < lista.length; i++) if (lista[i].src === src) return i; return -1; };
    var largoAntes = e.fotos.length, fotosAntes = e.fotos;
    e.fotos = lista;
    intentosFallidos = 0;
    if (actual && porSrc[actual.src]) {
      e.ultimaFoto = porSrc[actual.src];
      fotoIdx = lugar(actual.src);
      if (e.visible && e.visible.src === actual.src) e.visible = e.ultimaFoto;
      if (videoEnPresentacion && (largoAntes === 1) !== (lista.length === 1)) {
        video.loop = lista.length === 1;
        programarSiguiente(lista.length === 1 ? 864e5 : 600000);
      }
    } else if (antes >= 0) {
      // La que se veía ya no está: sigue la primera posterior que continúa en la lista
      var sig = -1;
      for (var k = 1; k < largoAntes && sig < 0; k++) sig = lugar(fotosAntes[(antes + k) % largoAntes].src);
      fotoIdx = (sig < 0 ? Math.min(antes, lista.length) : sig) - 1;
      if (yaSigue) siguienteFoto();
    }
    return true;
  }
  // La obra que se ve cambió (el panel ◀ tiene fijada la anterior para «Quitar esta foto»).
  function obraCambio() { if (window.Menu && window.Menu.obraCambio) window.Menu.obraCambio(); }

  // ---------- Reloj ----------
  function dosDigitos(n) { return n < 10 ? '0' + n : '' + n; }
  function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // Escribe un texto solo si cambió: reescribir cada segundo la hora (grande y con sombra)
  // obliga a la TV a repintarla aunque sea igual.
  var textos = {};
  function poner(id, texto) {
    if (textos[id] === texto) return false;
    textos[id] = texto;
    $(id).textContent = texto;
    return true;
  }

  // Semana ISO 8601 (lunes a domingo; la semana 1 es la del primer jueves del año).
  function semanaIso(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + 3 - (x.getDay() + 6) % 7);
    var enero4 = new Date(x.getFullYear(), 0, 4);
    return 1 + Math.round(((x - enero4) / 86400000 - 3 + (enero4.getDay() + 6) % 7) / 7);
  }

  function textoFecha(d, t, formato) {
    var dia = d.getDay(), n = d.getDate(), mes = d.getMonth();
    if (formato === 'corta') return t.fechaCorta(t.diasCortos[dia], n, t.mesesCortos[mes]);
    if (formato === 'semana') return mayuscula(t.fechaSemana(t.dias[dia], n, t.mesesCortos[mes], semanaIso(d)));
    return mayuscula(t.fecha(t.dias[dia], n, t.meses[mes]));
  }

  // En japonés, coreano y chino la marca va antes de la hora ("午後 3:20").
  var AMPM_ANTES = { ja: true, ko: true, zh: true };
  function ubicarAmpm() {
    var hora = $('hora'), ampm = $('ampm'), antes = !!AMPM_ANTES[estado.idioma];
    document.body.classList.toggle('ampm-antes', antes);
    if (antes && hora.firstChild !== ampm) hora.insertBefore(ampm, hora.firstChild);
    else if (!antes && hora.lastChild !== ampm) hora.appendChild(ampm);
  }

  function actualizarReloj() {
    var d = new Date();
    var t = T();
    var h = d.getHours();
    var sufijo = '';
    var formato24 = relojVisible.tipo !== 'digital12' && S.formato24h !== false;
    if (!formato24) {
      sufijo = h < 12 ? t.am : t.pm;
      h = h % 12 || 12;
    }
    var cambio = poner('hm', (formato24 ? dosDigitos(h) : h) + ':' + dosDigitos(d.getMinutes()));
    cambio = poner('ampm', sufijo) || cambio;
    if (window.Relojes) window.Relojes.actualizar(d, { formato24: formato24, pronostico: pronostico });
    cambio = poner('fecha', textoFecha(d, t, relojVisible.formatoFecha)) || cambio;
    if (cambio) { aplicarBrillo(); encuadrar(); pintarCapa(); } // una vez por minuto
  }

  function pintarCapa(rehacer) { if (window.Capa) window.Capa.pintar(rehacer); }

  // Lo que la capa del modo Cuadro escribe (js/capa.js): sigue la vista previa del menú, como el reloj.
  function datosCapa() {
    var r = relojVisible, t = T(), d = new Date(), h = d.getHours();
    var formato24 = r.tipo !== 'digital12' && S.formato24h !== false;
    var datos = {
      hora: (formato24 ? dosDigitos(h) : h % 12 || 12) + ':' + dosDigitos(d.getMinutes()),
      ampm: formato24 ? '' : (h < 12 ? t.am : t.pm), ampmAntes: !!AMPM_ANTES[estado.idioma],
      fecha: r.fecha ? textoFecha(d, t, r.formatoFecha) : '',
      clima: null,
      radio: r.musica && document.body.classList.contains('con-musica') ? $('musica-nombre').textContent : ''
    };
    if (r.clima && ultimoClima) {
      var info = describirClima(ultimoClima.weather_code, ultimoClima.is_day === 1);
      var dias = diasVigentes(), hoy = dias[0] && dias[0].fecha === fechaIso(d) ? dias[0] : null;
      datos.clima = {
        icono: ICONOS[info[0]], temp: ultimoClima.temperature_2m, desc: info[1] ? t.clima[info[1]] : '', hoy: hoy,
        dias: (hoy ? dias.slice(1) : dias).slice(0, 5).map(function (x) {
          return { nombre: t.diasAbrev[x.dia], icono: ICONOS[x.icono], max: x.max, min: x.min };
        })
      };
    }
    return datos;
  }

  // ---------- Apariencia del reloj, fecha y clima ----------
  // relojVisible es lo que se ve ahora: lo guardado o una vista previa desde el menú.
  var relojVisible = estado.reloj;
  var tipoMontado = null;

  function cambiarClase(prefijo, valor) {
    var c = document.body.className.split(' ').filter(function (x) { return x && x.indexOf(prefijo) !== 0; });
    c.push(prefijo + valor);
    document.body.className = c.join(' ');
  }
  function aplicarReloj(r) {
    r = r || estado.reloj;
    relojVisible = r;
    var analogico = !!(window.Relojes && window.Relojes.existe(r.tipo));
    cambiarClase('reloj-', analogico ? 'analogico' : 'digital');
    document.body.classList.toggle('con-digital', analogico && window.Relojes.tieneDigital(r.tipo));
    if (tipoMontado !== r.tipo) {
      tipoMontado = r.tipo;
      if (window.Relojes) window.Relojes.montar(analogico ? r.tipo : null, $('analogico'));
    }
    cambiarClase('fuente-', r.fuente);
    cambiarClase('tam-', r.tamano);
    cambiarClase('pos-', r.posicion);
    document.body.classList.toggle('sin-fecha', !r.fecha);
    document.body.classList.toggle('sin-clima', !r.clima);
    document.body.classList.toggle('sin-musica', !r.musica);
    actualizarReloj();
    if (r.posicion !== posicionEncuadrada) { posicionEncuadrada = r.posicion; deriva = { x: 0, y: 0 }; }
    pintarVistaClima(r);
    encuadrar('ya');
    if (escenaActiva.tipo === 'cuadros' && window.Cuadros) window.Cuadros.reubicar();
    pintarCapa(true);
  }

  // ---------- Encuadre del reloj ----------
  // El bloque del reloj siempre queda dentro de la pantalla: si no cabe (tamaño grande, estilos
  // analógicos con hora digital, una línea larga, el menú abierto) se reduce, y con el menú abierto
  // se corre a la zona libre. Todo con transform, que mueve la GPU sin rehacer el diseño cuadro a
  // cuadro (antes se animaba el padding, lo que tironeaba en las TV más lentas).
  var MARGEN = { arriba: 110, abajo: 120, lados: 140 };
  var ANCHO_MENU = 616;  // tarjeta del menú (48 + 520 px) + aire
  var SANGRIA = 60;      // lo que el dibujo de la esfera puede invadir del margen
  var deriva = { x: 0, y: 0 }, posicionEncuadrada = null, ultimoEncuadre = '', cajaReloj = null;

  function escalaActual() {
    return parseFloat(getComputedStyle(document.body).getPropertyValue('--escala')) || 1;
  }

  // modo: 'ya' (sin animación), 'rapido' (menú) o nada (deriva lenta).
  function encuadrar(modo) {
    var c = $('contenido');
    var w = c.offsetWidth, h = c.offsetHeight;
    if (!w || !h) return;
    var pos = relojVisible.posicion || 'abajo-izq';
    var menu = document.body.classList.contains('menu-abierto');
    // La barra o columna del clima va al lado opuesto del reloj y le quita ese espacio (+ aire).
    var rz = reservaClima(), AIRE_CLIMA = 40;
    var panel = document.body.classList.contains('panel-abierto'); // panel de la obra a la derecha: el reloj cede ese lado
    var mIzq = rz.izq ? rz.izq + AIRE_CLIMA : MARGEN.lados, mDer = panel ? ANCHO_MENU : (rz.der ? rz.der + AIRE_CLIMA : MARGEN.lados);
    var mArr = rz.arriba ? rz.arriba + AIRE_CLIMA : MARGEN.arriba, mAba = rz.abajo ? rz.abajo + AIRE_CLIMA : MARGEN.abajo;
    // Con el menú abierto, una columna izquierda se corre a la derecha del menú (600 px).
    var ax = menu ? (rz.izq ? 600 + rz.izq + AIRE_CLIMA : ANCHO_MENU) : mIzq, ay = mArr;
    var aw = 1920 - mDer - ax, ah = 1080 - mAba - ay;
    moverBarraClima(rz, menu, modo);
    var e = window.Relojes && document.body.classList.contains('reloj-analogico') ?
      window.Relojes.desborde() * escalaActual() : 0;
    var k = Math.min(1, aw / w, ah / h, (aw + 2 * SANGRIA) / (w + 2 * e), (ah + 2 * SANGRIA) / (h + 2 * e));
    var sw = w * k, sh = h * k, se = e * k;
    var der = pos.indexOf('-der') > 0, centro = pos === 'centro', arriba = pos.indexOf('arriba') === 0;
    var nx = (der ? ax + aw - sw : centro ? ax + (aw - sw) / 2 : ax) + deriva.x;
    var ny = (arriba ? ay : centro ? ay + (ah - sh) / 2 : ay + ah - sh) + deriva.y;
    nx = Math.max(ax - SANGRIA + se, Math.min(nx, ax + aw + SANGRIA - se - sw));
    ny = Math.max(ay - SANGRIA + se, Math.min(ny, ay + ah + SANGRIA - se - sh));
    // Dónde queda el reloj sin el menú: los cuadros de la pared se acomodan fuera de esa zona.
    if (!menu && !panel) {
      var antes = cajaReloj;
      cajaReloj = { x: nx - se, y: ny - se, w: sw + 2 * se, h: sh + 2 * se };
      // El bloque cambió de tamaño (llegó el clima, cargó la fuente…): los cuadros se apartan.
      // La deriva anti-quemado (unos píxeles) no los mueve: cabe en el aire que dejan.
      // Sin caja anterior (se venía de un Cuadro, donde este bloque no existe y no se mide) también hay que apartarlos.
      if ((!antes || Math.abs(antes.w - cajaReloj.w) > 4 || Math.abs(antes.h - cajaReloj.h) > 4 ||
          Math.abs(antes.x - cajaReloj.x) > 40 || Math.abs(antes.y - cajaReloj.y) > 40) &&
          escenaActiva && escenaActiva.tipo === 'cuadros' && window.Cuadros) {
        window.Cuadros.reubicar();
      }
    }
    if (window.Equipos) window.Equipos.ubicar(); // la tarjeta de Mis equipos va al rincón que queden libre el reloj y el clima
    var t = 'translate(' + Math.round(nx - c.offsetLeft) + 'px,' + Math.round(ny - c.offsetTop) + 'px) scale(' +
      (Math.floor(k * 1000) / 1000) + ')';
    if (t === ultimoEncuadre) return;
    ultimoEncuadre = t;
    c.style.transition = modo === 'ya' ? 'none' : modo === 'rapido' ? 'transform .35s ease' : 'transform 4s ease';
    c.style.transform = t;
  }

  function desplazarPanel() {
    // Corre el reloj unos píxeles de vez en cuando para no dejar imágenes fijas (siempre dentro
    // de los márgenes). The Frame es QLED: basta con poco.
    deriva = { x: Math.round((Math.random() - 0.5) * 24), y: Math.round((Math.random() - 0.5) * 20) };
    encuadrar();
    if (window.Capa) window.Capa.derivar(deriva);
  }

  // Nada debe desplazar la página: un foco o el teclado de la TV podrían hacerlo y descuadrar el
  // fondo y el reloj. Solo la lista del menú se desplaza.
  window.addEventListener('scroll', function (ev) {
    var el = ev.target;
    if (el && el.id === 'menu-lista') return;
    if (el && el.nodeType === 1 && (el.scrollTop || el.scrollLeft)) { el.scrollTop = 0; el.scrollLeft = 0; }
    if (window.pageXOffset || window.pageYOffset) window.scrollTo(0, 0);
    var raiz = document.scrollingElement || document.documentElement;
    if (raiz.scrollTop || raiz.scrollLeft) { raiz.scrollTop = 0; raiz.scrollLeft = 0; }
  }, true);
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', function () { ultimoEncuadre = ''; encuadrar('ya'); });
  }

  // ---------- Clima (Open-Meteo) ----------
  var ICONOS = {
    sol: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="20" cy="20" r="7"/><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5L32 32M8 32l3.5-3.5M28.5 11.5L32 8"/></svg>',
    nube: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M12 30h17a7 7 0 0 0 0-14 10 10 0 0 0-19 3 5.5 5.5 0 0 0 2 11z"/></svg>',
    lluvia: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 24h17a7 7 0 0 0 0-14 10 10 0 0 0-19 3 5.5 5.5 0 0 0 2 11z"/><path d="M14 29l-2 5M21 29l-2 5M28 29l-2 5"/></svg>',
    nieve: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 4v32M6 12l28 16M6 28l28-16"/></svg>',
    tormenta: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 24h17a7 7 0 0 0 0-14 10 10 0 0 0-19 3 5.5 5.5 0 0 0 2 11z"/><path d="M21 26l-4 6h6l-4 6"/></svg>',
    niebla: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 14h28M4 21h32M8 28h24"/></svg>',
    parcial: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="14" r="5.5"/><path d="M15 3v2.5M4 14h2.5M7.2 6.2l1.8 1.8M22.8 6.2L21 8"/><path d="M15 33h14a6 6 0 0 0 0-12 8.5 8.5 0 0 0-16 2.5 4.8 4.8 0 0 0 2 9.5z"/></svg>'
  };

  function describirClima(codigo, esDia) {
    if (codigo === 0) return [esDia ? 'sol' : 'nube', esDia ? 'despejado' : 'nocheDespejada'];
    if (codigo <= 2) return [esDia ? 'parcial' : 'nube', 'parcial'];
    if (codigo === 3) return ['nube', 'nublado'];
    if (codigo === 45 || codigo === 48) return ['niebla', 'niebla'];
    if (codigo >= 51 && codigo <= 57) return ['lluvia', 'llovizna'];
    if (codigo >= 61 && codigo <= 67) return ['lluvia', 'lluvia'];
    if (codigo >= 71 && codigo <= 77) return ['nieve', 'nieve'];
    if (codigo >= 80 && codigo <= 82) return ['lluvia', 'chubascos'];
    if (codigo >= 85 && codigo <= 86) return ['nieve', 'nevadas'];
    if (codigo >= 95) return ['tormenta', 'tormenta'];
    return ['nube', ''];
  }

  var ultimoClima = null;
  var pronostico = []; // próximas 12 horas: { hora, temp, icono }
  var diario = [];      // hoy y los próximos 5 días: { fecha: 'AAAA-MM-DD', dia (0-6), icono, max, min, lluvia }

  function leerDiario(daily) {
    var lista = [];
    if (!daily || !daily.time) return lista;
    for (var i = 0; i < daily.time.length && lista.length < 6; i++) {
      var p = daily.time[i].split('-');
      var lluvia = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : null;
      lista.push({
        fecha: daily.time[i],
        dia: new Date(+p[0], +p[1] - 1, +p[2]).getDay(),
        icono: describirClima(daily.weather_code[i], true)[0],
        max: daily.temperature_2m_max[i],
        min: daily.temperature_2m_min[i],
        lluvia: typeof lluvia === 'number' ? lluvia : null,
        amanecer: daily.sunrise ? String(daily.sunrise[i]).slice(11, 16) : '',
        atardecer: daily.sunset ? String(daily.sunset[i]).slice(11, 16) : ''
      });
    }
    return lista;
  }

  function leerPronostico(hourly, desfaseSeg) {
    var lista = [];
    if (!hourly || !hourly.time) return lista;
    var ahora = Date.now();
    for (var i = 0; i < hourly.time.length && lista.length < 12; i++) {
      // Hora local de la ubicación ("2026-12-02T16:00", puede ser otra zona horaria) → instante
      // real → hora en el reloj de la TV, que es el que marcan las agujas.
      var instante = Date.parse(hourly.time[i] + 'Z') - (desfaseSeg || 0) * 1000;
      if (isNaN(instante) || instante + 3600000 <= ahora) continue;
      lista.push({
        hora: new Date(instante).getHours(),
        temp: hourly.temperature_2m[i],
        icono: describirClima(hourly.weather_code[i], hourly.is_day ? hourly.is_day[i] === 1 : true)[0]
      });
    }
    return lista;
  }

  function pintarClima() {
    if (!ultimoClima) return;
    var info = describirClima(ultimoClima.weather_code, ultimoClima.is_day === 1);
    $('clima-icono').innerHTML = ICONOS[info[0]];
    $('clima-temp').textContent = Math.round(ultimoClima.temperature_2m) + '°';
    var desc = info[1] ? T().clima[info[1]] : '';
    var ciudad = estado.ubicacion && estado.ubicacion.nombre;
    $('clima-desc').textContent = desc + (ciudad ? ' · ' + ciudad : '');
    pintarVistaClima(relojVisible);
    encuadrar();
    pintarCapa();
  }

  // ---------- Clima con pronóstico: tarjeta, barra o columna ----------
  function fechaIso(d) { return d.getFullYear() + '-' + dosDigitos(d.getMonth() + 1) + '-' + dosDigitos(d.getDate()); }

  // Días desde hoy (los ya pasados se descartan: datos en caché o pasada la medianoche).
  function diasVigentes() {
    var hoy = fechaIso(new Date());
    return diario.filter(function (d) { return d.fecha >= hoy; });
  }

  // El diseño que de verdad se ve: sin pronóstico (aún sin datos o sin red) queda la línea de siempre.
  function disenoEfectivo(r) {
    if (!r.clima || !ultimoClima) return 'linea';
    return r.diseno !== 'linea' && diasVigentes().length >= (r.diseno === 'tarjeta' ? 4 : 6) ? r.diseno : 'linea';
  }

  // Lado de la barra o columna: siempre opuesto al reloj.
  function ladoClima(r, diseno) {
    var pos = r.posicion || 'abajo-izq';
    if (diseno === 'barra') return pos.indexOf('abajo') === 0 ? 'arriba' : 'abajo';
    if (diseno === 'columna') return pos.indexOf('-der') > 0 ? 'izq' : 'der';
    return '';
  }

  var ALTO_BARRA = 200, ANCHO_COLUMNA = 420;
  function reservaClima() {
    var r = relojVisible, d = disenoEfectivo(r), lado = ladoClima(r, d), z = { arriba: 0, abajo: 0, izq: 0, der: 0 };
    if (lado) z[lado] = d === 'barra' ? ALTO_BARRA : ANCHO_COLUMNA;
    return z;
  }

  function hora12(hhmm) {
    if (!hhmm || relojVisible.tipo !== 'digital12') return hhmm;
    var p = hhmm.split(':'), h = +p[0];
    return (h % 12 || 12) + ':' + p[1];
  }

  var vistaActual = '';
  function pintarVistaClima(r) {
    var d = disenoEfectivo(r), lado = ladoClima(r, d);
    cambiarClase('clima-', d);
    cambiarClase('lado-', lado || 'ninguno');
    var clave = d + lado;
    var cambioLugar = clave !== vistaActual;
    vistaActual = clave;
    $('tarjeta-clima').innerHTML = '';
    $('barra-fila').innerHTML = '';
    if (d !== 'linea') {
      var t = T(), dias = diasVigentes(), info = describirClima(ultimoClima.weather_code, ultimoClima.is_day === 1);
      var hoy = dias[0] && dias[0].fecha === fechaIso(new Date()) ? dias[0] : null;
      var html = window.ClimaVista.html({
        diseno: d, t: t, iconos: ICONOS,
        actual: { icono: info[0], temp: ultimoClima.temperature_2m, desc: info[1] ? t.clima[info[1]] : '' },
        hoy: hoy,
        dias: hoy ? dias.slice(1) : dias,
        ciudad: estado.ubicacion && estado.ubicacion.nombre,
        sol: hoy && hoy.amanecer ? '↑ ' + hora12(hoy.amanecer) + '   ↓ ' + hora12(hoy.atardecer) : ''
      });
      $(d === 'tarjeta' ? 'tarjeta-clima' : 'barra-fila').innerHTML = html;
    }
    // Los cuadros de la pared se apartan de la barra o columna nueva.
    if (cambioLugar && escenaActiva && escenaActiva.tipo === 'cuadros' && window.Cuadros) {
      setTimeout(function () { window.Cuadros.reubicar(); }, 0);
    }
  }

  // La fila de la barra/columna se corre con la deriva anti-quemado; con el menú abierto, la barra se
  // reduce a la zona libre (vista previa) y la columna izquierda se corre a la derecha del menú (CSS).
  var ultimaBarra = '';
  function moverBarraClima(rz, menu, modo) {
    var fila = $('barra-fila'), t = '';
    if (rz.arriba || rz.abajo) t = 'translate(' + deriva.x + 'px,0)' + (menu ? ' scale(.7)' : '');
    else if (rz.izq || rz.der) t = 'translate(0,' + deriva.y + 'px)';
    if (t === ultimaBarra) return;
    ultimaBarra = t;
    fila.style.transition = modo === 'ya' ? 'none' : modo === 'rapido' ? 'transform .35s ease' : 'transform 4s ease';
    fila.style.transform = t;
  }

  var idClima = 0, fallosClima = 0, reintentoClima = null;
  function actualizarClima() {
    clearTimeout(reintentoClima);
    var u = estado.ubicacion;
    if (!u || typeof u.lat !== 'number' || typeof u.lon !== 'number') return;
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + u.lat +
      '&longitude=' + u.lon + '&current=temperature_2m,weather_code,is_day' +
      '&hourly=temperature_2m,weather_code,is_day' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset' +
      '&forecast_days=6&timezone=auto';
    var pet = ++idClima; // si se eligen dos ciudades seguidas, solo cuenta la última respuesta
    var fallo = function () {
      if (pet !== idClima) return;
      // Sin red o servicio caído: se mantiene el último dato y se reintenta en 2, 4… hasta 10 min.
      fallosClima++;
      reintentoClima = setTimeout(actualizarClima, Math.min(10, 2 * fallosClima) * 60000);
    };
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url);
    xhr.timeout = 15000;
    xhr.onload = function () {
      if (pet !== idClima) return;
      var datos = null;
      try { datos = JSON.parse(xhr.responseText); } catch (e) { /* respuesta inválida */ }
      if (xhr.status !== 200 || !datos || !datos.current) { fallo(); return; }
      fallosClima = 0;
      ultimoClima = datos.current;
      pronostico = leerPronostico(datos.hourly, datos.utc_offset_seconds);
      diario = leerDiario(datos.daily);
      guardar('climaCache', { t: Date.now(), lat: u.lat, lon: u.lon, actual: ultimoClima, diario: diario });
      pintarClima();
      actualizarReloj();
    };
    xhr.onerror = xhr.ontimeout = fallo;
    xhr.send();
  }

  // ---------- Fondo aurora (canvas a baja resolución, escalado suave) ----------
  var canvas = $('fondo');
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var PALETAS = [
    [[34, 90, 160], [120, 60, 170], [20, 150, 140], [200, 90, 120]],
    [[200, 110, 60], [150, 50, 90], [60, 40, 120], [230, 170, 90]],
    [[30, 120, 90], [20, 80, 140], [110, 170, 120], [40, 60, 110]]
  ];
  var manchas = [];
  for (var i = 0; i < 5; i++) {
    manchas.push({
      fx: 0.00007 + Math.random() * 0.00008,
      fy: 0.00006 + Math.random() * 0.00008,
      px: Math.random() * 6.28,
      py: Math.random() * 6.28,
      r: 55 + Math.random() * 45,
      c: i % 4
    });
  }

  function mezclar(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  function colorActual(indice, t) {
    var ciclo = (t / 600000) % PALETAS.length;
    var p = Math.floor(ciclo);
    var f = ciclo - p;
    f = f * f * (3 - 2 * f);
    return mezclar(PALETAS[p][indice], PALETAS[(p + 1) % PALETAS.length][indice], f);
  }

  var ultimoCuadro = 0;
  function dibujar(t) {
    requestAnimationFrame(dibujar);
    if (escenaActiva.tipo !== 'aurora' || t - ultimoCuadro < 50) return; // ~20 fps
    ultimoCuadro = t;

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    for (var i = 0; i < manchas.length; i++) {
      var m = manchas[i];
      var x = W / 2 + Math.sin(t * m.fx + m.px) * W * 0.45;
      var y = H / 2 + Math.cos(t * m.fy + m.py) * H * 0.45;
      var c = colorActual(m.c, t);
      var g = ctx.createRadialGradient(x, y, 0, x, y, m.r);
      var rgb = Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]);
      g.addColorStop(0, 'rgba(' + rgb + ',0.55)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ---------- Fotos ----------
  var fotoIdx = -1, capaActiva = 'fotoA', temporizadorFotos = null, intentosFallidos = 0, cargaFoto = 0;
  var temporizadorCredito = null;

  // Crédito de la obra (galerías): título y fecha; autor y origen.
  // ms: si se indica, el crédito se oculta después de ese tiempo (videos); en galerías queda fijo.
  function mostrarCredito(item, ms) {
    var el = $('credito');
    el.classList.remove('visible');
    clearTimeout(temporizadorCredito);
    if (!item || typeof item === 'string' || !item.titulo) return;
    if (item.museo) item = creditoDe(item); // lo descargado con museo: «Artista · Museo · vía Procedencia»
    temporizadorCredito = setTimeout(function () {
      $('credito-titulo').textContent = item.titulo + (item.fecha ? ', ' + item.fecha : '');
      $('credito-autor').textContent = [item.autor, item.fuente].filter(Boolean).join(' · ');
      el.classList.add('visible');
      if (ms) temporizadorCredito = setTimeout(function () { el.classList.remove('visible'); }, ms);
    }, 1200);
  }

  // El crédito de la obra para la capa del modo Cuadro: título (con fecha) y las líneas de autor y origen.
  function creditoObra(p) {
    if (!p || !p.titulo) return null;
    var c = p.museo || p.fuente === undefined ? creditoDe(p) : p;
    return { titulo: c.titulo + (p.fecha ? ', ' + p.fecha : ''), autor: c.autor || '', fuente: c.fuente || '' };
  }

  // Fondo difuminado de las galerías: la obra se dibuja en un canvas de 32×18 que el CSS estira a
  // pantalla completa; el estirado suaviza la imagen como un desenfoque, sin filtros (que son muy
  // costosos en las TV más lentas). Una imagen de otro dominio puede dibujarse y mostrarse aunque
  // no se pueda leer el canvas.
  function dibujarFondoDifuminado(capa, img) {
    var c = capa.querySelector('canvas');
    if (!c) return;
    var ctx = c.getContext('2d');
    var w = img.naturalWidth, h = img.naturalHeight;
    var escala = Math.max(c.width / w, c.height / h); // recorte tipo "cover"
    var sw = c.width / escala, sh = c.height / escala;
    try {
      ctx.drawImage(img, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    } catch (e) { ctx.clearRect(0, 0, c.width, c.height); }
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.fillRect(0, 0, c.width, c.height);
  }

  // Cada elemento es una URL (fotos de settings), { src, tipo } (ambientes propios: foto o video)
  // o { src, titulo, autor, fecha, fuente } (galerías). Cada foto dura segFoto; un video, lo que dure.
  var segFoto = 60;

  // Copia de la lista en orden aleatorio (Fisher-Yates). `evitar`: la obra que se vio al final de la
  // vuelta anterior; no debe repetirse justo al empezar la siguiente.
  function barajar(lista, evitar) {
    var r = lista.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), x = r[i];
      r[i] = r[j];
      r[j] = x;
    }
    if (r.length > 1 && evitar !== undefined && r[0] === evitar) {
      var k = 1 + Math.floor(Math.random() * (r.length - 1));
      r[0] = r[k];
      r[k] = evitar;
    }
    return r;
  }

  function programarSiguiente(ms) {
    clearTimeout(temporizadorFotos);
    temporizadorFotos = setTimeout(siguienteFoto, ms);
  }

  function siguienteFoto() {
    var escena = escenaActiva;
    var lista = escena.fotos || [];
    if (!lista.length) return;
    fotoIdx = (fotoIdx + 1) % lista.length;
    // Orden aleatorio: se baraja al empezar y cada vez que se completa una vuelta.
    if (fotoIdx === 0 && escena.aleatorio && lista.length > 1) {
      lista = escena.fotos = barajar(lista, escena.ultimaFoto);
    }
    var item = lista[fotoIdx];
    escena.ultimaFoto = item;
    var src = typeof item === 'string' ? item : item.src;
    programarSiguiente(segFoto * 1000); // también avanza si la foto no llega a cargar
    if (item.tipo === 'video') {
      cargaFoto++; // una foto anterior que aún esté cargando ya no debe tapar el video
      mostrarVideoEnPresentacion(src, escena, lista);
      escena.visible = item;
      obraCambio();
      return;
    }
    // Solo cuenta la última carga pedida: si una foto pesada tarda y entretanto se pidió otra (o
    // se cambió de ambiente), la vieja se descarta en vez de pisar la capa visible y dejar negro.
    var n = ++cargaFoto;
    var img = new Image();
    img.onload = function () {
      if (n !== cargaFoto || escena !== escenaActiva) return;
      intentosFallidos = 0;
      mostrarCredito(item);
      escena.visible = item;
      obraCambio();
      terminarVideoEnPresentacion();
      var anterior = $(capaActiva);
      capaActiva = capaActiva === 'fotoA' ? 'fotoB' : 'fotoA';
      var capa = $(capaActiva);
      capa.style.backgroundImage = 'url("' + src.replace(/"/g, '%22') + '")';
      if (escena.galeria) dibujarFondoDifuminado(capa, img);
      // Reinicia el zoom lento para cada foto.
      capa.classList.remove('visible');
      capa.classList.remove('saliendo');
      void capa.offsetWidth;
      capa.classList.add('visible');
      // La que sale conserva su zoom mientras se desvanece (si no, salta de tamaño).
      anterior.classList.add('saliendo');
      anterior.classList.remove('visible');
    };
    img.onerror = function () {
      // Foto ilegible (o USB retirado): salta a la siguiente sin quedar en bucle infinito.
      if (n !== cargaFoto || escena !== escenaActiva) return;
      if (!escena.sinRegistro) obraFallida(src, item.dl || (escena.dl && escena.dl.id));
      if (++intentosFallidos < lista.length) siguienteFoto();
      else if (escena.alFallar) escena.alFallar(); // todo el álbum falló (p. ej. era del USB y no está puesto)
    };
    img.src = src;
  }

  // ---------- Animaciones Lottie (solo render canvas) ----------
  // La biblioteca (lib/lottie_light_canvas.min.js, 200 KB sin comprimir, MIT) se carga la primera vez que
  // hace falta. En la TV de 2020 midió 59 fps con 0 cuadros lentos; el render SVG daba 4 fps y no se usa.
  var lottieAnim = null, lottieCarga = 0;
  function detenerLottie() {
    lottieCarga++;
    if (lottieAnim) { try { lottieAnim.destroy(); } catch (e) { /* ya liberada */ } lottieAnim = null; }
    $('lottie-fondo').innerHTML = '';
  }
  function cargarLibLottie(listo) {
    if (window.lottie) { listo(true); return; }
    var sc = document.createElement('script');
    sc.onload = function () { listo(!!window.lottie); };
    sc.onerror = function () { listo(false); };
    sc.src = 'lib/lottie_light_canvas.min.js';
    document.head.appendChild(sc);
  }
  function iniciarLottie(escena) {
    detenerLottie();
    var n = lottieCarga;
    var fallo = function (invalida) {
      if (n !== lottieCarga || escena !== escenaActiva) return;
      anotarFallo({ que: 'animación', uri: escena.dl.uri, motivo: invalida ? 'el archivo falta o está dañado' : 'no se pudo reproducir' });
      if (invalida && window.Descargas) window.Descargas.invalidar(escena.dl.id);
      if (idPrevia) { idPrevia = null; aplicarEscena(); return; }
      aviso(T().errorAnimacion, 5000, true);
      estado.escena = 'aurora'; // sin guardarla: al reabrir se vuelve a intentar
      aplicarEscena();
    };
    window.Descargas.leerTexto(escena.dl, function (err, texto) {
      if (n !== lottieCarga || escena !== escenaActiva) return;
      var datos = null;
      if (!err) { try { datos = JSON.parse(texto); } catch (e) { /* archivo dañado */ } }
      if (!datos) { fallo(true); return; }
      cargarLibLottie(function (ok) {
        if (n !== lottieCarga || escena !== escenaActiva) return;
        if (!ok) { fallo(false); return; }
        try {
          lottieAnim = window.lottie.loadAnimation({ container: $('lottie-fondo'), renderer: 'canvas', loop: true, autoplay: true,
            animationData: datos, rendererSettings: { preserveAspectRatio: 'xMidYMid slice', clearCanvas: true, dpr: 1 } });
        } catch (e) { fallo(false); return; }
        mostrarCredito(creditoEscena(escena), 15000);
      });
    });
  }

  // ---------- Videos ----------
  // Qué archivo reproduce un ambiente de video: el descargado por la persona o el del catálogo.
  function fuenteVideo(escena) { return escena.src || window.Videos.fuente(escena.id); }
  var video = $('video');
  function reproducirVideo(src, enBucle) {
    video.classList.remove('listo');
    video.loop = enBucle !== false;
    if (video.getAttribute('src') !== src) video.setAttribute('src', src);
    else video.currentTime = 0;
    var p = video.play();
    if (p && p.catch) p.catch(function () { /* reintenta cuando el video esté listo */ });
  }

  // Un video dentro de una presentación propia: se ve a pantalla completa una vez y sigue la
  // próxima foto o video. Usa el mismo <video> que los ambientes de video (uno solo a la vez:
  // las TV más lentas decodifican bien un único video).
  var videoEnPresentacion = false, soltarTrasFundido = null;
  function mostrarVideoEnPresentacion(src, escena, lista) {
    clearTimeout(soltarTrasFundido);
    videoEnPresentacion = true;
    document.body.classList.add('presentacion-video');
    mostrarCredito(null);
    reproducirVideo(src, lista.length === 1); // si es el único, en bucle
    // Por si el video no termina nunca (archivo dañado): como mucho 10 minutos.
    programarSiguiente(lista.length === 1 ? 864e5 : 600000);
  }
  function terminarVideoEnPresentacion() {
    if (!videoEnPresentacion) return;
    videoEnPresentacion = false;
    document.body.classList.remove('presentacion-video');
    // La foto nueva tapa el video mientras aparece; después se libera el decodificador.
    clearTimeout(soltarTrasFundido);
    soltarTrasFundido = setTimeout(function () { if (!videoEnPresentacion && escenaActiva.tipo !== 'video') soltarVideo(); }, 3200);
  }
  video.addEventListener('playing', function () {
    if (!videoEnPresentacion) return;
    // Con el video ya en marcha se desvanece la foto anterior.
    $('fotoA').classList.remove('visible');
    $('fotoB').classList.remove('visible');
  });
  video.addEventListener('ended', function () {
    if (videoEnPresentacion && escenaActiva.tipo === 'fotos') siguienteFoto();
  });
  video.addEventListener('playing', function () { video.classList.add('listo'); });
  // Video que falta o no se puede leer (p. ej. no se descargaron los videos): en vez de pantalla
  // negra, avisa y muestra la aurora (sin guardarla: al reabrir se vuelve a intentar).
  video.addEventListener('error', function () {
    if (!video.getAttribute('src')) return;
    anotarFallo({ que: 'video', uri: video.getAttribute('src'), motivo: 'no se pudo leer' + (video.error ? ' (código ' + video.error.code + ')' : '') }, true);
    if (videoEnPresentacion && escenaActiva.tipo === 'fotos') {
      // Video ilegible (formato no soportado o USB retirado): pasa al siguiente.
      if (++intentosFallidos < (escenaActiva.fotos || []).length) siguienteFoto();
      return;
    }
    if (escenaActiva.tipo !== 'video') return;
    // El archivo descargado (o el de la PC) no se pudo leer: se intenta en línea antes de rendirse.
    if (escenaActiva.descargado) {
      // Video descargado que no se pudo leer (borrado o dañado): se olvida y se avisa.
      if (window.Descargas) window.Descargas.invalidar(escenaActiva.dl.id);
      if (idPrevia) { idPrevia = null; aplicarEscena(); return; }
      aviso(T().sinVideo, 5000, true);
      estado.escena = 'aurora';
      aplicarEscena();
      return;
    }
    var enLinea = window.Videos.invalidar(escenaActiva.id);
    if (enLinea && video.getAttribute('src') !== enLinea) { reproducirVideo(enLinea); return; }
    if (idPrevia) { idPrevia = null; aplicarEscena(); return; } // vista previa fallida: vuelve al ambiente de siempre
    aviso(T().sinVideo, 5000, true);
    estado.escena = 'aurora';
    aplicarEscena();
  });
  function soltarVideo() {
    // Pausar no basta: libera el decodificador para que no compita con las fotos en TV lentas.
    if (!video.getAttribute('src')) return;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.classList.remove('listo');
  }
  video.addEventListener('canplay', function () {
    if (escenaActiva.tipo === 'video' && video.paused) reproducir(video);
  });
  function reproducir(medio) {
    var p = medio.play();
    if (p && p.catch) p.catch(function () { /* se reintenta en 'canplay' */ });
  }

  // Con la música por el <audio> normal, algunas TV congelan el video: fondo-quieto.js lo cambia por un
  // fotograma fijo mientras suene. Estos ganchos le devuelven el video, o le dan la aurora si no hubo fotograma.
  var cedido = null; // video que se cambió por la aurora (sin guardarla)
  var ganchosFondo = {
    reanudar: function () {
      if (cedido && estado.escena === 'aurora') { var id = cedido; cedido = null; estado.escena = id; aplicarEscena(); }
      else if (escenaActiva.tipo === 'video') reproducirVideo(fuenteVideo(escenaActiva));
    },
    aurora: function () {
      cedido = escenaActiva.id;
      aviso(T().sinDecodificador, 7000, true);
      estado.escena = 'aurora'; // sin guardar: al reabrir se vuelve a intentar con el video elegido
      aplicarEscena();
    }
  };

  // ---------- Aplicar ambiente ----------
  var escenaActiva = { tipo: 'aurora' };
  // Ambiente que se ve de vista previa mientras se recorre la lista del menú (sin guardarlo).
  var idPrevia = null;

  var avisoCarga = null, reintentoGaleria = null;

  // Pide la lista de obras; sin conexión (p. ej. la TV encendió antes que el Wi-Fi) reintenta en
  // 30 s, 1 min, 2 min… hasta 10 min, mientras siga elegida esa galería.
  function cargarGaleria(escena, empezar, intento) {
    intento = intento || 0;
    clearTimeout(avisoCarga);
    if (!intento) avisoCarga = setTimeout(function () { aviso(T().cargandoGaleria, 4000); }, 600);
    window.Galerias.cargar(escena.galeria, function (obras) {
      clearTimeout(avisoCarga);
      if (escena !== escenaActiva) return;
      if (!obras || !obras.length) {
        anotarFallo({ que: 'galería', uri: escena.id, motivo: 'sin la lista de obras (sin conexión)' }, true);
        if (!intento) aviso(T().sinGaleria, 5000, true);
        reintentoGaleria = setTimeout(function () {
          if (escena === escenaActiva) cargarGaleria(escena, empezar, intento + 1);
        }, Math.min(600000, 30000 * Math.pow(2, intento)));
        return;
      }
      escena.fotos = obras;
      empezar();
    });
  }
  window.addEventListener('online', function () {
    if (escenaActiva.galeria && !escenaActiva.fotos) aplicarEscena();
  });

  // Vista previa de una sola foto (al recorrer las de un álbum) y por dónde iba la presentación antes de ella.
  var fotoPrevia = null, reanudar = null;
  function escenaDeFoto(f) {
    return { id: '__foto', tipo: 'fotos', nombre: '', cadaSeg: 86400, sinRegistro: true, fotos: [{ src: f.uri, tipo: f.tipo === 'video' ? 'video' : 'imagen' }] };
  }
  // Al volver de la vista previa la presentación sigue en la obra que se veía (o en la siguiente que quede).
  function retomar() {
    var e = escenaActiva, r = reanudar;
    if (!r || idPrevia || e.id !== r.id) return;
    reanudar = null;
    var lista = e.tipo === 'cuadros' ? e.piezas : e.fotos;
    if (!lista) return;
    for (var i = 0; i < r.cola.length; i++) {
      for (var j = 0; j < lista.length; j++) {
        if ((lista[j].src || lista[j].uri) === r.cola[i]) { e.desde = r.cola[i]; return; }
      }
    }
  }

  // En los cuadros, el video, el fotograma, las fotos y la sombra quedan tapados, pero siguen ocupando capas en la TV
  // (73 MB → 34 MB sin ellas). Se quitan cuando el cuadro terminó de aparecer (con un tope, por si no hay fundido) y
  // vuelven antes de cambiar de modo.
  var TOPE_FONDOS_MS = 5000;
  var temporizadorFondos = null, porTaparFondos = false;
  function quitarFondos() {
    if (!porTaparFondos) return;
    porTaparFondos = false;
    clearTimeout(temporizadorFondos);
    document.body.classList.add('sin-fondos');
  }
  $('cuadros').addEventListener('transitionend', function (ev) {
    if (ev.target === this && ev.propertyName === 'opacity') quitarFondos();
  });
  function fondosTapados(tipo) {
    clearTimeout(temporizadorFondos);
    porTaparFondos = tipo === 'cuadros' && !document.body.classList.contains('sin-fondos');
    if (porTaparFondos) temporizadorFondos = setTimeout(quitarFondos, TOPE_FONDOS_MS);
    else if (tipo !== 'cuadros' && document.body.classList.contains('sin-fondos')) {
      document.body.classList.remove('sin-fondos');
      void document.body.offsetWidth;   // vuelven antes de cambiar la clase del modo: así sus fundidos se siguen viendo
    }
  }

  function aplicarEscena() {
    escenaActiva = idPrevia === '__foto' ? escenaDeFoto(fotoPrevia) : buscarEscena(idPrevia || estado.escena);
    retomar();
    if (!idPrevia) estado.escena = escenaActiva.id;
    fondosTapados(escenaActiva.tipo);
    cambiarClase('tipo-', escenaActiva.tipo);
    // Sobre fotos, video y animación los widgets llevan fondo translúcido (en los cuadros lo decide cuadros.js).
    document.body.classList.toggle('con-fondo', ['fotos', 'video', 'lottie', 'aurora'].indexOf(escenaActiva.tipo) >= 0);

    clearTimeout(temporizadorFotos);
    clearTimeout(avisoCarga);
    if (videoEnPresentacion) { videoEnPresentacion = false; document.body.classList.remove('presentacion-video'); }
    if (window.Cuadros) {
      // (una galería enmarcada empieza sin obras: se ve ya el paspartú o la pared, y las obras llegan más abajo)
      if (escenaActiva.tipo === 'cuadros') {
        if (escenaActiva.galeria) escenaActiva.piezas = [];
        window.Cuadros.iniciar(escenaActiva, escenaActiva.cadaSeg || S.segundosPorFoto || 60);
      } else window.Cuadros.detener();
    }
    clearTimeout(reintentoGaleria);
    cargaFoto++; // descarta fotos que aún estén cargando del ambiente anterior
    mostrarCredito(null);
    document.body.classList.toggle('modo-arte', !!escenaActiva.galeria && escenaActiva.tipo === 'fotos');
    // El video del ambiente anterior se suelta antes de empezar el nuevo. Soltado después, se llevaba
    // también el primer video de una presentación propia, y no se veía nada nuevo durante 10 minutos.
    if (escenaActiva.tipo !== 'video') soltarVideo();
    if (escenaActiva.tipo !== 'lottie') detenerLottie();
    if (escenaActiva.tipo === 'lottie') iniciarLottie(escenaActiva);
    if (escenaActiva.tipo === 'cuadros' && escenaActiva.galeria && window.Cuadros) {
      // Galería enmarcada: las obras de la galería, una a la vez con paspartú; el crédito se muestra aparte.
      cargarGaleria(escenaActiva, function () {
        var e = escenaActiva;
        e.piezas = e.fotos.map(function (o) { return { uri: o.src, tipo: 'imagen', titulo: o.titulo, autor: o.autor, fecha: o.fecha, fuente: o.fuente }; });
        e.alMostrar = function (p) { mostrarCredito(p); };
        window.Cuadros.iniciar(e, e.cadaSeg);
      });
    }
    if (escenaActiva.tipo === 'fotos') {
      var seg = escenaActiva.galeria ? (escenaActiva.cadaSeg || S.segundosPorObra || 90) : (escenaActiva.cadaSeg || S.segundosPorFoto || 60);
      var empezar = function () {
        fotoIdx = -1;
        intentosFallidos = 0;
        segFoto = seg;
        document.documentElement.style.setProperty('--seg-foto', seg + 's');
        var e = escenaActiva;
        if (e.desde) {
          // Se empieza por esa obra (en orden aleatorio va segunda: al llegar a la primera se volvería a barajar)
          var pos = e.fotos.map(function (f) { return f.src; }).indexOf(e.desde);
          if (pos >= 0 && e.aleatorio && e.fotos.length > 1) {
            e.fotos = barajar(e.fotos.slice());
            pos = e.fotos.map(function (f) { return f.src; }).indexOf(e.desde);
            e.fotos.splice(1, 0, e.fotos.splice(pos, 1)[0]);
            fotoIdx = 0;
          } else if (pos >= 0) fotoIdx = pos - 1;
        }
        siguienteFoto();
      };
      if (escenaActiva.galeria) {
        // Mientras llega la lista, quita la obra del ambiente anterior.
        $('fotoA').classList.remove('visible');
        $('fotoB').classList.remove('visible');
        cargarGaleria(escenaActiva, empezar);
      } else {
        empezar();
      }
    }
    if (escenaActiva.tipo === 'video') {
      reproducirVideo(fuenteVideo(escenaActiva));
      if (!idPrevia && !escenaActiva.descargado) window.Videos.descargarTodo(escenaActiva.id); // el que se ve, primero (una vista previa no descarga)
      if (escenaActiva.descargado) mostrarCredito(creditoEscena(escenaActiva), 15000);
      else if (escenaActiva.autor) mostrarCredito({ titulo: escenaActiva.nombre, autor: escenaActiva.autor, fuente: 'Pixabay' }, 15000);
    }
    if (window.FondoQuieto) window.FondoQuieto.escena(escenaActiva.tipo === 'video', ganchosFondo);
  }

  // ---------- Brillo, noche e inactividad ----------
  function esNoche() {
    var a = estado.atenuacion;
    if (!a.noche) return false;
    var d = new Date(), h = d.getHours() + d.getMinutes() / 60;
    return a.desde > a.hasta ? (h >= a.desde || h < a.hasta) : (h >= a.desde && h < a.hasta);
  }

  // Con ▲ en 100 % durante la noche, una segunda ▲ quita la atenuación nocturna hasta que termine
  // la noche (no cambia lo guardado). Se limpia sola al llegar el día o al tocar la atenuación en el menú.
  var nocheQuitada = false;
  function nocheAtenuando() {
    if (!esNoche()) { nocheQuitada = false; return false; }
    return !nocheQuitada;
  }

  // yaPasaron: minutos sin tocar el control que se dan por transcurridos (solo lo usa la autoprueba).
  var inactivo = false, temporizadorInactividad = null;
  function reiniciarInactividad(yaPasaron) {
    clearTimeout(temporizadorInactividad);
    var min = estado.atenuacion.minutos;
    if (!min) { inactivo = false; return; }
    temporizadorInactividad = setTimeout(function () {
      inactivo = true;
      if (window.Menu) window.Menu.cerrar();
      aplicarBrillo();
    }, Math.max(0, min - (yaPasaron || 0)) * 60 * 1000);
  }

  // Widgets y crédito ocultos (body.oculto): con OK, o solos tras un rato sin tocar el control.
  var reposo = false, temporizadorOcultar = null;
  function pintarOculto() { document.body.classList.toggle('oculto', !estado.panelVisible || reposo); }
  function reiniciarOcultar(yaPasaron) {
    clearTimeout(temporizadorOcultar);
    var min = estado.ocultarInactivo;
    if (!min) return;
    temporizadorOcultar = setTimeout(function () {
      if (window.Menu) window.Menu.cerrar();
      reposo = true;
      pintarOculto();
    }, Math.max(0, min - (yaPasaron || 0)) * 60 * 1000);
  }
  // Sale del reposo. Devuelve true si con eso vuelve a verse algo (lo ocultado con OK sigue oculto).
  function despertar() {
    var volvio = reposo && estado.panelVisible;
    reposo = false;
    pintarOculto();
    return volvio;
  }

  // previaBrillo: { nivelNoche } o { nivelInactivo } en %, un nivel que se ve sin guardarlo
  // mientras se recorren las opciones del menú.
  var previaBrillo = null;
  function aplicarBrillo() {
    var a = estado.atenuacion, p = previaBrillo || {};
    var b = estado.brillo;
    if (p.nivelNoche !== undefined) b *= p.nivelNoche / 100;
    else if (nocheAtenuando()) b *= a.nivelNoche / 100;
    if (p.nivelInactivo !== undefined) b = Math.min(b, p.nivelInactivo / 100);
    else if (inactivo) b = Math.min(b, a.nivelInactivo / 100);
    var op = (1 - b).toFixed(2);
    if ($('atenuador').style.opacity !== op) $('atenuador').style.opacity = op;
  }

  // "Brillo 100 % · noche 35 %": con la atenuación nocturna puesta, el ajuste y lo que se ve difieren.
  // (La de inactividad no entra aquí: la primera tecla solo despierta la pantalla.)
  function textoBrillo() {
    var t = T(), texto = t.brillo + ' ' + t.porcentaje(Math.round(estado.brillo * 100));
    if (nocheAtenuando()) texto += ' · ' + t.brilloNoche + ' ' + t.porcentaje(estado.atenuacion.nivelNoche);
    return texto;
  }

  var quitarNochePendiente = false, temporizadorQuitarNoche = null;
  function cambiarBrillo(paso) {
    clearTimeout(temporizadorQuitarNoche);
    var pendiente = quitarNochePendiente;
    quitarNochePendiente = false;
    // Ya en 100 % de noche, ▲ no cambia nada y la pantalla sigue oscura: la primera avisa por qué y la
    // segunda (dentro de 5 s) quita la atenuación de esta noche.
    if (paso > 0 && estado.brillo >= 1 && nocheAtenuando()) {
      if (pendiente) {
        nocheQuitada = true;
        aplicarBrillo();
        aviso(textoBrillo());
      } else {
        quitarNochePendiente = true;
        temporizadorQuitarNoche = setTimeout(function () { quitarNochePendiente = false; }, 5000);
        aviso(T().quitarAtenuacionNoche, 5000);
      }
      return;
    }
    estado.brillo = Math.round(Math.max(0.2, Math.min(1, estado.brillo + paso)) * 10) / 10;
    guardar('brillo', estado.brillo);
    aplicarBrillo();
    aviso(textoBrillo());
  }

  var temporizadorAviso = null;
  // problema: algo no se pudo mostrar o guardar; esos, y solo esos, se envían al diagnóstico (los del menú, el brillo o
  // la música no).
  function aviso(texto, ms, problema) {
    if (problema) informar({ tipo: 'aviso', version: VERSION, texto: texto, t: new Date().toISOString() }); // para saber después qué se leyó
    var el = $('aviso');
    el.textContent = texto;
    el.classList.add('visible');
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () { el.classList.remove('visible'); }, ms || 1800);
  }

  function salir() {
    try { tizen.application.getCurrentApplication().exit(); } catch (e) { /* fuera de la TV */ }
  }

  // ---------- API para el menú ----------
  window.App = {
    VERSION: VERSION,
    CREADOR: 'ECEDO 2026',
    t: T,
    escenas: escenas,
    escena: function () { return estado.escena; },
    setEscena: function (id) {
      var yaSeVe = idPrevia === id; // se eligió el ambiente que ya estaba de vista previa: no se reinicia
      idPrevia = null;
      estado.escena = id;
      guardar('escena', id);
      if (!yaSeVe) aplicarEscena();
    },
    // Vista previa: muestra un ambiente sin guardarlo; restaurarEscena() vuelve al elegido.
    previewEscena: function (id) {
      if (id === estado.escena) { window.App.restaurarEscena(); return; }
      if (id === idPrevia) return;
      idPrevia = id;
      aplicarEscena();
    },
    // Muestra en grande una foto (de un álbum que se está editando); restaurarEscena() vuelve.
    previewFoto: function (f) {
      if (idPrevia === '__foto' && fotoPrevia.uri === f.uri) return;
      if (idPrevia !== '__foto') {
        var e = escenaActiva, v = e.tipo === 'cuadros' ? (window.Cuadros && window.Cuadros.actual()) : e.visible;
        reanudar = null;
        if (!idPrevia && e.propio && v) {
          var lista = (e.tipo === 'cuadros' ? e.piezas : e.fotos).map(function (x) { return x.src || x.uri; });
          var pos = lista.indexOf(v.src || v.uri);
          if (pos >= 0) reanudar = { id: e.id, cola: lista.slice(pos).concat(lista.slice(0, pos)) };
        }
      }
      fotoPrevia = f;
      idPrevia = '__foto';
      aplicarEscena();
    },
    // La foto que se ve del álbum o ambiente propio: { uri, titulo } (null en Galería: hay varias).
    fotoVisible: function () {
      var e = escenaActiva, a = e.propio ? ambientePropio(e.id) : null;
      if (idPrevia || !a || a.auto || a.modo === 'galeria') return null;
      var it = e.tipo === 'cuadros' ? (window.Cuadros && window.Cuadros.actual()) : e.visible;
      var uri = it && (it.uri || it.src);
      // (recién quitada, mientras carga la siguiente, ya no cuenta)
      if (!a.items.some(function (i) { return i.uri === uri; })) return null;
      return { uri: uri, titulo: it.titulo || '' };
    },
    restaurarEscena: function () {
      if (!idPrevia) return;
      idPrevia = null;
      aplicarEscena();
    },
    IDIOMAS: IDIOMAS,
    cjkDisponible: cjkDisponible,
    informar: informar,                          // para la autoprueba (js/autoprueba.js)
    errores: function () { return erroresJs; },
    fallos: function () { return fallos; },
    obraFallida: obraFallida,
    idioma: function () { return estado.idioma; },
    setIdioma: function (l) {
      estado.idioma = l;
      guardar('idioma', l);
      document.documentElement.lang = codigoLang(l);
      ubicarAmpm();
      actualizarReloj();
      pintarClima();
      if (window.Musica) window.Musica.pintar();
      if (window.Equipos) window.Equipos.pintar();
    },
    OPCIONES_RELOJ: OPCIONES_RELOJ,
    reloj: function () { return estado.reloj; },
    setReloj: function (clave, valor) {
      estado.reloj[clave] = valor;
      guardar('reloj', estado.reloj);
      aplicarReloj();
    },
    // Muestra un ajuste sin guardarlo (al recorrer opciones en el menú).
    previewReloj: function (clave, valor) {
      var copia = {};
      for (var k in estado.reloj) copia[k] = estado.reloj[k];
      copia[clave] = valor;
      aplicarReloj(copia);
    },
    encuadrar: encuadrar,
    barajar: barajar,
    restaurarReloj: function () {
      if (relojVisible !== estado.reloj) aplicarReloj();
    },
    OPCIONES_OCULTAR: OPCIONES_OCULTAR,
    ocultarInactivo: function () { return estado.ocultarInactivo; },
    setOcultarInactivo: function (min) {
      if (OPCIONES_OCULTAR.indexOf(min) < 0) return;
      estado.ocultarInactivo = min;
      guardar('ocultarInactivo', min);
      reiniciarOcultar();
    },
    // Autoprueba: como si la última tecla hubiera sido hace esos minutos.
    // (quita antes la atenuación por inactividad: si no, con sinUsar(0) la pantalla seguiría atenuada y la
    // tecla siguiente solo la despertaría)
    sinUsar: function (min) { inactivo = false; aplicarBrillo(); reiniciarInactividad(min); reiniciarOcultar(min); },
    // Autoprueba: como recién arrancada en un Cuadro, donde el bloque del reloj nunca se ha medido.
    olvidarCajaReloj: function () { cajaReloj = null; },
    OPCIONES_ATENUACION: OPCIONES_ATENUACION,
    atenuacion: function () { return estado.atenuacion; },
    setAtenuacion: function (clave, valor) {
      estado.atenuacion[clave] = valor;
      guardar('atenuacion', estado.atenuacion);
      previaBrillo = null;
      nocheQuitada = false;
      if (clave === 'minutos') reiniciarInactividad();
      aplicarBrillo();
    },
    // Menú: Ambientes → Guardar videos en la TV (js/videos.js).
    guardarVideos: function () { return window.Videos ? window.Videos.guardarCopias() : true; },
    setGuardarVideos: function (si) {
      if (window.Videos) window.Videos.setGuardarCopias(si, escenaActiva && escenaActiva.id);
    },
    // Muestra un nivel sin guardarlo (al recorrer opciones en el menú): clave 'nivelNoche' o 'nivelInactivo'.
    previewAtenuacion: function (clave, valor) {
      previaBrillo = {};
      previaBrillo[clave] = valor;
      aplicarBrillo();
    },
    restaurarAtenuacion: function () {
      if (!previaBrillo) return;
      previaBrillo = null;
      aplicarBrillo();
    },
    misAmbientes: function () { return estado.misAmbientes; },
    // ¿Se pudo guardar el último cambio de la persona? (si no, ya se avisó: no decir encima «creado» o «eliminado»)
    guardadoOk: function () { return ultimoGuardado; },
    MODOS: MODOS,
    PASPARTUS: PASPARTUS,
    ORDENES: ORDENES,
    INTERVALOS: INTERVALOS,
    GROSORES: GROSORES,
    MARCOS: MARCOS,
    PAREDES: PAREDES,
    datosCapa: datosCapa,
    creditoObra: creditoObra,
    PRESENTACIONES_ARTE: PRESENTACIONES_ARTE,
    // ---- Panel de la obra ----
    // Los ajustes guardados del ambiente que se ve: { clase: 'propio' | 'arte' | 'video' | 'otro', nombre, … }
    ajustesEscena: function () {
      var e = escenaActiva, base = { id: e.id, nombre: e.nombre };
      if (e.propio) {
        var a = null;
        estado.misAmbientes.forEach(function (x) { if (x.id === e.id) a = x; });
        var conInfo = !!a && a.items.some(function (i) { return i.titulo; });
        if (a) return fusionar(base, { clase: 'propio', conInfo: conInfo, auto: a.auto, modo: a.modo, paspartu: a.paspartu, grosor: a.grosor, marco: a.marco, pared: a.pared, orden: a.orden, cadaSeg: a.cadaSeg });
      }
      if (e.galeria) return fusionar(base, fusionar({ clase: 'arte' }, ajustesGaleria(e.id, true)));
      return fusionar(base, { clase: e.tipo === 'video' || e.descargado ? 'video' : 'otro' });
    },
    // Muestra un cambio sin guardarlo (al recorrer el panel); restaurarAjustes() lo deshace.
    previewAjustes: function (cambios) {
      var id = escenaActiva.id;
      previaAj = { id: id, cambios: fusionar(previaAj && previaAj.id === id ? previaAj.cambios : {}, cambios) };
      if (soloEstilo(cambios) && escenaActiva.tipo === 'cuadros' && window.Cuadros) {
        for (var k in cambios) escenaActiva[k] = cambios[k];
        window.Cuadros.estilo(escenaActiva); // sin recargar las obras
      } else {
        aplicarEscena();
      }
    },
    restaurarAjustes: function () {
      if (!previaAj) return;
      previaAj = null;
      aplicarEscena();
    },
    // Guarda un cambio (OK en el panel).
    setAjustes: function (cambios) {
      var id = escenaActiva.id, propio = false;
      previaAj = null;
      estado.misAmbientes.forEach(function (a, i) {
        if (a.id !== id) return;
        propio = true;
        estado.misAmbientes[i] = normalizarAmbiente(fusionar(a, cambios));
      });
      if (propio) {
        guardarYAvisar();
      } else if (escenaActiva.galeria) {
        estado.ajustesGaleria[id] = normalizarGaleria(fusionar(estado.ajustesGaleria[id], cambios));
        guardar('ajustesGaleria', estado.ajustesGaleria);
      } else {
        return;
      }
      if (soloEstilo(cambios) && escenaActiva.tipo === 'cuadros' && window.Cuadros) {
        for (var k in cambios) escenaActiva[k] = cambios[k];
        window.Cuadros.estilo(escenaActiva);
      } else {
        aplicarEscena();
      }
    },
    // Título, autor, fecha, procedencia y licencia de la obra que se ve (null si no hay datos).
    infoObra: function () {
      var t = T(), e = escenaActiva, it = null;
      if (e.descargado) {
        return { titulo: e.dl.titulo, autor: e.dl.autor, fecha: '', museo: e.dl.museo || '', procedencia: e.dl.procedencia, licencia: e.dl.licencia };
      }
      if (e.propio) {
        it = e.tipo === 'cuadros' ? (window.Cuadros && window.Cuadros.actual()) : (e.fotos || [])[fotoIdx];
        if (!it || !it.titulo) return null;
        var D = window.Descargas, d = it.dl && D ? D.buscar(it.dl) : null;
        return { titulo: it.titulo, autor: it.autor || '', fecha: '', museo: it.museo || '', procedencia: it.procedencia || '', licencia: it.licencia || '',
          uri: d ? d.uri : '', rotativa: !!(d && D.esRotativa(d)), favorita: !!(d && D.esFavorita(d.uri)) };
      }
      if (e.tipo === 'video') {
        return { titulo: e.nombre, autor: e.autor || '', fecha: '', procedencia: e.autor ? 'Pixabay' : '', licencia: e.autor ? t.licencias.pixabay : '' };
      }
      if (e.galeria) {
        it = e.tipo === 'cuadros' ? (window.Cuadros && window.Cuadros.actual()) : (e.fotos || [])[fotoIdx];
        if (!it || !it.titulo) return null;
        return { titulo: it.titulo, autor: it.autor || '', fecha: String(it.fecha || ''), procedencia: it.fuente || '',
          licencia: e.galeria.fuente === 'nasa' ? t.licencias.nasa : t.licencias.cc0 };
      }
      return null;
    },
    // ¿El ambiente que se ve muestra el crédito de la obra (galerías de arte y videos con autor)?
    tieneCredito: function () { return !!(escenaActiva.galeria || (escenaActiva.tipo === 'video' && escenaActiva.autor)); },
    resumenAmbiente: resumenAmbiente,
    // datos: { nombre, uri, items: [{ uri, tipo }], modo, paspartu } (orden y cadaSeg son opcionales)
    crearAmbiente: function (datos) {
      var id = 'mio-' + Date.now();
      datos.id = id;
      estado.misAmbientes.push(normalizarAmbiente(datos));
      guardarYAvisar();
      if (window.Miniaturas) window.Miniaturas.revisar(id);
      return id;
    },
    // Quitar o agregar fotos: se guarda al momento y, si es el que se ve, sigue sin reiniciar la presentación.
    // yaSigue: si la foto que se ve ya no está, pasar a la siguiente enseguida. false si la TV no pudo guardar.
    cambiarFotos: function (id, items) {
      var a = ambientePropio(id);
      if (!a || !items.length) return false;
      a.items = items.slice();
      var ok = guardarYAvisar();
      if (estado.escena === id && !idPrevia && !actualizarEnVivo(id, true)) aplicarEscena();
      if (window.Miniaturas) window.Miniaturas.revisar(id);
      return ok;
    },
    // Quita una obra descargada de los ambientes que la tienen (al eliminarla de la TV). Uno que solo la tenía a ella se
    // queda como está («Ya no está en la TV»): un ambiente no puede quedar vacío.
    quitarDeAmbientes: function (uri) {
      estado.misAmbientes.filter(function (a) { return !a.auto; }).forEach(function (a) {
        var resto = a.items.filter(function (i) { return i.uri !== uri; });
        if (resto.length && resto.length < a.items.length) this.cambiarFotos(a.id, resto);
      }, this);
    },
    renombrarAmbiente: function (id, nombre) {
      var a = ambientePropio(id);
      if (!a) return false;
      a.nombre = nombre;
      if (escenaActiva.id === id) escenaActiva.nombre = nombre;
      return guardarYAvisar();
    },
    // cambios: { modo }, { paspartu }, { orden } o { cadaSeg }. Si es el ambiente visible, se vuelve a aplicar.
    actualizarAmbiente: function (id, cambios) {
      estado.misAmbientes.forEach(function (a, i) {
        if (a.id !== id) return;
        for (var k in cambios) a[k] = cambios[k];
        estado.misAmbientes[i] = normalizarAmbiente(a);
      });
      guardarYAvisar();
      if (estado.escena === id) aplicarEscena();
      if (window.Miniaturas) window.Miniaturas.revisar(id);
    },
    // (OK solo oculta: los cuadros de la galería no se mueven)
    cajaReloj: function () { return cajaReloj; },
    reservaClima: reservaClima,
    borrarAmbiente: function (id) {
      idPrevia = null;
      if (id === 'mis-fotos') return; // se arma sola con las fotos descargadas
      estado.misAmbientes = estado.misAmbientes.filter(function (a) { return a.id !== id; });
      guardarYAvisar();
      if (window.Miniaturas) window.Miniaturas.revisar();
      if (estado.escena === id) { estado.escena = S.escenaInicial || 'aurora'; guardar('escena', estado.escena); }
      aplicarEscena();
    },
    ubicacion: function () { return estado.ubicacion; },
    setUbicacion: function (u) {
      estado.ubicacion = u;
      guardar('ubicacion', u);
      $('clima-desc').textContent = u.nombre;
      actualizarClima();
    },
    aviso: aviso
  };

  // ---------- Control remoto ----------
  var TECLA = { IZQ: 37, ARRIBA: 38, DER: 39, ABAJO: 40, OK: 13, RETURN: 10009, ESC: 27 };
  window.TECLA = TECLA;

  var devolviendo = false; // la tecla que devolvió los widgets sigue apretada
  document.addEventListener('keydown', function (ev) {
    var volvio = despertar(), dormida = inactivo;
    if (volvio) devolviendo = true; else if (!ev.repeat) devolviendo = false;
    reiniciarInactividad();
    reiniciarOcultar();
    if (inactivo) {
      inactivo = false;
      aplicarBrillo();
    }
    // La primera tecla tras la inactividad solo despierta la pantalla. Si devuelve lo que se había ocultado solo,
    // se consume cualquiera (Atrás no cierra la app); con la pantalla solo atenuada, Return sí sale.
    var atras = ev.keyCode === TECLA.RETURN || ev.keyCode === TECLA.ESC;
    if (volvio || (dormida && !atras)) { ev.preventDefault(); return; }
    // Atrás mantenido: sus repeticiones tampoco cierran la app.
    if (devolviendo && ev.repeat && atras) { ev.preventDefault(); return; }

    // Play/Pausa, CH+/CH- y demás teclas multimedia funcionan siempre, con o sin menú.
    if (window.Musica && window.Musica.tecla(ev.keyCode)) {
      ev.preventDefault();
      if (window.Menu && window.Menu.abierto()) window.Menu.refrescar();
      return;
    }

    if (window.Menu && window.Menu.abierto()) {
      window.Menu.tecla(ev);
      return;
    }

    switch (ev.keyCode) {
      case TECLA.DER: window.Menu.abrir(); break;
      case TECLA.IZQ: window.Menu.abrirPanel(); break;
      case TECLA.ARRIBA: cambiarBrillo(0.1); break;
      case TECLA.ABAJO: cambiarBrillo(-0.1); break;
      case TECLA.OK:
        estado.panelVisible = !estado.panelVisible;
        pintarOculto();
        break;
      case TECLA.RETURN: case TECLA.ESC: salir(); break;
      default: return;
    }
    ev.preventDefault();
  });

  // Vuelve a reproducir el video si la app regresa al primer plano.
  // Al volver de apagada o de otra app, todo vuelve a verse (lo ocultado con OK no se recuerda).
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    estado.panelVisible = true;
    despertar();
    inactivo = false;
    aplicarBrillo();
    reiniciarInactividad();
    reiniciarOcultar();
    if (escenaActiva.tipo === 'video') reproducir(video);
  });

  // ---------- Arranque ----------
  document.documentElement.lang = codigoLang(estado.idioma);
  ubicarAmpm();
  (function () {
    var c = leer('climaCache', null), u = estado.ubicacion;
    if (!c || !u || c.lat !== u.lat || c.lon !== u.lon || !(Date.now() - c.t < 24 * 3600000)) return;
    if (c.actual && Array.isArray(c.diario)) { ultimoClima = c.actual; diario = c.diario; }
  })();
  if (window.Descargas) {
    // La caché rotativa nunca borra las obras de un álbum ni la que se ve, y no renueva con un video o una animación sonando.
    window.Descargas.conectar({
      // Una obra se bajó de nuevo (su archivo se había perdido) con otra dirección de archivo: los álbumes que la tenían pasan a la nueva
      reemplazar: function (vieja, obra) {
        var cambio = false;
        estado.misAmbientes.forEach(function (a) {
          if (a.auto) return;
          a.items.forEach(function (i) {
            if (i.uri !== vieja) return;
            i.uri = obra.uri; i.dl = obra.id; i.url = obra.url;
            cambio = true;
          });
        });
        if (cambio) {
          guardarAmbientes();
          if (window.Miniaturas) window.Miniaturas.revisar();
        }
      },
      albumes: function () {
        var r = {};
        estado.misAmbientes.forEach(function (a) { if (!a.auto) a.items.forEach(function (i) { r[i.uri] = 1; }); });
        return r;
      },
      enPantalla: function () {
        var e = escenaActiva, r = [];
        if (e && e.tipo === 'cuadros') {
          (window.Cuadros && window.Cuadros.visibles ? window.Cuadros.visibles() : []).forEach(function (p) { if (p && p.uri) r.push(p.uri); });
        } else if (e) {
          if (e.ultimaFoto && e.ultimaFoto.src) r.push(e.ultimaFoto.src);
          if (e.dl && e.dl.uri) r.push(e.dl.uri);
        }
        return r;
      },
      ocupada: function () {
        var e = escenaActiva;
        return !!e && (e.tipo === 'video' || e.tipo === 'lottie' || !!(e.ultimaFoto && e.ultimaFoto.tipo === 'video'));
      },
      menuAbierto: function () { return !!(window.Menu && window.Menu.abierto()); },
      fallo: anotarFallo
    });
    repararObras();
    sincronizarDescargas();
    ambienteDescargadoCambio();
    window.Descargas.alCambiar(function () { if (sincronizarDescargas()) ambienteDescargadoCambio(); });
  }
  aplicarEscena();
  if (window.Miniaturas) {
    window.Miniaturas.conectar({
      albumes: function () { return estado.misAmbientes.filter(function (a) { return !a.auto; }); },
      // Con un video o una animación sonando, o una descarga en marcha, no se hace ninguna
      ocupado: function () {
        var e = escenaActiva, D = window.Descargas;
        if (D && D.enCurso()) return true;
        return !!e && (e.tipo === 'video' || e.tipo === 'lottie' || !!(e.visible && e.visible.tipo === 'video'));
      },
      menuAbierto: function () { return !!(window.Menu && window.Menu.abierto()); },
      hecha: function () { if (window.Menu && window.Menu.abierto()) window.Menu.refrescar(); }
    });
  }
  aplicarReloj();
  requestAnimationFrame(dibujar);
  reiniciarInactividad();
  actualizarReloj();
  pintarClima();
  actualizarClima();
  // Lista de escenas más reciente (GitHub) y progreso de las descargas en el menú.
  window.Videos.alCambiar(function () { if (window.Menu) window.Menu.refrescar(); });
  window.Videos.actualizarCatalogo(function () { if (window.Menu) window.Menu.refrescar(); });
  setInterval(actualizarReloj, 1000);
  setInterval(actualizarClima, 15 * 60 * 1000);
  setInterval(desplazarPanel, 5 * 60 * 1000);
  setTimeout(function () { aviso(T().pistaMenu, 5000); }, 1500);

  // Un pulso por minuto (solo con diagnóstico): cuánto se atrasó el temporizador (atascos), memoria, ambiente,
  // renovaciones y las teclas del control. De las teclas, solo el nombre de las del mando: lo que se escribe no.
  if (S.diagnostico) iniciarPulso(S.pulsoMs || 60000);
  function iniciarPulso(cada) {
    var NOMBRES = { 37: 'izq', 38: 'arriba', 39: 'der', 40: 'abajo', 13: 'ok', 10009: 'atrás', 27: 'atrás', 427: 'canal+', 428: 'canal-',
      415: 'play', 19: 'pausa', 10252: 'play/pausa', 413: 'stop', 417: 'avanzar', 412: 'retroceder', 447: 'vol+', 448: 'vol-', 449: 'silencio' };
    var teclas = [], antes = Date.now(), desde = antes, retraso = 0, atascos = 0;
    document.addEventListener('keydown', function (ev) {
      if (teclas.length < 120) teclas.push(NOMBRES[ev.keyCode] || 'otra');
    }, true);
    function mb(b) { return Math.round(b / 1048576); }
    function memoria() {
      var m = {};
      try { m.libreMB = mb(tizen.systeminfo.getAvailableMemory()); m.totalMB = mb(tizen.systeminfo.getTotalMemory()); } catch (e) { /* la TV no lo da */ }
      try { m.jsMB = mb(performance.memory.usedJSHeapSize); } catch (e) { /* tampoco */ }
      return m;
    }
    // En segundo plano la TV frena o para los temporizadores: ese tiempo no es un atasco
    document.addEventListener('visibilitychange', function () { antes = desde = Date.now(); });
    setInterval(function () {
      var ahora = Date.now(), tarde = ahora - antes - 1000, D = window.Descargas;
      antes = ahora;
      if (document.hidden) return;
      if (tarde > retraso) retraso = tarde;
      if (tarde > 500) atascos++;
      if (ahora - desde < cada) return;
      informar({ tipo: 'pulso', version: VERSION, t: new Date().toISOString(), segundos: Math.round((ahora - desde) / 1000),
        retrasoMaxMs: Math.max(0, retraso), atascos: atascos, memoria: memoria(), escena: estado.escena, clase: escenaActiva && escenaActiva.tipo,
        menu: !!(window.Menu && window.Menu.abierto()), renovando: !!(D && D.enCurso()), renovaciones: D ? D.tomarRenovaciones() : [],
        teclas: teclas });
      teclas = []; retraso = 0; atascos = 0; desde = ahora;
    }, 1000);
  }

  // Diagnóstico opcional: envía a la PC lo que la app puede leer en la TV, los errores de JavaScript, los sensores
  // que expone la TV y si tiene fuentes para japonés, coreano y chino (detalle.*.dibujoDistinto o ancho distinto = hay glifos).
  if (S.diagnostico && window.Fotos) {
    var enviar = informar;
    setTimeout(function () {
      window.Fotos.diagnostico(function (info) {
        info.tipo = 'diagnostico';
        info.version = VERSION;
        info.idioma = estado.idioma;
        info.idiomaDeLaTv = (navigator.languages || [navigator.language]).join(',');
        info.fuentesCjk = medirCjk();
        info.errores = erroresJs;
        enviar(info);
        // una línea aparte: qué sensores (movimiento, presencia, luz) deja leer la TV a las apps
        var sen = sensoresDeLaTv();
        sen.tipo = 'sensores';
        sen.version = VERSION;
        enviar(sen);
        diagEnviar = enviar; // desde ahora cada error nuevo se envía al momento
      });
    }, 3000);
  }
})();
